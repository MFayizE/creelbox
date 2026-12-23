"""Offline tests of the Android engine: yt_dlp is faked, so nothing touches the network.

Run from the repo root: python -m unittest discover -s apps/android/tests/engine -v
"""

from __future__ import annotations

import json
import os
import sys
import tempfile
import types
import unittest
from typing import Any
from unittest import mock

ENGINE_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "android", "app", "src", "main", "python")
sys.path.insert(0, os.path.abspath(ENGINE_DIR))

import creelbox_engine as engine  # noqa: E402

POST = "https://www.instagram.com/p/post/"
PROGRESSIVE = {"format_id": "prog", "url": "https://cdn.test/p", "ext": "mp4", "vcodec": "avc1", "acodec": "mp4a", "protocol": "https", "height": 720}


def adaptive(item_id: str) -> list[dict[str, Any]]:
    return [
        {"format_id": f"v-{item_id}", "url": "https://cdn.test/v", "ext": "mp4", "vcodec": "avc1", "acodec": "none", "protocol": "https", "height": 1080},
        {"format_id": f"a-{item_id}", "url": "https://cdn.test/a", "ext": "m4a", "vcodec": "none", "acodec": "mp4a", "protocol": "https", "abr": 128},
    ]


def item(position: int, formats: list[dict[str, Any]] | None = None, **extra: Any) -> dict[str, Any]:
    item_id = f"media-{position}"
    return {
        "id": item_id,
        "title": f"Video {position}",
        "thumbnail": f"https://cdn.test/{item_id}.jpg",
        "webpage_url": POST,
        "ext": "mp4",
        "playlist_index": position,
        "formats": [PROGRESSIVE] if formats is None else formats,
        **extra,
    }


def playlist(entries: Any, **extra: Any) -> dict[str, Any]:
    return {"_type": "playlist", "id": "post", "title": "Post by someone", "extractor": "Instagram", "extractor_key": "Instagram", "webpage_url": POST, "thumbnail": "https://cdn.test/post.jpg", "entries": entries, **extra}


def video(video_id: str, **extra: Any) -> dict[str, Any]:
    return {"id": video_id, "title": f"Video {video_id}", "ext": "mp4", "webpage_url": f"https://site.test/{video_id}", "formats": [PROGRESSIVE], **extra}


class FakeYoutubeDL:
    """Serves `pages[url]`, applies `playlist_items` as yt-dlp does, and writes one file per downloaded video."""

    pages: dict[str, Any] = {}
    calls: list[dict[str, Any]] = []

    def __init__(self, params: dict[str, Any]) -> None:
        self.params = params

    def __enter__(self) -> FakeYoutubeDL:
        return self

    def __exit__(self, *_args: object) -> None:
        return None

    def _extract(self, url: str) -> Any:
        info = self.pages[url]
        if callable(info):
            info = info()
        wanted = self.params.get("playlist_items")
        if wanted is None or not isinstance(info, dict) or info.get("entries") is None:
            return info
        return {**info, "entries": [e for i, e in enumerate(info["entries"], 1) if i == int(wanted)]}

    def _save(self, info: Any) -> None:
        for entry in [info] if info.get("entries") is None else list(info["entries"]):
            if not isinstance(entry, dict):
                continue
            if self.params.get("skip_download"):
                if self.params.get("writesubtitles"):
                    self._write(self.params["outtmpl"].replace("%(ext)s", "en.vtt"))
                continue
            path = self.prepare_filename(entry)
            self._write(path)
            for hook in self.params.get("progress_hooks", []):
                hook({"status": "finished", "filename": path})

    @staticmethod
    def _write(path: str) -> None:
        with open(path, "w", encoding="utf-8") as out:
            out.write(path)

    def extract_info(self, url: str, download: bool = True) -> Any:
        self.calls.append({"kind": "download" if download else "inspect", "url": url, "params": self.params})
        info = self._extract(url)
        if download:
            self._save(info)
        return info

    def download(self, urls: list[str]) -> None:
        kind = "subtitles" if self.params.get("skip_download") else "download"
        for url in urls:
            self.calls.append({"kind": kind, "url": url, "params": self.params})
            self._save(self._extract(url))

    def prepare_filename(self, info: dict[str, Any]) -> str:
        name = self.params["outtmpl"]
        return name.replace("%(title).120B", str(info["title"])).replace("%(id)s", str(info["id"])).replace("%(ext)s", info.get("ext", "mp4"))


class EngineTest(unittest.TestCase):
    def setUp(self) -> None:
        FakeYoutubeDL.pages = {}
        FakeYoutubeDL.calls = []
        fake = types.ModuleType("yt_dlp")
        fake.YoutubeDL = FakeYoutubeDL  # type: ignore[attr-defined]
        patcher = mock.patch.dict(sys.modules, {"yt_dlp": fake})
        patcher.start()
        self.addCleanup(patcher.stop)
        staging = tempfile.TemporaryDirectory()
        self.addCleanup(staging.cleanup)
        self.out_dir = staging.name

    def probe(self, url: str = POST, mode: str = "video") -> dict[str, Any]:
        return json.loads(engine.probe(url, playlist_mode=mode))

    def download(self, url: str = POST, **options: Any) -> dict[str, Any]:
        self.events: list[dict[str, Any]] = []
        return json.loads(engine.download("job", url, self.out_dir, progress_cb=lambda raw: self.events.append(json.loads(raw)), **options))

    def kinds(self) -> list[str]:
        return [call["kind"] for call in FakeYoutubeDL.calls]

    def saved(self) -> list[str]:
        return sorted(name for name in os.listdir(self.out_dir) if os.path.isfile(os.path.join(self.out_dir, name)))


class ProbePositions(EngineTest):
    def test_keeps_the_position_yt_dlp_gives(self) -> None:
        FakeYoutubeDL.pages[POST] = playlist([item(4), item(7)])
        self.assertEqual([e["playlistIndex"] for e in self.probe()["entries"]], [4, 7])

    def test_counts_skipped_entries_when_yt_dlp_gives_no_position(self) -> None:
        entries = [item(1), item(2, title="[Private video]"), None, item(4), item(5, title="[Deleted video]"), item(6)]
        for entry in entries:
            if entry:
                del entry["playlist_index"]
        for served in (entries, lambda: iter(entries)):
            with self.subTest(served=type(served).__name__):
                FakeYoutubeDL.pages[POST] = playlist(served if isinstance(served, list) else served())
                self.assertEqual([(e["videoId"], e["playlistIndex"]) for e in self.probe()["entries"]], [("media-1", 1), ("media-4", 4), ("media-6", 6)])

    def test_ignores_a_position_that_is_no_position(self) -> None:
        FakeYoutubeDL.pages[POST] = playlist([item(1, playlist_index=bad) for bad in (0, -1, True, "3", None)])
        self.assertEqual([e["playlistIndex"] for e in self.probe()["entries"]], [1, 2, 3, 4, 5])


class DownloadOneItem(EngineTest):
    def assert_every_call_asks_for(self, position: int) -> None:
        self.assertEqual([call["params"].get("playlist_items") for call in FakeYoutubeDL.calls], [str(position)] * len(FakeYoutubeDL.calls))

    def test_adaptive_uses_the_items_own_tracks_and_details(self) -> None:
        FakeYoutubeDL.pages[POST] = playlist([item(n, adaptive(f"media-{n}")) for n in (1, 2, 3)])
        result = self.download(item_index=2, item_id="media-2", subtitle_langs="en")
        self.assertEqual((result["ok"], result["needsMux"]), (True, True))
        self.assertEqual((result["title"], result["filename"], result["thumbnail"]), ("Video 2", "Video 2 [media-2].mp4", "https://cdn.test/media-2.jpg"))
        self.assertEqual(self.kinds(), ["inspect", "download", "download", "subtitles"])
        self.assertEqual([call["params"].get("format") for call in FakeYoutubeDL.calls], [None, "v-media-2", "a-media-2", None])
        self.assert_every_call_asks_for(2)
        self.assertEqual([s["filename"] for s in result["subtitleFiles"]], ["Video 2 [media-2].en.vtt"])
        self.assertEqual([e["title"] for e in self.events if "title" in e], ["Video 2"])

    def test_single_file_uses_the_items_own_details(self) -> None:
        for audio_only in (False, True):
            with self.subTest(audio_only=audio_only):
                FakeYoutubeDL.calls = []
                FakeYoutubeDL.pages[POST] = playlist([item(1), item(2), item(3)])
                result = self.download(item_index=3, item_id="media-3", audio_only=audio_only, subtitle_langs="en")
                self.assertEqual((result["ok"], result["needsMux"]), (True, False))
                self.assertEqual((result["title"], result["filename"], result["thumbnail"]), ("Video 3", "Video 3 [media-3].mp4", "https://cdn.test/media-3.jpg"))
                self.assertEqual(self.saved(), ["Video 3 [media-3].mp4"])
                self.assertEqual(self.kinds(), ["inspect", "download", "subtitles"])
                self.assert_every_call_asks_for(3)

    def test_an_item_without_an_id_is_found_by_position(self) -> None:
        FakeYoutubeDL.pages[POST] = playlist([item(1), item(2)])
        self.assertEqual(self.download(item_index=2)["title"], "Video 2")

    def test_the_retry_with_other_clients_asks_for_the_same_item(self) -> None:
        answers = iter([RuntimeError("HTTP Error 403: Forbidden"), playlist([item(1), item(2)])])

        def page() -> Any:
            answer = next(answers, None) or playlist([item(1), item(2)])
            if isinstance(answer, Exception):
                raise answer
            return answer

        FakeYoutubeDL.pages[POST] = page
        self.assertEqual(self.download(item_index=2, item_id="media-2")["title"], "Video 2")
        self.assert_every_call_asks_for(2)

    def test_a_post_that_changed_downloads_nothing(self) -> None:
        cases: dict[str, tuple[Any, dict[str, Any]]] = {
            "another item is there": (playlist([item(1), item(3)]), {"item_index": 2, "item_id": "media-2"}),
            "too few items": (playlist([item(1)]), {"item_index": 2, "item_id": "media-2"}),
            "too few items, no id": (playlist([item(1)]), {"item_index": 2}),
            "no items": (playlist([]), {"item_index": 1, "item_id": "media-1"}),
            "entries is None": (playlist(None), {"item_index": 1, "item_id": "media-1"}),
            "the entry is None": (playlist([None]), {"item_index": 1, "item_id": "media-1"}),
            "now one other video": (video("other"), {"item_index": 1, "item_id": "media-1"}),
            "now one video, no id": (video("other"), {"item_index": 2}),
        }
        for name, (page, options) in cases.items():
            for audio_only in (False, True):
                with self.subTest(name, audio_only=audio_only):
                    FakeYoutubeDL.calls = []
                    FakeYoutubeDL.pages[POST] = page
                    result = self.download(audio_only=audio_only, **options)
                    self.assertEqual((result["ok"], result.get("code")), (False, "item_changed"))
                    self.assertTrue(result["message"])
                    self.assertEqual(self.kinds(), ["inspect"])
                    self.assertEqual(self.saved(), [])

    def test_a_post_left_with_only_that_item_still_downloads(self) -> None:
        FakeYoutubeDL.pages[POST] = item(1)
        self.assertEqual(self.download(item_index=1, item_id="media-1")["title"], "Video 1")

    def test_refuses_a_position_that_is_no_position(self) -> None:
        FakeYoutubeDL.pages[POST] = playlist([item(1), item(2)])
        for bad in (0, -1, True, "2", 1.0):
            with self.subTest(item_index=bad):
                result = self.download(item_index=bad)
                self.assertEqual((result["ok"], result.get("code")), (False, "invalid_item"))
                self.assertEqual(FakeYoutubeDL.calls, [])


class DownloadWholeLink(EngineTest):
    def test_a_post_with_several_items_comes_back_undownloaded(self) -> None:
        for audio_only in (False, True):
            for name, entries in {"list": lambda: [item(1), item(2), item(3)], "generator": lambda: iter([item(1), item(2), item(3)])}.items():
                with self.subTest(name, audio_only=audio_only):
                    FakeYoutubeDL.calls = []
                    FakeYoutubeDL.pages[POST] = playlist(entries())
                    result = self.download(audio_only=audio_only)
                    self.assertEqual((result["ok"], result.get("code")), (False, "multi_item"))
                    self.assertEqual([(e["videoId"], e["url"], e["title"], e["playlistIndex"]) for e in result["entries"]], [(f"media-{n}", POST, f"Video {n}", n) for n in (1, 2, 3)])
                    self.assertEqual((result["playlistTitle"], result["webpageUrl"], result["extractorKey"]), ("Post by someone", POST, "Instagram"))
                    self.assertEqual(self.kinds(), ["inspect"])
                    self.assertEqual(self.saved(), [])
                    self.assertFalse([e for e in self.events if "title" in e])

    def test_reads_at_most_200_entries(self) -> None:
        taken = 0

        def long_post() -> Any:
            nonlocal taken
            while taken < 1000:
                taken += 1
                yield item(taken)

        FakeYoutubeDL.pages[POST] = playlist(long_post())
        self.assertEqual(len(self.download()["entries"]), 200)
        self.assertEqual(taken, 200)

    def test_an_ordinary_playlist_still_downloads_its_first_video(self) -> None:
        url = "https://site.test/list"
        first, second = video("one"), video("two")
        for name, entries in {"list": lambda: [first, second], "generator": lambda: iter([first, second])}.items():
            with self.subTest(name):
                FakeYoutubeDL.pages = {url: playlist(entries(), webpage_url=url), first["webpage_url"]: first}
                result = self.download(url)
                self.assertEqual((result["ok"], result["title"]), (True, "Video one"))

    def test_an_ordinary_playlist_as_audio_is_downloaded_as_before(self) -> None:
        url = "https://site.test/list"
        FakeYoutubeDL.pages[url] = playlist([video("one"), video("two")], webpage_url=url)
        result = self.download(url, audio_only=True)
        self.assertTrue(result["ok"])
        self.assertEqual([(c["kind"], c["url"]) for c in FakeYoutubeDL.calls if c["kind"] == "download"], [("download", url)])

    def test_a_list_that_repeats_one_video_is_no_post(self) -> None:
        url = "https://site.test/mix"
        one = video("one")
        FakeYoutubeDL.pages = {url: playlist([one, video("two"), one], webpage_url=url), one["webpage_url"]: one}
        self.assertEqual(self.download(url)["title"], "Video one")

    def test_one_video_asks_for_no_item(self) -> None:
        url = "https://site.test/one"
        for audio_only in (False, True):
            with self.subTest(audio_only=audio_only):
                FakeYoutubeDL.calls = []
                FakeYoutubeDL.pages[url] = video("one")
                result = self.download(url, audio_only=audio_only)
                self.assertEqual((result["title"], result["filename"]), ("Video one", "Video one [one].mp4"))
                self.assertFalse([c for c in FakeYoutubeDL.calls if "playlist_items" in c["params"]])


if __name__ == "__main__":
    unittest.main()
