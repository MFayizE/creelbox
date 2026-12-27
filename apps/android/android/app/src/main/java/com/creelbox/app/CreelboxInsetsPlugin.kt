package com.creelbox.app

import android.content.Intent
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.util.concurrent.atomic.AtomicReference

@CapacitorPlugin(name = "CreelboxInsets")
class CreelboxInsetsPlugin : Plugin() {

    private var latestInsets: JSObject = JSObject().apply {
        put("top", 0)
        put("bottom", 0)
        put("left", 0)
        put("right", 0)
        put("ime", 0)
        put("imeVisible", false)
    }

    override fun load() {
        super.load()
        instanceRef.set(this)

        activity.runOnUiThread {
            val decorView = activity.window.decorView
            ViewCompat.setOnApplyWindowInsetsListener(decorView) { view, windowInsets ->
                val density = view.resources.displayMetrics.density.coerceAtLeast(1f)
                val systemBars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
                )
                val ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime())
                val imeVisible = windowInsets.isVisible(WindowInsetsCompat.Type.ime())

                val payload = JSObject().apply {
                    put("top", Math.round(systemBars.top / density))
                    put("bottom", Math.round(systemBars.bottom / density))
                    put("left", Math.round(systemBars.left / density))
                    put("right", Math.round(systemBars.right / density))
                    put("ime", Math.round(ime.bottom / density))
                    put("imeVisible", imeVisible)
                }

                latestInsets = payload
                notifyListeners("insetsChanged", payload, true)
                ViewCompat.onApplyWindowInsets(view, windowInsets)
            }
            ViewCompat.requestApplyInsets(decorView)
        }
    }

    override fun handleOnDestroy() {
        instanceRef.compareAndSet(this, null)
        super.handleOnDestroy()
    }

    @PluginMethod
    fun getInsets(call: PluginCall) {
        call.resolve(latestInsets)
    }

    @PluginMethod
    fun takeWaitingLinks(call: PluginCall) {
        val links = JSArray()
        for ((url, source) in inbox.takeAll()) {
            links.put(JSObject().apply {
                put("url", url)
                put("source", source)
            })
        }
        call.resolve(JSObject().apply { put("links", links) })
    }

    internal fun emitSharedUrl(url: String, source: String) {
        val payload = JSObject().apply {
            put("url", url)
            put("source", source)
        }
        notifyListeners("sharedUrlReceived", payload, true)
    }

    companion object {
        private val instanceRef = AtomicReference<CreelboxInsetsPlugin?>(null)
        private val inbox = LinkInbox<Pair<String, String>>()

        fun handleIntent(intent: Intent?) {
            if (intent == null) return
            if ((intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return
            when (intent.action) {
                Intent.ACTION_SEND -> IncomingLinks.shared(intent.getStringExtra(Intent.EXTRA_TEXT))?.let { deliver(it, "share") }
                Intent.ACTION_VIEW -> IncomingLinks.opened(intent.dataString)?.let { deliver(it, "deeplink") }
            }
        }

        private fun deliver(url: String, source: String) {
            val active = instanceRef.get()
            if (active != null && active.hasListeners("sharedUrlReceived")) {
                active.emitSharedUrl(url, source)
            } else {
                inbox.add(url to source)
            }
        }
    }
}
