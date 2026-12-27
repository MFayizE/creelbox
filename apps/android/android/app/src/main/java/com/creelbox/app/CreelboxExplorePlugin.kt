package com.creelbox.app

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.Message
import android.util.Log
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.ByteArrayInputStream
import java.util.concurrent.atomic.AtomicInteger

@CapacitorPlugin(name = "CreelboxExplore")
class CreelboxExplorePlugin : Plugin() {

    private data class ExploreTab(
        val id: String,
        /** Null until the tab is first shown, after it was put away, and after Android ended its process. */
        var webView: WebView? = null,
        /** Where a tab that was put away has been. */
        var saved: Bundle? = null,
        var lastUsed: Int = 0,
        var url: String = "",
        var title: String = "",
        var atHome: Boolean = true,
        var muted: Boolean = false,
        var loading: Boolean = false,
        var error: String? = null
    )

    private val tabs = LinkedHashMap<String, ExploreTab>()
    private var activeTabId: String = "tab-1"
    private var tabSeq = 1
    private var useCount = 0
    private var appOnScreen = true
    private var containerVisible = false
    private var boundsX = 0
    private var boundsY = 0
    private var boundsW = 0
    private var boundsH = 0
    private var adBlockEnabled = true
    private val adBlockCount = AtomicInteger(0)
    private var hostContainer: FrameLayout? = null
    private var fileDialog: AlertDialog? = null

    private fun choices() = context.getSharedPreferences("creelbox_explore", Context.MODE_PRIVATE)

    override fun load() {
        adBlockEnabled = choices().getBoolean(AD_BLOCK_KEY, true)
    }

    private fun density(): Float = context.resources.displayMetrics.density

    private fun ensureHostContainer(): FrameLayout {
        hostContainer?.let { return it }
        val root = activity.findViewById<ViewGroup>(android.R.id.content)
        val container = FrameLayout(context).apply {
            visibility = View.GONE
            isClickable = false
            isFocusable = false
        }
        root.addView(
            container,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        hostContainer = container
        return container
    }

    private fun createTab(id: String, initialUrl: String?): ExploreTab {
        val tab = ExploreTab(id = id, url = initialUrl ?: "", atHome = initialUrl.isNullOrBlank())
        tabs[id] = tab
        if (!tab.atHome) show(tab)
        return tab
    }

    /** The tab's page, made or taken out again if there is none. It loads `url`, or where the tab has been. */
    private fun show(tab: ExploreTab, url: String? = null): WebView {
        tab.lastUsed = ++useCount
        val kept = tab.webView
        val page = kept ?: newPage(tab).also { tab.webView = it }
        val restored = kept == null && tab.saved?.let(page::restoreState) != null
        tab.saved = null
        if (url != null) {
            page.loadUrl(url)
        } else if (kept == null && !restored && tab.url.isNotBlank()) {
            page.loadUrl(tab.url)
        }
        val live = tabs.values.filter { it.webView != null }.associate { it.id to it.lastUsed }
        for (id in LivePages.toPutAway(live, tab.id)) tabs[id]?.let(::putAway)
        return page
    }

    private fun putAway(tab: ExploreTab) {
        val page = tab.webView ?: return
        tab.saved = Bundle().takeIf { page.saveState(it) != null }
        dropPage(tab, page)
    }

    private fun dropPage(tab: ExploreTab, page: WebView) {
        if (tab.webView === page) tab.webView = null
        tab.loading = false
        hostContainer?.removeView(page)
        page.destroy()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun newPage(tab: ExploreTab): WebView {
        val wv = WebView(context)
        ExploreProfile.applyTo(wv)
        val settings = wv.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.builtInZoomControls = true
        settings.displayZoomControls = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        val cookies = ExploreProfile.cookieManager()
        cookies.setAcceptCookie(true)
        cookies.setAcceptThirdPartyCookies(wv, true)

        wv.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                !ExploreUrlPolicy.isAllowedScheme(request.url.toString())

            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                if (adBlockEnabled && isAdOrTracker(request.url)) {
                    adBlockCount.incrementAndGet()
                    return WebResourceResponse(
                        "text/plain",
                        "utf-8",
                        ByteArrayInputStream(ByteArray(0))
                    )
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun onPageStarted(view: WebView, url: String?, favicon: Bitmap?) {
                tab.url = url ?: tab.url
                tab.atHome = false
                tab.loading = true
                tab.error = null
                publishLinks(tab, JSArray())
                if (tab.id == activeTabId) publishState()
            }

            override fun onPageFinished(view: WebView, url: String?) {
                tab.url = url ?: tab.url
                tab.title = view.title ?: tab.title
                tab.loading = false
                if (tab.muted) applyMuteJs(view, true)
                if (tab.id == activeTabId) publishState()
                scheduleLinkScan(tab, view)
            }

            override fun doUpdateVisitedHistory(view: WebView, url: String?, isReload: Boolean) {
                if (!url.isNullOrBlank() && url != tab.url) {
                    tab.url = url
                    tab.atHome = false
                    tab.title = view.title ?: tab.title
                    publishLinks(tab, JSArray())
                    if (tab.id == activeTabId) publishState()
                    scheduleLinkScan(tab, view)
                }
            }

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                if (request.isForMainFrame) {
                    tab.loading = false
                    tab.error = error.description?.toString() ?: "Failed to load page"
                    if (tab.id == activeTabId) publishState()
                }
            }

            // Unanswered, Android ends the whole app here, and the running download with it.
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                Log.w(TAG, "A page's process ended, crashed=${detail.didCrash()}")
                dropPage(tab, view)
                // Out of sight the page just loads again when it is next shown. In sight the user decides, or it could end for ever.
                if (tab.id == activeTabId && containerVisible && appOnScreen) tab.error = PAGE_ENDED
                if (tab.id == activeTabId) publishState()
                return true
            }
        }

        wv.webChromeClient = object : WebChromeClient() {
            override fun onReceivedTitle(view: WebView?, title: String?) {
                if (!title.isNullOrBlank()) {
                    tab.title = title
                    if (tab.id == activeTabId) publishState()
                }
            }
        }

        wv.setDownloadListener { url, _, disposition, mimeType, _ ->
            // No page comes of this address, so nothing else ends the loading.
            tab.loading = false
            if (tab.id == activeTabId) publishState()
            if (tab.id == activeTabId && containerVisible) showFileDialog(url, URLUtil.guessFileName(url, disposition, mimeType), mimeType)
        }

        wv.setOnLongClickListener { view ->
            val hit = (view as? WebView)?.hitTestResult ?: return@setOnLongClickListener false
            if (hit.type == WebView.HitTestResult.SRC_ANCHOR_TYPE ||
                hit.type == WebView.HitTestResult.SRC_IMAGE_ANCHOR_TYPE
            ) {
                val handler = Handler(Looper.getMainLooper()) { msg ->
                    val href = msg.data?.getString("url")?.trim() ?: hit.extra?.trim()
                    if (!href.isNullOrBlank() && (href.startsWith("http://") || href.startsWith("https://"))) {
                        showLinkActionDialog(href)
                    }
                    true
                }
                val msg = Message.obtain(handler)
                view.requestFocusNodeHref(msg)
                true
            } else {
                false
            }
        }

        wv.visibility = View.GONE
        ensureHostContainer().addView(
            wv,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        return wv
    }

    private fun ensureActiveTab(): ExploreTab {
        tabs[activeTabId]?.let { return it }
        tabs.values.firstOrNull()?.let {
            activeTabId = it.id
            return it
        }
        val first = createTab("tab-1", null)
        activeTabId = first.id
        return first
    }

    // The bounds count from the left edge of the screen, also where people write from right to left.
    @SuppressLint("RtlHardcoded")
    private fun syncLayoutAndVisibility() {
        val container = ensureHostContainer()
        val tab = ensureActiveTab()
        val showWebView = containerVisible && !tab.atHome && boundsW > 0 && boundsH > 0
        if (!showWebView) {
            container.visibility = View.GONE
            for (t in tabs.values) {
                t.webView?.visibility = View.GONE
            }
            return
        }

        val d = density()
        val lp = FrameLayout.LayoutParams(
            (boundsW * d).toInt().coerceAtLeast(1),
            (boundsH * d).toInt().coerceAtLeast(1),
            Gravity.TOP or Gravity.LEFT
        ).apply {
            leftMargin = (boundsX * d).toInt().coerceAtLeast(0)
            topMargin = (boundsY * d).toInt().coerceAtLeast(0)
        }
        if (tab.webView == null && tab.error == null) show(tab) else tab.lastUsed = ++useCount
        container.layoutParams = lp
        container.visibility = View.VISIBLE

        for (t in tabs.values) {
            t.webView?.visibility = if (t.id == activeTabId) View.VISIBLE else View.GONE
        }
    }

    private fun applyMuteJs(view: WebView, muted: Boolean) {
        view.evaluateJavascript(
            "(function(){document.querySelectorAll('video,audio').forEach(function(m){m.muted=${if (muted) "true" else "false"};});})();",
            null
        )
    }

    private fun buildViewStateJson(tab: ExploreTab): JSObject {
        val atHome = tab.atHome
        val cookies = try {
            ExploreProfile.cookieManager().getCookie("https://www.youtube.com") ?: ""
        } catch (_: Exception) {
            ""
        }
        val signedIn = cookies.contains("SAPISID=") || cookies.contains("SSID=")
        return JSObject().apply {
            put("url", if (atHome) "" else tab.url)
            put("title", if (atHome) "" else tab.title)
            put("canGoBack", !atHome && tab.webView?.canGoBack() == true)
            put("canGoForward", !atHome && tab.webView?.canGoForward() == true)
            put("loading", !atHome && tab.loading)
            put("signedIn", signedIn)
            put("error", if (atHome || tab.error == null) JSObject.NULL else tab.error)
            put("adBlock", if (adBlockEnabled) "on" else "off")
            put("adBlockCount", adBlockCount.get())
        }
    }

    private fun buildTabsStateJson(): JSObject {
        val arr = JSArray()
        for (t in tabs.values) {
            arr.put(JSObject().apply {
                put("id", t.id)
                put("title", t.title)
                put("url", if (t.atHome) "" else t.url)
                put("atHome", t.atHome)
                put("muted", t.muted)
            })
        }
        return JSObject().apply {
            put("tabs", arr)
            put("activeTabId", activeTabId)
        }
    }

    private fun publishState() {
        val tab = ensureActiveTab()
        notifyListeners("tabsChanged", buildTabsStateJson())
        notifyListeners("stateChanged", buildViewStateJson(tab))
    }

    @PluginMethod
    fun navigate(call: PluginCall) {
        val kind = call.getString("kind") ?: ""
        val url = call.getString("url") ?: ""
        activity.runOnUiThread {
            val tab = ensureActiveTab()
            when (kind) {
                "home" -> {
                    tab.atHome = false
                    tab.url = DEFAULT_HOME_URL
                    show(tab, DEFAULT_HOME_URL)
                }
                "back" -> {
                    tab.webView?.takeIf { it.canGoBack() }?.let {
                        tab.atHome = false
                        it.goBack()
                    }
                }
                "forward" -> {
                    tab.webView?.takeIf { it.canGoForward() }?.let {
                        tab.atHome = false
                        it.goForward()
                    }
                }
                "reload" -> {
                    tab.atHome = false
                    tab.error = null
                    tab.webView?.reload() ?: show(tab)
                }
                "address" -> {
                    if (url.isNotBlank()) {
                        tab.atHome = false
                        tab.url = url
                        tab.error = null
                        show(tab, url)
                    }
                }
            }
            syncLayoutAndVisibility()
            publishState()
            call.resolve()
        }
    }

    @PluginMethod
    fun tabCommand(call: PluginCall) {
        val kind = call.getString("kind") ?: ""
        val tabId = call.getString("tabId") ?: ""
        val url = call.getString("url")
        activity.runOnUiThread {
            when (kind) {
                "open" -> {
                    val newId = "tab-${++tabSeq}"
                    createTab(newId, url)
                    activeTabId = newId
                }
                "select" -> {
                    if (tabs.containsKey(tabId)) {
                        activeTabId = tabId
                    }
                }
                "close" -> {
                    if (tabs.size > 1 && tabs.containsKey(tabId)) {
                        val keys = tabs.keys.toList()
                        val idx = keys.indexOf(tabId)
                        val removed = tabs.remove(tabId)
                        removed?.webView?.let { dropPage(removed, it) }
                        if (activeTabId == tabId) {
                            val remaining = tabs.keys.toList()
                            activeTabId = remaining[idx.coerceAtMost(remaining.lastIndex)]
                        }
                    }
                }
                "home" -> {
                    val tab = ensureActiveTab()
                    tab.atHome = true
                }
            }
            syncLayoutAndVisibility()
            val tabsJson = buildTabsStateJson()
            publishState()
            call.resolve(tabsJson)
        }
    }

    @PluginMethod
    fun setBounds(call: PluginCall) {
        boundsX = call.getInt("x", 0) ?: 0
        boundsY = call.getInt("y", 0) ?: 0
        boundsW = call.getInt("width", 0) ?: 0
        boundsH = call.getInt("height", 0) ?: 0
        activity.runOnUiThread {
            syncLayoutAndVisibility()
            call.resolve()
        }
    }

    @PluginMethod
    fun setVisible(call: PluginCall) {
        val visible = call.getBoolean("visible", false) ?: false
        activity.runOnUiThread {
            containerVisible = visible
            val tab = ensureActiveTab()
            if (visible && !tab.atHome && tab.url.isBlank()) {
                tab.url = DEFAULT_HOME_URL
                show(tab, DEFAULT_HOME_URL)
            }
            syncLayoutAndVisibility()
            if (!visible) {
                tab.webView?.onPause()
            } else {
                tab.webView?.onResume()
            }
            publishState()
            call.resolve()
        }
    }

    @PluginMethod
    fun setActive(call: PluginCall) {
        val active = call.getBoolean("active", false) ?: false
        activity.runOnUiThread {
            if (!active) {
                containerVisible = false
                syncLayoutAndVisibility()
                for (t in tabs.values) t.webView?.onPause()
            } else {
                ensureActiveTab().webView?.onResume()
            }
            call.resolve()
        }
    }

    @PluginMethod
    fun setAdBlock(call: PluginCall) {
        adBlockEnabled = call.getBoolean("enabled", true) ?: true
        choices().edit().putBoolean(AD_BLOCK_KEY, adBlockEnabled).apply()
        activity.runOnUiThread {
            publishState()
            call.resolve(JSObject().apply { put("enabled", adBlockEnabled) })
        }
    }

    @PluginMethod
    fun scanLinks(call: PluginCall) {
        activity.runOnUiThread {
            val tab = ensureActiveTab()
            val page = tab.webView
            if (tab.atHome || page == null) publishLinks(tab, JSArray()) else runLinkScan(tab, page)
            call.resolve()
        }
    }

    private fun publishLinks(tab: ExploreTab, items: JSArray) {
        notifyListeners("detectedLinks", JSObject().apply {
            put("tabId", tab.id)
            put("items", items)
        })
    }

    private fun scheduleLinkScan(tab: ExploreTab, view: WebView) {
        view.postDelayed({ if (tab.webView === view) runLinkScan(tab, view) }, 900L)
    }

    private fun runLinkScan(tab: ExploreTab, view: WebView) {
        val scannedUrl = tab.url
        val js = """
            (function() {
              try {
                var byUrl = {};
                var order = [];
                var host = location.hostname.replace(/^www\./, '');
                var durRe = /^\d+:\d+(:\d+)?$/;
                function clean(t) {
                  return (t || '').replace(/\s+/g, ' ').trim();
                }
                function isGoodTitle(t) {
                  if (!t || t.length < 3) return false;
                  if (durRe.test(t)) return false;
                  if (/^(watch|play|video|shorts?|now playing)$/i.test(t)) return false;
                  return true;
                }
                function findCardTitle(el) {
                  var card = el.closest('ytm-video-with-context-renderer, ytm-compact-video-renderer, ytm-rich-item-renderer, ytm-reel-item-renderer, ytd-video-renderer, ytd-compact-video-renderer, article, li');
                  if (card) {
                    var h = card.querySelector('h3, h4, .media-item-headline, #video-title, [aria-label]');
                    if (h) {
                      var ht = clean(h.textContent || h.getAttribute('aria-label') || '');
                      if (isGoodTitle(ht)) return ht;
                    }
                  }
                  return '';
                }
                function add(rawUrl, rawTitle) {
                  if (!rawUrl) return;
                  var u;
                  try { u = new URL(rawUrl, location.href); } catch(e) { return; }
                  var href = u.href;
                  if (u.hostname.indexOf('youtube.com') >= 0 && u.pathname === '/watch') {
                    var vid = u.searchParams.get('v');
                    if (!vid) return;
                    href = 'https://www.youtube.com/watch?v=' + vid;
                  } else if (u.hostname.indexOf('youtube.com') >= 0 && u.pathname.indexOf('/shorts/') === 0) {
                    href = 'https://www.youtube.com' + u.pathname;
                  } else if (u.hostname.indexOf('vimeo.com') >= 0 && /^\/\d+/.test(u.pathname)) {
                    href = 'https://vimeo.com' + u.pathname;
                  } else if (u.hostname.indexOf('twitch.tv') >= 0 && u.pathname.indexOf('/videos/') === 0) {
                    href = 'https://www.twitch.tv' + u.pathname;
                  } else {
                    return;
                  }
                  var title = clean(rawTitle);
                  var existing = byUrl[href];
                  if (existing) {
                    if (isGoodTitle(title) && (!isGoodTitle(existing.title) || title.length > existing.title.length)) {
                      existing.title = title.slice(0, 110);
                    }
                    return;
                  }
                  if (order.length >= 25) return;
                  var item = { url: href, title: isGoodTitle(title) ? title.slice(0, 110) : '', site: host };
                  byUrl[href] = item;
                  order.push(item);
                }
                add(location.href, document.title.replace(/ - YouTube$/i, ''));
                var anchors = document.querySelectorAll('a[href*="/watch?v="], a[href*="/shorts/"], a[href*="vimeo.com/"], a[href*="/videos/"]');
                for (var i = 0; i < anchors.length; i++) {
                  var a = anchors[i];
                  var lbl = clean(a.getAttribute('aria-label') || a.getAttribute('title') || a.innerText || '');
                  if (!isGoodTitle(lbl)) lbl = findCardTitle(a);
                  add(a.getAttribute('href'), lbl);
                }
                var finalOut = [];
                for (var j = 0; j < order.length; j++) {
                  var it = order[j];
                  if (!isGoodTitle(it.title)) it.title = it.url.replace(/^https?:\/\/(www\.|m\.)?/, '');
                  finalOut.push(it);
                }
                return JSON.stringify(finalOut);
              } catch(e) { return '[]'; }
            })();
        """.trimIndent()
        view.evaluateJavascript(js) { raw ->
            // The answer of a page that the tab has left by now.
            if (tab.webView !== view || tab.url != scannedUrl) return@evaluateJavascript
            try {
                if (raw.isNullOrBlank() || raw == "null") return@evaluateJavascript
                val unquoted = org.json.JSONTokener(raw).nextValue()?.toString() ?: "[]"
                val arr = org.json.JSONArray(unquoted)
                val outArr = JSArray()
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    outArr.put(JSObject().apply {
                        put("url", obj.optString("url", ""))
                        put("title", obj.optString("title", ""))
                        put("site", obj.optString("site", ""))
                    })
                }
                publishLinks(tab, outArr)
            } catch (_: Exception) {
            }
        }
    }

    @PluginMethod
    fun setMuted(call: PluginCall) {
        val muted = call.getBoolean("muted", false) ?: false
        activity.runOnUiThread {
            val tab = ensureActiveTab()
            tab.muted = muted
            tab.webView?.let { applyMuteJs(it, muted) }
            publishState()
            call.resolve()
        }
    }

    override fun handleOnPause() {
        activity.runOnUiThread {
            appOnScreen = false
            for (tab in tabs.values) {
                tab.webView?.onPause()
            }
        }
        super.handleOnPause()
    }

    override fun handleOnResume() {
        super.handleOnResume()
        activity.runOnUiThread {
            appOnScreen = true
            // Android may have ended the page's process while the app was away.
            if (containerVisible) syncLayoutAndVisibility()
            tabs[activeTabId]?.webView?.onResume()
        }
    }

    @PluginMethod
    fun signOut(call: PluginCall) {
        activity.runOnUiThread {
            try {
                for (tab in tabs.values) {
                    tab.saved = null
                    tab.webView?.apply {
                        clearCache(true)
                        clearHistory()
                        clearFormData()
                        if (ExploreProfile.sharesStore()) evaluateJavascript(CLEAR_OWN_STORAGE_JS, null)
                    }
                }
                try {
                    ExploreProfile.clearSiteData(bridge.localUrl)
                } catch (e: Exception) {
                    Log.w(TAG, "signOut webStorage clear failed", e)
                }
                val cookies = ExploreProfile.cookieManager()
                cookies.removeAllCookies { _ ->
                    try {
                        cookies.flush()
                    } catch (e: Exception) {
                        Log.w(TAG, "signOut cookie flush failed", e)
                    }
                    publishState()
                    call.resolve()
                }
            } catch (e: Exception) {
                Log.w(TAG, "signOut cookie clear failed", e)
                publishState()
                call.resolve()
            }
        }
    }

    @PluginMethod
    fun getState(call: PluginCall) {
        activity.runOnUiThread {
            call.resolve(buildViewStateJson(ensureActiveTab()))
        }
    }

    @PluginMethod
    fun getTabs(call: PluginCall) {
        activity.runOnUiThread {
            ensureActiveTab()
            call.resolve(buildTabsStateJson())
        }
    }

    private fun showLinkActionDialog(url: String) {
        activity.runOnUiThread {
            val items = arrayOf(
                "Quick download with active profile",
                "Interactive download (choose quality)",
                "Open in new tab"
            )
            AlertDialog.Builder(activity)
                .setTitle(url.take(64))
                .setItems(items) { _, which ->
                    when (which) {
                        0 -> notifyListeners("linkAction", JSObject().apply {
                            put("kind", "download")
                            put("url", url)
                        })
                        1 -> notifyListeners("linkAction", JSObject().apply {
                            put("kind", "interactive")
                            put("url", url)
                        })
                        2 -> {
                            val newId = "tab-${++tabSeq}"
                            createTab(newId, url)
                            activeTabId = newId
                            syncLayoutAndVisibility()
                            publishState()
                        }
                    }
                }
                .setNegativeButton(android.R.string.cancel, null)
                .show()
        }
    }

    /** A page cannot save a file here by itself: the app takes it over, or says that it cannot. */
    private fun showFileDialog(url: String, fileName: String, mimeType: String?) {
        // A page may send files without being asked, one after the other.
        if (fileDialog?.isShowing == true) return
        val dialog = AlertDialog.Builder(activity).setTitle(fileName)
        if (ExploreUrlPolicy.canPullFile(url, fileName, mimeType)) {
            dialog.setMessage("This link sends a file. Pull it with Creelbox?")
                .setPositiveButton("Pull") { _, _ ->
                    notifyListeners("linkAction", JSObject().apply {
                        put("kind", "download")
                        put("url", url)
                    })
                }
                .setNegativeButton(android.R.string.cancel, null)
        } else if (ExploreUrlPolicy.isAllowedScheme(url)) {
            dialog.setMessage("Creelbox pulls only video and sound. Your browser can save this file.")
                .setPositiveButton("Open in browser") { _, _ ->
                    try {
                        activity.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE))
                    } catch (e: ActivityNotFoundException) {
                        Log.w(TAG, "No browser for the file", e)
                    }
                }
                .setNegativeButton(android.R.string.cancel, null)
        } else {
            dialog.setMessage("Creelbox can't save this file. Open the page in your browser instead.")
                .setPositiveButton(android.R.string.ok, null)
        }
        fileDialog = dialog.show()
    }

    private fun isAdOrTracker(uri: Uri?): Boolean {
        val host = uri?.host?.lowercase() ?: return false
        val path = uri.path?.lowercase() ?: ""
        if (BLOCKED_HOSTS.any { host == it || host.endsWith(".$it") }) return true
        if ((host.endsWith("youtube.com") || host.endsWith("youtu.be")) &&
            (path.startsWith("/api/stats/ads") || path.startsWith("/pagead/") || path.startsWith("/ptracking"))
        ) {
            return true
        }
        return false
    }

    override fun handleOnDestroy() {
        activity?.runOnUiThread {
            for (t in tabs.values) {
                t.webView?.destroy()
            }
            tabs.clear()
            hostContainer?.let { c ->
                (c.parent as? ViewGroup)?.removeView(c)
            }
            hostContainer = null
        }
        super.handleOnDestroy()
    }

    companion object {
        private const val TAG = "CreelboxExplore"
        private const val DEFAULT_HOME_URL = "https://m.youtube.com/"
        private const val AD_BLOCK_KEY = "ad_block"
        private const val PAGE_ENDED = "The page's process ended"
        /** What a page keeps for its site alone, which `WebStorage` does not list by site. */
        private const val CLEAR_OWN_STORAGE_JS =
            "(function(){try{localStorage.clear()}catch(e){}try{sessionStorage.clear()}catch(e){}})();"
        private val BLOCKED_HOSTS = setOf(
            "doubleclick.net",
            "googlesyndication.com",
            "googleadservices.com",
            "adservice.google.com",
            "google-analytics.com",
            "googletagmanager.com",
            "ads.youtube.com",
            "ad.doubleclick.net",
            "pagead2.googlesyndication.com"
        )
    }
}
