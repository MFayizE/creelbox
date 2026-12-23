package com.creelbox.app

/** Why a run was told to stop, weakest first: of several reasons the strongest counts. [code] is what the queue reads. */
internal enum class Halt(val code: String, val keepsPartial: Boolean) {
    TIMEOUT("timeout", true),
    PAUSE("paused", true),
    CANCEL("cancelled", false)
}

/**
 * Which downloads run, and what their foreground service should be doing about it.
 *
 * Android refuses to start a foreground service from the background, so the service stays up from
 * the first download until the queue says it has nothing more ([release]), not only until the
 * running download ends. Plain Kotlin and thread-safe: downloads, plugin calls and the service's
 * own callbacks all arrive on different threads.
 *
 * A job is a row of the queue, and may run many times. Each run has a name of its own that never
 * comes back, so a stop that arrives early or late cannot hit another run of the same job.
 */
internal class DownloadSession {
    /** The service to stop, and the start it is for. Android ignores the stop if a newer start is on its way. */
    class Stop(val owner: Any, val startId: Int)

    private enum class Service { OFF, STARTING, ON }

    /** The run of each job that runs. */
    private val runs = LinkedHashMap<String, String>()

    /** By run, also for a while after it ended or before it began. */
    private val halts = object : LinkedHashMap<String, Halt>() {
        override fun removeEldestEntry(eldest: Map.Entry<String, Halt>) = size > MAX_HALTS
    }
    private var queueHasMore = false
    private var timeLimitReached = false
    private var service = Service.OFF
    private var owner: Any? = null
    private var startId = 0

    private fun wanted() = runs.isNotEmpty() || queueHasMore

    private fun off() {
        service = Service.OFF
        owner = null
    }

    /** False when a run of this job still goes on, even if it was told to stop. */
    @Synchronized
    fun begin(jobId: String, runId: String): Boolean {
        if (jobId in runs) return false
        runs[jobId] = runId
        queueHasMore = true
        timeLimitReached = false
        return true
    }

    /** [cleanUp] gets the last word on why the run stopped, and no run of the job can begin until it is done. */
    @Synchronized
    fun end(jobId: String, cleanUp: (Halt?) -> Unit = {}) {
        try {
            cleanUp(runs[jobId]?.let { halts[it] })
        } finally {
            runs.remove(jobId)
        }
    }

    /** Runs [action] if no run uses the staging folder [folder], and keeps one from beginning meanwhile. */
    @Synchronized
    fun whenIdle(folder: String, action: () -> Unit) {
        if (runs.keys.none { folderOf(it) == folder }) action()
    }

    /** The queue has nothing more to start, or nobody is left to start it. */
    @Synchronized
    fun release() {
        queueHasMore = false
    }

    /** A new page takes over: the queue may go on after the download that runs. */
    @Synchronized
    fun attach() {
        if (runs.isNotEmpty()) queueHasMore = true
    }

    /** What [action] gives, or null while a download runs: yt-dlp must not change under it, nor the app end. */
    fun <T : Any> unlessRunning(action: () -> T): T? = if (activeRuns().isEmpty()) action() else null

    @Synchronized
    fun activeRuns(): Map<String, String> = runs.toMap()

    /** Remembers a stop, also for a run that still waits for a thread, where the engine cannot see it yet. */
    @Synchronized
    fun halt(runId: String, why: Halt) {
        halts[runId] = maxOf(why, halts.remove(runId) ?: why)
    }

    @Synchronized
    fun haltOf(runId: String): Halt? = halts[runId]

    /** True when the caller must start the service now. Answer with [startRefused] if Android says no. */
    @Synchronized
    fun requestStart(): Boolean {
        if (service != Service.OFF || runs.isEmpty() || timeLimitReached) return false
        service = Service.STARTING
        return true
    }

    @Synchronized
    fun startRefused() {
        if (service == Service.STARTING) off()
    }

    /** The service is up. False when the work ended meanwhile, and it must stop itself again. */
    @Synchronized
    fun started(owner: Any, startId: Int): Boolean {
        if (!wanted() || timeLimitReached) {
            off()
            return false
        }
        service = Service.ON
        this.owner = owner
        this.startId = startId
        return true
    }

    /** The service to stop now, if it is up and no longer needed. One still starting stops in [started]. */
    @Synchronized
    fun takeStop(): Stop? {
        val current = owner
        if (current == null || wanted()) return null
        off()
        return Stop(current, startId)
    }

    /** Runs [action] while the service is certain to be up. */
    @Synchronized
    fun whileOn(action: () -> Unit): Boolean {
        if (service != Service.ON) return false
        action()
        return true
    }

    /** Android's time limit for the service. Returns the runs to stop. */
    @Synchronized
    fun timedOut(): List<String> {
        off()
        queueHasMore = false
        timeLimitReached = true
        runs.values.forEach { halt(it, Halt.TIMEOUT) }
        return runs.values.toList()
    }

    @Synchronized
    fun destroyed(owner: Any) {
        if (this.owner === owner) off()
    }

    companion object {
        private const val MAX_HALTS = 256

        /** The name of the job's staging folder. */
        fun folderOf(jobId: String): String = jobId.replace(Regex("[^A-Za-z0-9_-]"), "_")
    }
}
