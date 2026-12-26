package com.creelbox.app

import java.net.URI

/** Pure URL-scheme allowlist for Android Explore WebView navigation (IMP-046 / M-272). */
internal object ExploreUrlPolicy {
    private val ALLOWED_SCHEMES = setOf("http", "https")

    fun isAllowedScheme(rawUrl: String): Boolean {
        val uri = try {
            URI(rawUrl.trim())
        } catch (_: Exception) {
            return false
        }
        val scheme = uri.scheme?.lowercase() ?: return false
        return scheme in ALLOWED_SCHEMES && !uri.host.isNullOrBlank()
    }
}
