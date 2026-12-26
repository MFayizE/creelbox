package com.creelbox.app

import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertSame
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

class MainThreadTest {
    @Volatile private var ui: Thread? = null
    private val looper = Executors.newSingleThreadExecutor { Thread(it, "ui").also { thread -> ui = thread } }

    private fun mainThread(timeoutMs: Long = 5_000, takesWork: Boolean = true) = MainThread(
        isCurrent = { Thread.currentThread() === ui },
        post = { work -> if (takesWork) looper.execute(work); takesWork },
        timeoutMs = timeoutMs
    )

    @After
    fun stop() {
        looper.shutdownNow()
    }

    @Test
    fun aBackgroundThreadGetsTheAnswerOfTheMainThread() {
        val ranOn = mainThread().call { Thread.currentThread() }
        assertSame(ui, ranOn)
    }

    @Test
    fun theMainThreadDoesNotWaitForItself() {
        val main = mainThread()
        val answer = looper.submit<String> { main.call { "at once" } }.get(5, TimeUnit.SECONDS)
        assertEquals("at once", answer)
    }

    @Test
    fun aFailureKeepsItsReason() {
        val reason = IllegalStateException("no such profile")
        assertSame(reason, assertThrows(IllegalStateException::class.java) { mainThread().call { throw reason } })
    }

    @Test
    fun aMainThreadThatDoesNotAnswerIsNotWaitedForForever() {
        val busy = CountDownLatch(1)
        looper.execute { busy.await() }
        val failure = assertThrows(IllegalStateException::class.java) { mainThread(timeoutMs = 50).call { "late" } }
        busy.countDown()
        assertTrue(failure.message.orEmpty(), failure.message.orEmpty().contains("did not answer"))
    }

    @Test
    fun aMainThreadThatHasEndedIsAFailure() {
        assertThrows(IllegalStateException::class.java) { mainThread(takesWork = false).call { "never" } }
    }
}
