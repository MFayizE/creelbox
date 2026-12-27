package com.creelbox.app

import com.creelbox.app.DownloadNotices.Kind
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class DownloadNoticesTest {
    private fun kindOf(ok: Boolean = false, code: String = "", wifi: Boolean = false, connected: Boolean = true) =
        DownloadNotices.kindOf(ok, code, stoppedForWifi = wifi, connected = connected)

    @Test
    fun `one download is named, more are counted`() {
        val notices = DownloadNotices()
        with(notices.add(Kind.SAVED, "Harbour Lights", "Downloads/Creelbox/a.mp4")) {
            assertEquals("Saved: Harbour Lights", title)
            assertEquals("Downloads/Creelbox/a.mp4", text)
        }
        with(notices.add(Kind.SAVED, "Night Fishing", "Downloads/Creelbox/b.mp4")) {
            assertEquals("2 downloads saved", title)
            assertEquals("Night Fishing", text)
        }
        assertEquals("Download failed: Kelp Forests", notices.add(Kind.FAILED, "Kelp Forests", "").title)
        assertEquals("2 downloads failed", notices.add(Kind.FAILED, "Mending Nets", "").title)
        notices.seen()
        assertEquals("Saved: Third", notices.add(Kind.SAVED, "Third", "").title)
    }

    @Test
    fun `a failure is told, a stop by the user is not`() {
        assertEquals(Kind.SAVED, kindOf(ok = true))
        assertEquals(Kind.FAILED, kindOf(code = "ytdlp"))
        assertEquals(Kind.FAILED, kindOf(code = "low_storage"))
        for (code in listOf("cancelled", "paused", "timeout", "multi_item")) assertNull(code, kindOf(code = code))
    }

    @Test
    fun `a download that waits for a connection has not failed`() {
        assertEquals(Kind.WAITING, kindOf(code = "paused", wifi = true))
        assertEquals(Kind.WAITING, kindOf(code = "ytdlp", connected = false))
        assertNull("the user cancelled it meanwhile", kindOf(code = "cancelled", wifi = true, connected = false))
    }

    @Test
    fun `the service rings once for each kind and not for each file`() {
        val service = File("src/main/java/com/creelbox/app/CreelboxDownloadService.kt").readText()
        val notify = service.substringAfter("fun notifyEnded(").substringBefore("\n        }\n")
        assertTrue(notify.contains(".setOnlyAlertOnce(true)"))
    }
}
