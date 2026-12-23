package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class DownloadJournalTest {
    @get:Rule
    val folder = TemporaryFolder()

    private var now = 1_000_000_000_000L
    private val dir by lazy { File(folder.root, "download-results") }
    private fun journal(maxEntries: Int = 200) = DownloadJournal(dir, maxEntries = maxEntries, maxAgeMs = 1_000L, clock = { now })

    @Test
    fun `a result survives until it is acknowledged`() {
        assertTrue(journal().record("one", """{"jobId":"one"}"""))
        assertEquals("a new process reads it", listOf("""{"jobId":"one"}"""), journal().pending())
        assertEquals("reading does not remove it", 1, journal().pending().size)
        journal().ack("one")
        assertEquals(emptyList<String>(), journal().pending())
    }

    @Test
    fun `results come back oldest first, and an ack removes only its own`() {
        listOf("b", "a", "c").forEach { now += 10; journal().record(it, it) }
        assertEquals(listOf("b", "a", "c"), journal().pending())
        journal().ack("a")
        journal().ack("unknown")
        assertEquals(listOf("b", "c"), journal().pending())
    }

    @Test
    fun `runs of one job do not touch each other's result`() {
        journal().record("r2", "newer")
        now += 10
        journal().record("r1", "older, but written late")
        assertEquals(listOf("newer", "older, but written late"), journal().pending())
        journal().ack("r1")
        assertEquals(listOf("newer"), journal().pending())
    }

    @Test
    fun `a result goes by its run, and by its job if the run has no name`() {
        assertEquals("r1", DownloadJournal.keyOf(" r1 ", "job"))
        for (none in listOf(null, "", "  ")) assertEquals("job", DownloadJournal.keyOf(none, " job"))
        assertEquals(null, DownloadJournal.keyOf("", " "))
    }

    @Test
    fun `ids cannot leave the folder or collide`() {
        val ids = listOf("../../evil", "a/b", "a_b", "a:b", "..", "Ü ñ")
        ids.forEach { now += 10; assertTrue(journal().record(it, it)) }
        assertEquals(ids, journal().pending())
        assertEquals(listOf("download-results"), folder.root.list()?.toList())
        ids.forEach { journal().ack(it) }
        assertEquals(emptyList<String>(), journal().pending())
    }

    @Test
    fun `old results expire`() {
        journal().record("old", "old")
        now += 900
        journal().record("fresh", "fresh")
        now += 200
        assertEquals(listOf("fresh"), journal().pending())
        assertEquals(1, dir.list()?.size)
    }

    @Test
    fun `only the newest results are kept`() {
        (1..5).forEach { now += 10; journal(maxEntries = 3).record("$it", "$it") }
        assertEquals(listOf("3", "4", "5"), journal(maxEntries = 3).pending())
        assertEquals(3, dir.list()?.size)
    }

    @Test
    fun `a write that was cut off is never read as a result`() {
        journal().record("one", "one")
        File(dir, "two.json.tmp").apply { writeText("""{"jobId":"tw"""); setLastModified(now) }
        assertEquals(listOf("one"), journal().pending())
        now += 2_000
        journal().pending()
        assertEquals("and is cleaned up", 0, dir.list()?.size)
    }

    @Test
    fun `a folder that cannot be written is reported, not thrown`() {
        dir.writeText("a file is in the way")
        assertEquals(false, journal().record("one", "one"))
        assertEquals(emptyList<String>(), journal().pending())
        journal().ack("one")
    }
}
