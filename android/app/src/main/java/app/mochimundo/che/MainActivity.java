package app.mochimundo.che;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MicPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
