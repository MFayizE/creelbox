package com.creelbox.app

import java.io.File
import java.io.IOException
import java.security.MessageDigest

/**
 * How downloads ended, kept until the queue has taken note. The queue lives in the page, which
 * Android may destroy while a download goes on. One file per job, each written whole or not at all.
 */
internal class DownloadJournal(
    private val dir: File,
    private val maxEntries: Int = 200,
    private val maxAgeMs: Long = 30L * 24 * 60 * 60 * 1000,
    private val clock: () -> Long = System::currentTimeMillis
) {
    // Any job id is a safe and unique file name this way.
    private fun fileOf(jobId: String): File {
        val hash = MessageDigest.getInstance("SHA-256").digest(jobId.toByteArray())
        return File(dir, hash.joinToString("") { "%02x".format(it) } + ".json")
    }

    /** False when it could not be stored. */
    fun record(jobId: String, json: String): Boolean {
        synchronized(LOCK) {
            val target = fileOf(jobId)
            val draft = File(dir, "${target.name}.tmp")
            try {
                dir.mkdirs()
                draft.outputStream().use {
                    it.write(json.toByteArray())
                    it.fd.sync()
                }
                draft.setLastModified(clock())
                // Replaces an older result of the job. Windows, where the unit tests may run, needs it gone first.
                val stored = draft.renameTo(target) || (target.delete() && draft.renameTo(target))
                if (!stored) draft.delete()
                prune()
                return stored
            } catch (_: IOException) {
                draft.delete()
                return false
            }
        }
    }

    /** Every stored result, oldest first. */
    fun pending(): List<String> = synchronized(LOCK) {
        prune().mapNotNull {
            try {
                it.readText()
            } catch (_: IOException) {
                null
            }
        }
    }

    fun ack(jobId: String): Unit = synchronized(LOCK) {
        fileOf(jobId).delete()
    }

    private fun prune(): List<File> {
        val (expired, fresh) = dir.listFiles().orEmpty().partition { clock() - it.lastModified() > maxAgeMs }
        expired.forEach { it.delete() }
        val results = fresh.filter { it.name.endsWith(".json") }.sortedBy { it.lastModified() }
        results.dropLast(maxEntries).forEach { it.delete() }
        return results.takeLast(maxEntries)
    }

    private companion object {
        // Shared: a new activity reads while the download of the last one still writes.
        val LOCK = Any()
    }
}
