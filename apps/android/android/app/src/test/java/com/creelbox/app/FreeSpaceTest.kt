package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class FreeSpaceTest {
    @get:Rule
    val temp = TemporaryFolder()

    private val mib = 1024L * 1024L

    @Test
    fun `staging requirement uses 2x expected size plus margin minus staged bytes`() {
        val margin = FreeSpace.SAFETY_MARGIN_BYTES
        assertEquals(200L * mib + margin, FreeSpace.stagingRequiredBytes(100L * mib, 0L))
        assertEquals(110L * mib + margin, FreeSpace.stagingRequiredBytes(100L * mib, 90L * mib))
        assertEquals(margin, FreeSpace.stagingRequiredBytes(100L * mib, 250L * mib))
    }

    @Test
    fun `unknown expected size uses minimum free space floor`() {
        assertEquals(FreeSpace.MIN_UNKNOWN_FREE_BYTES, FreeSpace.stagingRequiredBytes(null, 0L))
        assertEquals(FreeSpace.MIN_UNKNOWN_FREE_BYTES, FreeSpace.stagingRequiredBytes(0L, 50L * mib))
        assertFalse(FreeSpace.hasEnoughSpace(100L * mib, FreeSpace.MIN_UNKNOWN_FREE_BYTES))
        assertTrue(FreeSpace.hasEnoughSpace(FreeSpace.MIN_UNKNOWN_FREE_BYTES, FreeSpace.MIN_UNKNOWN_FREE_BYTES))
    }

    @Test
    fun `target save check requires output size plus margin and allows unknown SAF space`() {
        val margin = FreeSpace.SAFETY_MARGIN_BYTES
        val checkLow = FreeSpace.checkPreSaveSpace(50L * mib, 100L * mib)
        assertFalse(checkLow.ok)
        assertEquals(100L * mib + margin, checkLow.requiredBytes)

        val checkOk = FreeSpace.checkPreSaveSpace(150L * mib, 100L * mib)
        assertTrue(checkOk.ok)

        val checkUnknown = FreeSpace.checkPreSaveSpace(null, 100L * mib)
        assertTrue(checkUnknown.ok)
    }

    @Test
    fun `pre-download check counts existing files in staging directory`() {
        val dir = temp.newFolder("job-1")
        File(dir, "track_video.mp4.part").writeBytes(ByteArray(1024))
        assertEquals(1024L, FreeSpace.directoryBytes(dir))
        val needed = FreeSpace.stagingRequiredBytes(2048L, 1024L)
        assertFalse(FreeSpace.checkPreDownloadSpace(dir, needed - 1L, 2048L).ok)
        assertTrue(FreeSpace.checkPreDownloadSpace(dir, needed, 2048L).ok)
    }

    @Test
    fun `resumable failures keep partial data and non-resumable failures delete it`() {
        assertTrue(FreeSpace.keepsPartialOnFailure("ytdlp", "Connection reset by peer"))
        assertTrue(FreeSpace.keepsPartialOnFailure("ytdlp", "HTTP Error 429: Too Many Requests"))
        assertTrue(FreeSpace.keepsPartialOnFailure("outOfDiskSpace", "Not enough free space on this phone."))
        assertTrue(FreeSpace.keepsPartialOnFailure("low_storage", "Low storage"))
        assertTrue(FreeSpace.keepsPartialOnFailure("timeout", "Download timed out"))
        assertTrue(FreeSpace.keepsPartialOnFailure("paused", "Paused"))

        assertFalse(FreeSpace.keepsPartialOnFailure("cancelled", "Download cancelled"))
        assertFalse(FreeSpace.keepsPartialOnFailure("invalid_item", "Invalid item"))
        assertFalse(FreeSpace.keepsPartialOnFailure("item_changed", "Item changed"))
        assertFalse(FreeSpace.keepsPartialOnFailure("blocked_link", "Blocked"))
        assertFalse(FreeSpace.keepsPartialOnFailure("storage_permission", "Denied"))
        assertFalse(FreeSpace.keepsPartialOnFailure("no_output", "No output"))
        assertFalse(FreeSpace.keepsPartialOnFailure("ytdlp", "ERROR: Unsupported URL: https://example.com"))
        assertFalse(FreeSpace.keepsPartialOnFailure("ytdlp", "ERROR: This video is DRM protected"))
        assertFalse(FreeSpace.keepsPartialOnFailure("ytdlp", "ERROR: Video unavailable"))
        assertFalse(FreeSpace.keepsPartialOnFailure("ytdlp", "ERROR: HTTP Error 404: Not Found"))
        assertFalse(FreeSpace.keepsPartialOnFailure("ytdlp", "ERROR: Private video"))
        assertFalse(FreeSpace.keepsPartialOnFailure("ytdlp", "ERROR: The uploader has not made this video available in your country"))
        assertFalse(FreeSpace.keepsPartialOnFailure("ytdlp", "ERROR: Sign in to confirm your age"))
    }

    @Test
    fun `deleteStagingDir only removes direct children inside stagingRoot`() {
        val root = temp.newFolder("staging")
        val jobDir = File(root, DownloadSession.folderOf("job-1")).apply { mkdirs() }
        File(jobDir, "track_video.mp4.part").writeText("partial")
        assertTrue(FreeSpace.deleteStagingDir(root, "job-1"))
        assertFalse(jobDir.exists())
        // Missing dir is a clean no-op
        assertTrue(FreeSpace.deleteStagingDir(root, "missing"))
    }

    @Test
    fun `deleteMuxInputsAfterSuccess removes raw tracks only when merged output is non-empty`() {
        val staging = temp.newFolder("mux-job")
        val video = File(staging, "track_video.mp4").apply { writeText("video") }
        val audio = File(staging, "track_audio.m4a").apply { writeText("audio") }
        val emptyMerged = File(staging, "merged.mp4").apply { writeBytes(ByteArray(0)) }

        assertFalse(FreeSpace.deleteMuxInputsAfterSuccess(staging, listOf(video, audio), emptyMerged))
        assertTrue(video.exists())
        assertTrue(audio.exists())

        emptyMerged.writeText("merged-output")
        assertTrue(FreeSpace.deleteMuxInputsAfterSuccess(staging, listOf(video, audio), emptyMerged))
        assertFalse(video.exists())
        assertFalse(audio.exists())
        assertTrue(emptyMerged.exists())
    }
}
