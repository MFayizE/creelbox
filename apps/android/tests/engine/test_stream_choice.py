"""Which streams the engine takes, with the format lists that real sites gave on 2026-12-27 (shortened)."""

from __future__ import annotations

import json
from pathlib import Path
import sys
from typing import Any
import unittest

PYTHON_DIR = Path(__file__).resolve().parents[2] / "android/app/src/main/python"
if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))

import creelbox_engine as engine  # noqa: E402
from test_creelbox_engine import AAC, OPUS, WATCH, EngineTest, FakeYoutubeDL, stream, video  # noqa: E402


def direct(format_id: str, width: int | None, height: int | None, ext: str = "mp4", vcodec: str | None = None, acodec: str | None = None) -> dict[str, Any]:
    """One file with picture and sound. Most sites do not name its codecs."""
    return stream(format_id, ext, vcodec, acodec, height, width=width)  # type: ignore[arg-type]


def hls_video(format_id: str, width: int, height: int, vcodec: str = "avc1.64001f", acodec: str = "none") -> dict[str, Any]:
    return {**stream(format_id, "mp4", vcodec, acodec, height, width=width), "protocol": "m3u8_native"}


def hls_audio(format_id: str, acodec: str | None = None, **extra: Any) -> dict[str, Any]:
    """yt-dlp does not say the codec of a sound track that a playlist lists on its own."""
    return {**stream(format_id, "mp4", "none", acodec, **extra), "protocol": "m3u8_native", "resolution": "audio only"}  # type: ignore[arg-type]


X_POST = [
    hls_audio("hls-audio-32000-Audio", tbr=32),
    hls_audio("hls-audio-128000-Audio", tbr=128),
    direct("http-256", 320, 180),
    hls_video("hls-185", 320, 180),
    direct("http-832", 640, 360),
    hls_video("hls-473", 640, 360),
    direct("http-2176", 1280, 720),
    hls_video("hls-1296", 1280, 720),
]
TED_TALK = [
    hls_audio("hls-audio0-high", format_note="high"),
    hls_audio("hls-audio0-medium", format_note="medium"),
    direct("h264-1200k", None, None),
    hls_video("hls-740", 640, 360),
    hls_video("hls-2318", 1280, 720),
    hls_video("hls-3174", 1920, 1080),
]
SEPARATE_ONLY = [f for f in TED_TALK if f["protocol"] == "m3u8_native"]


class StreamChoice(EngineTest):
    def picked(self, formats: list[dict[str, Any]], **options: Any) -> list[str]:
        """The ids of what was saved: two when the phone has to join them."""
        FakeYoutubeDL.calls = []
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=formats)
        self.result = self.download(WATCH, **{"sdk_int": 34, **options})
        self.assertTrue(self.result["ok"], self.result)
        asked = [call["params"]["format"] for call in FakeYoutubeDL.calls if call["kind"] == "download"]
        ids = [f["format_id"] for f in formats]
        return [next((i for i in ids if a == i or f'[format_id="{i}"]' in a), a) for a in asked]


class SeparateStreams(StreamChoice):
    def test_a_post_on_x_is_saved_as_the_one_file_it_offers(self) -> None:
        self.assertEqual(self.picked(X_POST), ["http-2176"])
        self.assertEqual(self.picked(X_POST, max_height=480), ["http-832"])

    def test_sound_whose_codec_nobody_names_is_joined(self) -> None:
        self.assertEqual(self.picked(TED_TALK), ["hls-3174", "hls-audio0-medium"])
        self.assertEqual(self.picked(TED_TALK, max_height=720), ["hls-2318", "hls-audio0-medium"])
        self.assertTrue(self.result["needsMux"])

    def test_named_sound_goes_before_unnamed_sound(self) -> None:
        self.assertEqual(self.picked([hls_audio("named", "mp4a.40.2", abr=64), *SEPARATE_ONLY])[1], "named")

    def test_sound_that_calls_itself_dolby_is_not_taken_for_aac(self) -> None:
        dolby = [hls_audio("hls-audio-ac3-Surround"), hls_audio("hls-audio-1", format_note="Dolby Atmos")]
        self.assertEqual(self.picked([*SEPARATE_ONLY[:1], *dolby, SEPARATE_ONLY[-1]])[1], "hls-audio0-high")

    def test_after_a_failed_join_the_one_file_is_taken(self) -> None:
        self.assertEqual(self.picked(TED_TALK, mux_fallback="progressive"), ["h264-1200k"])

    def test_a_link_with_nothing_the_phone_can_join_says_so(self) -> None:
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=[hls_audio("a", "ac-3"), hls_video("v", 1280, 720)])
        self.assertEqual(self.download(WATCH, sdk_int=34)["code"], "unsupported_streams")


class OneFile(StreamChoice):
    def test_a_file_goes_before_the_pieces_of_a_stream_as_large(self) -> None:
        bluesky = [hls_video("hls-1240", 1280, 720, acodec="mp4a.40.2"), direct("blob", 1920, 1080)]
        pinterest = [hls_video("V_HLSV4-2460", 720, 1280, acodec="mp4a.40.2"), direct("V_720P", 1080, 1920)]
        old_x = [direct("http-2176", 1280, 720), hls_video("hls-2176", 1280, 720, acodec="mp4a.40.2")]
        for formats, best in ((bluesky, "blob"), (pinterest, "V_720P"), (old_x, "http-2176")):
            with self.subTest(best):
                self.assertEqual(self.picked(formats), [best])

    def test_a_larger_stream_still_goes_before_a_smaller_file(self) -> None:
        self.assertEqual(self.picked([direct("small", 640, 360), hls_video("large", 1920, 1080, acodec="mp4a.40.2")]), ["large"])

    def test_a_tv_gets_the_stream_that_is_known_to_be_h264(self) -> None:
        formats = [direct("unnamed", 1280, 720), hls_video("h264", 1280, 720, acodec="mp4a.40.2")]
        self.assertEqual(self.picked(formats, goal="smart-tv"), ["h264"])

    def test_mp4_goes_before_a_container_that_phones_do_not_play(self) -> None:
        self.assertEqual(self.picked([direct("mp4", 640, 480), direct("ogv", 640, 480, "ogv")]), ["mp4"])


class AboveTheLimit(StreamChoice):
    def test_separate_tracks_that_are_all_larger_still_download(self) -> None:
        tracks = [stream(f"v{h}", "mp4", "avc1.640028", height=h) for h in (360, 720, 1080)]
        self.assertEqual(self.picked([*tracks, AAC], max_height=240), ["v360", "aac"])
        self.assertEqual(self.picked([stream("vp9-720", "webm", "vp9", height=720), OPUS], max_height=480, goal="smart-tv"), ["vp9-720", "opus"])


class SpokenLanguage(StreamChoice):
    """YouTube adds dubbed sound to many videos; the original has the highest `language_preference`."""

    def test_the_original_language_goes_before_a_dub_with_more_bits(self) -> None:
        def sound(format_id: str, language: str, preference: int, abr: float) -> dict[str, Any]:
            return {**AAC, "format_id": format_id, "language": language, "language_preference": preference, "abr": abr}

        picture = stream("137", "mp4", "avc1.640028", height=1080)
        dubbed = [sound("140-6", "uz", -1, 129.482), sound("140-24", "en", 10, 129.478), sound("139-24", "en", 10, 48.789)]
        self.assertEqual(self.picked([*dubbed, picture]), ["137", "140-24"])

    def test_without_languages_the_most_bits_win(self) -> None:
        picture = stream("vp9", "webm", "vp9", height=1080)
        self.assertEqual(self.picked([{**OPUS, "format_id": "low", "abr": 50}, OPUS, picture]), ["vp9", "opus"])


class PiecesWithoutFfmpeg(StreamChoice):
    def test_every_stream_is_put_together_by_yt_dlp_itself(self) -> None:
        # Its default hands the protocol "m3u8" to FFmpeg, which the phone does not have.
        self.picked([hls_video("v", 1280, 720, acodec="mp4a.40.2")])
        self.assertTrue(all(call["params"].get("hls_prefer_native") for call in FakeYoutubeDL.calls if call["kind"] == "download"))


# The tests of the imported base class run in their own file.
del EngineTest

if __name__ == "__main__":
    unittest.main()
