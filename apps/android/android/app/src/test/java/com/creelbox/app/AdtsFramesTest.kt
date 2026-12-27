package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.nio.ByteBuffer

class AdtsFramesTest {
    /** A frame of 44.1 kHz stereo AAC-LC. */
    private fun frame(sound: ByteArray, withChecksum: Boolean = false, rateIndex: Int = 4, lastByte: Int = 0xFC): ByteArray {
        val header = if (withChecksum) 9 else 7
        val length = header + sound.size
        val head = intArrayOf(
            0xFF, if (withChecksum) 0xF0 else 0xF1, 0x40 or (rateIndex shl 2), 0x80 or (length shr 11), length shr 3 and 0xFF, (length and 7 shl 5) or 0x1F, lastByte, 0, 0
        )
        return ByteArray(header) { head[it].toByte() } + sound
    }

    private fun split(data: ByteArray, timeUs: Long = 0, frames: AdtsFrames = AdtsFrames(), size: Int = data.size): List<Pair<String, Long>>? {
        val out = mutableListOf<Pair<String, Long>>()
        val isSplit = frames.split(ByteBuffer.wrap(data), size, timeUs) { offset, length, time -> out += String(data, offset, length) to time }
        if (!isSplit) assertTrue("Wrote although it is no chain of frames", out.isEmpty())
        return out.takeIf { isSplit }
    }

    @Test
    fun `one frame loses its header`() {
        assertEquals(listOf("abc" to 5_000L), split(frame("abc".toByteArray()), 5_000))
        assertEquals(listOf("abc" to 0L), split(frame("abc".toByteArray(), withChecksum = true)))
    }

    @Test
    fun `several frames in one sample become samples of their own, 1024 values apart`() {
        val data = frame("one".toByteArray()) + frame("second".toByteArray()) + frame("3".toByteArray())
        assertEquals(listOf("one" to 100L, "second" to 23_319L, "3" to 46_539L), split(data, 100))
        assertEquals(21_333L, split(frame("a".toByteArray(), rateIndex = 3) + frame("b".toByteArray(), rateIndex = 3))!![1].second)
    }

    @Test
    fun `a long frame keeps its whole length`() {
        val sound = "x".repeat(6_000)
        assertEquals(sound, split(frame(sound.toByteArray()))!!.single().first)
    }

    @Test
    fun `the time never goes back between two samples`() {
        val frames = AdtsFrames()
        val two = frame("a".toByteArray()) + frame("b".toByteArray())
        assertEquals(listOf(0L, 23_219L), split(two, 0, frames)!!.map { it.second })
        assertEquals(listOf(23_219L, 23_219L), split(two, 0, frames)!!.map { it.second })
        assertEquals(listOf(46_000L, 69_219L), split(two, 46_000, frames)!!.map { it.second })
    }

    @Test
    fun `only the bytes of the sample count, not what the buffer held before`() {
        val data = frame("abc".toByteArray())
        assertEquals(1, split(data + frame("old".toByteArray()), size = data.size)!!.size)
        assertEquals(null, split(data, size = data.size - 1))
    }

    @Test
    fun `everything else stays as it is`() {
        val frame = frame("abc".toByteArray())
        val others = mapOf(
            "bare AAC" to byteArrayOf(0x21, 0x10, 0x04, 0x60),
            "nothing" to ByteArray(0),
            "a header alone" to frame(ByteArray(0)),
            "a frame and more" to frame + byteArrayOf(1),
            "a frame and half of another" to frame + frame.copyOf(8),
            "MP3" to byteArrayOf(0xFF.toByte(), 0xFB.toByte(), 0x90.toByte(), 0, 0, 0, 0, 0),
            "an unknown sample rate" to frame("abc".toByteArray(), rateIndex = 13),
            "two blocks in one frame" to frame("abc".toByteArray(), lastByte = 0xFD)
        )
        for ((name, data) in others) assertEquals(name, null, split(data))
        assertFalse(AdtsFrames().split(ByteBuffer.allocate(0), 0, 0) { _, _, _ -> })
    }
}
