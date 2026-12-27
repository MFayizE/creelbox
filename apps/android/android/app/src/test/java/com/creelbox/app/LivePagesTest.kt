package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class LivePagesTest {
    private val main = File("src/main/java/com/creelbox/app")

    @Test
    fun `the pages used longest ago are put away, never the one on screen`() {
        val lastUsed = mapOf("a" to 1, "b" to 5, "c" to 2, "d" to 4, "e" to 3, "f" to 6)
        assertEquals(listOf("a", "c"), LivePages.toPutAway(lastUsed, activeId = "f", max = 4))
        assertEquals(listOf("c", "e"), LivePages.toPutAway(lastUsed, activeId = "a", max = 4))
    }

    @Test
    fun `few pages all stay`() {
        assertEquals(emptyList<String>(), LivePages.toPutAway(mapOf("a" to 1, "b" to 2), activeId = "b", max = 4))
        assertEquals(emptyList<String>(), LivePages.toPutAway(emptyMap(), activeId = "b"))
    }

    @Test
    fun `the app starts its page again once, not in a loop`() {
        assertTrue(LivePages.mayRestart(lastRestartMs = null, nowMs = 5))
        assertFalse(LivePages.mayRestart(lastRestartMs = 1_000, nowMs = 1_000 + LivePages.RESTART_PAUSE_MS - 1))
        assertTrue(LivePages.mayRestart(lastRestartMs = 1_000, nowMs = 1_000 + LivePages.RESTART_PAUSE_MS))
    }

    /** Unanswered, Android ends the whole app, and the running download with it. */
    @Test
    fun `both kinds of page answer when their process ends`() {
        for (name in listOf("MainActivity.kt", "CreelboxExplorePlugin.kt")) {
            assertTrue(name, File(main, name).readText().contains("override fun onRenderProcessGone("))
        }
    }
}
