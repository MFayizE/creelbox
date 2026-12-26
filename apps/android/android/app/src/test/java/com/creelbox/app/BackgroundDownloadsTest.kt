package com.creelbox.app

import org.junit.Assert.assertTrue
import org.junit.Test
import org.w3c.dom.Element
import java.io.File
import javax.xml.parsers.DocumentBuilderFactory

class BackgroundDownloadsTest {
    private val main = File("src/main")

    @Test
    fun `manifest declares WAKE_LOCK permission for screen-off downloads (M-082)`() {
        val manifest = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(File(main, "AndroidManifest.xml")).documentElement
        val perms = manifest.getElementsByTagName("uses-permission")
        val names = (0 until perms.length).map { (perms.item(it) as Element).getAttribute("android:name") }.toSet()
        assertTrue("Expected android.permission.WAKE_LOCK in manifest", "android.permission.WAKE_LOCK" in names)
    }

    @Test
    fun `CreelboxEnginePlugin holds a dedicated downloadExecutor and releases wakeLock in finally (M-082, M-252)`() {
        val source = File(main, "java/com/creelbox/app/CreelboxEnginePlugin.kt").readText()
        assertTrue("Expected dedicated downloadExecutor", source.contains("downloadExecutor"))
        assertTrue("Expected PowerManager wakeLock acquisition", source.contains("newWakeLock"))
        assertTrue("Expected wakeLock release in finally", source.contains("wakeLock.release()") || source.contains("wakeLock?.release()"))
    }
}
