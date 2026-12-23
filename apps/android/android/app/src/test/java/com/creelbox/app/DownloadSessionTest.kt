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

    private fun begin(jobId: String, runId: String = "$jobId-1") = session.begin(jobId, runId)

    /** A job is running and its service is up. */
    private fun running(jobId: String, startId: Int = 1) {
        assertTrue(begin(jobId))
        assertTrue(session.requestStart())
        assertTrue(session.started(service, startId))
    }

    @Test
    fun `the service stays between two queued downloads`() {
        running("one")
        session.end("one")
        assertNull(session.takeStop())
        begin("two")
        assertFalse("already up: no second start, which Android refuses in the background", session.requestStart())
        assertTrue(session.whileOn { })
    }

    @Test
    fun `yt-dlp is not updated while a download runs, also one that was told to stop`() {
        assertEquals("updated", session.unlessRunning { "updated" })
        begin("one")
        session.halt("one-1", Halt.CANCEL)
        var asked = false
        assertNull(session.unlessRunning { asked = true })
        assertFalse(asked)
        session.end("one")
        assertEquals("updated", session.unlessRunning { "updated" })
    }

    @Test
    fun `a long update does not hold up a download that begins meanwhile`() {
        session.unlessRunning { thread { assertTrue(begin("one")) }.join(5_000) }
        assertEquals(mapOf("one" to "one-1"), session.activeRuns())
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
        begin("two")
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
        begin("two")
        assertTrue(session.requestStart())
        assertTrue(session.started(service, 2))
        session.release()
        session.end("two")
        assertEquals(2, session.takeStop()?.startId)
    }

    @Test
    fun `work that ends before Android delivers the start is stopped on delivery, not before`() {
        begin("one")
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
        begin("two")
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
        begin("one")
        assertTrue(session.requestStart())
        assertFalse(session.requestStart())
        session.startRefused()
        assertTrue(session.requestStart())
    }

    @Test
    fun `after the time limit nothing restarts the service until a new download begins`() {
        running("one")
        assertEquals(listOf("one-1"), session.timedOut())
        assertEquals(Halt.TIMEOUT, session.haltOf("one-1"))
        assertFalse(session.whileOn { })
        assertFalse("the last progress of the stopped download", session.requestStart())
        session.end("one")
        begin("two")
        assertNull(session.haltOf("two-1"))
        assertTrue(session.requestStart())
    }

    @Test
    fun `the time limit also stops a download that still waits for a thread`() {
        begin("one")
        session.timedOut()
        assertEquals(Halt.TIMEOUT, session.haltOf("one-1"))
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
        assertTrue(begin("one"))
        assertFalse(begin("one"))
        assertEquals(mapOf("one" to "one-1"), session.activeRuns())
        session.end("one")
        assertTrue(begin("one"))
    }

    @Test
    fun `a stop reaches a run that still waits for a thread, and not the next run of the job`() {
        begin("one", "r1")
        session.halt("r1", Halt.CANCEL)
        assertEquals(Halt.CANCEL, session.haltOf("r1"))
        session.end("one")
        begin("one", "r2")
        assertNull(session.haltOf("r2"))
        session.halt("r1", Halt.CANCEL)
        assertNull("nor when it arrives late", session.haltOf("r2"))
    }

    @Test
    fun `a stop that comes before its run still counts, and only for that run`() {
        session.halt("r1", Halt.PAUSE)
        begin("one", "r1")
        begin("two", "r2")
        assertEquals(Halt.PAUSE, session.haltOf("r1"))
        assertNull(session.haltOf("r2"))
    }

    @Test
    fun `a job whose last run still stops does not start another`() {
        begin("one", "r1")
        session.halt("r1", Halt.PAUSE)
        assertFalse(begin("one", "r2"))
        assertEquals(mapOf("one" to "r1"), session.activeRuns())
        session.end("one")
        assertTrue(begin("one", "r2"))
    }

    @Test
    fun `a pause, a cancel and the time limit are told apart, and a cancel wins`() {
        for ((given, expected) in listOf(
            listOf(Halt.PAUSE) to Halt.PAUSE,
            listOf(Halt.PAUSE, Halt.CANCEL) to Halt.CANCEL,
            listOf(Halt.CANCEL, Halt.PAUSE) to Halt.CANCEL,
            listOf(Halt.TIMEOUT, Halt.CANCEL) to Halt.CANCEL,
            listOf(Halt.TIMEOUT, Halt.PAUSE) to Halt.PAUSE
        )) {
            val runId = given.joinToString()
            given.forEach { session.halt(runId, it) }
            assertEquals(runId, expected, session.haltOf(runId))
        }
        assertEquals(listOf("timeout", "paused", "cancelled"), Halt.values().map { it.code })
        assertEquals(listOf(true, true, false), Halt.values().map { it.keepsPartial })
    }

    @Test
    fun `the end of a run sees a cancel that came at the last moment`() {
        begin("one", "r1")
        session.halt("r1", Halt.PAUSE)
        session.halt("r1", Halt.CANCEL)
        var seen: Halt? = null
        session.end("one") { seen = it }
        assertEquals(Halt.CANCEL, seen)
        assertEquals(emptyMap<String, String>(), session.activeRuns())
    }

    @Test
    fun `what a job left behind is only touched while it does not run`() {
        begin("one", "r1")
        val touched = mutableListOf<String>()
        session.whenIdle("one") { touched += "one" }
        session.whenIdle("two") { touched += "two" }
        session.end("one")
        session.whenIdle("one") { touched += "one, later" }
        assertEquals(listOf("two", "one, later"), touched)
    }

    @Test
    fun `a job is found by the name of its folder, whatever its id holds`() {
        begin("post:1/a b", "r1")
        val touched = mutableListOf<String>()
        listOf(DownloadSession.folderOf("post:1/a b"), "post_2").forEach { folder -> session.whenIdle(folder) { touched += folder } }
        assertEquals(listOf("post_2"), touched)
        assertEquals("post_1_a_b", DownloadSession.folderOf("post:1/a b"))
    }

    @Test
    fun `the memory of stops is bounded, and keeps the newest`() {
        (1..1000).forEach { session.halt("r$it", Halt.CANCEL) }
        assertNull(session.haltOf("r1"))
        assertEquals(Halt.CANCEL, session.haltOf("r1000"))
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
            together { n -> begin("$round-$n"); if (session.requestStart()) starts.incrementAndGet() }
            assertEquals(1, starts.get())
            assertTrue(session.started(service, round))
            session.release()
            together { n -> session.end("$round-$n"); if (session.takeStop() != null) stops.incrementAndGet() }
            assertEquals(1, stops.get())
        }
    }
}
