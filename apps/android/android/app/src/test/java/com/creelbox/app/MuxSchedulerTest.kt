package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertSame
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test
import java.nio.ByteBuffer

class MuxSchedulerTest {
    private class FakeTrack(private val times: List<Long>, private val sizes: List<Int> = times.map { 1 }, private val tellsSize: Boolean = true) : SampleTrack {
        private var at = 0
        var tooSmall = 0
        override val hasSample get() = at < times.size
        override val timeUs get() = times[at]
        override val flags get() = at
        override val sampleSize get() = if (tellsSize) sizes[at].toLong() else -1L
        override fun read(into: ByteBuffer): Int {
            if (into.capacity() < sizes[at]) {
                tooSmall++
                throw IllegalArgumentException()
            }
            return sizes[at]
        }

        override fun advance() {
            at++
        }
    }

    private fun written(video: List<Long>, audio: List<Long>, forwardOnly: Boolean = false): List<Pair<Int, Long>> {
        val out = mutableListOf<Pair<Int, Long>>()
        MuxScheduler.copy(listOf(FakeTrack(video), FakeTrack(audio)), SampleBuffer(0), forwardOnly, { false }) { track, _, _, time, _ -> out += track to time }
        return out
    }

    @Test
    fun `samples of both tracks are written in time order, not one track after the other`() {
        assertEquals(
            listOf(0 to 0L, 1 to 0L, 1 to 20L, 0 to 33L, 1 to 40L, 1 to 60L, 0 to 66L),
            written(listOf(0, 33, 66), listOf(0, 20, 40, 60))
        )
    }

    @Test
    fun `a track that ends early leaves the rest of the other`() {
        assertEquals(listOf(0 to 0L, 1 to 5L, 0 to 10L, 0 to 20L), written(listOf(0, 10, 20), listOf(5)))
        assertEquals(listOf(0 to 0L, 1 to 0L, 1 to 10L), written(listOf(0), listOf(0, 10)))
        assertEquals(listOf(1 to 7L), written(emptyList(), listOf(7)))
    }

    @Test
    fun `MP4 keeps the times of B-frames as they are`() {
        val decodeOrder = listOf(0L, 133L, 66L, 33L, 100L, 266L, 200L)
        val out = written(decodeOrder, listOf(0, 50, 150, 250))
        assertEquals(decodeOrder, out.filter { it.first == 0 }.map { it.second })
        assertEquals(listOf(0L, 50L, 150L, 250L), out.filter { it.first == 1 }.map { it.second })
    }

    @Test
    fun `WebM never goes back in time, and times that already rise stay the same`() {
        val video = { times: List<Long> -> written(times, emptyList(), forwardOnly = true).map { it.second } }
        assertEquals(listOf(0L, 33L, 66L), video(listOf(0, 33, 66)))
        assertEquals(listOf(0L, 66L, 66L, 100L), video(listOf(0, 66, 33, 100)))
    }

    @Test
    fun `a time below zero becomes zero`() {
        for (forwardOnly in listOf(false, true)) assertEquals(listOf(1 to 0L, 0 to 0L), written(listOf(0), listOf(-21_000), forwardOnly))
    }

    @Test
    fun `each sample keeps its own size and flags`() {
        val out = mutableListOf<Pair<Int, Int>>()
        MuxScheduler.copy(listOf(FakeTrack(listOf(0, 1), listOf(5, 9))), SampleBuffer(0), false, { false }) { _, _, size, _, flags -> out += size to flags }
        assertEquals(listOf(5 to 0, 9 to 1), out)
    }

    @Test
    fun `a stop ends the merge before the next sample`() {
        var written = 0
        assertThrows(MergeStopped::class.java) {
            MuxScheduler.copy(listOf(FakeTrack(listOf(0, 1, 2, 3)), FakeTrack(listOf(0, 1, 2, 3))), SampleBuffer(0), false, { written == 3 }) { _, _, _, _, _ -> written++ }
        }
        assertEquals(3, written)
    }

    @Test
    fun `the buffer starts at what the track declares, within limits`() {
        assertEquals(SampleBuffer.FLOOR, SampleBuffer(0).data.capacity())
        assertEquals(SampleBuffer.FLOOR + 1, SampleBuffer(SampleBuffer.FLOOR + 1).data.capacity())
        assertEquals(100, SampleBuffer(Int.MAX_VALUE, ceiling = 100).data.capacity())
    }

    @Test
    fun `a larger sample grows the buffer once when Android tells its size`() {
        val track = FakeTrack(listOf(0), listOf(SampleBuffer.FLOOR + 10))
        val buffer = SampleBuffer(0)
        assertEquals(SampleBuffer.FLOOR + 10, buffer.fill(track))
        assertEquals(0, track.tooSmall)
        assertEquals(SampleBuffer.FLOOR + 10, buffer.data.capacity())
    }

    @Test
    fun `before Android 9 the buffer grows until the sample fits`() {
        val track = FakeTrack(listOf(0), listOf(SampleBuffer.FLOOR * 3), tellsSize = false)
        val buffer = SampleBuffer(0)
        assertEquals(SampleBuffer.FLOOR * 3, buffer.fill(track))
        assertEquals(2, track.tooSmall)
        assertEquals(SampleBuffer.FLOOR * 4, buffer.data.capacity())
    }

    @Test
    fun `growing stops at the ceiling`() {
        val untold = FakeTrack(listOf(0), listOf(1000), tellsSize = false)
        assertThrows(IllegalArgumentException::class.java) { SampleBuffer(0, ceiling = 100).fill(untold) }
        assertEquals(1, untold.tooSmall)
        assertThrows(IllegalStateException::class.java) { SampleBuffer(0, ceiling = 100).fill(FakeTrack(listOf(0), listOf(1000))) }
    }

    @Test
    fun `a merge that works asks for nothing else`() {
        assertEquals("av1" to "AV1", MuxScheduler.withOneFallback("av1", { it.uppercase() }) { error("not needed") })
    }

    @Test
    fun `a merge that fails is tried once more, with the other tracks`() {
        val tried = mutableListOf<String>()
        val result = MuxScheduler.withOneFallback("av1", { tried += it; if (it == "av1") error("no av1") else it }) { "h264" }
        assertEquals("h264" to "h264", result)
        assertEquals(listOf("av1", "h264"), tried)
    }

    @Test
    fun `a second failure ends it with the first reason`() {
        val tried = mutableListOf<String>()
        var asked = 0
        val failure = assertThrows(IllegalStateException::class.java) {
            MuxScheduler.withOneFallback("av1", { tried += it; error("no $it") }) { asked++; "h264" }
        }
        assertEquals("no av1", failure.message)
        assertEquals(listOf("no h264"), failure.suppressed.map { it.message })
        assertEquals(listOf("av1", "h264"), tried)
        assertEquals(1, asked)
    }

    @Test
    fun `nothing else to try keeps the failure`() {
        val reason = IllegalStateException("full")
        assertSame(reason, assertThrows(IllegalStateException::class.java) { MuxScheduler.withOneFallback("a", { throw reason }) { null } })
        assertTrue(reason.suppressed.isEmpty())
    }

    @Test
    fun `a file is whole when every track reaches about its length`() {
        val s = 1_000_000L
        val whole = { duration: Double, ends: LongArray -> MuxScheduler.isWhole(duration, ends, 0, 100) }
        assertTrue(whole(600.0, longArrayOf(599 * s, 590 * s)))
        assertTrue(whole(600.0, longArrayOf(540 * s)))
        assertFalse(whole(600.0, longArrayOf(599 * s, 3 * s)))
        assertTrue("Short ones may miss five seconds", whole(8.0, longArrayOf(4 * s)))
        assertFalse(whole(8.0, longArrayOf(2 * s)))
    }

    @Test
    fun `without a known length half of the file has to be samples`() {
        assertTrue(MuxScheduler.isWhole(0.0, longArrayOf(1), 50, 100))
        assertFalse(MuxScheduler.isWhole(0.0, longArrayOf(1), 49, 100))
    }
}
