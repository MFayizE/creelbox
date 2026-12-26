package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class FinishOrderTest {

    @Test
    fun `runs save media, save subtitles, then cleanup staging in exact order (M-016)`() {
        val log = mutableListOf<String>()
        FinishOrder.run(
            saveMedia = { log.add("saveMedia") },
            saveSubtitles = { log.add("saveSubtitles") },
            cleanupStaging = { log.add("cleanupStaging") }
        )
        assertEquals(listOf("saveMedia", "saveSubtitles", "cleanupStaging"), log)
    }

    @Test
    fun `preserves staging directory when saving media fails (M-258)`() {
        val log = mutableListOf<String>()
        var cleaned = false
        var threw = false
        try {
            FinishOrder.run(
                saveMedia = {
                    log.add("saveMedia")
                    throw IllegalStateException("folder gone")
                },
                saveSubtitles = { log.add("saveSubtitles") },
                cleanupStaging = {
                    cleaned = true
                    log.add("cleanupStaging")
                }
            )
        } catch (_: IllegalStateException) {
            threw = true
        }
        assertTrue(threw)
        assertFalse("staging must stay intact when saveMedia fails", cleaned)
        assertEquals(listOf("saveMedia"), log)
    }

    @Test
    fun `CreelboxEnginePlugin delegates download finalization to FinishOrder`() {
        val pluginFile = java.io.File("src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt")
        val source = pluginFile.readText()
        assertTrue("CreelboxEnginePlugin must delegate save/subtitle/cleanup ordering to FinishOrder.run", source.contains("FinishOrder.run("))
        assertTrue("FinishOrder.run must guard cleanupStaging flag", source.contains("stagingReadyForCleanup = true"))
    }
}
