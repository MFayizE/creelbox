package com.creelbox.app

import java.io.File

/**
 * What the user may clear: unfinished downloads, also what paused ones kept, and Android's cache folder. The updates
 * of yt-dlp are elsewhere in [filesDir] and stay, also one that is being installed. APK update files in [cacheDir]
 * are also preserved while clearing temporary files.
 */
internal class TempCache(filesDir: File, private val cacheDir: File, private val session: DownloadSession) {
    private val staging = File(filesDir, "staging")

    private fun isProtectedCacheEntry(entry: File): Boolean =
        entry.name == "updates" || (entry.isFile && entry.name.endsWith(".apk", ignoreCase = true))

    fun bytes(): Long = listOf(staging, cacheDir).sumOf { dir ->
        dir.walkBottomUp().filter { it.isFile && !(dir == cacheDir && isProtectedCacheEntry(it)) }.sumOf { it.length() }
    }

    /** Leaves the folders of downloads that run and any APK update files in [cacheDir]. */
    fun clear() {
        staging.listFiles()?.forEach { dir -> session.whenIdle(dir.name) { dir.deleteRecursively() } }
        cacheDir.listFiles()?.forEach { entry ->
            if (!isProtectedCacheEntry(entry)) entry.deleteRecursively()
        }
    }

    /** Deletes staging folders that neither run nor appear in [keepJobIds]. Returns the count removed. */
    fun pruneOrphans(keepJobIds: Set<String>): Int {
        val entries = staging.listFiles() ?: return 0
        var removed = 0
        for (dir in entries) {
            if (dir.name in keepJobIds) continue
            session.whenIdle(dir.name) {
                if (dir.deleteRecursively()) removed += 1
            }
        }
        return removed
    }
}
