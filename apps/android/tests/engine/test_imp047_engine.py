from __future__ import annotations

import json
from pathlib import Path
import sys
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


if __name__ == "__main__":
    unittest.main()
