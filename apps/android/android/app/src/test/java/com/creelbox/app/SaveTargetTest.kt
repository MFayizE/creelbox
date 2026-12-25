package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.nio.file.Files

class SaveTargetTest {

    @Test
    fun `uniqueFile returns original name when free and numbers collisions (M-080)`() {
        val dir = Files.createTempDirectory("save-target-test").toFile()
        try {
            val first = SaveTarget.uniqueFile(dir, "video.mp4")
            assertEquals("video.mp4", first.name)
            first.writeText("first")

            val second = SaveTarget.uniqueFile(dir, "video.mp4")
            assertEquals("video (2).mp4", second.name)
            second.writeText("second")

            val third = SaveTarget.uniqueFile(dir, "video.mp4")
            assertEquals("video (3).mp4", third.name)
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun `copyFileSafely cleans up newly created target on failure without touching existing files (M-253)`() {
        val dir = Files.createTempDirectory("save-target-copy").toFile()
        try {
            val existing = File(dir, "video.mp4").apply { writeText("keep me") }
            val unique = SaveTarget.uniqueFile(dir, "video.mp4")
            val missingSource = File(dir, "does-not-exist.mp4")

            var threw = false
            try {
                SaveTarget.copyFileSafely(missingSource, unique)
            } catch (_: Exception) {
                threw = true
            }

            assertTrue(threw)
            assertFalse("partial target created by failed run must be deleted", unique.exists())
            assertTrue("existing user file must remain untouched", existing.exists())
            assertEquals("keep me", existing.readText())
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun `copyFileSafely copies bytes intact on success (M-016)`() {
        val dir = Files.createTempDirectory("save-target-ok").toFile()
        try {
            val source = File(dir, "source.mkv").apply { writeBytes(byteArrayOf(1, 2, 3, 4, 5)) }
            val target = File(dir, "out.mkv")
            SaveTarget.copyFileSafely(source, target)
            assertTrue(target.exists())
            assertTrue(source.readBytes().contentEquals(target.readBytes()))
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun `mimeTypeFor maps uncommon media containers accurately (M-259)`() {
        assertEquals("video/x-matroska", SaveTarget.mimeTypeFor("clip.mkv", "video/mp4"))
        assertEquals("video/webm", SaveTarget.mimeTypeFor("clip.webm", "video/mp4"))
        assertEquals("audio/opus", SaveTarget.mimeTypeFor("song.opus", "audio/mp4"))
        assertEquals("audio/flac", SaveTarget.mimeTypeFor("song.flac", "audio/mp4"))
        assertEquals("audio/mpeg", SaveTarget.mimeTypeFor("song.mp3", "audio/mp4"))
        assertEquals("text/vtt", SaveTarget.mimeTypeFor("subs.vtt", "application/octet-stream"))
        assertEquals("video/mp4", SaveTarget.mimeTypeFor("clip.unknown", "video/mp4"))
    }

    @Test
    fun `matchFolderName prefers exact match then case-insensitive match (M-260)`() {
        assertEquals("Podcasts", SaveTarget.matchFolderName(listOf("Music", "Podcasts", "podcasts"), "Podcasts"))
        assertEquals("Podcasts", SaveTarget.matchFolderName(listOf("Music", "Podcasts"), "podcasts"))
        assertNull(SaveTarget.matchFolderName(listOf("Music", "Videos"), "podcasts"))
    }
}
