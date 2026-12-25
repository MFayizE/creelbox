package com.creelbox.app

import org.junit.Assert.assertTrue
import org.junit.Test
import org.w3c.dom.Element
import java.io.File
import javax.xml.parsers.DocumentBuilderFactory

class ManifestConfigTest {
    private val main = File("src/main")

    @Test
    fun `MainActivity configChanges includes fontScale so text-size changes do not restart the page (M-296)`() {
        val manifest = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(File(main, "AndroidManifest.xml")).documentElement
        val activities = manifest.getElementsByTagName("activity")
        val mainActivity = (0 until activities.length)
            .map { activities.item(it) as Element }
            .first { it.getAttribute("android:name") == ".MainActivity" }
        val configChanges = mainActivity.getAttribute("android:configChanges").split("|").map { it.trim() }.toSet()
        assertTrue("Expected android:configChanges to include fontScale, got: $configChanges", "fontScale" in configChanges)
    }

    @Test
    fun `MainActivity only forwards launch intent on a fresh start (M-296)`() {
        val source = File(main, "java/com/creelbox/app/MainActivity.kt").readText()
        assertTrue(
            "Expected onCreate to guard CreelboxInsetsPlugin.handleIntent(intent) with savedInstanceState == null",
            source.contains("if (savedInstanceState == null)") && source.contains("CreelboxInsetsPlugin.handleIntent(intent)")
        )
    }
}
