from __future__ import annotations

import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest import mock

PYTHON_DIR = Path(__file__).resolve().parents[2] / "android/app/src/main/python"
if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))

import creelbox_engine as engine  # noqa: E402


class Imp047EngineTest(unittest.TestCase):
    def test_probe_does_not_pass_unknown_yes_playlist_option(self) -> None:
        captured_opts: dict = {}

        class FakeYdl:
            def __init__(self, opts: dict) -> None:
                captured_opts.update(opts)

            def __enter__(self) -> FakeYdl:
                return self

            def __exit__(self, *args: object) -> bool:
                return False

            def extract_info(self, url: str, download: bool = False) -> dict:
                return {
                    "_type": "playlist",
                    "id": "PL1",
                    "title": "List",
                    "extractor": "youtube:tab",
                    "entries": [{"id": "abc12345678", "title": "Track 1", "url": "https://www.youtube.com/watch?v=abc12345678"}],
                }

        fake_yt_dlp = mock.MagicMock()
        fake_yt_dlp.YoutubeDL = FakeYdl
        with mock.patch.dict(sys.modules, {"yt_dlp": fake_yt_dlp}):
            raw = engine.probe("https://www.youtube.com/playlist?list=PL1", overlay_dir="", playlist_mode="playlist")
        self.assertTrue(json.loads(raw)["ok"])
        self.assertNotIn("yes_playlist", captured_opts)

    def test_map_entries_with_meta_reports_truncation_over_200(self) -> None:
        raw_201 = [{"id": f"vid{i:07d}", "title": f"Video {i}", "url": f"https://www.youtube.com/watch?v=vid{i:07d}"} for i in range(201)]
        entries, truncated, total_count = engine._map_entries_with_meta(raw_201, "youtube:tab", "https://www.youtube.com/playlist?list=PL1")
        self.assertEqual(len(entries), 200)
        self.assertTrue(truncated)
        self.assertEqual(total_count, 201)

        raw_5 = raw_201[:5]
        entries5, truncated5, total5 = engine._map_entries_with_meta(raw_5, "youtube:tab", "https://www.youtube.com/playlist?list=PL1")
        self.assertEqual(len(entries5), 5)
        self.assertFalse(truncated5)
        self.assertEqual(total5, 5)

    def test_probe_json_reports_truncated_and_total_count_for_list_and_generator(self) -> None:
        def make_entry(i: int) -> dict:
            return {"id": f"vid{i:07d}", "title": f"Video {i}", "url": f"https://www.youtube.com/watch?v=vid{i:07d}"}

        cases = [
            ("list_205", [make_entry(i) for i in range(205)], None, True, 205),
            ("gen_350", (make_entry(i) for i in range(350)), 350, True, 350),
            ("gen_unknown_total", (make_entry(i) for i in range(205)), None, True, None),
            ("list_5", [make_entry(i) for i in range(5)], 5, False, 5),
        ]
        for name, entries_val, playlist_count, exp_truncated, exp_total in cases:
            with self.subTest(name=name):
                payload: dict = {"_type": "playlist", "id": "PL1", "title": "List", "extractor": "youtube:tab", "entries": entries_val}
                if playlist_count is not None:
                    payload["playlist_count"] = playlist_count

                class FakeYdl:
                    def __init__(self, opts: dict) -> None:
                        pass

                    def __enter__(self) -> FakeYdl:
                        return self

                    def __exit__(self, *args: object) -> bool:
                        return False

                    def extract_info(self, url: str, download: bool = False) -> dict:
                        return payload

                fake_yt_dlp = mock.MagicMock()
                fake_yt_dlp.YoutubeDL = FakeYdl
                with mock.patch.dict(sys.modules, {"yt_dlp": fake_yt_dlp}):
                    raw = engine.probe("https://www.youtube.com/playlist?list=PL1", overlay_dir="", playlist_mode="playlist")
                res = json.loads(raw)
                self.assertTrue(res["ok"], res)
                self.assertEqual(res["kind"], "playlist")
                self.assertIs(res.get("truncated"), exp_truncated)
                self.assertEqual(res.get("totalCount"), exp_total)

    def test_hls_only_separate_muxable_tracks_are_paired(self) -> None:
        formats = [
            {"format_id": "hls-audio", "ext": "mp4", "vcodec": "none", "acodec": "mp4a.40.2", "protocol": "m3u8_native", "url": "https://cdn.test/a.m3u8", "abr": 128},
            {"format_id": "hls-720", "ext": "mp4", "width": 1280, "height": 720, "vcodec": "avc1.64001F", "acodec": "none", "protocol": "m3u8_native", "url": "https://cdn.test/v.m3u8", "tbr": 2000},
        ]
        pair = engine._pick_adaptive_pair(formats, None, sdk_int=33, h264_only=False)
        self.assertIsNotNone(pair, "Expected muxable m3u8_native H.264+AAC pair to be selected")
        assert pair is not None
        self.assertEqual((pair[0]["format_id"], pair[1]["format_id"], pair[2]), ("hls-720", "hls-audio", False))

    def test_hls_only_unmuxable_tracks_fail_with_unsupported_streams_error(self) -> None:
        hls_vimeo_like = [
            {"format_id": "hls-audio", "ext": "mp4", "resolution": "audio only", "vcodec": "none", "protocol": "m3u8_native", "manifest_url": "https://manifest.invalid/"},
            {"format_id": "hls-720", "ext": "mp4", "width": 1280, "height": 720, "vcodec": "avc1.64001F", "acodec": "none", "protocol": "m3u8_native", "manifest_url": "https://manifest.invalid/"},
        ]
        calls: list[dict] = []

        class FakeYdl:
            def __init__(self, opts: dict) -> None:
                self.opts = opts

            def __enter__(self) -> FakeYdl:
                return self

            def __exit__(self, *args: object) -> bool:
                return False

            def extract_info(self, url: str, download: bool = False) -> dict:
                calls.append({"download": download, "format": self.opts.get("format")})
                return {"id": "76979871", "title": "Vimeo HLS", "extractor": "vimeo", "webpage_url": url, "formats": hls_vimeo_like}

        fake_yt_dlp = mock.MagicMock()
        fake_yt_dlp.YoutubeDL = FakeYdl
        with tempfile.TemporaryDirectory() as tmp, mock.patch.dict(sys.modules, {"yt_dlp": fake_yt_dlp}):
            raw = engine.download(
                url="https://player.vimeo.com/video/76979871",
                out_dir=tmp,
                format_selector="",
                audio_only=False,
                max_height=720,
                overlay_dir="",
                job_id="hls-test",
                run_id="run-1",
                sdk_int=33,
            )
        res = json.loads(raw)
        self.assertFalse(res["ok"], res)
        self.assertEqual(res.get("code"), "unsupported_streams", res)
        self.assertRegex(res.get("message", ""), r"HLS|separate")
        self.assertFalse(any(c["download"] for c in calls), "Must not attempt fallback download with format='best'")


if __name__ == "__main__":
    unittest.main()
