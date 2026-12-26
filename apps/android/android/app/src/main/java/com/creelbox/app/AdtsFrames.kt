package com.creelbox.app

import java.nio.ByteBuffer

/**
 * Android's reader of MPEG-TS hands out AAC with its ADTS headers, and often several frames as one sample.
 * MP4 holds one frame per sample and no such headers: with them the sound is there, but nothing can play it.
 */
internal class AdtsFrames {
    private var lastUs = 0L

    /** Passes on the sound of each frame in the first [size] bytes, or returns false when they are not a chain of frames. */
    fun split(data: ByteBuffer, size: Int, timeUs: Long, write: (offset: Int, size: Int, timeUs: Long) -> Unit): Boolean {
        val starts = mutableListOf<Int>()
        var at = 0
        while (at < size) {
            val length = frameLength(data, at, size)
            if (length == 0) return false
            starts += at
            at += length
        }
        if (starts.isEmpty()) return false
        val rate = SAMPLE_RATES[rateIndex(data, 0)]
        starts.forEachIndexed { i, start ->
            val header = headerLength(data, start)
            // The time of the next sample may be a little before the end of this one.
            lastUs = maxOf(lastUs, timeUs + i * SAMPLES_PER_FRAME * 1_000_000L / rate)
            write(start + header, frameLength(data, start, size) - header, lastUs)
        }
        return true
    }

    private fun frameLength(data: ByteBuffer, at: Int, end: Int): Int {
        if (end - at < SHORT_HEADER || byte(data, at) != 0xFF || byte(data, at + 1) and 0xF6 != 0xF0) return 0
        if (rateIndex(data, at) >= SAMPLE_RATES.size) return 0
        // More than one block in a frame cannot be told apart from outside. No one makes these.
        if (byte(data, at + 6) and 3 != 0) return 0
        val length = (byte(data, at + 3) and 3 shl 11) or (byte(data, at + 4) shl 3) or (byte(data, at + 5) shr 5)
        return if (length > headerLength(data, at) && length <= end - at) length else 0
    }

    private fun headerLength(data: ByteBuffer, at: Int) = if (byte(data, at + 1) and 1 == 1) SHORT_HEADER else SHORT_HEADER + CHECKSUM

    private fun rateIndex(data: ByteBuffer, at: Int) = byte(data, at + 2) shr 2 and 0xF

    private fun byte(data: ByteBuffer, at: Int) = data.get(at).toInt() and 0xFF

    private companion object {
        const val SHORT_HEADER = 7
        const val CHECKSUM = 2
        const val SAMPLES_PER_FRAME = 1024L
        val SAMPLE_RATES = intArrayOf(96_000, 88_200, 64_000, 48_000, 44_100, 32_000, 24_000, 22_050, 16_000, 12_000, 11_025, 8_000, 7_350)
    }
}
