package com.creelbox.app

import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import android.os.Build
import java.io.File
import java.nio.ByteBuffer

/**
 * Joins a video and an audio file on the device with Android's own MediaExtractor and MediaMuxer,
 * or turns one file into a real MP4. Copies compressed samples, never re-encodes. Which codecs fit
 * which container depends on the Android version; the engine picks the tracks accordingly
 * (`_can_mux` in creelbox_engine.py).
 */
object AndroidMediaMuxer {

    /** Deletes [outputFile] again if this fails, or if [isCancelled] ends it with [MergeStopped]. */
    fun mux(videoFile: File, audioFile: File, outputFile: File, isWebm: Boolean, isCancelled: () -> Boolean): File =
        write(outputFile, isWebm) { output ->
            val sources = listOf(output.open(videoFile) to "video/", output.open(audioFile) to "audio/")
            val formats = sources.map { (extractor, kind) ->
                val track = extractor.firstTrack(kind)
                extractor.selectTrack(track)
                extractor.getTrackFormat(track)
            }
            output.start(formats)
            MuxScheduler.copy(
                sources.map { (extractor, _) -> ExtractorTrack(extractor) },
                bufferFor(formats),
                forwardOnly = isWebm,
                isCancelled = isCancelled,
                sink = output
            )
        }

    /**
     * Writes the tracks of [source] into an MP4 file of their own: its sound, and its picture if [withVideo].
     * Fails rather than leave anything out: when a wanted track is missing, or when the reader gave up before
     * the end. [durationS] is 0 when nobody knows how long it is.
     */
    fun repack(source: File, outputFile: File, withVideo: Boolean, withAudio: Boolean, durationS: Double, isCancelled: () -> Boolean): File =
        write(outputFile, isWebm = false) { output ->
            val extractor = output.open(source)
            val tracks = listOfNotNull("video/".takeIf { withVideo }, "audio/".takeIf { withAudio }).map { extractor.firstTrack(it) }
            // Also those nobody wants: the reader of MPEG-TS keeps in memory what is not taken from it.
            for (i in 0 until extractor.trackCount) if (extractor.isOfKind(i, "video/") || extractor.isOfKind(i, "audio/")) extractor.selectTrack(i)
            val formats = tracks.map(extractor::getTrackFormat)
            output.start(formats)
            val sample = ExtractorTrack(extractor)
            val buffer = bufferFor(formats)
            var bytes = 0L
            while (sample.hasSample) {
                if (isCancelled()) throw MergeStopped()
                val size = buffer.fill(sample)
                check(size >= 0) { "A track ended in the middle of a sample" }
                bytes += size
                val track = tracks.indexOf(extractor.sampleTrackIndex)
                if (track >= 0) output.write(track, buffer.data, size, maxOf(sample.timeUs, 0L), sample.flags)
                sample.advance()
            }
            check(MuxScheduler.isWhole(durationS, output.endsUs, bytes, source.length())) {
                "Read ${output.endsUs.map { it / 1_000_000 }} of $durationS seconds, $bytes of ${source.length()} bytes"
            }
        }

    private fun write(outputFile: File, isWebm: Boolean, copy: (Output) -> Unit): File {
        if (outputFile.exists()) outputFile.delete()
        var output: Output? = null
        try {
            output = Output(outputFile, isWebm)
            copy(output)
            output.stop()
            return outputFile
        } catch (e: Exception) {
            outputFile.delete()
            throw e
        } finally {
            output?.release()
        }
    }

    /** The file being written, and the readers it is written from. */
    private class Output(file: File, isWebm: Boolean) : SampleSink {
        private val muxer = MediaMuxer(
            file.absolutePath,
            if (isWebm) MediaMuxer.OutputFormat.MUXER_OUTPUT_WEBM else MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4
        )
        private val extractors = mutableListOf<MediaExtractor>()
        private val info = MediaCodec.BufferInfo()
        private var outTracks = emptyList<Int>()
        private var aac = emptyList<AdtsFrames?>()

        /** The latest time in each track. */
        var endsUs = LongArray(0)
            private set

        fun open(file: File): MediaExtractor {
            val extractor = MediaExtractor()
            extractors += extractor
            extractor.setDataSource(file.absolutePath)
            return extractor
        }

        fun start(formats: List<MediaFormat>) {
            formats.firstOrNull { it.containsKey(MediaFormat.KEY_ROTATION) }?.let { muxer.setOrientationHint(it.getInteger(MediaFormat.KEY_ROTATION)) }
            aac = formats.map { if (it.getString(MediaFormat.KEY_MIME) == MediaFormat.MIMETYPE_AUDIO_AAC) AdtsFrames() else null }
            endsUs = LongArray(formats.size)
            outTracks = formats.map(muxer::addTrack)
            muxer.start()
        }

        override fun write(track: Int, data: ByteBuffer, size: Int, timeUs: Long, flags: Int) {
            val isSplit = aac[track]?.split(data, size, timeUs) { offset, length, frameUs -> put(track, data, offset, length, frameUs, flags) } ?: false
            if (!isSplit) put(track, data, 0, size, timeUs, flags)
        }

        private fun put(track: Int, data: ByteBuffer, offset: Int, size: Int, timeUs: Long, flags: Int) {
            info.set(offset, size, timeUs, flags)
            muxer.writeSampleData(outTracks[track], data, info)
            endsUs[track] = maxOf(endsUs[track], timeUs)
        }

        fun stop() = muxer.stop()

        /** None of these may hide why the writing failed. */
        fun release() {
            runCatching { muxer.release() }
            for (extractor in extractors) runCatching { extractor.release() }
        }
    }

    private fun MediaExtractor.isOfKind(track: Int, kind: String) = getTrackFormat(track).getString(MediaFormat.KEY_MIME)?.startsWith(kind) == true

    private fun MediaExtractor.firstTrack(kind: String): Int =
        (0 until trackCount).firstOrNull { isOfKind(it, kind) } ?: throw IllegalStateException("No ${kind.trimEnd('/')} track found")

    private fun bufferFor(formats: List<MediaFormat>) =
        SampleBuffer(formats.maxOf { if (it.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE)) it.getInteger(MediaFormat.KEY_MAX_INPUT_SIZE) else 0 })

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
