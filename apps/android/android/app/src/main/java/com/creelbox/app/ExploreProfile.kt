package com.creelbox.app

import android.webkit.CookieManager
import android.webkit.WebStorage
import android.webkit.WebView
import androidx.webkit.ProfileStore
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

/**
 * Isolates Explore's WebView cookies and storage in a dedicated WebView profile
 * when MULTI_PROFILE is supported, falling back to the default profile otherwise (M-077).
 */
internal object ExploreProfile {
    const val NAME = "explore"

    fun selectProfileName(multiProfileSupported: Boolean): String? =
        if (multiProfileSupported) NAME else null

    fun <T> resolveCookieManager(
        multiProfileSupported: Boolean,
        profileCookieManager: () -> T,
        defaultCookieManager: () -> T
    ): T = if (multiProfileSupported) profileCookieManager() else defaultCookieManager()

    fun <T> resolveWebStorage(
        multiProfileSupported: Boolean,
        profileWebStorage: () -> T,
        defaultWebStorage: () -> T
    ): T = if (multiProfileSupported) profileWebStorage() else defaultWebStorage()

    private fun isMultiProfileSupported(): Boolean =
        WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)

    fun applyTo(webView: WebView) {
        val profileName = selectProfileName(isMultiProfileSupported()) ?: return
        WebViewCompat.setProfile(webView, profileName)
    }

    @Volatile
    private var exploreCookies: CookieManager? = null

    /**
     * Explore's cookies, for any thread. Downloads and link checks ask from their own threads, but WebView hands out
     * a profile on the main thread only. What it hands out works everywhere.
     */
    fun cookieManager(): CookieManager = exploreCookies ?: MainThread.ofApp.call {
        resolveCookieManager(
            multiProfileSupported = isMultiProfileSupported(),
            profileCookieManager = { ProfileStore.getInstance().getOrCreateProfile(NAME).cookieManager },
            defaultCookieManager = { CookieManager.getInstance() }
        )
    }.also { exploreCookies = it }

    /** Only for the main thread. */
    fun webStorage(): WebStorage = resolveWebStorage(
        multiProfileSupported = isMultiProfileSupported(),
        profileWebStorage = { ProfileStore.getInstance().getOrCreateProfile(NAME).webStorage },
        defaultWebStorage = { WebStorage.getInstance() }
    )

    /**
     * Forgets what sites stored. Only a store that belongs to Explore alone may be cleared whole: an old WebView has
     * no profiles, and there the app's own page keeps the queue, the settings and the profiles in the same store.
     */
    fun clearSiteData(appUrl: String) {
        val storage = webStorage()
        if (isMultiProfileSupported()) {
            storage.deleteAllData()
            return
        }
        storage.getOrigins { stored ->
            foreignOrigins(stored.orEmpty().keys.filterIsInstance<String>(), appUrl).forEach(storage::deleteOrigin)
        }
    }

    /** True when sites and the app's own page share one store. */
    fun sharesStore(): Boolean = !isMultiProfileSupported()

    fun foreignOrigins(stored: Collection<String>, appUrl: String): List<String> {
        val own = originOf(appUrl) ?: return emptyList()
        return stored.filter { originOf(it) != own }
    }

    private val ORIGIN = Regex("^(https?)://([^/?#]+)", RegexOption.IGNORE_CASE)

    private fun originOf(url: String): String? = ORIGIN.find(url.trim())?.let { found ->
        val scheme = found.groupValues[1].lowercase()
        "$scheme://" + found.groupValues[2].lowercase().removeSuffix(if (scheme == "https") ":443" else ":80")
    }
}
