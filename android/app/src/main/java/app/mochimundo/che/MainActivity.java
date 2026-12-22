package app.mochimundo.che;

import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MicPlugin.class);
        super.onCreate(savedInstanceState);
        // Capacitor removes all listeners when the page starts, which can come after the page's script already ran.
        // Tell the page right after that, and once more when it has loaded, so it adds them again.
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageStarted(WebView webView) {
                getBridge().triggerWindowJSEvent("nativeready");
            }

            @Override
            public void onPageLoaded(WebView webView) {
                getBridge().triggerWindowJSEvent("nativeready");
            }
        });
    }
}
