package com.creelbox.app

import java.io.File

/**
 * Pure, framework-free storage and partial-file retention helpers for Android downloads.
 *
 * Peak space model (post M-020):
 * - Raw adaptive tracks (~1x) are deleted immediately after [AndroidMediaMuxer.mux] succeeds,
 *   before copying the merged output (~1x) to Downloads / SAF (~1x). Peak storage is therefore 2x.
 * - Any bytes already staged in the job's private staging directory are subtracted from the
 *   required staging headroom so retrying after freeing space does not falsely block.
 * - When the total size is unknown, a minimum free-space floor guards against nearly-full phones.
 */
internal object FreeSpace {
    const val MIN_UNKNOWN_FREE_BYTES: Long = 256L * 1024L * 1024L
    const val SAFETY_MARGIN_BYTES: Long = 32L * 1024L * 1024L
    const val LOW_STORAGE_CODE: String = "outOfDiskSpace"
    const val LOW_STORAGE_MESSAGE: String = "Not enough free space on this phone."

    private val NON_RESUMABLE_CODES = setOf(
        "cancelled",
        "invalid_item",
        "item_changed",
        "blocked_link",
        "storage_permission",
        "no_output"
    )

    private val NON_RESUMABLE_PATTERNS = listOf(
        Regex("\\bdrm\\b", RegexOption.IGNORE_CASE),
        Regex("unsupported url", RegexOption.IGNORE_CASE),
        Regex("\\bvideo unavailable\\b|\\bno longer available\\b|\\bhas been (?:removed|deleted)\\b|\\bdoes not exist\\b", RegexOption.IGNORE_CASE),
        Regex("\\bHTTP Error (?:404|410)\\b", RegexOption.IGNORE_CASE),
        Regex("not made this video available in your country|\\bgeo[- ]?(?:blocked|restricted)\\b", RegexOption.IGNORE_CASE),
        Regex("\\bprivate (?:video|account)\\b|\\bis private\\b", RegexOption.IGNORE_CASE),
        Regex("confirm your age|\\bage[- ]?restricted\\b", RegexOption.IGNORE_CASE),
        Regex("invalid format specification", RegexOption.IGNORE_CASE)
    )

    data class SpaceCheckResult(
        val ok: Boolean,
        val requiredBytes: Long,
        val availableBytes: Long?
    )

    fun stagingRequiredBytes(
        expectedBytes: Long?,
        existingWorkDirBytes: Long,
        marginBytes: Long = SAFETY_MARGIN_BYTES,
        unknownFloorBytes: Long = MIN_UNKNOWN_FREE_BYTES
    ): Long {
        if (expectedBytes == null || expectedBytes <= 0L) {
            return unknownFloorBytes.coerceAtLeast(0L)
        }
        val staged = existingWorkDirBytes.coerceAtLeast(0L)
        val margin = marginBytes.coerceAtLeast(0L)
        val peak = if (expectedBytes > Long.MAX_VALUE / 2L) Long.MAX_VALUE else expectedBytes * 2L
        val remaining = (peak - staged).coerceAtLeast(0L)
        return if (remaining > Long.MAX_VALUE - margin) Long.MAX_VALUE else remaining + margin
    }

    fun targetRequiredBytes(
        expectedBytes: Long?,
        marginBytes: Long = SAFETY_MARGIN_BYTES
    ): Long {
        if (expectedBytes == null || expectedBytes <= 0L) return 0L
        val margin = marginBytes.coerceAtLeast(0L)
        return if (expectedBytes > Long.MAX_VALUE - margin) Long.MAX_VALUE else expectedBytes + margin
    }

    fun hasEnoughSpace(availableBytes: Long?, requiredBytes: Long): Boolean {
        if (requiredBytes <= 0L) return true
        if (availableBytes == null) return true
        return availableBytes >= requiredBytes
    }

    fun directoryBytes(dir: File): Long {
        if (!dir.exists()) return 0L
        return dir.walkTopDown().filter { it.isFile }.sumOf { it.length() }
    }

    fun checkPreDownloadSpace(
        stagingDir: File,
        availableStagingBytes: Long?,
        expectedBytes: Long?
    ): SpaceCheckResult {
        val required = stagingRequiredBytes(expectedBytes, directoryBytes(stagingDir))
        return SpaceCheckResult(
            ok = hasEnoughSpace(availableStagingBytes, required),
            requiredBytes = required,
            availableBytes = availableStagingBytes
        )
    }

    fun checkPreSaveSpace(
        availableTargetBytes: Long?,
        outputFileBytes: Long
    ): SpaceCheckResult {
        val required = targetRequiredBytes(outputFileBytes)
        return SpaceCheckResult(
            ok = hasEnoughSpace(availableTargetBytes, required),
            requiredBytes = required,
            availableBytes = availableTargetBytes
        )
    }

    /**
     * Whether a failed run should keep its private staging directory for resume/retry.
     *
     * Keeps partial data on transient/resumable failures (network, rateLimit, low storage,
     * outputNotWritable, timeout, generic yt-dlp/download errors) and deletes on cancel or
     * permanently non-resumable errors (DRM, unsupported URL, unavailable, geo-blocked, etc.).
     */
    fun keepsPartialOnFailure(code: String?, message: String?): Boolean {
        val normalizedCode = code?.trim()
        if (normalizedCode in NON_RESUMABLE_CODES) return false
        val text = message.orEmpty()
        if (text.isNotEmpty() && NON_RESUMABLE_PATTERNS.any { it.containsMatchIn(text) }) {
            return false
        }
        return true
    }

    /**
     * Deletes the staging directory for [jobId] only if it resolves to a direct canonical child
     * of [stagingRoot], preventing path escapes outside app-private staging.
     */
    fun deleteStagingDir(stagingRoot: File, jobId: String): Boolean {
        val root = stagingRoot.canonicalFile
        val target = File(root, DownloadSession.folderOf(jobId)).canonicalFile
        if (target.parentFile != root) return false
        if (!target.exists()) return true
        return target.deleteRecursively()
    }

    /**
     * Deletes raw video/audio input tracks strictly after muxing succeeds and [mergedFile]
     * is verified non-empty, cutting peak disk usage during destination copy from 3x to 2x.
     * Never deletes inputs if [mergedFile] is missing/empty or outside [stagingDir].
     */
    fun deleteMuxInputsAfterSuccess(
        stagingDir: File,
        videoFile: File,
        audioFile: File,
        mergedFile: File
    ): Boolean {
        val root = stagingDir.canonicalFile
        val mergedCanonical = mergedFile.canonicalFile
        if (!mergedCanonical.isFile || mergedCanonical.length() <= 0L) return false
        var allDeleted = true
        for (input in listOf(videoFile, audioFile)) {
            val candidate = input.canonicalFile
            if (candidate == mergedCanonical) continue
            if (!isInside(candidate, root)) {
                allDeleted = false
                continue
            }
            if (candidate.exists() && !candidate.delete()) {
                allDeleted = false
            }
        }
        return allDeleted
    }

    private fun isInside(candidate: File, root: File): Boolean {
        var parent = candidate.parentFile
        while (parent != null) {
            if (parent == root) return true
            parent = parent.parentFile
        }
        return false
    }
}
