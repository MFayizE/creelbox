package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class UpdateCheckTest {
    @Test
    fun `isAllowedUpdateUrl allows only HTTPS GitHub release hosts and rejects spoofing (M-046)`() {
        assertTrue(UpdateCheck.isAllowedUpdateUrl("https://github.com/MFayizE/creelbox/releases/download/v1.0.0/app.apk"))
        assertTrue(UpdateCheck.isAllowedUpdateUrl("https://objects.githubusercontent.com/github-production-release-asset/123"))
        assertTrue(UpdateCheck.isAllowedUpdateUrl("https://release-assets.githubusercontent.com/file.apk"))
        assertFalse(UpdateCheck.isAllowedUpdateUrl("http://github.com/MFayizE/creelbox/releases/download/v1.0.0/app.apk"))
        assertFalse(UpdateCheck.isAllowedUpdateUrl("https://github.com.example.org/MFayizE/creelbox/releases/download/v1.0.0/app.apk"))
        assertFalse(UpdateCheck.isAllowedUpdateUrl("https://evil.example/app.apk"))
        assertFalse(UpdateCheck.isAllowedUpdateUrl("not-a-url"))
    }

    @Test
    fun `isAcceptableApkInfo rejects wrong package, wrong signer, and non-higher version (M-046)`() {
        val signer = setOf("AA:BB:CC")
        assertTrue(UpdateCheck.isAcceptableApkInfo("com.creelbox.app", "com.creelbox.app", 10L, 11L, signer, signer))
        assertFalse(UpdateCheck.isAcceptableApkInfo("com.creelbox.app", "com.other.app", 10L, 11L, signer, signer))
        assertFalse(UpdateCheck.isAcceptableApkInfo("com.creelbox.app", "com.creelbox.app", 10L, 10L, signer, signer))
        assertFalse(UpdateCheck.isAcceptableApkInfo("com.creelbox.app", "com.creelbox.app", 10L, 9L, signer, signer))
        assertFalse(UpdateCheck.isAcceptableApkInfo("com.creelbox.app", "com.creelbox.app", 10L, 11L, signer, setOf("DD:EE:FF")))
        assertFalse(UpdateCheck.isAcceptableApkInfo("com.creelbox.app", "com.creelbox.app", 10L, 11L, emptySet(), signer))
    }

    @Test
    fun `redactDiagnosticText strips URL queries and fragments and hostOnly keeps host (M-249)`() {
        val input = "probe failed for https://example.com/watch?v=1&token=SECRET#frag ok"
        val cleaned = UpdateCheck.redactDiagnosticText(input)
        assertFalse(cleaned.contains("SECRET"))
        assertFalse(cleaned.contains("token="))
        assertFalse(cleaned.contains("#frag"))
        assertTrue(cleaned.contains("https://example.com/watch"))
        assertEquals("example.com", UpdateCheck.hostOnly("https://example.com/watch?token=SECRET"))
    }

    @Test
    fun `file_paths restricts shared folders and release build avoids debug signing fallback (M-247)`() {
        val filePaths = File("src/main/res/xml/file_paths.xml").readText()
        assertFalse("file_paths.xml must not share root path=\".\"", filePaths.contains("path=\".\""))
        assertTrue(filePaths.contains("Download/Creelbox"))
        assertTrue(filePaths.contains("updates/"))

        val gradle = File("build.gradle").readText()
        assertFalse("release build must not fall back to signingConfigs.debug", gradle.contains("signingConfigs.debug"))
    }

    @Test
    fun `the new version is loaded by one call at a time`() {
        val plugin = File("src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt").readText()
        val install = plugin.substringAfter("fun installApkFromUrl(").substringBefore("@PluginMethod")
        assertTrue("two calls would write into one file", install.contains("apkLoading.compareAndSet(false, true)"))
        assertTrue("a failure must allow the next try", install.substringAfter("finally").contains("apkLoading.set(false)"))
    }
}
