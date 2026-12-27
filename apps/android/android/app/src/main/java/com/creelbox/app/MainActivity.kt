package com.creelbox.app

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.os.SystemClock
import android.util.Log
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebView
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import com.getcapacitor.BridgeActivity
import com.getcapacitor.WebViewListener

class MainActivity : BridgeActivity() {

    /**
     * Android can end the process that draws the page, mostly for want of memory. Unanswered it ends the whole app,
     * and the running download with it. The new page picks up what runs, as it does after any start.
     */
    private val pageGuard = object : WebViewListener() {
        override fun onRenderProcessGone(webView: WebView, detail: RenderProcessGoneDetail): Boolean {
            val now = SystemClock.elapsedRealtime()
            if (!LivePages.mayRestart(lastPageRestartMs, now)) return false
            Log.w("CreelboxMain", "The page's process ended, crashed=${detail.didCrash()}: starting the page again")
            lastPageRestartMs = now
            recreate()
            return true
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(CreelboxInsetsPlugin::class.java)
        registerPlugin(CreelboxEnginePlugin::class.java)
        registerPlugin(CreelboxExplorePlugin::class.java)
        bridgeBuilder.addWebViewListener(pageGuard)
        super.onCreate(savedInstanceState)
        // Clear, not the default white: Android 8 and 9 fix the colour here, whatever theme the app has. From Android 10
        // on the system draws its own band, after the style the page asks for.
        enableEdgeToEdge(navigationBarStyle = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT))
        if (savedInstanceState == null) {
            CreelboxInsetsPlugin.handleIntent(intent)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        CreelboxInsetsPlugin.handleIntent(intent)
    }

    companion object {
        // Of the process, not of the activity: it has to outlive the restart.
        private var lastPageRestartMs: Long? = null
    }
}
