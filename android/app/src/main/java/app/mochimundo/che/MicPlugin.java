package app.mochimundo.che;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;

/**
 * Speech to text with the phone's own recognizer (free, no key).
 * Every start() ends with exactly one "end" event, so the page's mic button never gets stuck.
 */
@CapacitorPlugin(name = "Mic", permissions = { @Permission(alias = "mic", strings = { Manifest.permission.RECORD_AUDIO }) })
public class MicPlugin extends Plugin {

    private SpeechRecognizer recognizer;
    private int session = 0;

    // Some phones' recognizers sometimes never answer. The watchdog then ends the session itself.
    private static final int SILENT_MS = 12000;
    private static final int AFTER_STOP_MS = 4000;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private Listener current;
    private final Runnable watchdog = () -> {
        if (current != null) current.onError(SpeechRecognizer.ERROR_CLIENT);
        release();
    };

    private void watch(int ms) {
        handler.removeCallbacks(watchdog);
        handler.postDelayed(watchdog, ms);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (getPermissionState("mic") != PermissionState.GRANTED) {
            requestPermissionForAlias("mic", call, "afterPermission");
            return;
        }
        listen(call);
    }

    @PermissionCallback
    private void afterPermission(PluginCall call) {
        if (getPermissionState("mic") == PermissionState.GRANTED) {
            listen(call);
        } else {
            call.reject("not-allowed", "not-allowed");
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (recognizer != null) {
                recognizer.stopListening();
                if (current != null) {
                    current.stopping = true;
                    watch(AFTER_STOP_MS);
                }
            }
            call.resolve();
        });
    }

    private void listen(PluginCall call) {
        final String lang = call.getString("lang", "es-AR");
        getActivity().runOnUiThread(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
                call.reject("unavailable", "unavailable");
                return;
            }
            try {
                release();
                final int id = ++session;
                recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
                current = new Listener(id);
                recognizer.setRecognitionListener(current);
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
                intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
                recognizer.startListening(intent);
                watch(SILENT_MS);
                call.resolve(new JSObject().put("session", id));
            } catch (Exception e) {
                release();
                call.reject("failed", "failed", e);
            }
        });
    }

    private void release() {
        handler.removeCallbacks(watchdog);
        current = null;
        if (recognizer != null) {
            recognizer.destroy();
            recognizer = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        release();
        super.handleOnDestroy();
    }

    private void emit(int id, String type, String value) {
        JSObject o = new JSObject();
        o.put("session", id);
        o.put("type", type);
        o.put("value", value);
        notifyListeners("mic", o);
    }

    private static String errorName(int code) {
        switch (code) {
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                return "no-speech";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "not-allowed";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER:
                return "network";
            case 12: // ERROR_LANGUAGE_NOT_SUPPORTED (API 31)
            case 13: // ERROR_LANGUAGE_UNAVAILABLE (API 31)
                return "language-not-supported";
            default:
                return "failed-" + code;
        }
    }

    private class Listener implements RecognitionListener {

        private final int id;
        private boolean done = false;
        private boolean stopping = false;

        private void alive() {
            if (!done && !stopping && current == this) watch(SILENT_MS);
        }

        private void finish() {
            done = true;
            if (current == this) handler.removeCallbacks(watchdog);
        }

        Listener(int id) {
            this.id = id;
        }

        private String first(Bundle b) {
            ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            return r == null || r.isEmpty() ? "" : r.get(0);
        }

        @Override
        public void onPartialResults(Bundle b) {
            alive();
            String t = first(b);
            if (!done && !t.isEmpty()) emit(id, "partial", t);
        }

        @Override
        public void onResults(Bundle b) {
            if (done) return;
            finish();
            String t = first(b);
            if (t.isEmpty()) emit(id, "error", "no-speech");
            else emit(id, "final", t);
            emit(id, "end", "");
        }

        @Override
        public void onError(int code) {
            if (done) return;
            finish();
            emit(id, "error", errorName(code));
            emit(id, "end", "");
        }

        @Override
        public void onReadyForSpeech(Bundle b) {
            alive();
        }

        @Override
        public void onBeginningOfSpeech() {
            alive();
        }

        @Override
        public void onRmsChanged(float v) {
            alive();
        }

        @Override
        public void onBufferReceived(byte[] b) {}

        @Override
        public void onEndOfSpeech() {
            alive();
        }

        @Override
        public void onEvent(int t, Bundle b) {}
    }
}
