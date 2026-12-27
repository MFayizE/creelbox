package com.creelbox.app

import java.io.ByteArrayOutputStream
import java.io.File
import java.io.InputStream

/** The cookie files yt-dlp reads: one per run in a private folder, gone when the run ends in any way. */
class CookieFiles(private val dir: File) {
    /** Runs [block] with a file that holds [text], or with null when there is none. */
    fun <T> use(text: String?, block: (String?) -> T): T {
        if (text == null) return block(null)
        val file = write(text)
        try {
            return block(file.absolutePath)
        } finally {
            file.delete()
        }
    }

    internal fun write(text: String): File {
        dir.mkdirs()
        val file = File.createTempFile("run-", ".txt", dir)
        try {
            // Android gives the app its own files alone already; this holds whatever the folder is.
            file.setReadable(false, false)
            file.setReadable(true, true)
            file.setWritable(false, false)
            file.setWritable(true, true)
            file.writeText(text)
        } catch (e: Throwable) {
            file.delete()
            throw e
        }
        return file
    }

    /** Removes what an app that was killed left behind. Only before the first run of a process. */
    fun sweep() {
        dir.listFiles()?.forEach { it.delete() }
    }

    companion object {
        /** The imported cookie file at [path], or null when it is not one the file picker put into [dir]. */
        fun imported(path: String, dir: File): File? {
            val file = File(path)
            if (!file.isAbsolute) return null
            val real = file.canonicalFile
            return real.takeIf { it.parentFile == dir.canonicalFile && it.isFile }
        }

        /** More than any browser exports. A larger file is something else. */
        internal const val MAX_IMPORT_BYTES = 4 * 1024 * 1024

        /**
         * Keeps a copy of a picked file in [dir], in the place of every one from before: their sign-ins must not stay
         * behind. Null, with nothing changed, when it has no cookies.
         */
        fun import(input: InputStream, dir: File): File? {
            val text = readLimited(input)?.takeIf(SiteCookies::isReadable) ?: return null
            dir.mkdirs()
            val next = File(dir, "cookies.new").apply { writeText(text) }
            val kept = File(dir, "cookies.txt")
            if (!next.renameTo(kept)) {
                kept.delete()
                check(next.renameTo(kept)) { "Could not keep the cookies file" }
            }
            dir.listFiles()?.forEach { if (it != kept) it.delete() }
            return kept
        }

        private fun readLimited(input: InputStream): String? {
            val read = ByteArrayOutputStream()
            val part = ByteArray(32 * 1024)
            while (true) {
                val count = input.read(part)
                if (count < 0) return read.toString("UTF-8")
                read.write(part, 0, count)
                if (read.size() > MAX_IMPORT_BYTES) return null
            }
        }

        /** Deletes the file [imported] finds, so never one from elsewhere. False when it is still there. */
        fun deleteImported(path: String, dir: File): Boolean {
            val file = imported(path, dir) ?: return true
            return file.delete() || !file.exists()
        }
    }
}
