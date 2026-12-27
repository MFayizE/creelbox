"""What becomes of streams that yt-dlp puts together from pieces, and of sound that a site only has inside a video."""

from __future__ import annotations

from pathlib import Path
import sys
import tempfile
from typing import Any
import unittest
from unittest import mock

PYTHON_DIR = Path(__file__).resolve().parents[2] / "android/app/src/main/python"
if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))

import creelbox_engine as engine  # noqa: E402
from test_creelbox_engine import WATCH, EngineTest, FakeYoutubeDL, stream, video  # noqa: E402

TRANSPORT_STREAM = (b"\x47" + bytes(187)) * 4


def frame(size: int, fill: int) -> bytes:
    """One AAC frame with its ADTS header."""
    return bytes([0xFF, 0xF1, 0x50, 0x80 | (size >> 11), (size >> 3) & 0xFF, ((size & 7) << 5) | 0x1F, 0xFC]) + bytes([fill]) * (size - 7)


def note(text: bytes) -> bytes:
    """An ID3 tag, as HLS puts between frames."""
    body = b"PRIV" + len(text).to_bytes(4, "big") + b"\0\0" + text
    return b"ID3\x04\0\0" + bytes([(len(body) >> shift) & 0x7F for shift in (21, 14, 7, 0)]) + body


class Repacking(EngineTest):
    def saved_as(self, fmt: dict[str, Any], content: bytes = b"an ordinary file", **options: Any) -> dict[str, Any]:
        def write(path: str) -> None:
            Path(path).write_bytes(content)

        FakeYoutubeDL.calls = []
        FakeYoutubeDL.pages[WATCH] = {**video("one", webpage_url=WATCH, formats=[fmt]), "ext": fmt["ext"], "duration": 12.5, "protocol": fmt["protocol"], "vcodec": fmt["vcodec"], "acodec": fmt["acodec"]}
        with mock.patch.object(FakeYoutubeDL, "_write", staticmethod(write)):
            result = self.download(WATCH, sdk_int=34, **options)
        self.assertTrue(result["ok"], result)
        return result

    def test_a_stream_in_pieces_becomes_a_real_mp4(self) -> None:
        fmt = {**stream("hls", "mp4", "avc1.64001f", "mp4a.40.2", 720), "protocol": "m3u8_native"}
        for content in (TRANSPORT_STREAM, b"pieces of an MP4"):
            result = self.saved_as(fmt, content)
            self.assertEqual(result["repack"], {"video": True, "audio": True, "filename": "Video one [one].mp4", "mimeType": "video/mp4", "duration": 12.5})

    def test_only_a_video_known_to_be_silent_may_come_without_sound(self) -> None:
        for sound, wanted in (("none", False), ("mp4a.40.2", True), (None, True)):
            fmt = {**stream("hls", "mp4", "avc1.64001f", "none", 720), "protocol": "m3u8_native", "acodec": sound}
            self.assertEqual(self.saved_as(fmt)["repack"]["audio"], wanted, sound)

    def test_a_transport_stream_is_known_by_its_content(self) -> None:
        fmt = stream("direct", "mp4", "avc1.64001f", "mp4a.40.2", 720)
        self.assertIsNotNone(self.saved_as(fmt, TRANSPORT_STREAM)["repack"])
        self.assertIsNone(self.saved_as(fmt)["repack"])

    def test_sound_out_of_a_video_becomes_a_sound_file(self) -> None:
        result = self.saved_as(stream("whole", "mp4", "avc1.64001f", "mp4a.40.2", 720), audio_only=True)
        self.assertEqual(result["repack"], {"video": False, "audio": True, "filename": "Video one [one].m4a", "mimeType": "audio/mp4", "duration": 12.5})
        # Should the phone not manage it, the whole file is saved under its own name.
        self.assertEqual((result["filename"], result["mimeType"]), ("Video one [one].mp4", "video/mp4"))

    def test_sound_in_pieces_becomes_a_sound_file(self) -> None:
        for ext in ("mp4", "m4a", "aac"):
            with self.subTest(ext):
                result = self.saved_as({**stream("sound", ext, "none", "mp4a.40.2"), "protocol": "m3u8_native"}, audio_only=True)
                self.assertEqual(result["repack"]["filename"], "Video one [one].m4a")

    def test_sound_that_is_fine_is_left_alone(self) -> None:
        for ext in ("m4a", "mp3", "webm"):
            with self.subTest(ext):
                result = self.saved_as(stream("sound", ext, "none", "x"), audio_only=True)
                self.assertIsNone(result["repack"])
                self.assertEqual(result["filename"], f"Video one [one].{ext}")

    def test_other_containers_are_left_alone(self) -> None:
        self.assertIsNone(self.saved_as(stream("webm", "webm", "vp9", "opus", 720))["repack"])


class NotesInSound(unittest.TestCase):
    """Android stops reading bare AAC at the first note between two frames."""

    def cleaned(self, content: bytes) -> bytes:
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "sound.m4a"
            path.write_bytes(content)
            engine._drop_notes_in_sound(str(path))
            self.assertEqual([entry.name for entry in Path(folder).iterdir()], ["sound.m4a"])
            return path.read_bytes()

    def test_notes_go_and_every_frame_stays(self) -> None:
        frames = [frame(300, 1), frame(9, 2), frame(2000, 3), frame(120, 4)]
        self.assertEqual(self.cleaned(note(b"a") + frames[0] + frames[1] + note(b"b") + note(b"c" * 200) + frames[2] + frames[3] + note(b"d")), b"".join(frames))

    def test_a_frame_that_was_cut_off_stays(self) -> None:
        self.assertEqual(self.cleaned(note(b"a") + frame(300, 1) + frame(300, 2)[:100]), frame(300, 1) + frame(300, 2)[:100])

    def test_anything_else_is_not_touched(self) -> None:
        for name, content in {
            "no notes": frame(300, 1) * 3,
            "an MP4": b"\0\0\0\x18ftypisom" + bytes(100),
            "MP3 with a tag": note(b"title") + b"\xff\xfb\x90\x00" + bytes(400),
            "unknown bytes after a frame": note(b"a") + frame(300, 1) + b"what is this",
            "only a note": note(b"a"),
            "nothing": b"",
        }.items():
            with self.subTest(name):
                self.assertEqual(self.cleaned(content), content)


# The tests of the imported base class run in their own file.
del EngineTest

if __name__ == "__main__":
    unittest.main()
