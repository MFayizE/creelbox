package com.creelbox.app

import java.io.File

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

        /** Deletes the file [imported] finds, so never one from elsewhere. False when it is still there. */
        fun deleteImported(path: String, dir: File): Boolean {
            val file = imported(path, dir) ?: return true
            return file.delete() || !file.exists()
        }
    }
}
