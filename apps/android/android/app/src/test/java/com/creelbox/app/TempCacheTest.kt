package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class TempCacheTest {
    @get:Rule
    val home = TemporaryFolder()

    private val session = DownloadSession()
    private val files by lazy { home.newFolder("files") }
    private val cache by lazy { home.newFolder("cache") }

    private fun put(dir: File, path: String) = File(dir, path).apply { parentFile!!.mkdirs(); writeText("12345") }
    private fun left() = home.root.walkTopDown().filter { it.isFile }.map { it.relativeTo(home.root).invariantSeparatorsPath }.toSet()

    @Test
    fun `clearing keeps yt-dlp updates and the downloads that run`() {
        val kept = listOf("ytdlp-overlay/state.json", "ytdlp-overlay/2026.12.12-76b13e5485f3/yt_dlp/__init__.py", "ytdlp-overlay/staging-x/yt_dlp/__init__.py", "cookies/imported.txt", "staging/runs/video.part")
        kept.forEach { put(files, it) }
        put(files, "staging/paused/video.part")
        put(cache, "a/b.tmp")
        session.begin("runs", "runs-1")
        val temp = TempCache(files, cache, session)
        assertEquals("both downloads and the cache", 15L, temp.bytes())
        temp.clear()
        assertEquals(kept.map { "files/$it" }.toSet(), left())
        assertEquals(5L, temp.bytes())
    }

    @Test
    fun `nothing to clear is no failure`() {
        val temp = TempCache(File(home.root, "none"), File(home.root, "none too"), session)
        assertEquals(0L, temp.bytes())
        temp.clear()
    }

    @Test
    fun `pruneOrphans deletes only unreferenced staging folders (M-254)`() {
        put(files, "staging/keep/a.part")
        put(files, "staging/runs/b.part")
        put(files, "staging/orphan/c.part")
        session.begin("runs", "runs-1")
        val temp = TempCache(files, cache, session)
        val removed = temp.pruneOrphans(setOf("keep"))
        assertEquals(1, removed)
        assertEquals(setOf("files/staging/keep/a.part", "files/staging/runs/b.part"), left())
    }

    @Test
    fun `clear leaves apk update files in cache untouched (M-255)`() {
        put(cache, "tmp/thumb.jpg")
        put(cache, "updates/creelbox.apk")
        val temp = TempCache(files, cache, session)
        temp.clear()
        assertEquals(setOf("cache/updates/creelbox.apk"), left())
    }
}
