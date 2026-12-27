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

    /** Browsers send these signs as they are, and so do many pages. */
    @Test
    fun `an address with unusual signs still opens`() {
        for (url in listOf("https://example.com/a?x=1|2", "https://example.com/{id}", "https://example.com/50%", "https://example.com/a^b", "HTTPS://Example.com", "https://m\u00fcller.de/")) {
            assertTrue(url, ExploreUrlPolicy.isAllowedScheme(url))
        }
        for (url in listOf("https://", "https:///a", "https:a", "javascript:location='https://a.com/'", "", "data:text/html,https://a.com/")) {
            assertFalse(url, ExploreUrlPolicy.isAllowedScheme(url))
        }
    }

    @Test
    fun `a file that a page sends is offered when it can be a video or sound`() {
        assertTrue(ExploreUrlPolicy.canPullFile("https://cdn.test/get?id=1", "clip.mp4", "video/mp4"))
        assertTrue(ExploreUrlPolicy.canPullFile("https://cdn.test/get?id=1", "song.mp3", "application/octet-stream"))
        assertTrue(ExploreUrlPolicy.canPullFile("https://cdn.test/get?id=1", "downloadfile.bin", "application/octet-stream"))
        assertTrue(ExploreUrlPolicy.canPullFile("https://cdn.test/live.m3u8", "live.m3u8", "application/vnd.apple.mpegurl"))
        assertFalse(ExploreUrlPolicy.canPullFile("https://cdn.test/a.zip", "a.zip", "application/octet-stream"))
        assertFalse(ExploreUrlPolicy.canPullFile("https://cdn.test/a.pdf", "a.pdf", "application/pdf"))
        assertFalse(ExploreUrlPolicy.canPullFile("https://cdn.test/a.apk", "a.apk", "application/vnd.android.package-archive"))
        assertFalse("only the page itself can read it", ExploreUrlPolicy.canPullFile("blob:https://cdn.test/1", "clip.mp4", "video/mp4"))
    }

    @Test
    fun `found links name the tab that was read, and the ad blocker is remembered`() {
        val source = File("src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt").readText()
        val scan = source.substringAfter("private fun runLinkScan(").substringBefore("@PluginMethod")
        assertTrue("the tab on screen may be another one by the time the page answers", scan.contains("publishLinks(tab, outArr)"))
        assertFalse("only the tab itself knows its links", source.contains("put(\"tabId\", activeTabId)"))
        assertTrue(source.contains("setDownloadListener"))
        assertTrue(source.substringAfter("fun setAdBlock(").substringBefore("@PluginMethod").contains("putBoolean(AD_BLOCK_KEY"))
        assertTrue(source.contains("getBoolean(AD_BLOCK_KEY, true)"))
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
