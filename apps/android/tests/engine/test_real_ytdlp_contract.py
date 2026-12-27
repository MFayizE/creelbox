"""Offline checks of the Android engine against the real yt-dlp that the app ships.

The other engine tests fake yt-dlp, and a fake accepts whatever it is given. Here everything of yt-dlp is real:
its options, format choice, file names and downloads. Only the websites are not: a small extractor answers for
them, and the files come from this computer.

It needs the pinned yt-dlp, best in an environment of its own. From the repo root:

    pip install --require-hashes --no-deps -r apps/android/tests/engine/requirements-contract.txt
    python -m unittest discover -s apps/android/tests/engine -v

Without yt-dlp these tests are skipped, except in CI, where they fail.
"""

from __future__ import annotations

import http.server
import importlib.metadata
import importlib.util
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.parse
from typing import Any, Callable, ClassVar
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.join(HERE, "..", "..", "android", "app")
REQUIREMENTS = os.path.join(HERE, "requirements-contract.txt")

if importlib.util.find_spec("yt_dlp") is None:
    _HOW = "yt-dlp is not installed. Run: pip install --require-hashes --no-deps -r apps/android/tests/engine/requirements-contract.txt"
    if os.environ.get("CI"):
        raise RuntimeError(_HOW)
    raise unittest.SkipTest(_HOW)

sys.path.insert(0, os.path.abspath(os.path.join(APP_DIR, "src", "main", "python")))

import yt_dlp  # noqa: E402
import yt_dlp.version  # noqa: E402
from yt_dlp.downloader.common import FileDownloader  # noqa: E402
from yt_dlp.extractor.common import InfoExtractor  # noqa: E402
from yt_dlp.extractor.youtube import YoutubeIE  # noqa: E402
from yt_dlp.extractor.youtube._base import INNERTUBE_CLIENTS  # noqa: E402

import creelbox_engine as engine  # noqa: E402

# What the engine asks of yt-dlp that yt-dlp does not know: the entry in docs/engineering-audit/11-master-findings-register.md
# and the task that repairs it. The repair also removes the line here.
KNOWN_ENGINE_FAULTS: dict[str, str] = {}


# --- No network ---------------------------------------------------------------------------------------------------

_LOOPBACK = ("127.0.0.1", "::1", "localhost")
_guarded = False
_refused: list[str] = []


def _stay_offline(event: str, args: tuple[Any, ...]) -> None:
    """Refuses every address but this computer's. An audit hook sees them all, whichever library asks."""
    if not _guarded:
        return
    if event in ("socket.connect", "socket.sendto"):
        host = args[1][0] if isinstance(args[1], tuple) else args[1]
    elif event in ("socket.getaddrinfo", "socket.gethostbyname"):
        host = args[0]
    else:
        return
    if host not in _LOOPBACK:
        _refused.append(f"{event} {host}")
        raise OSError(f"This test is offline, and something asked for {host}")


sys.addaudithook(_stay_offline)


# --- Websites and files -------------------------------------------------------------------------------------------


class _Files(http.server.BaseHTTPRequestHandler):
    """Serves for each address its own last part, so that a saved file tells where it came from."""

    def do_GET(self) -> None:
        body = urllib.parse.unquote(self.path.rsplit("/", 1)[-1]).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args: Any) -> None:
        pass


class _SitesIE(InfoExtractor):
    """Every website of these tests. A page is the answer itself, or makes it from this extractor."""

    _VALID_URL = r"https://(?:site\.test|www\.youtube\.com)/.+"

    def __init__(self, pages: dict[str, Any]) -> None:
        super().__init__()
        self._pages = pages

    def _real_extract(self, url: str) -> Any:
        page = self._pages[url]
        return page(self) if callable(page) else json.loads(json.dumps(page))


class _RecordingYoutubeDL(yt_dlp.YoutubeDL):
    """The real one, with other websites. It notes the options it was given and what it says about them."""

    pages: ClassVar[dict[str, Any]] = {}
    given: ClassVar[list[dict[str, Any]]] = []
    complaints: ClassVar[list[str]] = []

    def __init__(self, params: dict[str, Any]) -> None:
        self.given.append(dict(params))
        super().__init__(params)

    def add_default_info_extractors(self) -> None:
        self.add_info_extractor(_SitesIE(self.pages))

    # The engine drops warnings, and an option value that yt-dlp ignores is only a warning.
    def report_warning(self, message: str, *args: Any, **kwargs: Any) -> None:
        self.complaints.append(message)
        super().report_warning(message, *args, **kwargs)


class ContractTest(unittest.TestCase):
    files: ClassVar[str]

    @classmethod
    def setUpClass(cls) -> None:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _Files)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        cls.addClassCleanup(server.server_close)
        cls.addClassCleanup(server.shutdown)
        cls.files = f"http://127.0.0.1:{server.server_port}"

    def setUp(self) -> None:
        global _guarded
        for noted in (_RecordingYoutubeDL.pages, _RecordingYoutubeDL.given, _RecordingYoutubeDL.complaints, _refused):
            noted.clear()
        # yt-dlp prints its progress, also when it is told to be quiet.
        silent = mock.patch.object(sys, "stdout", io.StringIO())
        for patcher in (silent, mock.patch.object(yt_dlp, "YoutubeDL", _RecordingYoutubeDL), mock.patch.dict(os.environ, {"no_proxy": "*"})):
            patcher.start()
            self.addCleanup(patcher.stop)
        staging = tempfile.TemporaryDirectory()
        self.addCleanup(staging.cleanup)
        self.dir = staging.name
        self.runs = 0
        _guarded = True
        self.addCleanup(self._leave_offline)

    def _leave_offline(self) -> None:
        global _guarded
        _guarded = False
        # yt-dlp and the engine may swallow the refusal, so it is also looked up here.
        self.assertEqual(_refused, [])

    # What a site offers

    def file(self, format_id: str, ext: str = "mp4", vcodec: str = "none", acodec: str = "none", size: tuple[int, int] | None = None, **extra: Any) -> dict[str, Any]:
        picture = {"width": size[0], "height": size[1]} if size else {}
        return {"format_id": format_id, "url": f"{self.files}/{urllib.parse.quote(format_id, safe='')}", "ext": ext, "vcodec": vcodec, "acodec": acodec, **picture, **extra}

    def youtube_like(self) -> list[dict[str, Any]]:
        """Separate tracks in every codec and one small file with both, as YouTube lists them."""
        return [
            self.file("140", "m4a", acodec="mp4a.40.2", abr=129.5),
            self.file("251", "webm", acodec="opus", abr=135.0),
            self.file("18", vcodec="avc1.42001E", acodec="mp4a.40.2", size=(640, 360), fps=25),
            self.file("135", vcodec="avc1.4D401E", size=(854, 480), fps=25, tbr=700),
            self.file("136", vcodec="avc1.4D401F", size=(1280, 720), fps=25, tbr=1400),
            self.file("137", vcodec="avc1.640028", size=(1920, 1080), fps=25, tbr=2600),
            self.file("248", "webm", vcodec="vp9", size=(1920, 1080), fps=25, tbr=1500),
            self.file("399", vcodec="av01.0.08M.08", size=(1920, 1080), fps=25, tbr=1300),
            self.file("313", "webm", vcodec="vp9", size=(3840, 2160), fps=25, tbr=12000),
            self.file("401", vcodec="av01.0.12M.08", size=(3840, 2160), fps=25, tbr=9000),
        ]

    def combined(self, *sizes: tuple[int, int]) -> list[dict[str, Any]]:
        """Files with picture and sound, named after their short side."""
        return [self.file(f"{min(size)}p", vcodec="avc1.640028", acodec="mp4a.40.2", size=size) for size in sizes]

    def serve(self, formats: list[dict[str, Any]], url: str = "https://site.test/video", **extra: Any) -> str:
        _RecordingYoutubeDL.pages[url] = {"id": "abc123", "title": "A title", "formats": formats, **extra}
        return url

    # What the engine makes of it

    def download(self, url: str, **options: Any) -> dict[str, Any]:
        self.runs += 1
        self.out_dir = os.path.join(self.dir, str(self.runs))
        return json.loads(engine.download("job", f"{self.id()}-{self.runs}", url, self.out_dir, **options))

    def picked(self, result: dict[str, Any]) -> list[str]:
        """The format ids of the files that were saved."""
        self.assertTrue(result["ok"], result)
        paths = [result["videoPath"], result["audioPath"]] if result.get("needsMux") else [result["filePath"]]
        contents = []
        for path in paths:
            with open(path, encoding="utf-8") as saved:
                contents.append(saved.read())
        return contents

    def last_selector(self) -> str:
        return next(params["format"] for params in reversed(_RecordingYoutubeDL.given) if "format" in params)


# --- The checks ---------------------------------------------------------------------------------------------------


class Version(unittest.TestCase):
    """All three places name one version. A new one in build.gradle needs a new hash here."""

    @staticmethod
    def gradle_pin(package: str) -> list[str]:
        with open(os.path.join(APP_DIR, "build.gradle"), encoding="utf-8") as gradle:
            return re.findall(rf'install\("{re.escape(package)}==([^"]+)"\)', gradle.read())

    def test_is_the_one_the_app_ships(self) -> None:
        self.assertEqual(self.gradle_pin("yt-dlp"), [yt_dlp.version.__version__])

    def test_is_pinned_here_with_a_hash_and_nothing_else_is(self) -> None:
        with open(REQUIREMENTS, encoding="utf-8") as requirements:
            lines = [line.strip() for line in requirements if line.strip() and not line.startswith("#")]
        [version] = self.gradle_pin("yt-dlp")
        self.assertEqual(len(lines), 1)
        self.assertRegex(lines[0], rf"^yt-dlp=={re.escape(version)} --hash=sha256:[0-9a-f]{{64}}$")

    def test_goes_with_the_solver_scripts_the_app_ships(self) -> None:
        [solver] = self.gradle_pin("yt-dlp-ejs")
        wanted = {requirement.partition(";")[0].strip() for requirement in importlib.metadata.requires("yt-dlp") or [] if requirement.startswith("yt-dlp-ejs")}
        self.assertEqual(wanted, {f"yt-dlp-ejs=={solver}"})


def known_options() -> set[str]:
    """What yt-dlp takes: everything its own command line hands over, and what only its API documentation names."""
    from_command_line = set(yt_dlp.parse_options([]).ydl_opts)
    documented = {name for api in (yt_dlp.YoutubeDL, FileDownloader) for name in re.findall(r"^    (\w+): ", api.__doc__ or "", re.MULTILINE)}
    return from_command_line | documented


KNOWN_OPTIONS = known_options()


class Options(ContractTest):
    def assert_only_known_faults(self, used: set[str]) -> None:
        self.assertEqual(used - KNOWN_OPTIONS, set(KNOWN_ENGINE_FAULTS))

    def run_every_path(self) -> set[str]:
        """Lets the engine build each set of options it has. The names of all of them."""
        qjs, cookies = (os.path.join(self.dir, name) for name in ("libqjs.so", "cookies.txt"))
        for path, content in ((qjs, ""), (cookies, "# Netscape HTTP Cookie File\n")):
            with open(path, "w", encoding="utf-8") as out:
                out.write(content)
        subtitles = {"en": [{"ext": "vtt", "url": f"{self.files}/WEBVTT"}]}
        tracks = self.serve(self.youtube_like(), subtitles=subtitles, automatic_captions=subtitles)
        single = self.serve(self.combined((1280, 720)), "https://site.test/single")
        post = "https://site.test/post"
        _RecordingYoutubeDL.pages[post] = lambda site: site.playlist_result([site.url_result(url, video_id="abc123") for url in (tracks, single)], "post", "A post")
        refusing = "https://www.youtube.com/watch?v=abcdefghijk"
        _RecordingYoutubeDL.pages[refusing] = refuses_default_clients(_RecordingYoutubeDL.pages[tracks])

        for mode in ("auto", "video", "playlist"):
            for url in (tracks, post, refusing):
                self.assertTrue(json.loads(engine.probe(url, playlist_mode=mode, qjs_path=qjs))["ok"])
        self.assertTrue(json.loads(engine.probe(tracks, cookiefile=cookies))["ok"])
        for options in ({}, {"audio_only": True}, {"max_height": 720}, {"goal": "smart-tv"}, {"mux_fallback": "compatible"}, {"mux_fallback": "progressive"}):
            for url in (tracks, single, refusing):
                self.assertTrue(self.download(url, qjs_path=qjs, **options)["ok"])
        self.assertTrue(self.download(tracks, cookiefile=cookies, subtitle_langs="en", include_auto_subs=True)["subtitleFiles"])
        self.assertTrue(self.download(post, item_index=2, item_id="abc123")["ok"])
        return set().union(*_RecordingYoutubeDL.given)

    def test_are_all_known_to_yt_dlp(self) -> None:
        used = self.run_every_path()
        # Each of these is set on one path only, so they show that the paths above were really taken.
        self.assertLessEqual({"cookiefile", "extract_flat", "extractor_args", "js_runtimes", "outtmpl", "playlist_items", "subtitleslangs"}, used)
        self.assert_only_known_faults(used)
        self.assertEqual([said for said in _RecordingYoutubeDL.complaints if "unsupported" in said.lower()], [])

    def test_an_unknown_one_is_noticed(self) -> None:
        with self.assertRaisesRegex(AssertionError, "write_subtitles"):
            self.assert_only_known_faults({"format", "write_subtitles", *KNOWN_ENGINE_FAULTS})

    def test_a_repaired_fault_has_to_leave_the_list(self) -> None:
        with mock.patch.dict(KNOWN_ENGINE_FAULTS, {"yes_playlist": "M-266 / IMP-047"}):
            with self.assertRaisesRegex(AssertionError, "yes_playlist"):
                self.assert_only_known_faults({"format"})

    def test_a_known_fault_names_its_entry_and_its_task(self) -> None:
        for option, entry in KNOWN_ENGINE_FAULTS.items():
            with self.subTest(option):
                self.assertRegex(entry, r"^M-\d{3} / IMP-\d{3}$")


class FormatChoice(ContractTest):
    ANDROID_8, ANDROID_10, ANDROID_14 = 26, 29, 34

    def test_of_separate_tracks(self) -> None:
        url = self.serve(self.youtube_like())
        for name, options, expected in (
            ("4K AV1 where Android can join it", {"sdk_int": self.ANDROID_14}, ["401", "140"]),
            ("4K VP9 before that", {"sdk_int": self.ANDROID_10}, ["313", "251"]),
            ("H.264 on an old phone", {"sdk_int": self.ANDROID_8}, ["137", "140"]),
            ("1080p", {"sdk_int": self.ANDROID_14, "max_height": 1080}, ["137", "140"]),
            ("720p", {"sdk_int": self.ANDROID_14, "max_height": 720}, ["136", "140"]),
            ("480p", {"sdk_int": self.ANDROID_14, "max_height": 480}, ["135", "140"]),
            ("smart TV", {"sdk_int": self.ANDROID_14, "goal": "smart-tv"}, ["137", "140"]),
            ("again, compatible", {"sdk_int": self.ANDROID_14, "mux_fallback": "compatible"}, ["137", "140"]),
            ("again, one file", {"sdk_int": self.ANDROID_14, "mux_fallback": "progressive"}, ["18"]),
            ("sound only", {"audio_only": True}, ["140"]),
            ("one that the user chose", {"format_selector": "248"}, ["248"]),
            ("sound that the user chose", {"format_selector": "251", "audio_only": True}, ["251"]),
        ):
            with self.subTest(name):
                self.assertEqual(self.picked(self.download(url, **options)), expected)

    def test_of_files_with_picture_and_sound(self) -> None:
        landscape = self.combined((640, 360), (1280, 720), (1920, 1080), (2560, 1440))
        portrait = self.combined((360, 640), (720, 1280), (1080, 1920), (1440, 2560))
        for name, formats, options, expected in (
            ("the best", landscape, {}, "1440p"),
            ("1080p", landscape, {"max_height": 1080}, "1080p"),
            ("720p", landscape, {"max_height": 720}, "720p"),
            ("1080p, upright", portrait, {"max_height": 1080}, "1080p"),
            ("a limit below all", landscape, {"max_height": 240}, "1440p"),
            ("sound only, where it does not come alone", landscape, {"audio_only": True}, "1440p"),
        ):
            with self.subTest(name):
                self.assertEqual(self.picked(self.download(self.serve(formats), **options)), [expected])

    def test_of_a_site_with_one_address(self) -> None:
        _RecordingYoutubeDL.pages["https://site.test/one"] = {"id": "abc123", "title": "A title", "url": f"{self.files}/only", "ext": "mp4"}
        for options in ({}, {"max_height": 1080}, {"audio_only": True}):
            with self.subTest(options=options):
                self.assertEqual(self.picked(self.download("https://site.test/one", **options)), ["only"])

    def choose(self, selector: str, formats: list[dict[str, Any]]) -> str:
        """The format that yt-dlp takes from a list the engine has not seen."""
        with _RecordingYoutubeDL({"quiet": True, "format": selector}) as ydl:
            return ydl.process_ie_result({"id": "abc123", "title": "A title", "extractor": "sites", "webpage_url": "https://site.test/video", "formats": formats}, download=False)["format_id"]

    def test_when_the_chosen_file_is_not_offered_any_more(self) -> None:
        self.download(self.serve([self.file("gone", vcodec="avc1", acodec="mp4a.40.2", size=(1920, 1080))]), max_height=1080)
        selector = self.last_selector()
        self.assertIn("gone", selector)
        unmeasured = [self.file("unmeasured", vcodec="avc1", acodec="mp4a.40.2")]
        for name, formats, expected in (
            ("the best within the limit", self.combined((1280, 720), (1920, 1080), (2560, 1440)), "1080p"),
            ("upright", self.combined((1080, 1920), (1440, 2560)), "1080p"),
            ("of unknown size", unmeasured, "unmeasured"),
            ("only above the limit", self.combined((2560, 1440)), "1440p"),
        ):
            with self.subTest(name):
                self.assertEqual(self.choose(selector, formats), expected)

    def test_by_ids_that_look_like_selectors(self) -> None:
        plain = ("hls-1080p.h264", "dash-video=1200000", "1080p (HD) / H.264", "v[1]")
        for format_id in (*plain, "mp4", "best", 'say "hi"', "back\\slash"):
            with self.subTest(format_id):
                url = self.serve([self.small(), self.file(format_id, vcodec="avc1", acodec="mp4a.40.2", size=(1920, 1080))])
                self.assertEqual(self.picked(self.download(url)), [format_id])
        for format_id in plain:
            with self.subTest(format_id, tracks="separate"):
                self.assertEqual(self.picked(self.download(self.separate(format_id))), [format_id, "sound"])

    def test_known_fault_a_separate_track_named_like_a_selector_is_not_the_one_saved(self) -> None:
        """Expects today's fault: the engine passes the id of a separate track bare, so yt-dlp reads it as a wish.

        Found by IMP-011, see its report in docs/engineering-audit/implementation-reports. The repair changes this test.
        """
        for format_id in ("mp4", "best"):
            with self.subTest(format_id):
                self.assertEqual(self.picked(self.download(self.separate(format_id))), ["small", "sound"])

    def small(self) -> dict[str, Any]:
        return self.file("small", vcodec="avc1", acodec="mp4a.40.2", size=(320, 180))

    def separate(self, format_id: str) -> str:
        return self.serve([self.file("sound", "m4a", acodec="mp4a.40.2"), self.small(), self.file(format_id, vcodec="avc1", size=(1920, 1080))])

    def test_a_broken_bracket_is_noticed(self) -> None:
        self.assertEqual(self.choose("best[height<=1080]", self.combined((1280, 720))), "720p")
        with self.assertRaises(SyntaxError):
            self.choose("best[height<=1080", self.combined((1280, 720)))
        result = self.download(self.serve(self.combined((1280, 720))), format_selector="best[height<=1080")
        self.assertFalse(result["ok"])
        self.assertIn("Invalid format specification", result["message"])


class FileNames(ContractTest):
    # Names go through the engine and yt-dlp's template as they do on a phone.
    TITLES: ClassVar[dict[str, tuple[str, str]]] = {
        "plain": ("A plain title", "A plain title [abc123].mp4"),
        "like a template": ("100% %(id)s %(title)s", "100% %(id)s %(title)s [abc123].mp4"),
        "like a path": ("../a/b: c?", "_a_b_ c_ [abc123].mp4"),
        "emoji": ("Family 👨‍👩‍👧 日本語", "Family 👨‍👩‍👧 日本語 [abc123].mp4"),
        "right to left": ("مرحبا بالعالم", "مرحبا بالعالم [abc123].mp4"),
        "long": ("a" * 300, "a" * 110 + " [abc123].mp4"),
        "long, three bytes a letter": ("語" * 300, "語" * 72 + " [abc123].mp4"),
    }

    def test_of_the_saved_file(self) -> None:
        for name, (title, expected) in self.TITLES.items():
            for formats in (self.combined((1280, 720)), self.youtube_like()):
                with self.subTest(name, formats=len(formats)):
                    result = self.download(self.serve(formats, title=title))
                    self.assertEqual(result["filename"], expected)
                    self.assertLessEqual(len(result["filename"].encode()), 230)
                    self.picked(result)

    def test_in_the_staging_folder_hold_the_format_and_never_the_title(self) -> None:
        for name, chosen, expected in (
            ("with a size", self.file("720p", vcodec="avc1", acodec="mp4a.40.2", filesize=4), "media-00001-720p-4.mp4"),
            ("without", self.file("720p", vcodec="avc1", acodec="mp4a.40.2"), "media-00001-720p-0.mp4"),
            ("with a long id", self.file("語" * 40, vcodec="avc1", acodec="mp4a.40.2"), "media-00001-" + "語" * 20 + "-0.mp4"),
        ):
            with self.subTest(name):
                result = self.download(self.serve([chosen], title="%(title)s/.."))
                self.picked(result)
                self.assertEqual(os.path.basename(result["filePath"]), expected)
                self.assertEqual(os.path.dirname(result["filePath"]), self.out_dir)

    def test_of_subtitles(self) -> None:
        tracks = {language: [{"ext": "vtt", "url": f"{self.files}/WEBVTT"}] for language in ("en", "pt-BR")}
        result = self.download(self.serve(self.combined((1280, 720)), subtitles=tracks), subtitle_langs="en,pt-BR")
        self.assertFalse(result["subtitlesFailed"])
        self.assertEqual([subtitle["filename"] for subtitle in result["subtitleFiles"]], ["A title [abc123].en.vtt", "A title [abc123].pt-BR.vtt"])


BOT_CHECK = "Sign in to confirm you\u2019re not a bot"
FALLBACK_CLIENTS = engine._YT_FALLBACK_EXTRACTOR_ARGS["youtube"]["player_client"]


def refuses_default_clients(answer: dict[str, Any]) -> Callable[[InfoExtractor], dict[str, Any]]:
    """A YouTube page that answers only the clients the engine asks second. yt-dlp reads them from the options."""

    def page(site: InfoExtractor) -> dict[str, Any]:
        if site._configuration_arg("player_client", ie_key="youtube") != FALLBACK_CLIENTS:
            raise yt_dlp.utils.ExtractorError(BOT_CHECK, expected=True)
        return json.loads(json.dumps(answer))

    return page


class FallbackClients(ContractTest):
    def test_exist_and_may_be_asked_for(self) -> None:
        self.assertTrue(FALLBACK_CLIENTS)
        for client in FALLBACK_CLIENTS:
            with self.subTest(client):
                self.assertIn(client, INNERTUBE_CLIENTS)
                # yt-dlp skips these, although they are in the list.
                self.assertFalse(client.startswith("_"))

    def test_are_what_the_engine_says_of_them(self) -> None:
        for client in FALLBACK_CLIENTS:
            with self.subTest(client):
                self.assertNotIn(client, YoutubeIE._DEFAULT_CLIENTS + YoutubeIE._DEFAULT_JSLESS_CLIENTS)
                settings = INNERTUBE_CLIENTS[client]
                policies = [settings["PLAYER_PO_TOKEN_POLICY"], *settings["GVS_PO_TOKEN_POLICY"].values()]
                self.assertFalse(any(policy.required for policy in policies))
        self.assertFalse(INNERTUBE_CLIENTS["ios_producer"]["REQUIRE_JS_PLAYER"])

    def test_reach_yt_dlp(self) -> None:
        url = "https://www.youtube.com/watch?v=abcdefghijk"
        _RecordingYoutubeDL.pages[url] = refuses_default_clients({"id": "abcdefghijk", "title": "A title", "formats": self.youtube_like()})
        self.assertTrue(json.loads(engine.probe(url))["ok"])
        self.assertEqual(self.picked(self.download(url)), ["137", "140"])


class Offline(ContractTest):
    def test_another_address_is_refused_and_noticed(self) -> None:
        _RecordingYoutubeDL.pages["https://site.test/away"] = lambda site: site._download_webpage("https://198.51.100.1/", "away")
        result = json.loads(engine.probe("https://site.test/away"))
        self.assertFalse(result["ok"])
        self.assertIn("This test is offline", result["message"])
        self.assertEqual(_refused, ["socket.getaddrinfo 198.51.100.1"])
        _refused.clear()


# --- The start of the app -----------------------------------------------------------------------------------------

_AT_ONCE = """
import json, sys, threading
sys.path.insert(0, sys.argv[1])
# Threads take turns often, as they do on a slow phone.
sys.setswitchinterval(0.0005)
import creelbox_engine as engine

# Nothing answers there, and nothing leaves this computer.
LINK = "http://127.0.0.1:9/video"
answers = {}

def ask(name, question):
    try:
        answers[name] = json.loads(question()).get("message", "ok")
    except BaseException as error:
        answers[name] = f"{type(error).__name__}: {error}"

threads = [
    threading.Thread(target=ask, args=(name, question))
    for name, question in {
        "engine_info": lambda: engine.engine_info(None),
        "resolve_link": lambda: engine.resolve_link(LINK),
        "probe": lambda: engine.probe(LINK),
        "second probe": lambda: engine.probe(LINK),
    }.items()
]
[thread.start() for thread in threads]
[thread.join() for thread in threads]
print(json.dumps(answers))
"""


class FirstUse(unittest.TestCase):
    """A link that opens the app is checked while the app still asks for the version of yt-dlp."""

    def test_several_threads_may_need_yt_dlp_at_the_same_time(self) -> None:
        # A process of its own: here yt-dlp is loaded already.
        done = subprocess.run([sys.executable, "-c", _AT_ONCE, os.path.abspath(os.path.join(APP_DIR, "src", "main", "python"))], capture_output=True, text=True, timeout=120)
        self.assertEqual(done.returncode, 0, done.stderr)
        answers = json.loads(done.stdout.splitlines()[-1])
        self.assertEqual(answers["engine_info"], "ok", answers)
        for name in ("resolve_link", "probe", "second probe"):
            self.assertNotRegex(answers[name], r"deadlock|partially initialized|no attribute|KeyError|ImportError", answers)


if __name__ == "__main__":
    unittest.main()
