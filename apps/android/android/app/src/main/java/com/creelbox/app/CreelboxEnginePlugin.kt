package com.creelbox.app

import android.Manifest
import android.app.Activity
import android.app.DownloadManager
import android.content.ActivityNotFoundException
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.MediaScannerConnection
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.PowerManager
import android.os.StatFs
import android.provider.DocumentsContract
import android.provider.MediaStore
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
import java.io.FileNotFoundException
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.ThreadFactory
import java.util.concurrent.atomic.AtomicBoolean

@CapacitorPlugin(
    name = "CreelboxEngine",
    permissions = [
        Permission(alias = "storage", strings = [Manifest.permission.WRITE_EXTERNAL_STORAGE]),
        Permission(alias = "notifications", strings = [Manifest.permission.POST_NOTIFICATIONS])
    ]
)
class CreelboxEnginePlugin : Plugin() {

    private val journal by lazy { DownloadJournal(File(context.filesDir, "download-results")) }

    override fun load() {
        super.load()
        current = this
        executor.execute { cookieFiles(context) }
        CreelboxDownloadService.onTimeoutHandler = { runIds ->
            runIds.forEach { cancelInEngine(it) }
            emit("fgsTimeout", JSObject().apply { put("timedOut", true) })
        }
        CreelboxDownloadService.onRefusedHandler = { message ->
            emit("fgsRefused", JSObject().apply { put("message", message) })
        }
    }

    override fun handleOnResume() {
        super.handleOnResume()
        CreelboxDownloadService.noticesSeen(context)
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
        if (getPermissionState("notifications") == PermissionState.GRANTED) {
            call.resolve(JSObject().apply { put("granted", true) })
            return
        }
        requestPermissionForAlias("notifications", call, "notificationsCallback")
    }

    @PermissionCallback
    private fun notificationsCallback(call: PluginCall) {
        val granted = getPermissionState("notifications") == PermissionState.GRANTED
        call.resolve(JSObject().apply { put("granted", granted) })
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
                    if (!json.isNull("pendingVersion")) put("pendingVersion", json.getString("pendingVersion"))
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
    fun checkYtDlp(call: PluginCall) = answerFromEngine(call) { it.callAttr("check_ytdlp_update", overlayDir()) }

    /** Installs for the next start of the app: this one goes on with the yt-dlp it has. */
    @PluginMethod
    fun updateYtDlp(call: PluginCall) = answerFromEngine(call) { engine ->
        session.unlessRunning { engine.callAttr("update_ytdlp_overlay", overlayDir()) }
    }

    /** [ask] gives JSON, or null when a download is in the way. */
    private fun answerFromEngine(call: PluginCall, ask: (PyObject) -> PyObject?) {
        executor.execute {
            try {
                call.resolve(ask(engineModule())?.let { JSObject(it.toString()) } ?: busy("Update yt-dlp when it is done."))
            } catch (e: Exception) {
                Log.e(TAG, "yt-dlp update failed", e)
                call.resolve(failure("failed", e.message ?: "Failed to update yt-dlp"))
            }
        }
    }

    private fun busy(advice: String) = failure("busy", "A download is running. $advice")

    /** Closing the app often leaves its process running, and with it the old yt-dlp. */
    @PluginMethod
    fun restartApp(call: PluginCall) {
        val component = context.packageManager.getLaunchIntentForPackage(context.packageName)?.component
        val restarted = session.unlessRunning {
            context.startActivity(Intent.makeRestartActivityTask(component))
            Runtime.getRuntime().exit(0)
        }
        if (restarted == null) call.resolve(busy("Restart Creelbox when it is done."))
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
            try {
                val page = resolveLink(url)
                val raw = withCookies(page, cookieFile) { cookies ->
                    engineModule().callAttr("probe", page, overlayDir(), playlistMode, jobId, qjsPath(), cookies).toString()
                }
                call.resolve(JSObject().apply { put("json", raw) })
            } catch (e: NotDownloaded) {
                call.resolve(JSObject().apply { put("json", e.result.toString()) })
            } catch (e: Exception) {
                Log.e(TAG, "probe failed for ${UpdateCheck.hostOnly(url)}", e)
                call.reject("Probe failed: ${e.message}", e)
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
        val subfolder = SaveFolder.nameOf(call.getString("subfolder") ?: "")
        val treeUri = call.getString("treeUri")?.trim()?.takeIf { it.isNotEmpty() }
        val firstTitle = call.getString("title")?.takeIf { it.isNotBlank() } ?: "Creelbox Download"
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

        val wifiOnly = call.getBoolean("wifiOnly", false) ?: false
        downloadExecutor.execute {
            val stagingDir = stagingDirOf(jobId)
            val stopped = { session.haltOf(runId) != null }
            var result = failure("download", "Download failed")
            var saveFailed = false
            // A link has no title until the engine has read it.
            var title = firstTitle
            var savedTo = ""
            var stoppedForWifi = false
            val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
            val networkCallback = if (wifiOnly && cm != null) {
                object : ConnectivityManager.NetworkCallback() {
                    private fun checkActive() {
                        val caps = cm.getNetworkCapabilities(cm.activeNetwork)
                        val connected = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
                        val metered = cm.isActiveNetworkMetered
                        if (NetworkPolicy.shouldStopForNetwork(wifiOnly, connected, metered)) {
                            stoppedForWifi = true
                            session.halt(runId, Halt.PAUSE)
                            cancelInEngine(runId)
                        }
                    }

                    override fun onLost(network: Network) = checkActive()
                    override fun onCapabilitiesChanged(network: Network, networkCapabilities: NetworkCapabilities) = checkActive()
                }.also { cb ->
                    try {
                        cm.registerDefaultNetworkCallback(cb)
                    } catch (_: Exception) {
                    }
                }
            } else {
                null
            }
            val wakeLock = (context.getSystemService(Context.POWER_SERVICE) as? PowerManager)
                ?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Creelbox:Download:$jobId")
                ?.apply {
                    setReferenceCounted(false)
                    try {
                        acquire(WAKE_LOCK_TIMEOUT_MS)
                    } catch (_: Exception) {
                    }
                }
            CreelboxDownloadService.startOrUpdate(
                context,
                title,
                "Preparing download…",
                0,
                indeterminate = true
            )

            try {
                if (stopped()) throw MergeStopped()
                stagingDir.mkdirs()

                val preCheck = FreeSpace.checkPreDownloadSpace(stagingDir, availableBytes(context.filesDir), expectedBytes = null)
                if (!preCheck.ok) {
                    throw NotDownloaded(failure(FreeSpace.LOW_STORAGE_CODE, FreeSpace.LOW_STORAGE_MESSAGE))
                }

                val progressCallback = object : ProgressBridge {
                    override fun onProgress(payloadJson: String) {
                        try {
                            val data = JSObject(payloadJson)
                            emit("downloadProgress", data)
                            data.optString("title").takeIf { it.isNotBlank() }?.let { title = it }
                            val pct = data.optDouble("percent", 0.0).toInt()
                            val status = data.optString("status", "downloading")
                            val detail = when (status) {
                                "preparing" -> "Fetching stream…"
                                "saving" -> "Merging and saving…"
                                else -> "Downloading $pct%"
                            }
                            CreelboxDownloadService.startOrUpdate(
                                context,
                                title,
                                detail,
                                pct,
                                indeterminate = status == "preparing" || status == "saving"
                            )
                        } catch (e: Exception) {
                            Log.w(TAG, "Failed to parse progress payload", e)
                        }
                    }
                }

                val page = resolveLink(url)
                if (stopped()) throw MergeStopped()
                fun fetch(muxFallback: String): JSONObject = withCookies(page, cookieFile) { cookies ->
                    val raw = engineModule().callAttr(
                        "download",
                        jobId,
                        runId,
                        page,
                        stagingDir.absolutePath,
                        formatSelector,
                        audioOnly,
                        overlayDir(),
                        progressCallback,
                        qjsPath(),
                        maxHeight,
                        cookies,
                        subtitleLangs,
                        includeAutoSubs,
                        itemIndex,
                        itemId,
                        Build.VERSION.SDK_INT,
                        goal,
                        muxFallback
                    ).toString()
                    val answer = JSONObject(raw)
                    if (answer.optBoolean("ok", false)) return@withCookies answer
                    // A post is not a failure: the queue swaps this row for one per item.
                    throw NotDownloaded(
                        if (answer.optString("code") == "multi_item") JSObject(raw)
                        else failure(answer.optString("code", "ytdlp"), answer.optString("message", "Download failed"))
                    )
                }

                val (json, finalStagedFile) = MuxScheduler.withOneFallback(
                    fetch(""),
                    build = { answer -> stagedFile(answer, stagingDir, title, stopped) }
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
                val saveCheck = FreeSpace.checkPreSaveSpace(targetAvailableBytes(treeUri), fileSize)
                if (!saveCheck.ok) {
                    throw NotDownloaded(failure(FreeSpace.LOW_STORAGE_CODE, FreeSpace.LOW_STORAGE_MESSAGE))
                }
                var savedOutcome: SaveOutcome? = null
                var savedSubCount = 0
                var stagingReadyForCleanup = false
                try {
                    FinishOrder.run(
                        saveMedia = {
                            savedOutcome = saveOutputFile(finalStagedFile, filename, mimeType, subfolder, treeUri)
                        },
                        saveSubtitles = {
                            // Copy any soft phase-2 sidecar subtitle files alongside the media
                            savedSubCount = copySubtitleSidecars(json.optJSONArray("subtitleFiles"), subfolder, treeUri)
                        },
                        cleanupStaging = {
                            stagingReadyForCleanup = true
                        }
                    )
                } catch (e: Exception) {
                    if (savedOutcome == null) saveFailed = true
                    throw e
                }
                val saved = savedOutcome ?: error("saveOutputFile did not produce an outcome")
                title = json.optString("title").ifBlank { title }
                savedTo = saved.displayPath

                result = JSObject().apply {
                    put("ok", true)
                    put("savedUri", saved.uri)
                    put("savedPath", saved.displayPath)
                    put("fellBack", saved.fellBack)
                    put("filename", filename)
                    put("title", title)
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
                session.end(jobId) { halt ->
                    val keep = saveFailed || (failed && (halt?.keepsPartial == true || (halt == null && FreeSpace.keepsPartialOnFailure(result.optString("code"), result.optString("message")))))
                    if (!keep) FreeSpace.deleteStagingDir(stagingRoot(), jobId)
                }
                if (networkCallback != null && cm != null) {
                    try {
                        cm.unregisterNetworkCallback(networkCallback)
                    } catch (_: Exception) {
                    }
                }
                try {
                    if (wakeLock?.isHeld == true) wakeLock.release()
                } catch (_: Exception) {
                }
                CreelboxDownloadService.stopIfIdle()
                DownloadNotices.kindOf(result.optBoolean("ok", false), result.optString("code"), stoppedForWifi, isConnected())?.let { kind ->
                    val detail = if (kind == DownloadNotices.Kind.SAVED) savedTo else if (stoppedForWifi) "Waiting for Wi-Fi" else "Waiting for a connection"
                    CreelboxDownloadService.notifyEnded(context, kind, title, detail)
                }
                // Last: the same job may start again at once.
                call.resolve(result)
                emit("downloadFinished", result)
            }
        }
    }

    private fun isConnected(): Boolean {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return true
        return cm.getNetworkCapabilities(cm.activeNetwork)?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
    }

    private fun stagingRoot() = File(context.filesDir, "staging")

    private fun stagingDirOf(jobId: String) = File(stagingRoot(), DownloadSession.folderOf(jobId))

    private fun availableBytes(dir: File): Long? = try {
        StatFs(dir.absolutePath).availableBytes
    } catch (_: Exception) {
        null
    }

    private fun targetAvailableBytes(treeUri: String?): Long? {
        if (treeUri != null) return null
        return availableBytes(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS))
    }

    /** The engine's answer when there is no result. */
    private class NotDownloaded(val result: JSObject) : Exception()

    /** The finished file, after joining its two tracks if it came as such. [answer] gets the name it now has. */
    private fun stagedFile(answer: JSONObject, stagingDir: File, displayTitle: String, isCancelled: () -> Boolean): File {
        if (!answer.optBoolean("needsMux", false)) return repackedFile(answer, stagingDir, displayTitle, isCancelled)
        val isWebm = answer.optBoolean("isWebm", false)
        val merged = File(stagingDir, if (isWebm) "merged.webm" else "merged.mp4")
        val videoFile = File(answer.getString("videoPath"))
        val audioFile = File(answer.getString("audioPath"))
        val t0 = System.currentTimeMillis()
        CreelboxDownloadService.startOrUpdate(context, displayTitle, "Merging HD video & audio…", 99, indeterminate = true)
        AndroidMediaMuxer.mux(videoFile, audioFile, merged, isWebm, isCancelled)
        Log.i(TAG, "Muxed ${answer.optInt("height")}p (${answer.optString("filename")}) in ${System.currentTimeMillis() - t0}ms")
        FreeSpace.deleteMuxInputsAfterSuccess(stagingDir, listOf(videoFile, audioFile), merged)
        return merged
    }

    /** What came is better than nothing: if it cannot be turned into a real MP4 or M4A file, it stays as it is. */
    private fun repackedFile(answer: JSONObject, stagingDir: File, displayTitle: String, isCancelled: () -> Boolean): File {
        val source = File(answer.getString("filePath"))
        val plan = answer.optJSONObject("repack") ?: return source
        val filename = plan.getString("filename")
        val repacked = File(stagingDir, "merged.${filename.substringAfterLast('.')}")
        val t0 = System.currentTimeMillis()
        CreelboxDownloadService.startOrUpdate(context, displayTitle, "Preparing the file…", 99, indeterminate = true)
        try {
            AndroidMediaMuxer.repack(source, repacked, plan.getBoolean("video"), plan.getBoolean("audio"), plan.getDouble("duration"), isCancelled)
        } catch (e: MergeStopped) {
            throw e
        } catch (e: Exception) {
            Log.w(TAG, "Saved ${answer.optString("filename")} as it came", e)
            return source
        }
        Log.i(TAG, "Repacked $filename in ${System.currentTimeMillis() - t0}ms")
        FreeSpace.deleteMuxInputsAfterSuccess(stagingDir, listOf(source), repacked)
        answer.put("filename", filename).put("mimeType", plan.getString("mimeType"))
        return repacked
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
        DownloadJournal.keyOf(call.getString("runId"), call.getString("jobId"))?.let { journal.ack(it) }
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
            if (!keepPartial) stagingDirOf(jobId).let { dir -> session.whenIdle(dir.name) { FreeSpace.deleteStagingDir(stagingRoot(), jobId) } }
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
        pick(call, intent, "handleFilePicked")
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
                val file = context.contentResolver.openInputStream(uri)?.use { CookieFiles.import(it, importedCookies()) }
                    ?: return@execute call.resolve(notPicked("not_cookies"))
                call.resolve(JSObject().apply {
                    put("cancelled", false)
                    put("path", file.absolutePath)
                })
            } catch (e: Exception) {
                Log.e(TAG, "handleFilePicked failed", e)
                call.resolve(notPicked("unreadable"))
            }
        }
    }

    private fun notPicked(reason: String) = JSObject().apply {
        put("cancelled", false)
        put("reason", reason)
    }

    /** Some phones, and work profiles, have no app that shows files. Not caught, the app would end. */
    private fun pick(call: PluginCall, intent: Intent, callback: String) {
        try {
            startActivityForResult(call, intent, callback)
        } catch (e: ActivityNotFoundException) {
            Log.w(TAG, "No app to choose a file", e)
            call.resolve(notPicked("no_picker"))
        }
    }

    /** Not in backups, see `backup_rules.xml`: on a new phone the settings can name a file that is not there. */
    private fun importedCookies() = File(context.filesDir, "cookies")

    @PluginMethod
    fun hasCookieFile(call: PluginCall) {
        val path = call.getString("path") ?: ""
        call.resolve(JSObject().apply { put("exists", CookieFiles.imported(path, importedCookies()) != null) })
    }

    @PluginMethod
    fun deleteCookieFile(call: PluginCall) {
        val path = call.getString("path") ?: ""
        call.resolve(JSObject().apply { put("ok", CookieFiles.deleteImported(path, importedCookies())) })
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
        pick(call, intent, "handleFolderPicked")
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
                val desc = cm?.primaryClipDescription
                val mayHaveText = desc == null || desc.hasMimeType("text/*")
                val clip = if (mayHaveText) cm?.primaryClip else null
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
                    // What was picked is a tree, and a file manager shows a document: the folder at its root.
                    val tree = Uri.parse(treeUri)
                    val folder = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree))
                    val intent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(folder, DocumentsContract.Document.MIME_TYPE_DIR)
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    // Not asked before: from Android 11 on the question finds no app, even when there is one.
                    try {
                        context.startActivity(intent)
                        call.resolve(JSObject().apply { put("opened", true) })
                        return@runOnUiThread
                    } catch (e: Exception) {
                        Log.w(TAG, "No file manager shows the chosen folder", e)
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

    private fun tempCache() = TempCache(context.filesDir, context.cacheDir, session)

    @PluginMethod
    fun getTempCacheStats(call: PluginCall) {
        executor.execute {
            val cacheBytes = tempCache().bytes()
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
                tempCache().clear()
                call.resolve(JSObject().apply { put("ok", true) })
            } catch (e: Exception) {
                call.resolve(JSObject().apply { put("ok", false); put("message", e.message ?: "Failed") })
            }
        }
    }

    @PluginMethod
    fun pruneOrphanStaging(call: PluginCall) {
        val idsArray = call.getArray("activeJobIds")
        if (idsArray == null) {
            call.resolve(JSObject().apply { put("removed", 0) })
            return
        }
        val keep = buildSet {
            for (i in 0 until idsArray.length()) {
                val id = idsArray.optString(i, "")
                if (id.isNotBlank()) add(id)
            }
        }
        executor.execute {
            val removed = tempCache().pruneOrphans(keep)
            call.resolve(JSObject().apply { put("removed", removed) })
        }
    }

    @PluginMethod
    fun getDeviceAbi(call: PluginCall) {
        val abi = Build.SUPPORTED_ABIS.firstOrNull() ?: "arm64-v8a"
        call.resolve(JSObject().apply { put("abi", abi) })
    }

    @PluginMethod
    fun installApkFromUrl(call: PluginCall) {
        val urlString = call.getString("url")?.trim()
        if (urlString.isNullOrEmpty() || !UpdateCheck.isAllowedUpdateUrl(urlString)) {
            call.resolve(JSObject().apply {
                put("ok", false)
                put("message", "Only HTTPS GitHub release URLs are allowed for updates")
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
                    put("message", "Allow Creelbox to install unknown apps, then come back and try again.")
                })
            }
            return
        }

        // A second tap, or one after the page was loaded again, would empty the file that is being written.
        if (!apkLoading.compareAndSet(false, true)) {
            call.resolve(JSObject().apply {
                put("ok", false)
                put("message", "The new version is already being loaded.")
            })
            return
        }

        val initialUrl = urlString
        executor.execute {
            val updatesDir = File(context.cacheDir, "updates").apply { mkdirs() }
            val apkFile = File(updatesDir, "creelbox-update.apk")
            try {
                var currentUrl: String = initialUrl
                var conn: HttpURLConnection? = null
                for (hop in 0 until 5) {
                    if (!UpdateCheck.isAllowedUpdateUrl(currentUrl)) {
                        throw SecurityException("Update redirect to disallowed host rejected")
                    }
                    val attempt = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                        connectTimeout = 15_000
                        readTimeout = 30_000
                        instanceFollowRedirects = false
                    }
                    attempt.connect()
                    val code = attempt.responseCode
                    if (code in 300..399) {
                        val nextLocation = attempt.getHeaderField("Location") ?: throw IllegalStateException("Redirect missing Location")
                        attempt.disconnect()
                        currentUrl = URL(URL(currentUrl), nextLocation).toString()
                        continue
                    }
                    conn = attempt
                    break
                }
                val activeConn = conn ?: throw IllegalStateException("Too many redirects downloading update")
                if (activeConn.responseCode !in 200..299) {
                    throw IllegalStateException("HTTP ${activeConn.responseCode} downloading update")
                }
                val total = activeConn.contentLengthLong
                if (total > UpdateCheck.MAX_APK_BYTES) {
                    throw SecurityException("Update APK exceeds maximum allowed size")
                }
                var downloaded = 0L
                val startMs = System.currentTimeMillis()
                var lastEmit = 0L

                activeConn.inputStream.use { input ->
                    FileOutputStream(apkFile).use { output ->
                        val buf = ByteArray(64 * 1024)
                        while (true) {
                            val read = input.read(buf)
                            if (read <= 0) break
                            downloaded += read
                            if (downloaded > UpdateCheck.MAX_APK_BYTES) {
                                throw SecurityException("Update APK exceeds maximum allowed size")
                            }
                            output.write(buf, 0, read)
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
                activeConn.disconnect()

                val pm = context.packageManager
                @Suppress("DEPRECATION")
                val pkgFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) PackageManager.GET_SIGNING_CERTIFICATES else PackageManager.GET_SIGNATURES
                val installedInfo = pm.getPackageInfo(context.packageName, pkgFlags)
                val archiveInfo = pm.getPackageArchiveInfo(apkFile.absolutePath, pkgFlags)
                    ?: throw SecurityException("Downloaded file is not a valid APK")
                val installedVer = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) installedInfo.longVersionCode else @Suppress("DEPRECATION") installedInfo.versionCode.toLong()
                val archiveVer = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) archiveInfo.longVersionCode else @Suppress("DEPRECATION") archiveInfo.versionCode.toLong()
                fun signerSet(info: android.content.pm.PackageInfo): Set<String> {
                    val sigs = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                        info.signingInfo?.apkContentsSigners
                    } else {
                        @Suppress("DEPRECATION")
                        info.signatures
                    } ?: return emptySet()
                    return sigs.map { sig ->
                        java.security.MessageDigest.getInstance("SHA-256").digest(sig.toByteArray())
                            .joinToString(":") { b -> "%02X".format(b) }
                    }.toSet()
                }
                if (!UpdateCheck.isAcceptableApkInfo(context.packageName, archiveInfo.packageName, installedVer, archiveVer, signerSet(installedInfo), signerSet(archiveInfo))) {
                    throw SecurityException("Update APK failed package, version, or signature verification")
                }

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
            } finally {
                apkLoading.set(false)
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
                tempFile.writeText(UpdateCheck.redactDiagnosticText(report))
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
        fun answer(reason: String?) = call.resolve(JSObject().apply {
            put("opened", reason == null)
            if (reason != null) put("reason", reason)
        })
        if (uriString.isNullOrEmpty()) return answer("missing")
        // Reading a file, even only to see whether it is there, stays off the main thread.
        executor.execute {
            val reason = try {
                val saved = Uri.parse(uriString)
                // Rows saved on Android 8 and 9 by older versions hold a file:// link, which Android refuses to pass on.
                val uri = if (saved.scheme == "file") shareableUri(File(requireNotNull(saved.path))) else saved
                context.contentResolver.openFileDescriptor(uri, "r")?.close()
                context.startActivity(Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(uri, mimeType)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                })
                null
            } catch (e: Exception) {
                Log.w(TAG, "openSavedUri failed", e)
                when (e) {
                    is FileNotFoundException -> "missing"
                    is ActivityNotFoundException -> "no_app"
                    else -> "failed"
                }
            }
            answer(reason)
        }
    }

    private fun shareableUri(file: File): Uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)

    private data class SaveOutcome(val uri: String, val displayPath: String, val fellBack: Boolean)

    private fun saveOutputFile(
        source: File,
        filename: String,
        mimeType: String,
        subfolder: String,
        treeUri: String?
    ): SaveOutcome {
        return if (treeUri != null) {
            try {
                val (uri, displayPath) = copyToSafFolder(source, filename, mimeType, Uri.parse(treeUri), subfolder)
                SaveOutcome(uri, displayPath, fellBack = false)
            } catch (e: Exception) {
                Log.w(TAG, "SAF write failed for $treeUri, falling back to Downloads/Creelbox", e)
                val (uri, displayPath) = copyToPublicDownloads(source, filename, mimeType, subfolder)
                SaveOutcome(uri, displayPath, fellBack = true)
            }
        } else {
            val (uri, displayPath) = copyToPublicDownloads(source, filename, mimeType, subfolder)
            SaveOutcome(uri, displayPath, fellBack = false)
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

    /** The page behind a share or short link. Everything after this is about that page. */
    private fun resolveLink(url: String): String {
        val raw = engineModule().callAttr("resolve_link", url, overlayDir()).toString()
        val answer = JSONObject(raw)
        if (answer.optBoolean("ok", false)) return answer.getString("url")
        throw NotDownloaded(JSObject(raw))
    }

    /** Runs [block] with a file of the cookies that belong to the site of [url], or null. */
    private fun <T> withCookies(url: String, cookieFile: String?, block: (String?) -> T): T {
        val imported = cookieFile?.let { CookieFiles.imported(it, importedCookies()) }?.readText()
        // yt-dlp says what is wrong with a file that is no cookie file.
        val text = if (imported != null && !SiteCookies.isReadable(imported)) imported
        else {
            val explore by lazy { exploreCookies() }
            SiteCookies.forUrl(url, imported) { explore?.getCookie(it) }
        }
        return cookieFiles(context).use(text, block)
    }

    /** Null when Explore does not answer. Most videos need no sign-in, so that must not stop them. */
    private fun exploreCookies(): CookieManager? = try {
        ExploreProfile.cookieManager()
    } catch (e: Exception) {
        Log.w(TAG, "Going on without the cookies of Explore", e)
        null
    }

    private fun copyToSafFolder(
        source: File,
        filename: String,
        mimeType: String,
        treeUri: Uri,
        subfolder: String
    ): Pair<String, String> {
        val resolvedMime = SaveTarget.mimeTypeFor(filename, mimeType)
        val rootDoc = DocumentFile.fromTreeUri(context, treeUri)
            ?: throw IllegalStateException("Selected SAF folder is no longer accessible")
        val folder = if (subfolder.isEmpty()) rootDoc
        else {
            val existingDirs = rootDoc.listFiles().filter { it.isDirectory }
            val matchedName = SaveTarget.matchFolderName(existingDirs.mapNotNull { it.name }, subfolder)
            matchedName?.let { name -> existingDirs.firstOrNull { it.name == name } }
                ?: rootDoc.createDirectory(subfolder)
                ?: throw IllegalStateException("Could not create the folder $subfolder in the selected folder")
        }
        val targetDoc = folder.createFile(resolvedMime, filename)
            ?: throw IllegalStateException("Could not create $filename in selected folder")
        try {
            val out = context.contentResolver.openOutputStream(targetDoc.uri)
                ?: throw IllegalStateException("Could not open SAF output stream")
            out.use { stream ->
                FileInputStream(source).use { input ->
                    input.copyTo(stream, bufferSize = 64 * 1024)
                }
            }
        } catch (e: Exception) {
            targetDoc.delete()
            throw e
        }
        val shown = listOf(rootDoc.name?.takeIf { it.isNotBlank() } ?: "Selected Folder", subfolder, filename)
        return targetDoc.uri.toString() to shown.filter { it.isNotEmpty() }.joinToString("/")
    }

    private fun copyToPublicDownloads(
        source: File,
        filename: String,
        mimeType: String,
        subfolder: String
    ): Pair<String, String> {
        val resolvedMime = SaveTarget.mimeTypeFor(filename, mimeType)
        val creelboxFolder = if (subfolder.isEmpty()) "Creelbox" else "Creelbox/$subfolder"
        val relPath = "${Environment.DIRECTORY_DOWNLOADS}/$creelboxFolder"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, filename)
                put(MediaStore.Downloads.MIME_TYPE, resolvedMime)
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
            val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), creelboxFolder)
            dir.mkdirs()
            val target = SaveTarget.uniqueFile(dir, filename)
            SaveTarget.copyFileSafely(source, target)
            // Nothing else tells the gallery and file apps about a file written directly.
            MediaScannerConnection.scanFile(context, arrayOf(target.absolutePath), arrayOf(resolvedMime), null)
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
        private val downloadExecutor = Executors.newSingleThreadExecutor(engineThreads("creelbox-download"))
        private val cancelExecutor = Executors.newSingleThreadExecutor(engineThreads("creelbox-cancel"))
        private const val WAKE_LOCK_TIMEOUT_MS = (6L * 60L + 5L) * 60L * 1000L

        private var cookieFiles: CookieFiles? = null
        private val apkLoading = AtomicBoolean(false)

        /** Clears what a killed app left behind the first time it is asked, when no run can have a file yet. */
        private fun cookieFiles(context: Context): CookieFiles = synchronized(session) {
            cookieFiles ?: CookieFiles(File(context.noBackupFilesDir, "run-cookies")).also { files ->
                files.sweep()
                // Where earlier versions put them.
                context.cacheDir.listFiles { file -> file.name.startsWith("explore-cookies-") }?.forEach { it.delete() }
                cookieFiles = files
            }
        }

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
