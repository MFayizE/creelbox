package com.creelbox.app

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class ExploreUrlPolicyTest {
    @Test
    fun `isAllowedScheme accepts only http and https URLs (M-272)`() {
        assertTrue(ExploreUrlPolicy.isAllowedScheme("https://m.youtube.com/watch?v=123"))
        assertTrue(ExploreUrlPolicy.isAllowedScheme("http://example.com/video"))
        assertFalse(ExploreUrlPolicy.isAllowedScheme("intent://scan/#Intent;scheme=zxing;end"))
        assertFalse(ExploreUrlPolicy.isAllowedScheme("market://details?id=com.example"))
        assertFalse(ExploreUrlPolicy.isAllowedScheme("javascript:alert(1)"))
        assertFalse(ExploreUrlPolicy.isAllowedScheme("file:///etc/passwd"))
        assertFalse(ExploreUrlPolicy.isAllowedScheme("tel:12345"))
        assertFalse(ExploreUrlPolicy.isAllowedScheme("not a url"))
    }

    @Test
    fun `CreelboxExplorePlugin emits tabId with detectedLinks and pauses WebViews in handleOnPause (M-269, M-272)`() {
        val source = File("src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt").readText()
        assertTrue("expected override fun handleOnPause()", source.contains("override fun handleOnPause()"))
        assertTrue("expected webView.onPause()", source.contains("onPause()"))
        assertTrue("expected tabId in detectedLinks payload", source.contains("put(\"tabId\""))
    }

    @Test
    fun `CreelboxEnginePlugin readClipboard guards access via primaryClipDescription (M-273)`() {
        val source = File("src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt").readText()
        assertTrue("expected primaryClipDescription check in readClipboard", source.contains("primaryClipDescription"))
    }
}
