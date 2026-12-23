package com.creelbox.app

import java.io.File

/**
 * What the user may clear: unfinished downloads, also what paused ones kept, and Android's cache folder. The updates
 * of yt-dlp are elsewhere in [filesDir] and stay, also one that is being installed.
 */
internal class TempCache(filesDir: File, private val cacheDir: File, private val session: DownloadSession) {
    private val staging = File(filesDir, "staging")

    fun bytes(): Long = listOf(staging, cacheDir).sumOf { dir -> dir.walkBottomUp().filter { it.isFile }.sumOf { it.length() } }

    /** Leaves the folders of downloads that run. */
    fun clear() {
        staging.listFiles()?.forEach { dir -> session.whenIdle(dir.name) { dir.deleteRecursively() } }
        cacheDir.listFiles()?.forEach { it.deleteRecursively() }
    }
}
