from __future__ import annotations

import json
from pathlib import Path
import sys
import unittest

PYTHON_DIR = Path(__file__).resolve().parents[2] / "android/app/src/main/python"
if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))

import creelbox_engine as engine  # noqa: E402

PROBE_SOURCES_DIR = Path(__file__).resolve().parents[4] / "src/renderer/src/dev/probeSources"


class ProbeSourcesParityTest(unittest.TestCase):
    def test_all_probe_source_fixtures_map_cleanly(self) -> None:
        files = sorted(PROBE_SOURCES_DIR.glob("*.json"))
        self.assertGreaterEqual(len(files), 20)
        for path in files:
            with self.subTest(fixture=path.name):
                raw = json.loads(path.read_text(encoding="utf-8"))
                info = raw["info"]
                formats = engine._map_formats(info.get("formats"))
                subs = engine._map_subtitles(info.get("subtitles"))
                auto_caps = engine._map_subtitles(info.get("automatic_captions"))
                self.assertIsInstance(formats, list)
                self.assertIsInstance(subs, dict)
                self.assertIsInstance(auto_caps, dict)
                for f in formats:
                    self.assertIn("formatId", f)
                    self.assertIn("hasVideo", f)
                    self.assertIn("hasAudio", f)
                    self.assertIsInstance(f["hasVideo"], bool)
                    self.assertIsInstance(f["hasAudio"], bool)
                if path.name == "soundcloud.json":
                    self.assertGreater(len(formats), 0)
                    self.assertFalse(any(f["hasVideo"] for f in formats))
                    self.assertTrue(all(f["hasAudio"] for f in formats))
                if path.name == "vimeo.json":
                    self.assertTrue(engine._has_separate_hls_only(info["formats"]))

    def test_progress_scaling_is_monotonic_and_caps_at_97(self) -> None:
        raw_percents = [0.0, 10.0, 50.0, 99.9, 100.0]
        scaled_video = [min(97.0, max(1.0, 0.0 + p * 0.7)) for p in raw_percents]
        scaled_audio = [min(97.0, max(1.0, 70.0 + p * 0.27)) for p in raw_percents]
        combined = scaled_video + scaled_audio
        for prev, curr in zip(combined, combined[1:]):
            self.assertGreaterEqual(curr, prev)
        self.assertLessEqual(max(combined), 97.0)
        self.assertGreaterEqual(min(combined), 1.0)


if __name__ == "__main__":
    unittest.main()
