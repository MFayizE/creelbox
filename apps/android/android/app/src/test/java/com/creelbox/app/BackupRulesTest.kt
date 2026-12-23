package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.w3c.dom.Element
import java.io.File
import javax.xml.parsers.DocumentBuilderFactory

/** Logins stay on the phone: they are in no backup, and do not move to a new phone. */
class BackupRulesTest {
    private val main = File("src/main")
    private val secrets = setOf(
        // What the user imported.
        "file" to "cookies/",
        // Sites the user signed in to in Explore. Newer WebViews have a folder per profile.
        "root" to "app_webview/Cookies",
        "root" to "app_webview/Cookies-journal",
        "root" to "app_webview/Cookies-wal",
        "root" to "app_webview/Cookies-shm",
        "root" to "app_webview/Default/Cookies",
        "root" to "app_webview/Default/Cookies-journal",
        "root" to "app_webview/Default/Cookies-wal",
        "root" to "app_webview/Default/Cookies-shm"
    )

    private fun read(file: File) = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(file).documentElement
    private fun Element.all(tag: String) = getElementsByTagName(tag).let { found -> (0 until found.length).map { found.item(it) as Element } }
    private fun Element.excluded() = all("exclude").map { it.getAttribute("domain") to it.getAttribute("path") }.toSet()

    private fun rules(attribute: String): Element {
        val name = read(File(main, "AndroidManifest.xml")).all("application").single().getAttribute("android:$attribute")
        assertTrue("the manifest names no $attribute", name.startsWith("@xml/"))
        return read(File(main, "res/xml/${name.removePrefix("@xml/")}.xml"))
    }

    @Test
    fun `backups up to Android 11 hold no login`() {
        val rules = rules("fullBackupContent")
        assertEquals("full-backup-content", rules.tagName)
        assertEquals(secrets, rules.excluded())
        assertEquals("an include would leave out everything else", emptyList<Element>(), rules.all("include"))
    }

    @Test
    fun `backups and moves to a new phone from Android 12 on hold no login`() {
        val rules = rules("dataExtractionRules")
        assertEquals("data-extraction-rules", rules.tagName)
        for (way in listOf("cloud-backup", "device-transfer")) {
            val part = rules.all(way).single()
            assertEquals(way, secrets, part.excluded())
            assertEquals("an include would leave out everything else", emptyList<Element>(), part.all("include"))
        }
    }

    @Test
    fun `imported cookies are where the rules say`() {
        val plugin = File(main, "java/com/creelbox/app/CreelboxEnginePlugin.kt").readText()
        assertTrue(plugin.contains("File(context.filesDir, \"cookies\")"))
        assertTrue("Android never backs this one up", plugin.contains("File(context.noBackupFilesDir, \"run-cookies\")"))
    }
}
