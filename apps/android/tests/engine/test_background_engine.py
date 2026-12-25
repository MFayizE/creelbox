from pathlib import Path
import re
import unittest

ENGINE_PATH = Path(__file__).resolve().parents[2] / "android/app/src/main/python/creelbox_engine.py"


class BackgroundEngineTest(unittest.TestCase):
    def test_download_socket_timeout_is_short_enough_for_fast_cancel(self) -> None:
        source = ENGINE_PATH.read_text(encoding="utf-8")
        # Inspect the download base_opts block specifically (after "continuedl": True)
        matches = [int(m.group(1)) for m in re.finditer(r'"socket_timeout"\s*:\s*(\d+)', source)]
        self.assertGreaterEqual(len(matches), 2)
        download_timeout = matches[-1]
        self.assertLessEqual(download_timeout, 10, f"expected download socket_timeout <= 10s, got {download_timeout}s")


if __name__ == "__main__":
    unittest.main()
