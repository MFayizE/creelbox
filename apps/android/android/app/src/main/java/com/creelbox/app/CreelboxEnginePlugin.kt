package com.creelbox.app

import android.Manifest
import android.app.Activity
import android.app.DownloadManager
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.MediaScannerConnection
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.provider.Settings
import android.util.Log
import android.webkit.CookieManager
import androidx.activity.result.ActivityResult
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.documentfile.provider.DocumentFile
import com.chaquo.python.PyObject
import com.chaquo.python.Python
import com.chaquo.python.android.AndroidPlatform
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.ThreadFactory

@CapacitorPlugin(
    name = "CreelboxEngine",
    permissions = [Permission(alias = "storage", strings = [Manifest.permission.WRITE_EXTERNAL_STORAGE])]
)
class CreelboxEnginePlugin : Plugin() {

    private val journal by lazy { DownloadJournal(File(context.filesDir, "download-results")) }

    override fun load() {
        super.load()
        current = this
        CreelboxDownloadService.onTimeoutHandler = { runIds ->
            runIds.forEach { cancelInEngine(it) }
            emit("fgsTimeout", JSObject().apply { put("timedOut", true) })
        }
        CreelboxDownloadService.onRefusedHandler = { message ->
            emit("fgsRefused", JSObject().apply { put("message", message) })
        }
    }

    // The queue goes with the page. A running download goes on, and its result waits in the journal.
    override fun handleOnDestroy() {
        if (current === this) {
            current = null
            session.release()
            CreelboxDownloadService.stopIfIdle()
        }
        super.handleOnDestroy()
    }

    private fun qjsPath(): String {
        val file = File(context.applicationInfo.nativeLibraryDir, "libqjs.so")
        return if (file.exists()) file.absolutePath else ""
    }

    private fun overlayDir(): String {
        val dir = File(context.filesDir, "ytdlp-overlay")
        if (!dir.exists()) dir.mkdirs()
        return dir.absolutePath
    }

    private fun ensurePython(): Python {
        synchronized(pyLock) {
            if (!Python.isStarted()) {
                Python.start(AndroidPlatform(context.applicationContext))
            }
            return Python.getInstance()
        }
    }

    private fun engineModule(): PyObject = ensurePython().getModule("creelbox_engine")

    @PluginMethod
    fun requestNotificationPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            call.resolve(JSObject().apply { put("granted", true) })
            return
        }
        val granted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED
        if (granted) {
            call.resolve(JSObject().apply { put("granted", true) })
            return
        }
        activity.runOnUiThread {
            ActivityCompat.requestPermissions(
                activity,
                arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                REQ_POST_NOTIFICATIONS
            )
            call.resolve(JSObject().apply { put("granted", false); put("requested", true) })
        }
    }

    // Android 10 and later save to Downloads through MediaStore, which needs no permission.
    private fun canSaveToDownloads(): Boolean =
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED

    @PluginMethod
    fun requestStoragePermission(call: PluginCall) {
        if (canSaveToDownloads()) {
            call.resolve(JSObject().apply { put("granted", true) })
        } else {
            requestPermissionForAlias("storage", call, "handleStoragePermission")
        }
    }

    @PermissionCallback
    private fun handleStoragePermission(call: PluginCall) {
        call.resolve(JSObject().apply {
            put("granted", canSaveToDownloads())
            // DENIED means Android will not ask again; one refusal alone is PROMPT_WITH_RATIONALE.
            put("permanentlyDenied", getPermissionState("storage") == PermissionState.DENIED)
        })
    }

    @PluginMethod
    fun getNetworkInfo(call: PluginCall) {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
        val activeNet = cm?.activeNetwork
        val caps = cm?.getNetworkCapabilities(activeNet)
        val connected = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
        val metered = cm?.isActiveNetworkMetered == true
        call.resolve(JSObject().apply {
            put("connected", connected)
            put("metered", metered)
        })
    }

    @PluginMethod
    fun warmUp(call: PluginCall) {
        executor.execute {
            try {
                val raw = engineModule().callAttr("engine_info", overlayDir()).toString()
                val json = JSONObject(raw)
                val out = JSObject().apply {
                    put("ok", json.optBoolean("ok", true))
                    put("ytDlpVersion", json.optString("ytDlpVersion", "unknown"))
                    put("pythonVersion", json.optString("pythonVersion", "3.11"))
                    put("overlayActive", json.optBoolean("overlayActive", false))
                    put("downloadsDir", "Downloads/Creelbox")
                }
                call.resolve(out)
            } catch (e: Exception) {
                Log.e(TAG, "warmUp failed", e)
                call.reject("Engine warmup failed: ${e.message}", e)
            }
        }
    }

    @PluginMethod
    fun updateYtDlp(call: PluginCall) {
        executor.execute {
            try {
                val raw = engineModule().callAttr("update_ytdlp_overlay", overlayDir()).toString()
                val json = JSONObject(raw)
                call.resolve(JSObject().apply {
                    put("ok", json.optBoolean("ok", false))
                    put("updated", json.optBoolean("updated", false))
                    put("version", json.optString("version", ""))
                    if (json.has("message")) put("message", json.optString("message", ""))
                })
            } catch (e: Exception) {
                Log.e(TAG, "updateYtDlp failed", e)
                call.resolve(JSObject().apply {
                    put("ok", false)
                    put("message", e.message ?: "Failed to update yt-dlp")
                })
            }
        }
    }

    @PluginMethod
    fun probe(call: PluginCall) {
        val url = call.getString("url")?.trim()
        if (url.isNullOrEmpty()) {
            call.reject("URL is required")
            return
        }
        val playlistMode = call.getString("playlistMode") ?: "auto"
        val jobId = call.getString("jobId") ?: ""
        val cookieFile = call.getString("cookieFile")?.trim()?.takeIf { it.isNotEmpty() }

        executor.execute {
            var tempExploreCookie: File? = null
            try {
                val effectiveCookie = cookieFile ?: writeScopedExploreCookieFile(url)?.also { tempExploreCookie = it }?.absolutePath
                val raw = engineModule().callAttr(
                    "probe",
                    url,
                    overlayDir(),
                    playlistMode,
                    jobId,
                    qjsPath(),
                    effectiveCookie
                ).toString()
                call.resolve(JSObject().apply { put("json", raw) })
            } catch (e: Exception) {
                Log.e(TAG, "probe failed for $url", e)
                call.reject("Probe failed: ${e.message}", e)
            } finally {
                tempExploreCookie?.delete()
            }
        }
    }

    interface ProgressBridge {
        fun onProgress(payloadJson: String)
    }

    @PluginMethod
    fun startDownload(call: PluginCall) {
        val jobId = call.getString("jobId")?.trim()
        val url = call.getString("url")?.trim()
        // This attempt at the job. A stop, progress and the result all name it.
        val runId = call.getString("runId")?.trim()
        if (jobId.isNullOrEmpty() || runId.isNullOrEmpty() || url.isNullOrEmpty()) {
            call.reject("jobId, runId and url are required")
            return
        }
        val formatSelector = call.getString("formatSelector") ?: ""
        val audioOnly = call.getBoolean("audioOnly", false) ?: false
        val subfolder = sanitizeSubfolder(call.getString("subfolder") ?: "")
        val treeUri = call.getString("treeUri")?.trim()?.takeIf { it.isNotEmpty() }
        val displayTitle = call.getString("title")?.takeIf { it.isNotBlank() } ?: "Creelbox Download"
        val maxHeight: Int? = call.getInt("maxHeight")?.takeIf { it > 0 }
        val goal = call.getString("goal") ?: ""
        val cookieFile = call.getString("cookieFile")?.trim()?.takeIf { it.isNotEmpty() }
        val subtitleLangs = call.getString("subtitleLangs")?.trim() ?: ""
        val includeAutoSubs = call.getBoolean("includeAutoSubs", false) ?: false
        // One item of a post that holds several. A position that cannot be read must not become the whole post.
        // Only a JSON integer is one: not 1.5, true, "2" or null (which reads as JSONObject.NULL).
        val rawItemIndex: Any? = call.data.opt("itemIndex")
        val itemIndex = rawItemIndex as? Int
        if (rawItemIndex != null && itemIndex == null) {
            call.reject("itemIndex must be a whole number")
            return
        }
        val itemId = call.getString("itemId")?.takeIf { it.isNotEmpty() }
        if (treeUri == null && !canSaveToDownloads()) {
            call.resolve(JSObject().apply {
                put("ok", false)
                put("code", "storage_permission")
                put("message", STORAGE_REFUSED)
            })
            return
        }

        if (!session.begin(jobId, runId)) {
            call.reject("This download is already running")
            return
        }

        executor.execute {
            val stagingDir = stagingDirOf(jobId)
            var exploreCookie: File? = null
            val stopped = { session.haltOf(runId) != null }
            var result = failure("download", "Download failed")
            CreelboxDownloadService.startOrUpdate(
                context,
                displayTitle,
                "Preparing download…",
                0,
                indeterminate = true
            )

            try {
                if (stopped()) throw MergeStopped()
                stagingDir.mkdirs()

                val progressCallback = object : ProgressBridge {
                    override fun onProgress(payloadJson: String) {
                        try {
                            val data = JSObject(payloadJson)
                            emit("downloadProgress", data)
                            val pct = data.optDouble("percent", 0.0).toInt()
                            val status = data.optString("status", "downloading")
                            val detail = when (status) {
                                "preparing" -> "Fetching stream…"
                                "saving" -> "Merging & saving to Downloads…"
                                else -> "Downloading $pct%"
                            }
                            CreelboxDownloadService.startOrUpdate(
                                context,
                                displayTitle,
                                detail,
                                pct,
                                indeterminate = status == "preparing" || status == "saving"
                            )
                        } catch (e: Exception) {
                            Log.w(TAG, "Failed to parse progress payload", e)
                        }
                    }
                }

                val effectiveCookie = cookieFile ?: writeScopedExploreCookieFile(url, stagingDir)?.also { exploreCookie = it }?.absolutePath
                fun fetch(muxFallback: String): JSONObject {
                    val raw = engineModule().callAttr(
                        "download",
                        jobId,
                        runId,
                        url,
                        stagingDir.absolutePath,
                        formatSelector,
                        audioOnly,
                        overlayDir(),
                        progressCallback,
                        qjsPath(),
                        maxHeight,
                        effectiveCookie,
                        subtitleLangs,
                        includeAutoSubs,
                        itemIndex,
                        itemId,
                        Build.VERSION.SDK_INT,
                        goal,
                        muxFallback
                    ).toString()
                    val answer = JSONObject(raw)
                    if (answer.optBoolean("ok", false)) return answer
                    // A post is not a failure: the queue swaps this row for one per item.
                    throw NotDownloaded(
                        if (answer.optString("code") == "multi_item") JSObject(raw)
                        else failure(answer.optString("code", "ytdlp"), answer.optString("message", "Download failed"))
                    )
                }

                val (json, finalStagedFile) = MuxScheduler.withOneFallback(
                    fetch(""),
                    build = { answer -> stagedFile(answer, stagingDir, displayTitle, stopped) }
                ) { failed ->
                    if (!failed.optBoolean("needsMux", false) || stopped()) return@withOneFallback null
                    val mode = if (failed.optBoolean("compatible", false)) "progressive" else "compatible"
                    Log.w(TAG, "Could not merge ${failed.optString("mimeType")} at ${failed.optInt("height")}p, trying once more: $mode")
                    try {
                        fetch(mode)
                    } catch (e: NotDownloaded) {
                        if (e.result.optString("code") == "cancelled") throw e
                        null
                    }
                }
                val filename = json.getString("filename")
                val mimeType = json.optString("mimeType", "video/mp4")
                val needsMux = json.optBoolean("needsMux", false)

                if (stopped()) throw MergeStopped()
                val fileSize = finalStagedFile.length()
                val saved = saveOutputFile(finalStagedFile, filename, mimeType, subfolder, treeUri)

                // Copy any soft phase-2 sidecar subtitle files alongside the media
                val savedSubCount = copySubtitleSidecars(json.optJSONArray("subtitleFiles"), subfolder, treeUri)
                CreelboxDownloadService.notifyFinished(context, displayTitle, saved.second)

                result = JSObject().apply {
                    put("ok", true)
                    put("savedUri", saved.first)
                    put("savedPath", saved.second)
                    put("filename", filename)
                    put("title", json.optString("title", displayTitle))
                    put("thumbnail", json.optString("thumbnail", ""))
                    put("mimeType", mimeType)
                    put("fileSize", fileSize)
                    put("muxed", needsMux)
                    put("subtitleCount", savedSubCount)
                    put("subtitlesFailed", json.optBoolean("subtitlesFailed", false))
                    if (needsMux) put("height", json.optInt("height", 0))
                }
            } catch (e: NotDownloaded) {
                result = e.result
            } catch (e: Exception) {
                if (!stopped()) Log.e(TAG, "startDownload failed for $jobId", e)
                result = failure("download", e.message ?: "Download failed")
            } finally {
                // A stop undoes neither a saved file nor a post. Any failure of a stopped run is the stop.
                val failed = !result.optBoolean("ok", false) && result.optString("code") != "multi_item"
                if (failed) session.haltOf(runId)?.let { result.put("code", it.code) }
                result.put("jobId", jobId)
                result.put("runId", runId)
                result.put("finishedAt", System.currentTimeMillis())
                // A post is not an outcome: the queue asks for its items one by one.
                if (result.optString("code") != "multi_item" && !journal.record(runId, result.toString())) {
                    Log.w(TAG, "Could not store the result of $jobId")
                }
                exploreCookie?.delete()
                session.end(jobId) { halt ->
                    if (!failed || halt?.keepsPartial != true) stagingDir.deleteRecursively()
                }
                CreelboxDownloadService.stopIfIdle()
                // Last: the same job may start again at once.
                call.resolve(result)
                emit("downloadFinished", result)
            }
        }
    }

    private fun stagingDirOf(jobId: String) = File(File(context.filesDir, "staging"), jobId.replace(Regex("[^A-Za-z0-9_-]"), "_"))

    /** The engine's answer when it saved nothing. */
    private class NotDownloaded(val result: JSObject) : Exception()

    /** The finished file, after joining its two tracks if it came as such. */
    private fun stagedFile(answer: JSONObject, stagingDir: File, displayTitle: String, isCancelled: () -> Boolean): File {
        if (!answer.optBoolean("needsMux", false)) return File(answer.getString("filePath"))
        val isWebm = answer.optBoolean("isWebm", false)
        val merged = File(stagingDir, if (isWebm) "merged.webm" else "merged.mp4")
        val t0 = System.currentTimeMillis()
        CreelboxDownloadService.startOrUpdate(context, displayTitle, "Merging HD video & audio…", 99, indeterminate = true)
        AndroidMediaMuxer.mux(File(answer.getString("videoPath")), File(answer.getString("audioPath")), merged, isWebm, isCancelled)
        Log.i(TAG, "Muxed ${answer.optInt("height")}p (${answer.optString("filename")}) in ${System.currentTimeMillis() - t0}ms")
        return merged
    }

    private fun failure(code: String, message: String) = JSObject().apply {
        put("ok", false)
        put("code", code)
        put("message", message)
    }

    /** What the queue missed: the downloads that still run, and the results it has not acknowledged. */
    @PluginMethod
    fun getPendingResults(call: PluginCall) {
        session.attach()
        // Read first: a download that ends in between is then among the results.
        val active = session.activeRuns().map { (jobId, runId) -> JSObject().put("jobId", jobId).put("runId", runId) }
        val results = JSArray()
        for (json in journal.pending()) {
            try {
                results.put(JSObject(json))
            } catch (e: JSONException) {
                Log.w(TAG, "Skipped an unreadable download result", e)
            }
        }
        call.resolve(JSObject().apply {
            put("activeRuns", JSArray(active))
            put("results", results)
        })
    }

    @PluginMethod
    fun ackResult(call: PluginCall) {
        // A result from before runs had names is stored under its job.
        (call.getString("runId") ?: call.getString("jobId"))?.let { journal.ack(it) }
        call.resolve()
    }

    /** The queue has nothing more to start. A download that still runs keeps the service. */
    @PluginMethod
    fun stopDownloadService(call: PluginCall) {
        session.release()
        CreelboxDownloadService.stopIfIdle()
        call.resolve()
    }

    @PluginMethod
    fun cancelJob(call: PluginCall) {
        val jobId = call.getString("jobId")?.trim()
        if (jobId.isNullOrEmpty()) {
            call.resolve()
            return
        }
        // A link check has no runs, and goes by its job alone.
        val runId = call.getString("runId")?.trim()?.takeIf { it.isNotEmpty() }
        if (runId == null) {
            cancelInEngine(jobId) { call.resolve() }
            return
        }
        val keepPartial = call.getBoolean("keepPartial", false) ?: false
        session.halt(runId, if (keepPartial) Halt.PAUSE else Halt.CANCEL)
        cancelInEngine(runId) {
            // A paused run has ended and left its files. One that still goes on clears them itself.
            if (!keepPartial) session.whenIdle(jobId) { stagingDirOf(jobId).deleteRecursively() }
            call.resolve()
        }
    }

    // On a thread of its own: four busy probes and downloads must not hold up a cancel.
    private fun cancelInEngine(id: String, done: () -> Unit = {}) {
        cancelExecutor.execute {
            try {
                if (Python.isStarted()) {
                    engineModule().callAttr("cancel_job", id)
                }
            } catch (e: Exception) {
                Log.w(TAG, "cancelJob error for $id", e)
            } finally {
                done()
            }
        }
    }

    @PluginMethod
    fun chooseFile(call: PluginCall) {
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "text/*"
            putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("text/plain", "application/octet-stream", "*/*"))
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        startActivityForResult(call, intent, "handleFilePicked")
    }

    @ActivityCallback
    private fun handleFilePicked(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        if (result.resultCode != Activity.RESULT_OK) {
            call.resolve(JSObject().apply { put("cancelled", true) })
            return
        }
        val uri = result.data?.data
        if (uri == null) {
            call.resolve(JSObject().apply { put("cancelled", true) })
            return
        }
        executor.execute {
            try {
                var displayName = "cookies.txt"
                context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
                    if (cursor.moveToFirst()) {
                        val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                        if (idx >= 0) {
                            val name = cursor.getString(idx)
                            if (!name.isNullOrBlank()) displayName = name
                        }
                    }
                }
                val cookiesDir = File(context.filesDir, "cookies").apply { mkdirs() }
                val safeName = displayName.replace(Regex("[^A-Za-z0-9._-]"), "_")
                val dest = File(cookiesDir, safeName)
                context.contentResolver.openInputStream(uri)?.use { input ->
                    FileOutputStream(dest).use { output ->
                        input.copyTo(output, bufferSize = 32 * 1024)
                    }
                } ?: throw IllegalStateException("Could not read selected file")
                call.resolve(JSObject().apply {
                    put("cancelled", false)
                    put("path", dest.absolutePath)
                    put("displayName", displayName)
                })
            } catch (e: Exception) {
                Log.e(TAG, "handleFilePicked failed", e)
                call.resolve(JSObject().apply { put("cancelled", true) })
            }
        }
    }

    @PluginMethod
    fun chooseFolder(call: PluginCall) {
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
            addFlags(
                Intent.FLAG_GRANT_READ_URI_PERMISSION or
                    Intent.FLAG_GRANT_WRITE_URI_PERMISSION or
                    Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION or
                    Intent.FLAG_GRANT_PREFIX_URI_PERMISSION
            )
        }
        startActivityForResult(call, intent, "handleFolderPicked")
    }

    @ActivityCallback
    private fun handleFolderPicked(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        if (result.resultCode != Activity.RESULT_OK) {
            call.resolve(JSObject().apply { put("cancelled", true) })
            return
        }
        val uri = result.data?.data
        if (uri == null) {
            call.resolve(JSObject().apply { put("cancelled", true) })
            return
        }
        try {
            val flags = Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            context.contentResolver.takePersistableUriPermission(uri, flags)
        } catch (e: SecurityException) {
            Log.w(TAG, "Could not persist SAF folder permission for $uri", e)
        }
        val doc = DocumentFile.fromTreeUri(context, uri)
        val displayName = doc?.name?.takeIf { it.isNotBlank() }
            ?: uri.lastPathSegment?.substringAfter(':')?.takeIf { it.isNotBlank() }
            ?: "Selected Folder"
        call.resolve(JSObject().apply {
            put("cancelled", false)
            put("treeUri", uri.toString())
            put("displayName", displayName)
        })
    }

    @PluginMethod
    fun readClipboard(call: PluginCall) {
        activity.runOnUiThread {
            try {
                val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
                val clip = cm?.primaryClip
                val text = if (clip != null && clip.itemCount > 0) {
                    clip.getItemAt(0)?.coerceToText(context)?.toString()?.trim().orEmpty()
                } else {
                    ""
                }
                call.resolve(JSObject().apply { put("text", text) })
            } catch (e: Exception) {
                Log.w(TAG, "readClipboard failed", e)
                call.resolve(JSObject().apply { put("text", "") })
            }
        }
    }

    @PluginMethod
    fun openDownloadsFolder(call: PluginCall) {
        val treeUri = call.getString("treeUri")?.trim()?.takeIf { it.isNotEmpty() }
        activity.runOnUiThread {
            try {
                if (treeUri != null) {
                    val intent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(Uri.parse(treeUri), "vnd.android.document/directory")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    if (intent.resolveActivity(context.packageManager) != null) {
                        context.startActivity(intent)
                        call.resolve(JSObject().apply { put("opened", true) })
                        return@runOnUiThread
                    }
                }
                val intent = Intent(DownloadManager.ACTION_VIEW_DOWNLOADS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
                call.resolve(JSObject().apply { put("opened", true) })
            } catch (e: Exception) {
                Log.w(TAG, "openDownloadsFolder failed", e)
                call.resolve(JSObject().apply { put("opened", false) })
            }
        }
    }

    @PluginMethod
    fun getTempCacheStats(call: PluginCall) {
        executor.execute {
            val stagingDir = File(context.filesDir, "staging")
            val cacheBytes = dirSizeBytes(stagingDir) + dirSizeBytes(context.cacheDir)
            call.resolve(JSObject().apply {
                put("bytes", cacheBytes)
                put("mb", Math.round((cacheBytes / (1024.0 * 1024.0)) * 10.0) / 10.0)
            })
        }
    }

    @PluginMethod
    fun clearTempCache(call: PluginCall) {
        executor.execute {
            try {
                // Also what paused downloads kept: they start over when resumed.
                File(context.filesDir, "staging").listFiles()?.forEach { f ->
                    session.whenIdle(f.name) { f.deleteRecursively() }
                }
                context.cacheDir.listFiles()?.forEach { f -> f.deleteRecursively() }
                call.resolve(JSObject().apply { put("ok", true) })
            } catch (e: Exception) {
                call.resolve(JSObject().apply { put("ok", false); put("message", e.message ?: "Failed") })
            }
        }
    }

    private fun dirSizeBytes(dir: File): Long {
        if (!dir.exists()) return 0L
        if (dir.isFile) return dir.length()
        var total = 0L
        dir.listFiles()?.forEach { child -> total += dirSizeBytes(child) }
        return total
    }

    @PluginMethod
    fun getDeviceAbi(call: PluginCall) {
        val abi = Build.SUPPORTED_ABIS.firstOrNull() ?: "arm64-v8a"
        call.resolve(JSObject().apply { put("abi", abi) })
    }

    @PluginMethod
    fun installApkFromUrl(call: PluginCall) {
        val urlString = call.getString("url")?.trim()
        if (urlString.isNullOrEmpty() || !urlString.startsWith("https://")) {
            call.resolve(JSObject().apply {
                put("ok", false)
                put("message", "A valid HTTPS APK URL is required")
            })
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.packageManager.canRequestPackageInstalls()) {
            activity.runOnUiThread {
                try {
                    val permIntent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES).apply {
                        data = Uri.parse("package:${context.packageName}")
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(permIntent)
                } catch (e: Exception) {
                    Log.w(TAG, "Could not open unknown app sources settings", e)
                }
                call.resolve(JSObject().apply {
                    put("ok", false)
                    put("needsPermission", true)
                    put("message", "Allow Creelbox to install unknown apps, then tap Install again.")
                })
            }
            return
        }

        executor.execute {
            val apkFile = File(context.cacheDir, "creelbox-update.apk")
            try {
                val conn = (URL(urlString).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 15_000
                    readTimeout = 30_000
                    instanceFollowRedirects = true
                }
                conn.connect()
                if (conn.responseCode !in 200..299) {
                    throw IllegalStateException("HTTP ${conn.responseCode} downloading update")
                }
                val total = conn.contentLengthLong
                var downloaded = 0L
                val startMs = System.currentTimeMillis()
                var lastEmit = 0L

                conn.inputStream.use { input ->
                    FileOutputStream(apkFile).use { output ->
                        val buf = ByteArray(64 * 1024)
                        while (true) {
                            val read = input.read(buf)
                            if (read <= 0) break
                            output.write(buf, 0, read)
                            downloaded += read
                            val now = System.currentTimeMillis()
                            if (now - lastEmit >= 200L) {
                                lastEmit = now
                                val elapsedSec = ((now - startMs).coerceAtLeast(1L)) / 1000.0
                                val bps = (downloaded / elapsedSec).toLong()
                                val pct = if (total > 0L) ((downloaded * 100.0) / total) else 0.0
                                notifyListeners("updateProgress", JSObject().apply {
                                    put("percent", pct)
                                    put("bytesPerSecond", bps)
                                    put("transferred", downloaded)
                                    put("total", if (total > 0L) total else downloaded)
                                })
                            }
                        }
                    }
                }
                conn.disconnect()

                val contentUri = shareableUri(apkFile)
                activity.runOnUiThread {
                    val installIntent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(contentUri, "application/vnd.android.package-archive")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(installIntent)
                    call.resolve(JSObject().apply { put("ok", true) })
                }
            } catch (e: Exception) {
                Log.e(TAG, "installApkFromUrl failed", e)
                apkFile.delete()
                call.resolve(JSObject().apply {
                    put("ok", false)
                    put("message", e.message ?: "Failed to download update APK")
                })
            }
        }
    }

    @PluginMethod
    fun saveDiagnostics(call: PluginCall) {
        val extraSummary = call.getString("summary") ?: ""
        executor.execute {
            val stamp = SimpleDateFormat("yyyyMMdd-HHmmss", Locale.US).format(Date())
            val filename = "creelbox-diagnostics-$stamp.txt"
            val tempFile = File(context.cacheDir, filename)
            try {
                val logcatLines = try {
                    val proc = ProcessBuilder("logcat", "-d", "-t", "200", "-s", "CreelboxEngine", "CreelboxExplore", "CreelboxInsets", "CreelboxDownloadService", "AndroidRuntime")
                        .redirectErrorStream(true)
                        .start()
                    proc.inputStream.bufferedReader().readText()
                } catch (_: Exception) {
                    "(logcat unavailable)"
                }

                val report = buildString {
                    appendLine("Creelbox Android Diagnostics")
                    appendLine("Timestamp: $stamp")
                    appendLine("Device: ${Build.MANUFACTURER} ${Build.MODEL} (Android ${Build.VERSION.RELEASE}, SDK ${Build.VERSION.SDK_INT})")
                    appendLine("ABIs: ${Build.SUPPORTED_ABIS.joinToString(", ")}")
                    if (extraSummary.isNotBlank()) {
                        appendLine()
                        appendLine(extraSummary)
                    }
                    appendLine()
                    appendLine("--- Recent Logs ---")
                    appendLine(logcatLines)
                }
                tempFile.writeText(report)
                val saved = copyToPublicDownloads(tempFile, filename, "text/plain", "Creelbox")
                call.resolve(JSObject().apply {
                    put("ok", true)
                    put("savedUri", saved.first)
                    put("savedPath", saved.second)
                })
            } catch (e: Exception) {
                Log.e(TAG, "saveDiagnostics failed", e)
                call.resolve(JSObject().apply {
                    put("ok", false)
                    put("message", e.message ?: "Failed to save diagnostics")
                })
            } finally {
                tempFile.delete()
            }
        }
    }

    @PluginMethod
    fun openSavedUri(call: PluginCall) {
        val uriString = call.getString("uri")
        val mimeType = call.getString("mimeType") ?: "*/*"
        if (uriString.isNullOrEmpty()) {
            call.resolve(JSObject().apply { put("opened", false) })
            return
        }
        activity.runOnUiThread {
            try {
                val saved = Uri.parse(uriString)
                // Rows saved on Android 8 and 9 by older versions hold a file:// link, which Android refuses to pass on.
                val uri = if (saved.scheme == "file") shareableUri(File(requireNotNull(saved.path))) else saved
                val intent = Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(uri, mimeType)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
                call.resolve(JSObject().apply { put("opened", true) })
            } catch (e: Exception) {
                Log.w(TAG, "openSavedUri failed", e)
                call.resolve(JSObject().apply { put("opened", false) })
            }
        }
    }

    private fun shareableUri(file: File): Uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)

    private fun sanitizeSubfolder(raw: String): String {
        val cleaned = raw.trim()
            .replace(Regex("[\\\\:*?\"<>|]"), "_")
            .trim('/')
        return if (cleaned.isEmpty()) "Creelbox" else "Creelbox/$cleaned"
    }

    private fun saveOutputFile(
        source: File,
        filename: String,
        mimeType: String,
        subfolder: String,
        treeUri: String?
    ): Pair<String, String> {
        return if (treeUri != null) {
            try {
                copyToSafFolder(source, filename, mimeType, Uri.parse(treeUri))
            } catch (e: Exception) {
                Log.w(TAG, "SAF write failed for $treeUri, falling back to Downloads/Creelbox", e)
                copyToPublicDownloads(source, filename, mimeType, subfolder)
            }
        } else {
            copyToPublicDownloads(source, filename, mimeType, subfolder)
        }
    }

    private fun copySubtitleSidecars(
        subArray: org.json.JSONArray?,
        subfolder: String,
        treeUri: String?
    ): Int {
        if (subArray == null || subArray.length() == 0) return 0
        var savedCount = 0
        for (i in 0 until subArray.length()) {
            val obj = subArray.optJSONObject(i) ?: continue
            val path = obj.optString("filePath", "")
            val fname = obj.optString("filename", "")
            val mime = obj.optString("mimeType", "text/vtt")
            val file = File(path)
            if (fname.isNotBlank() && file.isFile) {
                try {
                    saveOutputFile(file, fname, mime, subfolder, treeUri)
                    savedCount += 1
                } catch (e: Exception) {
                    Log.w(TAG, "Could not save subtitle sidecar $fname", e)
                }
            }
        }
        return savedCount
    }

    private fun writeScopedExploreCookieFile(urlString: String, targetDir: File? = null): File? {
        return try {
            val uri = Uri.parse(urlString)
            val host = uri.host?.lowercase() ?: return null
            // Never extract Google/YouTube cookies from WebView (blocked by Google OAuth policy)
            if (host.endsWith("google.com") || host.endsWith("youtube.com") || host.endsWith("youtu.be")) {
                return null
            }
            val rawCookie = CookieManager.getInstance().getCookie(urlString) ?: return null
            if (rawCookie.isBlank()) return null
            val pairs = rawCookie.split(";").mapNotNull { part ->
                val idx = part.indexOf('=')
                if (idx <= 0) null
                else part.substring(0, idx).trim() to part.substring(idx + 1).trim()
            }.filter { it.first.isNotEmpty() }
            if (pairs.isEmpty()) return null

            val dir = targetDir ?: context.cacheDir
            val out = File(dir, "explore-cookies-${System.nanoTime()}.txt")
            val secure = if (uri.scheme.equals("https", ignoreCase = true)) "TRUE" else "FALSE"
            val domain = if (host.startsWith(".")) host else ".$host"
            val lines = buildString {
                appendLine("# Netscape HTTP Cookie File")
                for ((name, value) in pairs) {
                    appendLine("$domain\tTRUE\t/\t$secure\t0\t$name\t$value")
                }
            }
            out.writeText(lines)
            out
        } catch (_: Exception) {
            null
        }
    }

    private fun copyToSafFolder(
        source: File,
        filename: String,
        mimeType: String,
        treeUri: Uri
    ): Pair<String, String> {
        val rootDoc = DocumentFile.fromTreeUri(context, treeUri)
            ?: throw IllegalStateException("Selected SAF folder is no longer accessible")
        val targetDoc = rootDoc.createFile(mimeType, filename)
            ?: throw IllegalStateException("Could not create $filename in selected folder")
        val out = context.contentResolver.openOutputStream(targetDoc.uri)
            ?: throw IllegalStateException("Could not open SAF output stream")
        out.use { stream ->
            FileInputStream(source).use { input ->
                input.copyTo(stream, bufferSize = 64 * 1024)
            }
        }
        val folderName = rootDoc.name?.takeIf { it.isNotBlank() } ?: "Selected Folder"
        return targetDoc.uri.toString() to "$folderName/$filename"
    }

    private fun copyToPublicDownloads(
        source: File,
        filename: String,
        mimeType: String,
        relativeSubfolder: String
    ): Pair<String, String> {
        val relPath = "${Environment.DIRECTORY_DOWNLOADS}/$relativeSubfolder"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, filename)
                put(MediaStore.Downloads.MIME_TYPE, mimeType)
                put(MediaStore.Downloads.RELATIVE_PATH, relPath)
                put(MediaStore.Downloads.IS_PENDING, 1)
            }
            val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("Could not create MediaStore entry for $filename")

            try {
                resolver.openOutputStream(uri)?.use { out ->
                    FileInputStream(source).use { input ->
                        input.copyTo(out, bufferSize = 64 * 1024)
                    }
                } ?: throw IllegalStateException("Could not open MediaStore output stream")

                val doneValues = ContentValues().apply {
                    put(MediaStore.Downloads.IS_PENDING, 0)
                }
                resolver.update(uri, doneValues, null, null)
                return uri.toString() to "$relPath/$filename"
            } catch (e: Exception) {
                resolver.delete(uri, null, null)
                throw e
            }
        } else {
            // A chosen folder that cannot be written falls back to here without anyone having asked.
            if (!canSaveToDownloads()) throw IllegalStateException(STORAGE_REFUSED)
            val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), relativeSubfolder)
            dir.mkdirs()
            val target = File(dir, filename)
            FileInputStream(source).use { input ->
                FileOutputStream(target).use { output ->
                    input.copyTo(output, bufferSize = 64 * 1024)
                }
            }
            // Nothing else tells the gallery and file apps about a file written directly.
            MediaScannerConnection.scanFile(context, arrayOf(target.absolutePath), arrayOf(mimeType), null)
            return shareableUri(target).toString() to target.absolutePath
        }
    }

    companion object {
        private const val TAG = "CreelboxEngine"
        private const val STORAGE_REFUSED = "Creelbox cannot save to Downloads without storage access. Allow it for Creelbox in Android Settings, or choose a save folder in Settings."
        private const val REQ_POST_NOTIFICATIONS = 9001

        // One of each per process: a download outlives the activity, and the plugin, that started it.
        private val session = CreelboxDownloadService.session
        private val pyLock = Any()
        private val executor = Executors.newFixedThreadPool(4, engineThreads("creelbox-engine"))
        private val cancelExecutor = Executors.newSingleThreadExecutor(engineThreads("creelbox-cancel"))

        @Volatile
        private var current: CreelboxEnginePlugin? = null

        /** Tells the page that is open now, whichever one started the download. */
        private fun emit(event: String, data: JSObject) {
            current?.notifyListeners(event, data)
        }

        private fun engineThreads(name: String) = ThreadFactory { runnable ->
            Thread(runnable, name).apply {
                priority = Thread.NORM_PRIORITY - 1
                isDaemon = true
            }
        }
    }
}
