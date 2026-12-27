package com.creelbox.app

import android.os.Handler
import android.os.Looper
import java.util.concurrent.ExecutionException
import java.util.concurrent.FutureTask
import java.util.concurrent.TimeUnit
import java.util.concurrent.TimeoutException

/** Lets any thread ask the main thread for something that only it may do, and waits for the answer. */
internal class MainThread(
    private val isCurrent: () -> Boolean,
    private val post: (Runnable) -> Boolean,
    private val timeoutMs: Long = 10_000
) {
    fun <T> call(work: () -> T): T {
        if (isCurrent()) return work()
        val task = FutureTask(work)
        check(post(task)) { "The main thread has ended" }
        try {
            return task.get(timeoutMs, TimeUnit.MILLISECONDS)
        } catch (e: ExecutionException) {
            throw e.cause ?: e
        } catch (e: TimeoutException) {
            task.cancel(false)
            throw IllegalStateException("The main thread did not answer", e)
        }
    }

    companion object {
        val ofApp: MainThread by lazy {
            val looper = Looper.getMainLooper()
            val handler = Handler(looper)
            MainThread(isCurrent = { looper.thread === Thread.currentThread() }, post = { handler.post(it) })
        }
    }
}
