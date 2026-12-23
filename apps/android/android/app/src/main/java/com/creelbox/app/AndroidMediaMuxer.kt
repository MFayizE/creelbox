package com.creelbox.app

import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import android.os.Build
import java.io.File
import java.nio.ByteBuffer

/**
 * Joins a video and an audio file on the device with Android's own MediaExtractor and MediaMuxer.
 * Copies compressed samples, never re-encodes. Which codecs fit which container depends on the
 * Android version; the engine picks the tracks accordingly (`_can_mux` in creelbox_engine.py).
 */
object AndroidMediaMuxer {

    /** Deletes [outputFile] again if this fails, or if [isCancelled] ends it with [MergeStopped]. */
    fun mux(videoFile: File, audioFile: File, outputFile: File, isWebm: Boolean, isCancelled: () -> Boolean): File {
        if (outputFile.exists()) outputFile.delete()
        val videoExtractor = MediaExtractor()
        val audioExtractor = MediaExtractor()
        var muxer: MediaMuxer? = null

        try {
            val videoFormat = selectTrack(videoExtractor, videoFile, "video/")
            val audioFormat = selectTrack(audioExtractor, audioFile, "audio/")
            val output = MediaMuxer(
                outputFile.absolutePath,
                if (isWebm) MediaMuxer.OutputFormat.MUXER_OUTPUT_WEBM else MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4
            )
            muxer = output

            val outTracks = listOf(output.addTrack(videoFormat), output.addTrack(audioFormat))
            output.start()
            val info = MediaCodec.BufferInfo()
            MuxScheduler.copy(
                listOf(ExtractorTrack(videoExtractor), ExtractorTrack(audioExtractor)),
                SampleBuffer(maxOf(declaredSampleSize(videoFormat), declaredSampleSize(audioFormat))),
                forwardOnly = isWebm,
                isCancelled = isCancelled
            ) { track, data, size, timeUs, flags ->
                info.set(0, size, timeUs, flags)
                output.writeSampleData(outTracks[track], data, info)
            }
            output.stop()
            return outputFile
        } catch (e: Exception) {
            outputFile.delete()
            throw e
        } finally {
            // None of these may hide why the merge failed.
            runCatching { muxer?.release() }
            runCatching { videoExtractor.release() }
            runCatching { audioExtractor.release() }
        }
    }

    private fun selectTrack(extractor: MediaExtractor, file: File, mimePrefix: String): MediaFormat {
        extractor.setDataSource(file.absolutePath)
        for (i in 0 until extractor.trackCount) {
            val format = extractor.getTrackFormat(i)
            if (format.getString(MediaFormat.KEY_MIME)?.startsWith(mimePrefix) == true) {
                extractor.selectTrack(i)
                return format
            }
        }
        throw IllegalStateException("No ${mimePrefix.trimEnd('/')} track found in ${file.name}")
    }

    private fun declaredSampleSize(format: MediaFormat): Int =
        if (format.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE)) format.getInteger(MediaFormat.KEY_MAX_INPUT_SIZE) else 0

    private class ExtractorTrack(private val extractor: MediaExtractor) : SampleTrack {
        override val hasSample get() = extractor.sampleTrackIndex >= 0
        override val timeUs get() = extractor.sampleTime
        override val flags get() = mapSampleFlags(extractor.sampleFlags)
        override val sampleSize get() = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) extractor.sampleSize else -1L
        override fun read(into: ByteBuffer) = extractor.readSampleData(into, 0)
        override fun advance() {
            extractor.advance()
        }
    }

    private fun mapSampleFlags(sampleFlags: Int): Int {
        var flags = 0
        if ((sampleFlags and MediaExtractor.SAMPLE_FLAG_SYNC) != 0) {
            flags = flags or MediaCodec.BUFFER_FLAG_KEY_FRAME
        }
        if ((sampleFlags and MediaExtractor.SAMPLE_FLAG_PARTIAL_FRAME) != 0) {
            flags = flags or MediaCodec.BUFFER_FLAG_PARTIAL_FRAME
        }
        return flags
    }
}
