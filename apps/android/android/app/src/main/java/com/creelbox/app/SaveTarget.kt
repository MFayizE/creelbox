package com.creelbox.app

import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

/** Pure helpers for choosing safe Android save targets, cleaning up partial copies, and matching MIME/folder names. */
internal object SaveTarget {
    private const val COPY_BUFFER_BYTES = 64 * 1024

    private val MIME_TYPES = mapOf(
        "mp4" to "video/mp4",
        "m4v" to "video/mp4",
        "mov" to "video/quicktime",
        "mkv" to "video/x-matroska",
        "webm" to "video/webm",
        "m4a" to "audio/mp4",
        "mp3" to "audio/mpeg",
        "opus" to "audio/opus",
        "flac" to "audio/flac",
        "ogg" to "audio/ogg",
        "oga" to "audio/ogg",
        "wav" to "audio/wav",
        "aac" to "audio/aac",
        "srt" to "application/x-subrip",
        "vtt" to "text/vtt",
        "ass" to "text/x-ssa",
        "jpg" to "image/jpeg",
        "jpeg" to "image/jpeg",
        "png" to "image/png",
        "webp" to "image/webp"
    )

    /** Returns `File(dir, filename)` when free, or `"name (2).ext"`, `"name (3).ext"`, etc. so existing files are never overwritten. */
    fun uniqueFile(dir: File, filename: String): File {
        val candidate = File(dir, filename)
        if (!candidate.exists()) return candidate
        val dot = filename.lastIndexOf('.')
        val hasExtension = dot > 0 && dot < filename.length - 1
        val stem = if (hasExtension) filename.substring(0, dot) else filename
        val ext = if (hasExtension) filename.substring(dot) else ""
        var index = 2
        while (true) {
            val numbered = File(dir, "$stem ($index)$ext")
            if (!numbered.exists()) return numbered
            index += 1
        }
    }

    /** Copies [source] to [target]. If copying fails, deletes [target] only when this call created it. */
    fun copyFileSafely(source: File, target: File) {
        val existedBefore = target.exists()
        try {
            FileOutputStream(target).use { output ->
                FileInputStream(source).use { input ->
                    input.copyTo(output, bufferSize = COPY_BUFFER_BYTES)
                }
            }
        } catch (e: Exception) {
            if (!existedBefore) {
                target.delete()
            }
            throw e
        }
    }

    /** Returns an explicit MIME type for known media, subtitle, and image extensions, or [fallback]. */
    fun mimeTypeFor(filename: String, fallback: String): String {
        val dot = filename.lastIndexOf('.')
        if (dot <= 0 || dot == filename.length - 1) return fallback
        val ext = filename.substring(dot + 1).lowercase()
        return MIME_TYPES[ext] ?: fallback
    }

    /** Matches an existing subfolder name by exact name first, then case-insensitively. */
    fun matchFolderName(existing: List<String>, wanted: String): String? {
        if (wanted.isEmpty()) return null
        return existing.firstOrNull { it == wanted }
            ?: existing.firstOrNull { it.equals(wanted, ignoreCase = true) }
    }
}
