package com.creelbox.app

import java.net.URI

/** Pure verification and redaction helpers for Android APK updates and diagnostics (IMP-045). */
internal object UpdateCheck {
    const val MAX_APK_BYTES = 200L * 1024L * 1024L

    private val ALLOWED_HOSTS = setOf(
        "github.com",
        "objects.githubusercontent.com",
        "release-assets.githubusercontent.com",
        "github-releases.githubusercontent.com"
    )

    private val URL_QUERY_OR_FRAGMENT = Regex("""(https?://[^\s?#]+)[?#][^\s]*""")

    /** Accepts only HTTPS URLs hosted on GitHub's exact release hosts. */
    fun isAllowedUpdateUrl(rawUrl: String): Boolean {
        val uri = try {
            URI(rawUrl.trim())
        } catch (_: Exception) {
            return false
        }
        val scheme = uri.scheme?.lowercase() ?: return false
        val host = uri.host?.lowercase() ?: return false
        return scheme == "https" && host in ALLOWED_HOSTS
    }

    /** Verifies package identity, strictly higher versionCode, and matching signer fingerprints. */
    fun isAcceptableApkInfo(
        expectedPackage: String,
        apkPackage: String?,
        installedVersionCode: Long,
        apkVersionCode: Long,
        installedSigners: Set<String>,
        apkSigners: Set<String>
    ): Boolean {
        if (apkPackage != expectedPackage) return false
        if (apkVersionCode <= installedVersionCode) return false
        if (installedSigners.isEmpty() || apkSigners.isEmpty()) return false
        return installedSigners == apkSigners
    }

    /** Strips URL query strings and fragments so signed/tokenized links are not written to diagnostics. */
    fun redactDiagnosticText(text: String): String =
        URL_QUERY_OR_FRAGMENT.replace(text) { it.groupValues[1] }

    /** Returns only the host component of [rawUrl] for safe log lines. */
    fun hostOnly(rawUrl: String): String = try {
        URI(rawUrl.trim()).host ?: "(invalid-url)"
    } catch (_: Exception) {
        "(invalid-url)"
    }
}
