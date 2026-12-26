import json
from pathlib import Path
import unittest

FIXTURES = Path(__file__).resolve().parents[1] / "fixtures" / "contract"

PROBE_REQUIRED = {"ok", "kind", "extractor", "extractorKey", "webpageUrl", "title", "formats"}
RESULT_REQUIRED = {"ok", "jobId", "runId", "savedUri", "savedPath", "filename", "mimeType", "fileSize", "finishedAt"}


def validate_fixture(data: dict, required: set[str]) -> None:
    missing = required - set(data.keys())
    if missing:
        raise ValueError(f"missing required contract fields: {sorted(missing)}")


class ContractFixturesTest(unittest.TestCase):
    def test_probe_video_fixture_has_required_fields_and_rejects_missing(self) -> None:
        data = json.loads((FIXTURES / "probe-video.json").read_text(encoding="utf-8"))
        validate_fixture(data, PROBE_REQUIRED)
        self.assertTrue(data["ok"])
        self.assertEqual(data["kind"], "video")

        broken = dict(data)
        broken.pop("kind")
        with self.assertRaises(ValueError):
            validate_fixture(broken, PROBE_REQUIRED)

    def test_download_result_fixture_has_required_fields_and_rejects_missing(self) -> None:
        data = json.loads((FIXTURES / "download-result.json").read_text(encoding="utf-8"))
        validate_fixture(data, RESULT_REQUIRED)
        self.assertTrue(data["ok"])
        self.assertEqual(data["jobId"], "job-contract-1")

        broken = dict(data)
        broken.pop("jobId")
        with self.assertRaises(ValueError):
            validate_fixture(broken, RESULT_REQUIRED)


if __name__ == "__main__":
    unittest.main()
