package com.creelbox.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(CreelboxInsetsPlugin::class.java)
        registerPlugin(CreelboxEnginePlugin::class.java)
        registerPlugin(CreelboxExplorePlugin::class.java)
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        if (savedInstanceState == null) {
            CreelboxInsetsPlugin.handleIntent(intent)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        CreelboxInsetsPlugin.handleIntent(intent)
    }
}
