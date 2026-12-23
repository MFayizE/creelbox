package com.creelbox.app

/**
 * Which downloads run, and what their foreground service should be doing about it.
 *
 * Android refuses to start a foreground service from the background, so the service stays up from
 * the first download until the queue says it has nothing more ([release]), not only until the
 * running download ends. Plain Kotlin and thread-safe: downloads, plugin calls and the service's
 * own callbacks all arrive on different threads.
 */
internal class DownloadSession {
    /** The service to stop, and the start it is for. Android ignores the stop if a newer start is on its way. */
    class Stop(val owner: Any, val startId: Int)

    private enum class Service { OFF, STARTING, ON }

    private val jobs = LinkedHashSet<String>()
    private val cancelled = HashSet<String>()
    private val stoppedByTimeout = HashSet<String>()
    private var queueHasMore = false
    private var timeLimitReached = false
    private var service = Service.OFF
    private var owner: Any? = null
    private var startId = 0

    private fun wanted() = jobs.isNotEmpty() || queueHasMore

    private fun off() {
        service = Service.OFF
        owner = null
    }

    /** False when this job already runs. */
    @Synchronized
    fun begin(jobId: String): Boolean {
        if (!jobs.add(jobId)) return false
        cancelled.remove(jobId)
        stoppedByTimeout.remove(jobId)
        queueHasMore = true
        timeLimitReached = false
        return true
    }

    @Synchronized
    fun end(jobId: String) {
        jobs.remove(jobId)
        cancelled.remove(jobId)
        stoppedByTimeout.remove(jobId)
    }

    /** The queue has nothing more to start, or nobody is left to start it. */
    @Synchronized
    fun release() {
        queueHasMore = false
    }

    /** A new page takes over: the queue may go on after the download that runs. */
    @Synchronized
    fun attach() {
        if (jobs.isNotEmpty()) queueHasMore = true
    }

    @Synchronized
    fun activeJobs(): List<String> = jobs.toList()

    /** Remembers a cancel for a job that still waits for a thread, where the engine cannot see it yet. */
    @Synchronized
    fun cancel(jobId: String) {
        if (jobId in jobs) cancelled.add(jobId)
    }

    @Synchronized
    fun isCancelled(jobId: String): Boolean = jobId in cancelled

    @Synchronized
    fun endedByTimeout(jobId: String): Boolean = jobId in stoppedByTimeout

    /** True when the caller must start the service now. Answer with [startRefused] if Android says no. */
    @Synchronized
    fun requestStart(): Boolean {
        if (service != Service.OFF || jobs.isEmpty() || timeLimitReached) return false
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

    /** Android's time limit for the service. Returns the downloads to cancel. */
    @Synchronized
    fun timedOut(): List<String> {
        off()
        queueHasMore = false
        timeLimitReached = true
        stoppedByTimeout.addAll(jobs)
        cancelled.addAll(jobs)
        return jobs.toList()
    }

    @Synchronized
    fun destroyed(owner: Any) {
        if (this.owner === owner) off()
    }
}
