package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.concurrent.CyclicBarrier
import java.util.concurrent.atomic.AtomicInteger
import kotlin.concurrent.thread

class DownloadSessionTest {
    private val session = DownloadSession()
    private val service = Any()

    /** A job is running and its service is up. */
    private fun running(jobId: String, startId: Int = 1) {
        assertTrue(session.begin(jobId))
        assertTrue(session.requestStart())
        assertTrue(session.started(service, startId))
    }

    @Test
    fun `the service stays between two queued downloads`() {
        running("one")
        session.end("one")
        assertNull(session.takeStop())
        session.begin("two")
        assertFalse("already up: no second start, which Android refuses in the background", session.requestStart())
        assertTrue(session.whileOn { })
    }

    @Test
    fun `the service stops once the queue is empty, and only once`() {
        running("one", startId = 4)
        session.end("one")
        session.release()
        val stop = session.takeStop()
        assertSame(service, stop?.owner)
        assertEquals(4, stop?.startId)
        assertNull(session.takeStop())
        assertFalse(session.whileOn { })
    }

    @Test
    fun `a release while a download still runs waits for it`() {
        running("one")
        session.release()
        assertNull(session.takeStop())
        session.end("one")
        assertSame(service, session.takeStop()?.owner)
    }

    @Test
    fun `an app opened again during a download keeps the service for the next one`() {
        running("one")
        session.release()
        session.attach()
        session.end("one")
        assertNull(session.takeStop())
        session.begin("two")
        assertFalse(session.requestStart())
        session.end("two")
        session.release()
        assertSame(service, session.takeStop()?.owner)
    }

    @Test
    fun `an app opened with nothing running does not hold the service`() {
        running("one")
        session.release()
        session.end("one")
        session.attach()
        assertSame(service, session.takeStop()?.owner)
    }

    @Test
    fun `a download that begins after a stop asks for a new start`() {
        running("one", startId = 1)
        session.end("one")
        session.release()
        assertEquals("the stop names the start it is for, so Android ignores it after a newer one", 1, session.takeStop()?.startId)
        session.begin("two")
        assertTrue(session.requestStart())
        assertTrue(session.started(service, 2))
        session.release()
        session.end("two")
        assertEquals(2, session.takeStop()?.startId)
    }

    @Test
    fun `work that ends before Android delivers the start is stopped on delivery, not before`() {
        session.begin("one")
        assertTrue(session.requestStart())
        session.end("one")
        session.release()
        assertNull("stopping now would crash: the service has not called startForeground yet", session.takeStop())
        assertFalse(session.started(service, 1))
        assertFalse(session.whileOn { })
    }

    @Test
    fun `the end of an old service does not touch the new one`() {
        running("one")
        session.end("one")
        session.release()
        session.takeStop()
        val next = Any()
        session.begin("two")
        assertTrue(session.requestStart())
        session.destroyed(service)
        assertFalse("the new start is still on its way", session.requestStart())
        assertTrue(session.started(next, 1))
        session.destroyed(service)
        assertTrue(session.whileOn { })
    }

    @Test
    fun `a service that Android destroys is started again by the running download`() {
        running("one")
        session.destroyed(service)
        assertFalse(session.whileOn { })
        assertTrue(session.requestStart())
    }

    @Test
    fun `a refused start can be tried again`() {
        session.begin("one")
        assertTrue(session.requestStart())
        assertFalse(session.requestStart())
        session.startRefused()
        assertTrue(session.requestStart())
    }

    @Test
    fun `after the time limit nothing restarts the service until a new download begins`() {
        running("one")
        assertEquals(listOf("one"), session.timedOut())
        assertTrue(session.endedByTimeout("one"))
        assertFalse(session.whileOn { })
        assertFalse("the last progress of the stopped download", session.requestStart())
        session.end("one")
        assertFalse(session.endedByTimeout("one"))
        session.begin("two")
        assertTrue(session.requestStart())
    }

    @Test
    fun `the time limit also stops a download that still waits for a thread`() {
        session.begin("one")
        session.timedOut()
        assertTrue(session.isCancelled("one"))
        assertTrue(session.endedByTimeout("one"))
    }

    @Test
    fun `nothing starts the service when no download runs`() {
        assertFalse(session.requestStart())
        running("one")
        session.end("one")
        session.destroyed(service)
        assertFalse(session.requestStart())
    }

    @Test
    fun `one job cannot run twice at the same time`() {
        assertTrue(session.begin("one"))
        assertFalse(session.begin("one"))
        assertEquals(listOf("one"), session.activeJobs())
        session.end("one")
        assertTrue(session.begin("one"))
    }

    @Test
    fun `a cancel reaches a download that still waits for a thread, and not the next run`() {
        session.begin("one")
        session.cancel("one")
        assertTrue(session.isCancelled("one"))
        session.end("one")
        session.begin("one")
        assertFalse(session.isCancelled("one"))
        session.cancel("probe-1")
        session.begin("probe-1")
        assertFalse(session.isCancelled("probe-1"))
    }

    @Test
    fun `many threads at once ask for one start and one stop`() {
        val starts = AtomicInteger()
        val stops = AtomicInteger()
        fun together(action: (Int) -> Unit) {
            val barrier = CyclicBarrier(8)
            (0 until 8).map { n -> thread { barrier.await(); action(n) } }.forEach { it.join() }
        }
        repeat(200) { round ->
            starts.set(0)
            stops.set(0)
            together { n -> session.begin("$round-$n"); if (session.requestStart()) starts.incrementAndGet() }
            assertEquals(1, starts.get())
            assertTrue(session.started(service, round))
            session.release()
            together { n -> session.end("$round-$n"); if (session.takeStop() != null) stops.incrementAndGet() }
            assertEquals(1, stops.get())
        }
    }
}
