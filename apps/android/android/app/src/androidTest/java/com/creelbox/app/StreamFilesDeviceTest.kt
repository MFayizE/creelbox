package com.creelbox.app

import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.chaquo.python.Python
import com.chaquo.python.android.AndroidPlatform
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File
import java.nio.ByteOrder
import kotlin.math.abs

/**
 * What sites send as a stream has to end as a file that Android itself can play. Only the phone's own reader,
 * writer and decoders can tell. Both samples are six seconds of FFmpeg's test picture and test tone:
 * `stream.ts` is MPEG-TS with B-frames, `packed-audio.aac` is AAC with ID3 notes between its frames.
 */
@RunWith(AndroidJUnit4::class)
class StreamFilesDeviceTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()
    private val folder = File(instrumentation.targetContext.cacheDir, "stream-files-test")

    @Before
    fun emptyFolder() {
        folder.deleteRecursively()
        folder.mkdirs()
    }

    @After
    fun removeFolder() {
        folder.deleteRecursively()
    }

    @Test
    fun aStreamBecomesAnMp4ThatPlays() {
        val saved = repack(sample("stream.ts"), "saved.mp4", withVideo = true)
        assertEquals("ftyp", String(saved.readBytes(), 4, 4))
        assertEquals(listOf("video/avc", "audio/mp4a-latm"), kindsIn(saved))
        assertEquals("Frames of the picture", VIDEO_FRAMES, decode(saved, "video/").outputs)
        assertPlaysTheTone(saved)
    }

    @Test
    fun theSoundOfAStreamBecomesAFileOfItsOwn() {
        val saved = repack(sample("stream.ts"), "saved.m4a", withVideo = false)
        assertEquals(listOf("audio/mp4a-latm"), kindsIn(saved))
        assertPlaysTheTone(saved)
    }

    @Test
    fun twoStreamsAreJoinedWithSoundThatPlays() {
        val stream = sample("stream.ts")
        val joined = AndroidMediaMuxer.mux(stream, stream, File(folder, "joined.mp4"), false) { false }
        assertEquals(VIDEO_FRAMES, decode(joined, "video/").outputs)
        assertPlaysTheTone(joined)
    }

    @Test
    fun soundWithNotesBetweenItsFramesIsSavedToItsEnd() {
        val sound = sample("packed-audio.aac")
        if (!Python.isStarted()) Python.start(AndroidPlatform(instrumentation.targetContext))
        Python.getInstance().getModule("creelbox_engine").callAttr("_drop_notes_in_sound", sound.absolutePath)
        val saved = repack(sound, "saved.m4a", withVideo = false)
        assertPlaysTheTone(saved)
    }

    @Test
    fun aFileThatWouldLoseSomethingIsNotMade() {
        val out = File(folder, "saved.mp4")
        assertThrows(Exception::class.java) { repack(sample("packed-audio.aac"), out.name, withVideo = true) }
        assertFalse(out.exists())
        // As if the reader had given up long before the end.
        assertThrows(IllegalStateException::class.java) {
            AndroidMediaMuxer.repack(sample("stream.ts"), out, withVideo = true, withAudio = true, durationS = 60.0) { false }
        }
        assertFalse(out.exists())
        assertThrows(MergeStopped::class.java) {
            AndroidMediaMuxer.repack(sample("stream.ts"), out, withVideo = true, withAudio = true, durationS = LENGTH_S) { true }
        }
        assertFalse(out.exists())
    }

    private fun sample(name: String) = File(folder, name).also { file ->
        instrumentation.context.assets.open(name).use { from -> file.outputStream().use(from::copyTo) }
    }

    private fun repack(source: File, name: String, withVideo: Boolean) =
        AndroidMediaMuxer.repack(source, File(folder, name), withVideo, withAudio = true, durationS = LENGTH_S) { false }

    private fun kindsIn(file: File): List<String?> = reading(file) { extractor ->
        (0 until extractor.trackCount).map { extractor.getTrackFormat(it).getString(MediaFormat.KEY_MIME) }
    }

    private fun assertPlaysTheTone(file: File) {
        val sound = decode(file, "audio/")
        assertTrue("Only ${sound.seconds} s of sound", sound.seconds in 5.5..6.5)
        assertTrue("The sound is silent, its peak is ${sound.peak}", sound.peak > 1_000)
        assertTrue("The sound is noise: ${sound.crossingsPerSecond} crossings a second", sound.crossingsPerSecond in 2 * TONE_HZ * 0.95..2 * TONE_HZ * 1.05)
    }

    private class Decoded(val outputs: Int, val seconds: Double, val peak: Int, val crossingsPerSecond: Double)

    private fun <T> reading(file: File, read: (MediaExtractor) -> T): T {
        val extractor = MediaExtractor()
        try {
            extractor.setDataSource(file.absolutePath)
            return read(extractor)
        } finally {
            extractor.release()
        }
    }

    private fun decode(file: File, kind: String): Decoded = reading(file) { extractor ->
        val track = (0 until extractor.trackCount).first { extractor.getTrackFormat(it).getString(MediaFormat.KEY_MIME)!!.startsWith(kind) }
        extractor.selectTrack(track)
        val format = extractor.getTrackFormat(track)
        val codec = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
        try {
            codec.configure(format, null, null, 0)
            codec.start()
            decodeAll(extractor, codec, format, isSound = kind == "audio/")
        } finally {
            codec.release()
        }
    }

    private fun decodeAll(extractor: MediaExtractor, codec: MediaCodec, format: MediaFormat, isSound: Boolean): Decoded {
        val info = MediaCodec.BufferInfo()
        var out = format
        var outputs = 0
        var values = 0L
        var peak = 0
        var crossings = 0
        var wasAbove = false
        var fed = false
        val deadline = System.nanoTime() + 60_000_000_000L
        while (System.nanoTime() < deadline) {
            if (!fed) {
                val at = codec.dequeueInputBuffer(10_000)
                if (at >= 0) {
                    val size = extractor.readSampleData(codec.getInputBuffer(at)!!, 0)
                    fed = size < 0
                    codec.queueInputBuffer(at, 0, maxOf(size, 0), maxOf(extractor.sampleTime, 0), if (fed) MediaCodec.BUFFER_FLAG_END_OF_STREAM else 0)
                    extractor.advance()
                }
            }
            val at = codec.dequeueOutputBuffer(info, 10_000)
            if (at == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) out = codec.outputFormat
            if (at < 0) continue
            if (info.size > 0) outputs++
            if (isSound && info.size > 0) {
                val channels = out.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
                val pcm = codec.getOutputBuffer(at)!!.apply { position(info.offset).limit(info.offset + info.size) }.order(ByteOrder.nativeOrder()).asShortBuffer()
                for (i in 0 until pcm.remaining() step channels) {
                    val value = pcm.get(i).toInt()
                    peak = maxOf(peak, abs(value))
                    if (value >= 0 != wasAbove) crossings++
                    wasAbove = value >= 0
                    values++
                }
            }
            codec.releaseOutputBuffer(at, false)
            if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) {
                val seconds = if (isSound) values.toDouble() / out.getInteger(MediaFormat.KEY_SAMPLE_RATE) else 0.0
                return Decoded(outputs, seconds, peak, if (seconds > 0) crossings / seconds else 0.0)
            }
        }
        throw AssertionError("The decoder did not reach the end of the file")
    }

    private companion object {
        const val LENGTH_S = 6.0

        /** The sample has 150. Android's reader of MPEG-TS holds back the last one: it waits for the start of the next. */
        const val VIDEO_FRAMES = 149
        const val TONE_HZ = 440
    }
}
