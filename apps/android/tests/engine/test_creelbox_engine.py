"""Offline tests of the Android engine: yt_dlp is faked, so nothing touches the network.

Run from the repo root: python -m unittest discover -s apps/android/tests/engine -v
"""

from __future__ import annotations

import json
import os
import re
import sys
import tempfile
import types
import unittest
from typing import Any, Callable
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


def fails(message: str) -> Callable[[], Any]:
    """A page whose extractor reports `message`."""

    def page() -> Any:
        raise RuntimeError(message)

    return page


def answers(*pages: Any) -> Callable[[], Any]:
    """A page that answers each request with the next of `pages`."""
    left = iter(pages)

    def page() -> Any:
        answer = next(left)
        return answer() if callable(answer) else answer

    return page


class DownloadError(Exception):
    pass


class FakeYoutubeDL:
    """Serves `pages[url]`, applies `playlist_items` as yt-dlp does, and writes one file per downloaded video.

    An error goes where yt-dlp sends it: always to the logger, and it is only raised without `ignoreerrors`.
    An exception among the entries is an entry that failed.
    """

    pages: dict[str, Any] = {}
    subtitle = "en.vtt"
    calls: list[dict[str, Any]] = []

    def __init__(self, params: dict[str, Any]) -> None:
        self.params = params

    def __enter__(self) -> FakeYoutubeDL:
        return self

    def __exit__(self, *_args: object) -> None:
        return None

    def _report(self, error: Exception) -> None:
        message = f"\x1b[0;31mERROR:\x1b[0m {error}"
        if "logger" in self.params:
            self.params["logger"].debug("[debug] a detail")
            self.params["logger"].warning("a warning")
            self.params["logger"].error("Deprecated Feature: not an error")
            self.params["logger"].error(message)
        if not self.params.get("ignoreerrors"):
            raise DownloadError(message)

    def _extract(self, url: str) -> Any:
        info = self.pages[url]
        if callable(info):
            try:
                info = info()
            except RuntimeError as error:
                return self._report(error)
        if isinstance(info, dict) and isinstance(info.get("entries"), list):
            info = {**info, "entries": [self._report(e) if isinstance(e, Exception) else e for e in info["entries"]]}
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
                    self._write(self.params["outtmpl"].replace("%(ext)s", self.subtitle))
                continue
            path = self.prepare_filename(entry)
            self._write(path)
            for hook in self.params.get("progress_hooks", []):
                hook({"status": "finished", "filename": path, "info_dict": entry})

    @staticmethod
    def _write(path: str) -> None:
        if os.path.exists(f"{path}.part"):
            os.remove(f"{path}.part")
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

    def process_ie_result(self, info: dict[str, Any], download: bool = True) -> Any:
        """Goes on from an answer that was read before, and asks the site nothing."""
        kind = "subtitles" if self.params.get("skip_download") else "download"
        self.calls.append({"kind": kind, "url": None, "params": self.params, "info": info})
        wanted = re.search(r'format_id="([^"]+)"', str(self.params.get("format"))) or re.fullmatch(r"(?!best$)([\w-]+)", str(self.params.get("format") or ""))
        if wanted and "/" not in str(self.params["format"]) and not any(f["format_id"] == wanted[1] for f in info.get("formats") or [info]):
            raise DownloadError("ERROR: Requested format is not available")
        self._save(info)
        return info

    @staticmethod
    def sanitize_info(info: dict[str, Any], remove_private_keys: bool = False) -> dict[str, Any]:
        copy: dict[str, Any] = json.loads(json.dumps(info))
        return {key: value for key, value in copy.items() if value is not None and not (remove_private_keys and key.startswith(("__", "requested_", "entries")))}

    def prepare_filename(self, info: dict[str, Any]) -> str:
        name = self.params["outtmpl"]
        # Like yt-dlp: a field that is unknown reads "NA", and `|0` gives another word for it.
        chosen = {"format_id": "NA", "filesize": 0, **(info.get("formats") or [{}])[0]}
        fields = {"title).120B": info["title"], "id)s": info["id"], "autonumber)s": "00001", "format_id).60B": chosen["format_id"], "filesize|0)s": chosen["filesize"] or 0, "ext)s": info.get("ext", "mp4")}
        for field, value in fields.items():
            name = name.replace(f"%({field}", str(value))
        return name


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
        self.run_id = f"run-{self.id()}"
        self.addCleanup(engine._cancelled.clear)

    def probe(self, url: str = POST, mode: str = "video", **options: Any) -> dict[str, Any]:
        return json.loads(engine.probe(url, playlist_mode=mode, **options))

    def download(self, url: str = POST, **options: Any) -> dict[str, Any]:
        self.events: list[dict[str, Any]] = []
        run_id = options.pop("run_id", self.run_id)
        return json.loads(engine.download("job", run_id, url, self.out_dir, progress_cb=lambda raw: self.events.append(json.loads(raw)), **options))

    def kinds(self) -> list[str]:
        return [call["kind"] for call in FakeYoutubeDL.calls]

    def reads(self) -> int:
        """How often a site was asked what is behind a link."""
        return sum(call["url"] is not None for call in FakeYoutubeDL.calls)

    def clients(self) -> list[Any]:
        """The YouTube player clients each request asked for."""
        return [call["params"].get("extractor_args", {}).get("youtube", {}).get("player_client") for call in FakeYoutubeDL.calls]

    def saved(self) -> list[str]:
        """The files in the staging folder, without the engine's own note."""
        return sorted(name for name in os.listdir(self.out_dir) if name != "resume.json" and os.path.isfile(os.path.join(self.out_dir, name)))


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


WATCH = "https://www.youtube.com/watch?v=abcdefghijk"
BOT_CHECK = "[youtube] abcdefghijk: Sign in to confirm you\u2019re not a bot. Use --cookies-from-browser or --cookies for the authentication."
FALLBACK_CLIENTS = engine._YT_FALLBACK_EXTRACTOR_ARGS["youtube"]["player_client"]
MODES = ("video", "auto", "playlist")


class ProbeErrors(EngineTest):
    def assert_fails(self, result: dict[str, Any], code: str, message: str) -> None:
        self.assertEqual((result["ok"], result.get("code"), result.get("message")), (False, code, message))

    def test_says_what_the_extractor_said(self) -> None:
        reasons = {
            "sign-in": "[Instagram] post: Instagram sent an empty media response. Use --cookies-from-browser or --cookies for the authentication.",
            "unavailable": "[youtube] abcdefghijk: Video unavailable. This video has been removed by the uploader",
            "unsupported": "Unsupported URL: https://example.com/",
            "impersonation": "[TikTok] 1: The extractor is attempting impersonation, but no impersonate target is available.",
            "timeout": "[generic] Unable to download webpage: The read operation timed out (caused by TransportError('The read operation timed out'))",
        }
        for name, reason in reasons.items():
            for mode in MODES:
                with self.subTest(name, mode=mode):
                    FakeYoutubeDL.calls = []
                    FakeYoutubeDL.pages[POST] = fails(reason)
                    self.assert_fails(self.probe(mode=mode), "ytdlp", f"ERROR: {reason}")
                    self.assertEqual(self.kinds(), ["inspect"])

    def test_an_error_without_words_still_names_itself(self) -> None:
        def page() -> Any:
            raise KeyError

        FakeYoutubeDL.pages[POST] = page
        self.assert_fails(self.probe(), "ytdlp", "KeyError")

    def test_no_result_and_no_reason(self) -> None:
        FakeYoutubeDL.pages[POST] = lambda: None
        self.assert_fails(self.probe(), "parse", "No metadata returned for this link.")

    def test_a_bot_check_is_tried_once_more_with_other_clients(self) -> None:
        for mode in MODES:
            with self.subTest(mode=mode):
                FakeYoutubeDL.calls = []
                FakeYoutubeDL.pages[WATCH] = answers(fails(BOT_CHECK), video("abcdefghijk"))
                result = self.probe(WATCH, mode)
                self.assertEqual((result["ok"], result.get("title")), (True, "Video abcdefghijk"))
                self.assertEqual(self.clients(), [None, FALLBACK_CLIENTS])

    def test_a_retry_that_fails_too_reports_the_first_reason(self) -> None:
        FakeYoutubeDL.pages[WATCH] = answers(fails(BOT_CHECK), fails("[youtube] abcdefghijk: Requested format is not available"))
        self.assert_fails(self.probe(WATCH), "ytdlp", f"ERROR: {BOT_CHECK}")
        self.assertEqual(self.clients(), [None, FALLBACK_CLIENTS])

    def test_signed_in_requests_are_not_retried(self) -> None:
        cookies = os.path.join(self.out_dir, "cookies.txt")
        with open(cookies, "w", encoding="utf-8") as out:
            out.write("# Netscape HTTP Cookie File\n")
        FakeYoutubeDL.pages[WATCH] = fails(BOT_CHECK)
        self.assert_fails(self.probe(WATCH, cookiefile=cookies), "ytdlp", f"ERROR: {BOT_CHECK}")
        self.assertEqual(self.clients(), [None])

    def test_other_entries_survive_one_that_failed(self) -> None:
        # One reason even looks like a bot check: what was read is kept, not asked for again.
        for reason in ("[youtube] b: Private video", "[Instagram] b: No video formats found!", BOT_CHECK):
            for mode in MODES:
                with self.subTest(reason, mode=mode):
                    FakeYoutubeDL.calls = []
                    FakeYoutubeDL.pages[POST] = playlist([item(1), RuntimeError(reason), item(3)])
                    result = self.probe(mode=mode)
                    self.assertTrue(result["ok"])
                    self.assertEqual([(e["videoId"], e["playlistIndex"]) for e in result["entries"]], [("media-1", 1), ("media-3", 3)])
                    self.assertEqual(self.kinds(), ["inspect"])

    def test_a_list_with_nothing_to_download(self) -> None:
        hidden = [item(1, title="[Private video]"), item(2, title="[Deleted video]")]
        cases: dict[str, tuple[Any, str, str]] = {
            "empty": ([], "playlist_empty", "This playlist has no videos."),
            "all private": (hidden, "playlist_empty", "Every video in this playlist is private or deleted."),
            "every entry failed": ([RuntimeError("[x] 1: gone"), RuntimeError("[x] 2: Private video")], "ytdlp", "ERROR: [x] 2: Private video"),
        }
        for name, (entries, code, message) in cases.items():
            for served in ("list", "generator"):
                if served == "generator" and name == "every entry failed":
                    continue
                with self.subTest(name, served=served):
                    FakeYoutubeDL.pages[POST] = playlist(entries if served == "list" else iter(entries))
                    self.assert_fails(self.probe(mode="playlist"), code, message)

    def test_a_cancelled_check_is_no_error(self) -> None:
        def cancelled_then(page: Any) -> Callable[[], Any]:
            def answer() -> Any:
                engine.cancel_job("check")
                return page() if callable(page) else page

            return answer

        for name, page in {"a result": video("abcdefghijk"), "an error": fails("HTTP Error 404: Not Found"), "a bot check": fails(BOT_CHECK)}.items():
            for mode in MODES:
                with self.subTest(name, mode=mode):
                    FakeYoutubeDL.calls = []
                    FakeYoutubeDL.pages[WATCH] = cancelled_then(page)
                    self.assert_fails(self.probe(WATCH, mode, job_id="check"), "cancelled", "Probe cancelled")
                    self.assertEqual(self.kinds(), ["inspect"])

    def test_a_check_cancelled_during_the_retry_is_no_error(self) -> None:
        def second() -> Any:
            engine.cancel_job("check")
            raise RuntimeError(BOT_CHECK)

        FakeYoutubeDL.pages[WATCH] = answers(fails(BOT_CHECK), second)
        self.assert_fails(self.probe(WATCH, job_id="check"), "cancelled", "Probe cancelled")
        self.assertEqual(self.clients(), [None, FALLBACK_CLIENTS])


class FallbackClients(unittest.TestCase):
    # The YouTube clients of the bundled yt-dlp (extractor/youtube/_base.py, INNERTUBE_CLIENTS). After a new pin, look again.
    CHECKED_VERSION = "2026.12.12"
    CLIENTS = frozenset(
        "android android_vr ios ios_producer mweb tv tv_downgraded tv_samsung tv_simply visionos web web_creator web_embedded web_music web_safari".split()
    )
    DEFAULTS = frozenset(("tv_samsung", "visionos"))

    def test_the_bundled_versions_are_pinned_and_checked(self) -> None:
        with open(os.path.join(ENGINE_DIR, "..", "..", "..", "build.gradle"), encoding="utf-8") as gradle:
            pins = dict(re.findall(r'install\("([\w-]+)==([\w.]+)"\)', gradle.read()))
        self.assertEqual(pins, {"yt-dlp": self.CHECKED_VERSION, "yt-dlp-ejs": "0.9.0"})

    def test_the_retry_asks_clients_that_exist_and_were_not_just_asked(self) -> None:
        self.assertTrue(FALLBACK_CLIENTS)
        self.assertLessEqual(set(FALLBACK_CLIENTS), self.CLIENTS - self.DEFAULTS)


class DownloadErrors(EngineTest):
    def test_a_retry_that_fails_too_reports_the_first_reason(self) -> None:
        FakeYoutubeDL.pages[WATCH] = answers(fails(BOT_CHECK), fails("[youtube] abcdefghijk: Requested format is not available"))
        result = self.download(WATCH)
        self.assertEqual((result["code"], result["message"]), ("ytdlp", f"ERROR: {BOT_CHECK}"))
        self.assertEqual(self.clients(), [None, FALLBACK_CLIENTS])

    def test_a_download_cancelled_while_it_reads_the_link_is_no_error(self) -> None:
        def page() -> Any:
            engine.cancel_job(self.run_id)
            raise RuntimeError(BOT_CHECK)

        FakeYoutubeDL.pages[WATCH] = page
        self.assertEqual(self.download(WATCH)["code"], "cancelled")
        self.assertEqual(self.kinds(), ["inspect"])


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
                self.assertEqual([os.path.join(self.out_dir, name) for name in self.saved()], [result["filePath"]])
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

        FakeYoutubeDL.pages[WATCH] = page
        self.assertEqual(self.download(WATCH, item_index=2, item_id="media-2")["title"], "Video 2")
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
        res = self.download()
        self.assertEqual(len(res["entries"]), 200)
        self.assertIs(res.get("truncated"), True)
        self.assertEqual(taken, 201)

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


def stream(format_id: str, ext: str, vcodec: str, acodec: str = "none", height: int | None = None, **extra: Any) -> dict[str, Any]:
    return {"format_id": format_id, "url": f"https://cdn.test/{format_id}", "ext": ext, "vcodec": vcodec, "acodec": acodec, "protocol": "https", "height": height, **extra}


AV1_2160 = stream("av1-2160", "mp4", "av01.0.12M.08", height=2160)
VP9_2160 = stream("vp9-2160", "webm", "vp9", height=2160)
VP9_1080 = stream("vp9-1080", "webm", "vp09.00.40.08", height=1080)
VP9_MP4_1080 = stream("vp9mp4-1080", "mp4", "vp09.00.40.08", height=1080, tbr=9000)
HEVC_1080 = stream("hevc-1080", "mp4", "hev1.1.6.L120.90", height=1080, fps=60)
H264_1080 = stream("h264-1080", "mp4", "avc1.640028", height=1080, fps=30)
OPUS = stream("opus", "webm", "none", "opus", abr=160)
VORBIS = stream("vorbis", "webm", "none", "vorbis", abr=128)
AAC = stream("aac", "m4a", "none", "mp4a.40.2", abr=128)
AC3 = stream("ac3", "m4a", "none", "ac-3", abr=384)
COMBINED = stream("combined", "mp4", "avc1.42001E", "mp4a.40.2", height=360)
YOUTUBE = [AV1_2160, VP9_2160, VP9_1080, VP9_MP4_1080, HEVC_1080, H264_1080, OPUS, AAC, COMBINED]


class MuxableTracks(EngineTest):
    """Which tracks are taken, by what this Android version's own muxer can write."""

    def picked(self, formats: list[dict[str, Any]], **options: Any) -> tuple[Any, ...]:
        FakeYoutubeDL.calls = []
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=formats)
        self.result = self.download(WATCH, **options)
        self.assertTrue(self.result["ok"], self.result)
        return tuple(call["params"]["format"] for call in FakeYoutubeDL.calls if call["kind"] == "download")

    def test_best_picture_on_each_android_version(self) -> None:
        for sdk, tracks, name in (
            # Android 8 and 9 cannot write Opus, so the 4K WebM has no sound they can add.
            (26, ("h264-1080", "aac"), "Video one [one].mp4"),
            (28, ("h264-1080", "aac"), "Video one [one].mp4"),
            (29, ("vp9-2160", "opus"), "Video one [one].webm"),
            (33, ("vp9-2160", "opus"), "Video one [one].webm"),
            (34, ("av1-2160", "aac"), "Video one [one].mp4"),
        ):
            with self.subTest(sdk=sdk):
                self.assertEqual(self.picked(YOUTUBE, sdk_int=sdk, goal="best-picture"), tracks)
                self.assertEqual((self.result["filename"], self.result["isWebm"]), (name, name.endswith(".webm")))

    def test_webm_with_vorbis_works_from_android_8(self) -> None:
        self.assertEqual(self.picked([H264_1080, VP9_2160, VORBIS, AAC], sdk_int=26), ("vp9-2160", "vorbis"))

    def test_smart_tv_takes_h264_on_every_android_version(self) -> None:
        for sdk in (26, 33, 34):
            with self.subTest(sdk=sdk):
                self.assertEqual(self.picked(YOUTUBE, sdk_int=sdk, goal="smart-tv"), ("h264-1080", "aac"))
                self.assertTrue(self.result["compatible"])

    def test_smart_tv_without_h264_tracks_takes_a_combined_file_or_else_the_best_there_is(self) -> None:
        (chosen,) = self.picked([VP9_2160, OPUS, COMBINED], sdk_int=33, goal="smart-tv")
        self.assertIn("combined", chosen)
        self.assertEqual(self.picked([VP9_2160, OPUS], sdk_int=33, goal="smart-tv"), ("vp9-2160", "opus"))

    def test_at_one_height_the_most_widely_playable_codec_wins(self) -> None:
        for formats, tracks in (
            ([VP9_1080, HEVC_1080, H264_1080, OPUS, AAC], ("h264-1080", "aac")),
            ([VP9_1080, HEVC_1080, OPUS, AAC], ("hevc-1080", "aac")),
            ([VP9_1080, OPUS, AAC], ("vp9-1080", "opus")),
        ):
            with self.subTest(tracks):
                self.assertEqual(self.picked(formats, sdk_int=33), tracks)

    def test_the_height_limit_still_holds(self) -> None:
        self.assertEqual(self.picked(YOUTUBE, sdk_int=34, max_height=1080), ("h264-1080", "aac"))

    def test_never_pairs_what_no_muxer_writes(self) -> None:
        pairs = {
            "VP9 in MP4": [VP9_MP4_1080, AAC],
            "VP9 with AAC": [VP9_2160, AAC],
            "VP8 with AAC": [stream("vp8", "webm", "vp8", height=480), AAC],
            "AV1 in WebM": [stream("av1-webm", "webm", "av01.0.12M.08", height=2160), OPUS],
            "H.264 with AC-3": [H264_1080, AC3],
            "Dolby Vision": [stream("dv", "mp4", "dvh1.05.06", height=2160), AAC],
        }
        for sdk in (26, 33, 34):
            for name, formats in pairs.items():
                with self.subTest(name, sdk=sdk):
                    self.assertEqual(len(self.picked([*formats, COMBINED], sdk_int=sdk)), 1)
                    self.assertFalse(self.result["needsMux"])


class Runs(EngineTest):
    """A row runs again after a pause or a retry. A stop belongs to one run, never to the row."""

    def test_a_stop_reaches_only_its_own_run(self) -> None:
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH)
        engine.cancel_job("r1")
        self.assertTrue(self.download(WATCH, run_id="r2")["ok"])
        # It came before the run did, and the run after it did not wash it away.
        self.assertEqual(self.download(WATCH, run_id="r1")["code"], "cancelled")

    def test_a_late_stop_of_the_run_before_leaves_the_new_run_alone(self) -> None:
        def page() -> Any:
            engine.cancel_job("r1")
            return video("one", webpage_url=WATCH)

        FakeYoutubeDL.pages[WATCH] = page
        self.assertTrue(self.download(WATCH, run_id="r2")["ok"])

    def test_a_stop_holds_for_the_retry_after_a_failed_merge(self) -> None:
        # Both requests are one run. The end of the first must not forget the stop.
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH)
        self.assertTrue(self.download(WATCH, run_id="r1")["ok"])
        engine.cancel_job("r1")
        self.assertEqual([self.download(WATCH, run_id="r1", mux_fallback=mode)["code"] for mode in ("compatible", "progressive")], ["cancelled"] * 2)

    def test_the_memory_of_stops_is_bounded(self) -> None:
        for n in range(2000):
            engine.cancel_job(f"old-{n}")
        engine.cancel_job("r1")
        self.assertLessEqual(len(engine._cancelled), 256)
        self.assertEqual(self.download(run_id="r1", url=self.page())["code"], "cancelled")

    def test_progress_names_the_run(self) -> None:
        self.download(self.page(), run_id="r7")
        self.assertEqual({(event["jobId"], event["runId"]) for event in self.events}, {("job", "r7")})

    def page(self) -> str:
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH)
        return WATCH


class RunningStreams(EngineTest):
    """yt-dlp hands a stream that still runs to FFmpeg, which is not on the phone."""

    LIVE = {"format_id": "720p", "url": "https://cdn.test/live.m3u8", "ext": "mp4", "vcodec": "avc1", "acodec": "mp4a", "height": 720}

    def test_a_running_stream_is_refused_before_anything_is_loaded(self) -> None:
        for protocol in ("m3u8_native", "m3u8", "http_dash_segments"):
            with self.subTest(protocol=protocol):
                FakeYoutubeDL.pages[POST] = video("live", is_live=True, formats=[{"format_id": "sb0", "vcodec": "none", "acodec": "none", "protocol": "mhtml"}, {**self.LIVE, "protocol": protocol}])
                self.assertTrue(self.probe()["isLive"])
                FakeYoutubeDL.calls.clear()
                result = self.download()
                self.assertEqual((result["ok"], result["code"]), (False, "live_stream"))
                self.assertEqual(result["message"], "This stream is still running. Try again once it has ended.")
                self.assertNotIn("download", self.kinds())

    def test_a_stream_that_ended_and_a_plain_file_still_download(self) -> None:
        for page in (video("ended", is_live=False, was_live=True, formats=[{**self.LIVE, "protocol": "m3u8_native"}]), video("radio", is_live=True)):
            with self.subTest(page=page["id"]):
                FakeYoutubeDL.pages[POST] = page
                self.assertFalse(self.probe()["isLive"])
                self.assertTrue(self.download()["ok"])


class ProgressReports(EngineTest):
    def test_come_a_few_times_a_second_at_most(self) -> None:
        clock = [100.0]

        def save(dl: FakeYoutubeDL, info: Any) -> None:
            path = dl.prepare_filename(info)
            dl._write(path)
            for done in range(100):
                clock[0] += 0.05
                for hook in dl.params["progress_hooks"]:
                    hook({"status": "downloading", "downloaded_bytes": done, "total_bytes": 1000})
            for hook in dl.params["progress_hooks"]:
                hook({"status": "finished", "filename": path, "info_dict": info})

        FakeYoutubeDL.pages[POST] = video("one")
        with mock.patch.object(FakeYoutubeDL, "_save", save), mock.patch.object(engine.time, "monotonic", lambda: clock[0]):
            self.assertTrue(self.download()["ok"])
        loading = [event for event in self.events if event.get("downloadedBytes") is not None]
        # Five seconds of loading.
        self.assertLessEqual(len(loading), 21)
        self.assertGreater(len(loading), 10)


class Resume(EngineTest):
    """What a stopped run leaves behind, and when the next run may go on from it."""

    def stop_midway(self, formats: list[dict[str, Any]], track: int = 1, **options: Any) -> dict[str, Any]:
        """A run that is stopped while it writes its `track`-th file, which stays behind as a `.part`."""
        self.run_id += "+"
        written = 0

        def write(path: str) -> None:
            nonlocal written
            written += 1
            stopped = written == track
            with open(f"{path}.part" if stopped else path, "w", encoding="utf-8") as out:
                out.write("bytes")
            if stopped:
                engine.cancel_job(self.run_id)

        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=formats)
        with mock.patch.object(FakeYoutubeDL, "_write", staticmethod(write)):
            result = self.download(WATCH, **options)
        self.assertEqual(result["code"], "cancelled")
        return result

    def found_by_next_run(self, formats: list[dict[str, Any]], url: str = WATCH, **options: Any) -> list[str]:
        """The media files that yt-dlp finds when the next run hands over to it."""
        self.run_id += "+"
        found: list[list[str]] = []
        save = FakeYoutubeDL._save

        def look(ydl: FakeYoutubeDL, info: Any) -> None:
            found.append([name for name in self.saved() if name.startswith(("track_", "media-"))])
            save(ydl, info)

        FakeYoutubeDL.pages[url] = video("one", webpage_url=url, formats=formats)
        with mock.patch.object(FakeYoutubeDL, "_save", look):
            self.result = self.download(url, **options)
        self.assertTrue(self.result["ok"], self.result)
        return found[0]

    def test_a_stopped_track_stays_and_the_next_run_goes_on_from_it(self) -> None:
        self.stop_midway(adaptive("one"))
        self.assertEqual(self.found_by_next_run(adaptive("one")), ["track_video.mp4.part"])

    def test_a_finished_track_stays_when_the_second_one_is_stopped(self) -> None:
        self.stop_midway(adaptive("one"), track=2)
        self.assertEqual(self.found_by_next_run(adaptive("one")), ["track_audio.m4a.part", "track_video.mp4"])

    def test_a_stop_at_the_last_byte_lets_the_file_be_finished(self) -> None:
        # A complete `.part` cannot be continued: the server answers 416, and yt-dlp gives up.
        for done, total, left in ((50, 100, "track_video.mp4.part"), (100, 100, "track_video.mp4")):
            with self.subTest(done=done):
                self.run_id += "+"
                save = FakeYoutubeDL._save

                def in_steps(ydl: FakeYoutubeDL, info: Any) -> None:
                    path = os.path.join(self.out_dir, "track_video.mp4.part")
                    with open(path, "w", encoding="utf-8") as out:
                        out.write("bytes")
                    engine.cancel_job(self.run_id)
                    for hook in ydl.params["progress_hooks"]:
                        hook({"status": "downloading", "downloaded_bytes": done, "total_bytes": total})
                    save(ydl, info)

                FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=adaptive("one"))
                with mock.patch.object(FakeYoutubeDL, "_save", in_steps):
                    self.assertEqual(self.download(WATCH)["code"], "cancelled")
                self.assertEqual(self.saved(), [left])

    def test_a_single_file_goes_on_too(self) -> None:
        for options in ({}, {"audio_only": True}):
            with self.subTest(options):
                self.stop_midway([PROGRESSIVE], **options)
                self.assertEqual(self.found_by_next_run([PROGRESSIVE], **options), ["media-00001-prog-0.mp4.part"])

    def test_bytes_of_anything_else_are_dropped(self) -> None:
        other = "https://www.youtube.com/watch?v=other"
        bigger = [{**adaptive("one")[0], "filesize": 999}, adaptive("one")[1]]
        cases: dict[str, tuple[Any, dict[str, Any]]] = {
            "another format": (adaptive("two"), {}),
            "the same format id with another size": (bigger, {}),
            "another link": (adaptive("one"), {"url": other}),
            "a single file": ([PROGRESSIVE], {}),
            "audio only": (adaptive("one"), {"audio_only": True}),
            "after a failed merge": (adaptive("one"), {"mux_fallback": "progressive"}),
        }
        for name, (formats, options) in cases.items():
            with self.subTest(name):
                self.stop_midway(adaptive("one"))
                self.assertEqual(self.found_by_next_run(formats, **options), [])

    def test_bytes_of_another_item_of_the_post_are_dropped(self) -> None:
        # Instagram gives every item the same format ids.
        FakeYoutubeDL.pages[POST] = playlist([item(1, adaptive("same")), item(2, adaptive("same"))])
        self.assertTrue(self.download(item_index=1, item_id="media-1")["ok"])
        seen: list[list[str]] = []
        save = FakeYoutubeDL._save
        with mock.patch.object(FakeYoutubeDL, "_save", lambda ydl, info: (seen.append(self.saved()), save(ydl, info))[1]):
            self.assertTrue(self.download(item_index=2, item_id="media-2")["ok"])
        self.assertFalse([name for name in seen[0] if name.startswith("track_")])

    def test_bytes_nobody_can_account_for_are_dropped(self) -> None:
        for note in (None, "", "[]", "{not json"):
            with self.subTest(note=note):
                self.stop_midway(adaptive("one"))
                path = os.path.join(self.out_dir, "resume.json")
                if note is None:
                    os.remove(path)
                else:
                    with open(path, "w", encoding="utf-8") as out:
                        out.write(note)
                self.assertEqual(self.found_by_next_run(adaptive("one")), [])

    def test_only_media_and_the_cookies_of_this_run_are_kept(self) -> None:
        self.stop_midway(adaptive("one"))
        os.makedirs(os.path.join(self.out_dir, "_subs"))
        for name in ("explore-cookies-1.txt", "explore-cookies-2.txt", "merged.mp4", os.path.join("_subs", "subtitles.en.vtt")):
            with open(os.path.join(self.out_dir, name), "w", encoding="utf-8") as out:
                out.write("x")
        self.found_by_next_run(adaptive("one"), cookiefile=os.path.join(self.out_dir, "explore-cookies-2.txt"))
        self.assertEqual(self.saved(), ["explore-cookies-2.txt", "track_audio.m4a", "track_video.mp4"])
        self.assertFalse(os.path.exists(os.path.join(self.out_dir, "_subs")))


class PictureSize(EngineTest):
    """A limit of 1080 means the short side, as in "1080p", whichever way the picture stands."""

    def picked(self, formats: list[dict[str, Any]], max_height: int | None = 1080, **options: Any) -> list[str]:
        FakeYoutubeDL.calls = []
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=formats)
        self.result = self.download(WATCH, max_height=max_height, sdk_int=33, **options)
        self.assertTrue(self.result["ok"], self.result)
        asked = [call["params"]["format"] for call in FakeYoutubeDL.calls if call["kind"] == "download"]
        return [name for name in re.findall(r"[\w-]+", asked[0]) if name in {f["format_id"] for f in formats}] or asked

    def test_tracks_are_measured_by_their_short_side(self) -> None:
        def track(width: int | None, height: int) -> dict[str, Any]:
            return stream(f"{width}x{height}", "mp4", "avc1.640028", height=height, **({} if width is None else {"width": width}))

        for name, tracks, best in (
            ("portrait", [track(360, 640), track(720, 1280), track(1080, 1920)], "1080x1920"),
            ("portrait 4K", [track(720, 1280), track(1080, 1920), track(2160, 3840)], "1080x1920"),
            ("landscape", [track(1280, 720), track(1920, 1080), track(3840, 2160)], "1920x1080"),
            ("square", [track(720, 720), track(1080, 1080), track(1440, 1440)], "1080x1080"),
            ("no width", [track(None, 720), track(None, 1080), track(None, 1920)], "Nonex1080"),
            ("a width of 0", [track(0, 720), track(0, 1920)], "0x720"),
        ):
            with self.subTest(name):
                self.assertEqual(self.picked([*tracks, AAC]), [best])

    def test_a_combined_file_keeps_to_the_limit_too(self) -> None:
        def whole(width: int | None, height: int | None, ext: str = "mp4", vcodec: str | None = "avc1.640028") -> dict[str, Any]:
            return stream(f"{width}x{height}{ext}", ext, vcodec, "mp4a.40.2", height, width=width)  # type: ignore[arg-type]

        # yt-dlp lists formats from worst to best.
        for name, limit, formats, best in (
            ("landscape", 720, [whole(640, 360), whole(1280, 720), whole(1920, 1080), whole(3840, 2160)], "1280x720mp4"),
            ("portrait", 1080, [whole(360, 640), whole(1080, 1920), whole(2160, 3840)], "1080x1920mp4"),
            ("another container within the limit", 720, [whole(1280, 720, "webm"), whole(1920, 1080)], "1280x720webm"),
            ("codecs the site does not name", 1080, [whole(720, 1280, vcodec=None), whole(1080, 1920, vcodec=None), whole(2160, 3840, vcodec=None)], "1080x1920mp4"),
            ("nothing within the limit", 360, [whole(1280, 720), whole(1920, 1080)], "1920x1080mp4"),
            ("no sizes", 360, [whole(None, None), whole(None, None, "webm")], "NonexNonemp4"),
            ("no limit", None, [whole(1280, 720), whole(3840, 2160)], "3840x2160mp4"),
        ):
            for goal in ("best-picture", "smart-tv"):
                with self.subTest(name, goal=goal):
                    self.assertEqual(self.picked(formats, limit, goal=goal), [best])

    def test_the_only_file_there_is_may_be_above_the_limit(self) -> None:
        # Some sites give one address and no list of formats.
        FakeYoutubeDL.pages[WATCH] = {**video("one", webpage_url=WATCH), **stream("0", "mp4", "avc1", "mp4a", 2160)}
        del FakeYoutubeDL.pages[WATCH]["formats"]
        self.assertTrue(self.download(WATCH, max_height=1080)["ok"])
        self.assertIn('[format_id="0"]', FakeYoutubeDL.calls[-1]["params"]["format"])

    def test_a_file_without_an_id_still_downloads(self) -> None:
        nameless = {**video("one", webpage_url=WATCH), "url": "https://cdn.test/p", "vcodec": "avc1", "acodec": "mp4a", "height": 720}
        del nameless["formats"]
        FakeYoutubeDL.pages[WATCH] = nameless
        result = self.download(WATCH, max_height=1080)
        self.assertTrue(result["ok"], result)
        self.assertNotIn("format_id", FakeYoutubeDL.calls[-1]["params"]["format"])

    def test_signs_in_an_id_do_not_end_the_filter(self) -> None:
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=[stream('a"b\\c', "mp4", "avc1", "mp4a", 720)])
        # Nothing is saved: the fake would use the id as a file name.
        with mock.patch.object(FakeYoutubeDL, "_save"):
            self.download(WATCH)
        self.assertEqual(FakeYoutubeDL.calls[-1]["params"]["format"], 'b*[format_id="a\\"b\\\\c"]/best')

    def test_without_a_known_file_a_known_size_goes_before_an_unknown_one(self) -> None:
        self.assertEqual(self.picked([stream("only-picture", "mp4", "avc1", height=720)]), ["best[height<=1080]/best[width<=1080]/best[height<=?1080]/best"])

    def test_a_format_chosen_by_hand_falls_back_within_the_limit(self) -> None:
        formats = [stream("low", "mp4", "avc1", "mp4a", 720), stream("high", "mp4", "avc1", "mp4a", 2160)]
        self.assertEqual(self.picked(formats, 1080, format_selector="gone"), ["low"])

    def test_smart_tv_prefers_another_codec_to_a_file_above_the_limit(self) -> None:
        formats = [stream("vp9-720", "webm", "vp9", height=720), OPUS, stream("high", "mp4", "avc1", "mp4a", 2160)]
        self.assertEqual(self.picked(formats, 1080, goal="smart-tv"), ["vp9-720"])


class ReadOnce(EngineTest):
    """One download asks the site once what is behind the link."""

    def test_tracks_and_subtitles_go_on_from_the_first_answer(self) -> None:
        for name, page, options in (
            ("one video", video("one", webpage_url=WATCH, formats=adaptive("one")), {}),
            ("a combined file", video("one", webpage_url=WATCH), {}),
            ("audio", video("one", webpage_url=WATCH), {"audio_only": True}),
            ("an item of a post", playlist([item(1), item(2, adaptive("two"))]), {"item_index": 2, "item_id": "media-2"}),
            ("the first of a playlist", playlist([video("one"), video("two")]), {}),
        ):
            with self.subTest(name):
                FakeYoutubeDL.calls = []
                FakeYoutubeDL.pages[WATCH] = page
                result = self.download(WATCH, subtitle_langs="en", **options)
                self.assertTrue(result["ok"], result)
                self.assertEqual(self.reads(), 1, self.kinds())
                self.assertEqual(self.kinds()[-1], "subtitles")
                self.assertEqual(len(result["subtitleFiles"]), 1)
                self.assertTrue(os.path.exists(os.path.join(self.out_dir, "resume.json")))

    def test_what_a_download_needs_is_handed_on(self) -> None:
        sent = {"http_headers": {"Referer": "https://site.test/"}, "cookies": "token=1; Domain=.cdn.test"}
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=[{**f, **sent} for f in adaptive("one")], requested_formats=[{"format_id": "x"}])
        self.assertTrue(self.download(WATCH, subtitle_langs="en")["ok"])
        for call in FakeYoutubeDL.calls[1:]:
            self.assertTrue(call["params"]["continuedl"])
            self.assertEqual([{key: f[key] for key in sent} for f in call["info"]["formats"]], [sent, sent])
            # What yt-dlp chose while it read would be downloaded instead of the track that is asked for.
            self.assertNotIn("requested_formats", call["info"])
        self.assertTrue(all(call["params"]["progress_hooks"] for call in FakeYoutubeDL.calls if call["kind"] == "download"))

    def test_some_sites_only_name_subtitles_when_asked_for_them(self) -> None:
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH)
        for languages, auto in (("", False), ("en,ml", False), ("en,ml", True)):
            with self.subTest(languages=languages, auto=auto):
                FakeYoutubeDL.calls = []
                self.download(WATCH, subtitle_langs=languages, include_auto_subs=auto)
                asked = FakeYoutubeDL.calls[0]["params"]
                self.assertEqual((asked["writesubtitles"], asked["writeautomaticsub"]), (bool(languages), auto))

    def test_a_link_whose_subtitles_cannot_be_read_still_downloads(self) -> None:
        url = "https://site.test/one"
        FakeYoutubeDL.pages[url] = answers(fails("[site] one: Unable to download JSON subtitles"), video("one"), fails("[site] one: Unable to download JSON subtitles"))
        result = self.download(url, subtitle_langs="en")
        self.assertEqual((result["ok"], result["subtitleFiles"], result["subtitlesFailed"]), (True, [], True))

    def test_the_name_comes_from_the_first_answer(self) -> None:
        # yt-dlp adds the date to the title of a live stream each time it goes through it.
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH)
        save = FakeYoutubeDL._save
        with mock.patch.object(FakeYoutubeDL, "_save", lambda ydl, info: save(ydl, info if ydl.params.get("ignoreerrors") else {**info, "title": info["title"] + " 2026"})):
            result = self.download(WATCH)
        self.assertEqual((result["title"], result["filename"]), ("Video one", "Video one [one].mp4"))

    def test_a_later_run_reads_the_link_again(self) -> None:
        # Addresses expire: a resumed download needs new ones.
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=adaptive("one"))
        for run_id in ("r1", "r2"):
            self.assertTrue(self.download(WATCH, run_id=run_id)["ok"])
        self.assertEqual(self.reads(), 2)


class RefusedAddresses(EngineTest):
    """The media server turns an address down that the first answer named."""

    REFUSED = "ERROR: unable to download video data: HTTP Error 403: Forbidden"

    def refused_once(self, format_id: str, url: str, pages: list[Any], minutes: int = 0, **options: Any) -> dict[str, Any]:
        """A download where `format_id` is refused the first time, `minutes` after the link was read."""
        FakeYoutubeDL.calls = []
        FakeYoutubeDL.pages[url] = answers(*pages)
        save, left, clock = FakeYoutubeDL._save, [format_id], [1000.0]

        def turn_down(ydl: FakeYoutubeDL, info: Any) -> None:
            if left and left[0] in str(ydl.params.get("format")):
                left.clear()
                clock[0] += minutes * 60
                raise DownloadError(self.REFUSED)
            save(ydl, info)

        with mock.patch.object(FakeYoutubeDL, "_save", turn_down), mock.patch.object(engine.time, "monotonic", lambda: clock[0]):
            return self.download(url, **options)

    def test_an_old_address_is_asked_for_again(self) -> None:
        url = "https://site.test/one"
        page = video("one", formats=adaptive("one"))
        result = self.refused_once("a-one", url, [page, page], minutes=30)
        self.assertTrue(result["ok"], result)
        self.assertEqual((self.reads(), self.clients()), (2, [None] * 5))
        self.assertEqual(self.saved(), ["track_audio.m4a", "track_video.mp4"])

    def test_subtitles_that_could_not_be_read_are_not_asked_for_again(self) -> None:
        def page() -> Any:
            if FakeYoutubeDL.calls[-1]["params"].get("writesubtitles"):
                raise RuntimeError("[site] one: Unable to download JSON subtitles")
            return video("one", formats=adaptive("one"))

        result = self.refused_once("a-one", "https://site.test/one", [page] * 3, minutes=30, subtitle_langs="en")
        self.assertEqual((result["ok"], result.get("subtitlesFailed"), self.reads()), (True, True, 3), result)

    def test_a_new_address_is_not(self) -> None:
        url = "https://site.test/one"
        for formats, refused in ((adaptive("one"), "v-one"), ([PROGRESSIVE], "prog")):
            with self.subTest(refused):
                result = self.refused_once(refused, url, [video("one", formats=formats)])
                self.assertEqual((result["ok"], result["message"], self.reads()), (False, self.REFUSED, 1))

    def test_never_puts_two_files_together(self) -> None:
        url = "https://site.test/one"
        other = [{**f, "filesize": 999} for f in adaptive("one")]
        result = self.refused_once("a-one", url, [video("one", formats=adaptive("one")), video("one", formats=other)], minutes=30)
        self.assertEqual((result["ok"], result["message"]), (False, self.REFUSED))

    def test_youtube_is_asked_through_other_clients(self) -> None:
        for formats, refused in (([PROGRESSIVE], "prog"), (adaptive("one"), "v-one")):
            with self.subTest(refused):
                page = video("one", webpage_url=WATCH, formats=formats)
                self.assertTrue(self.refused_once(refused, WATCH, [page, page])["ok"])
                self.assertEqual(self.reads(), 2)
                self.assertEqual(self.clients()[:4], [None, None, FALLBACK_CLIENTS, FALLBACK_CLIENTS])


class OnlyYoutubeHasOtherClients(EngineTest):
    def test_other_sites_are_asked_once(self) -> None:
        for reason in ("[Instagram] post: HTTP Error 403: Forbidden", "[site] x: Access forbidden", "[site] x: confirm you are not a bot"):
            for url in (POST, "https://www.tiktok.com/@a/video/1", "https://notyoutube.com/watch?v=abcdefghijk", "https://site.test/youtube.com"):
                with self.subTest(reason, url=url):
                    FakeYoutubeDL.pages[url] = fails(reason)
                    for ask in (self.probe, self.download):
                        FakeYoutubeDL.calls = []
                        self.assertFalse(ask(url)["ok"])
                        self.assertEqual(self.kinds(), ["inspect"])

    def test_every_address_of_youtube_counts(self) -> None:
        for url in (WATCH, "https://youtu.be/abcdefghijk", "https://music.youtube.com/watch?v=abcdefghijk", "https://YouTube.com/shorts/abcdefghijk", "https://www.youtube-nocookie.com/embed/abcdefghijk"):
            with self.subTest(url):
                FakeYoutubeDL.calls = []
                FakeYoutubeDL.pages[url] = fails("[youtube] abcdefghijk: HTTP Error 403: Forbidden")
                self.assertFalse(self.probe(url)["ok"])
                self.assertEqual(self.clients(), [None, FALLBACK_CLIENTS])

    def test_a_youtube_video_inside_another_page_counts_too(self) -> None:
        FakeYoutubeDL.pages["https://blog.test/a"] = fails(BOT_CHECK)
        self.probe("https://blog.test/a")
        self.assertEqual(self.clients(), [None, FALLBACK_CLIENTS])

    def test_a_403_in_an_id_is_no_refusal(self) -> None:
        FakeYoutubeDL.pages[WATCH] = fails("[youtube] ab403cdefgh: Video unavailable")
        self.probe(WATCH)
        self.assertEqual(self.clients(), [None])


class PicturesInAPost(EngineTest):
    """yt-dlp fails on each picture of a post, since it holds no video."""

    PICTURE = RuntimeError("[Instagram] pic: No video formats found!; please report this issue")

    def test_the_videos_come_back_and_keep_their_positions(self) -> None:
        for audio_only in (False, True):
            with self.subTest(audio_only=audio_only):
                FakeYoutubeDL.calls = []
                FakeYoutubeDL.pages[POST] = playlist([self.PICTURE, item(2), self.PICTURE, item(4)])
                result = self.download(audio_only=audio_only)
                self.assertEqual(result.get("code"), "multi_item", result)
                self.assertEqual([(e["videoId"], e["playlistIndex"]) for e in result["entries"]], [("media-2", 2), ("media-4", 4)])
                self.assertEqual(self.kinds(), ["inspect"])

    def test_the_only_video_among_pictures_is_downloaded(self) -> None:
        for formats, options in ((adaptive("one"), {}), ([PROGRESSIVE], {}), ([PROGRESSIVE], {"audio_only": True})):
            with self.subTest(options, tracks=len(formats)):
                FakeYoutubeDL.calls = []
                FakeYoutubeDL.pages[POST] = playlist([self.PICTURE, item(2, formats), self.PICTURE])
                result = self.download(**options)
                self.assertEqual((result["ok"], result.get("title")), (True, "Video 2"), result)
                self.assertEqual(self.reads(), 1)

    def test_a_post_of_pictures_says_so(self) -> None:
        FakeYoutubeDL.pages[POST] = playlist([self.PICTURE, self.PICTURE])
        for ask in (self.probe, self.download):
            result = ask()
            self.assertEqual((result["ok"], result["message"]), (False, "There is no video in this post."), result)

    def test_another_reason_is_not_hidden_behind_the_pictures(self) -> None:
        private = RuntimeError("[Instagram] b: This post is private")
        FakeYoutubeDL.pages[POST] = playlist([private, self.PICTURE])
        for ask in (self.probe, self.download):
            self.assertEqual(ask()["message"], "ERROR: [Instagram] b: This post is private")

    def test_an_item_that_cannot_be_read_says_why(self) -> None:
        FakeYoutubeDL.pages[POST] = playlist([item(1), RuntimeError("[Instagram] b: This post is private")])
        self.assertEqual(self.download(item_index=2, item_id="media-2")["message"], "ERROR: [Instagram] b: This post is private")


class MuxFallback(EngineTest):
    """The one retry after the phone could not join the tracks."""

    def formats_asked(self, mode: str, formats: list[dict[str, Any]]) -> list[str]:
        FakeYoutubeDL.calls = []
        FakeYoutubeDL.pages[WATCH] = video("one", webpage_url=WATCH, formats=formats)
        self.result = self.download(WATCH, sdk_int=34, goal="best-picture", mux_fallback=mode)
        return [call["params"]["format"] for call in FakeYoutubeDL.calls if call["kind"] == "download"]

    def test_compatible_asks_for_h264_with_aac(self) -> None:
        self.assertEqual(self.formats_asked("compatible", YOUTUBE), ["h264-1080", "aac"])

    def test_compatible_without_h264_takes_a_combined_file_and_never_another_pair(self) -> None:
        for formats in ([VP9_2160, OPUS, COMBINED], [VP9_2160, OPUS]):
            self.assertEqual(len(self.formats_asked("compatible", formats)), 1)
            self.assertFalse(self.result["needsMux"])

    def test_progressive_never_needs_the_muxer(self) -> None:
        self.assertEqual(len(self.formats_asked("progressive", YOUTUBE)), 1)
        self.assertFalse(self.result["needsMux"])


# Every name also has to survive what Android adds: ".pending-<10 digits>-" while writing, " (12)" for a taken name.
ANDROID_ADDS = len(".pending-1766480000-") + len(" (12)")
LONG_TITLES = {
    "Malayalam": "തിരുവനന്തപുരത്തെ ഇന്നത്തെ പ്രധാന വാര്‍ത്തകള്‍ " * 12,
    "Arabic": "أخبار اليوم المهمة من القاهرة " * 20,
    "CJK": "今日の主なニュースと天気予報" * 20,
    "emoji": "👩‍👩‍👧‍👦👍🏽🎬" * 40,
    "Latin": "Plain words " * 60,
}


class FileNames(EngineTest):
    def names(self, title: str, video_id: str, formats: list[dict[str, Any]], **options: Any) -> list[str]:
        FakeYoutubeDL.pages[WATCH] = video(video_id, webpage_url=WATCH, title=title, formats=formats)
        result = self.download(WATCH, **options)
        self.assertTrue(result["ok"], result)
        return [result["filename"], *(sub["filename"] for sub in result["subtitleFiles"])]

    def test_long_names_fit_whatever_the_script(self) -> None:
        for path, formats in (("adaptive", adaptive("one")), ("single file", [PROGRESSIVE])):
            for script, title in LONG_TITLES.items():
                for video_id in ("abcdefghijk", "9" * 90, "വീഡിയോ" * 40):
                    with self.subTest(path, script=script, id=video_id[:8]), mock.patch.object(FakeYoutubeDL, "subtitle", "zh-Hans-en-orig.vtt"):
                        names = self.names(title, video_id, formats, subtitle_langs="zh-Hans")
                        self.assertEqual(len(names), 2)
                        for name in names:
                            self.assertLessEqual(len(name.encode("utf-8")) + ANDROID_ADDS, 255, name)
                        self.assertEqual(names[1], names[0].rsplit(".", 1)[0] + ".zh-Hans-en-orig.vtt")
                        # Still a useful part of the title, and an ordinary id is whole.
                        self.assertTrue(names[0].startswith(title[:10].strip()), names[0])
                        if len(video_id) < 100:
                            self.assertIn(f"[{video_id}]", names[0])

    def test_a_cut_never_splits_a_letter_or_an_emoji(self) -> None:
        for text, unit in (("👩‍👩‍👧‍👦" * 9, 7), ("👍🏽" * 20, 2), ("കി" * 40, 2), ("e\u0301" * 60, 2)):
            with self.subTest(text=text[:unit]):
                for size in range(4, 60):
                    cut = engine._clip(text, size)
                    self.assertLessEqual(len(cut.encode("utf-8")), size)
                    self.assertTrue(text.startswith(cut))
                    if size >= len(text[:unit].encode("utf-8")):
                        self.assertTrue(cut)
                        self.assertEqual(len(cut) % unit, 0, cut)

    def test_signs_in_a_title_or_id_stay_out_of_paths_and_templates(self) -> None:
        for formats in (adaptive("one"), [PROGRESSIVE]):
            with self.subTest(formats=len(formats)):
                self.assertEqual(self.names("100% %(id)s $HOME a/b", "x/../y", formats, subtitle_langs="en"), ["100% %(id)s $HOME a_b [x_.._y].mp4", "100% %(id)s $HOME a_b [x_.._y].en.vtt"])
                templates = [call["params"]["outtmpl"] for call in FakeYoutubeDL.calls if "outtmpl" in call["params"]]
                self.assertFalse([t for t in templates if "HOME" in t])

    def test_a_title_of_nothing_usable_still_gets_a_name(self) -> None:
        for title in ("", " . ", "\ud83d"):
            with self.subTest(title=title):
                self.assertRegex(self.names(title, "one", [PROGRESSIVE])[0], r"^(Creelbox Video|\?|_) \[one\]\.mp4$")


class ResilienceAndFreeSpace(EngineTest):
    def test_download_uses_exponential_retry_backoff(self) -> None:
        FakeYoutubeDL.pages[WATCH] = video("retry-ok", webpage_url=WATCH, formats=[PROGRESSIVE])
        result = self.download(WATCH)
        self.assertTrue(result["ok"], result)
        params = FakeYoutubeDL.calls[0]["params"]
        self.assertGreaterEqual(params["retries"], 8)
        self.assertGreaterEqual(params["fragment_retries"], 8)
        sleeps = params.get("retry_sleep_functions")
        self.assertIsInstance(sleeps, dict)
        for key in ("http", "fragment", "file_access"):
            self.assertIn(key, sleeps)
            fn = sleeps[key]
            self.assertLess(fn(1), fn(3))
            self.assertLessEqual(fn(20), 30.0)

    def test_preflight_free_space_blocks_adaptive_download_before_fetching_bytes(self) -> None:
        fmts = [
            {"format_id": "v1", "url": "https://cdn.test/v", "ext": "mp4", "vcodec": "avc1", "acodec": "none", "protocol": "https", "height": 1080, "filesize": 100 * 1024 * 1024},
            {"format_id": "a1", "url": "https://cdn.test/a", "ext": "m4a", "vcodec": "none", "acodec": "mp4a", "protocol": "https", "abr": 128, "filesize": 20 * 1024 * 1024},
        ]
        FakeYoutubeDL.pages[WATCH] = video("big", webpage_url=WATCH, formats=fmts)
        # 2 * 120 MiB + 32 MiB margin = 272 MiB needed; only 200 MiB free.
        usage = types.SimpleNamespace(total=1024**3, used=0, free=200 * 1024 * 1024)
        with mock.patch("shutil.disk_usage", return_value=usage):
            result = self.download(WATCH)
        self.assertFalse(result["ok"])
        self.assertEqual(result["code"], "outOfDiskSpace")
        self.assertNotIn(self.out_dir, result["message"])
        # Only inspect ran; no download call started.
        self.assertEqual([call["kind"] for call in FakeYoutubeDL.calls], ["inspect"])

    def test_preflight_free_space_subtracts_existing_partial_bytes(self) -> None:
        fmts = [
            {"format_id": "v1", "url": "https://cdn.test/v", "ext": "mp4", "vcodec": "avc1", "acodec": "none", "protocol": "https", "height": 1080, "filesize": 100 * 1024 * 1024},
            {"format_id": "a1", "url": "https://cdn.test/a", "ext": "m4a", "vcodec": "none", "acodec": "mp4a", "protocol": "https", "abr": 128, "filesize": 20 * 1024 * 1024},
        ]
        FakeYoutubeDL.pages[WATCH] = video("resume-big", webpage_url=WATCH, formats=fmts)
        # First write matching resume.json and 90 MiB partial track_video.mp4.part
        source = {
            "url": WATCH,
            "item": [None, None],
            "id": "resume-big",
            "tracks": [["v1", "mp4", "avc1", "none", 100 * 1024 * 1024], ["a1", "m4a", "none", "mp4a", 20 * 1024 * 1024]],
        }
        with open(os.path.join(self.out_dir, "resume.json"), "w", encoding="utf-8") as fh:
            json.dump(source, fh)
        with open(os.path.join(self.out_dir, "track_video.mp4.part"), "wb") as fh:
            fh.truncate(90 * 1024 * 1024)
        # 2 * 120 MiB - 90 MiB + 32 MiB margin = 182 MiB needed; 200 MiB free passes!
        usage = types.SimpleNamespace(total=1024**3, used=0, free=200 * 1024 * 1024)
        with mock.patch("shutil.disk_usage", return_value=usage):
            result = self.download(WATCH)
        self.assertTrue(result["ok"], result)


if __name__ == "__main__":
    unittest.main()
