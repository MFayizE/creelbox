package com.creelbox.app

import java.nio.ByteBuffer

/** One compressed track, read in the order it is stored, which is decode order. */
internal interface SampleTrack {
    /** Turns false after the last sample. */
    val hasSample: Boolean
    val timeUs: Long
    val flags: Int

    /** Bytes in the current sample, or -1 where Android cannot tell (before Android 9). */
    val sampleSize: Long

    /** Copies the current sample and returns its size. Throws IllegalArgumentException when it does not fit. */
    fun read(into: ByteBuffer): Int
    fun advance()
}

internal fun interface SampleSink {
    fun write(track: Int, data: ByteBuffer, size: Int, timeUs: Long, flags: Int)
}

/** The user stopped the download while its tracks were joined. */
internal class MergeStopped : Exception("Download cancelled")

/** A buffer that grows to the largest sample met, up to [ceiling]. */
internal class SampleBuffer(declaredSize: Int, private val ceiling: Int = CEILING) {
    var data: ByteBuffer = ByteBuffer.allocate(declaredSize.coerceIn(minOf(FLOOR, ceiling), ceiling))
        private set

    fun fill(from: SampleTrack): Int {
        val size = from.sampleSize
        check(size <= ceiling) { "A sample of $size bytes is too large to merge" }
        if (size > data.capacity()) data = ByteBuffer.allocate(size.toInt())
        while (true) {
            data.clear()
            try {
                return from.read(data)
            } catch (e: IllegalArgumentException) {
                // Before Android 9 this is the only sign that the sample is larger than the buffer.
                if (data.capacity() >= ceiling) throw e
                data = ByteBuffer.allocate(minOf(data.capacity() * 2L, ceiling.toLong()).toInt())
            }
        }
    }

    companion object {
        const val FLOOR = 2 * 1024 * 1024
        const val CEILING = 64 * 1024 * 1024
    }
}

internal object MuxScheduler {
    /**
     * Copies every sample, always from the track that is furthest behind. Writing one whole track first
     * makes Android's WebM writer hold it in memory until the other one starts.
     *
     * [forwardOnly] is for WebM, whose times may not go back. MP4 must keep them as they are: stored in
     * decode order, B-frames are shown earlier than the frame before them.
     *
     * Throws [MergeStopped] as soon as [isCancelled] says so.
     */
    fun copy(tracks: List<SampleTrack>, buffer: SampleBuffer, forwardOnly: Boolean, isCancelled: () -> Boolean, sink: SampleSink) {
        val written = LongArray(tracks.size)
        while (true) {
            if (isCancelled()) throw MergeStopped()
            val next = tracks.indices.filter { tracks[it].hasSample }.minByOrNull { tracks[it].timeUs } ?: return
            val track = tracks[next]
            val size = buffer.fill(track)
            check(size >= 0) { "A track ended in the middle of a sample" }
            val time = maxOf(track.timeUs, if (forwardOnly) written[next] else 0L)
            written[next] = time
            sink.write(next, buffer.data, size, time, track.flags)
            track.advance()
        }
    }

    /**
     * Whether a file was read to its end. Android's readers stop without a word at bytes they do not know.
     * Every track that was written has to reach about [durationS]. Where nobody knows that (0), at least half
     * of the file has to be samples: containers of small files are wasteful, but not that much.
     */
    fun isWhole(durationS: Double, endsUs: LongArray, sampleBytes: Long, fileBytes: Long): Boolean {
        if (durationS <= 0.0) return sampleBytes * 2 >= fileBytes
        val shortest = durationS - maxOf(5.0, durationS / 10)
        return endsUs.all { it / 1_000_000.0 >= shortest }
    }

    /**
     * Builds from [first]. If that fails, [alternative] may give one other input, which is tried once.
     * When both fail, the first failure is the one that is thrown.
     */
    inline fun <I, O> withOneFallback(first: I, build: (I) -> O, alternative: (I) -> I?): Pair<I, O> {
        try {
            return first to build(first)
        } catch (e: Exception) {
            val second = alternative(first) ?: throw e
            try {
                return second to build(second)
            } catch (again: Exception) {
                e.addSuppressed(again)
                throw e
            }
        }
    }
}
