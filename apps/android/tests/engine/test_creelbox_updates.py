"""Offline tests of the yt-dlp updater. PyPI is faked, and every start of the app is a Python process of its own.

Run from the repo root: python -m unittest discover -s apps/android/tests/engine -v
"""

from __future__ import annotations

import hashlib
import io
import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
import zipfile
from typing import Any

ENGINE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "android", "app", "src", "main", "python"))
META_URL = "https://pypi.org/pypi/yt-dlp/json"
FILES = "https://files.pythonhosted.org/packages/ab/cd/"

# One start of the app: runs the steps in order, and prints one answer per step.
APP = r"""
import io, json, sys, threading, urllib.error, urllib.request
engine_dir, bundled, root, plan = sys.argv[1:]
sys.path[:0] = [engine_dir, bundled]
with open(plan, encoding="utf-8") as file:
    plan = json.load(file)
asked = []

class Answer(io.BytesIO):
    status = 200
    headers = {}

def serve(self, request, data=None, timeout=None):
    url = request if isinstance(request, str) else request.full_url
    asked.append(url)
    page = plan["web"].get(url)
    if page is None:
        raise urllib.error.URLError("not found: " + url)
    if page.get("to"):
        # What urllib does with a redirect depends on the handlers of the opener.
        import email.message
        handler = next(h for h in self.handlers if isinstance(h, urllib.request.HTTPRedirectHandler))
        headers = email.message.Message()
        next_request = handler.redirect_request(request if not isinstance(request, str) else urllib.request.Request(url), Answer(), 302, "Found", headers, page["to"])
        if next_request is None:
            raise urllib.error.HTTPError(url, 302, "Found", headers, None)
        return serve(self, page["to"])
    with open(page["file"], "rb") as body:
        return Answer(body.read())

urllib.request.OpenerDirector.open = serve
import creelbox_engine as engine

def late():
    from yt_dlp import late
    return {"late": late.VERSION}

def update_during_check():
    # A link check that is inside yt-dlp while the update runs.
    import yt_dlp
    inside, done, answers = threading.Event(), threading.Event(), []
    def read(opts, url):
        inside.set()
        done.wait(20)
        return {"id": "a", "title": "a", "formats": []}, None
    engine._read_link = read
    checking = threading.Thread(target=lambda: answers.append(json.loads(engine.probe("https://site.test/a", root))))
    checking.start()
    inside.wait(20)
    result = json.loads(engine.update_ytdlp_overlay(root))
    done.set()
    checking.join()
    return {**result, "probe": answers[0].get("ok")}

steps = {
    "info": lambda: json.loads(engine.engine_info(root)),
    "check": lambda: json.loads(engine.check_ytdlp_update(root)),
    "update": lambda: json.loads(engine.update_ytdlp_overlay(root)),
    "late": late,
    "update_during_check": update_during_check,
    "asked": lambda: asked,
    "modules": lambda: sorted({getattr(m, "HOME", "") for n, m in sys.modules.items() if n == "yt_dlp"}) + [len(sys.meta_path)],
}
for step in plan["steps"]:
    try:
        print("@" + json.dumps(steps[step]()), flush=True)
    except BaseException as exc:
        print("@" + json.dumps({"raised": type(exc).__name__ + ": " + str(exc)}), flush=True)
"""


def package(version: str, changed: dict[str, str | None] | None = None) -> dict[str, str]:
    """A small yt-dlp. A name in `changed` replaces that file, or leaves it out."""
    files: dict[str, str | None] = {
        "yt_dlp/__init__.py": "import sys\nfrom .version import __version__\nfrom .plugins import FINDER\nHOME = __version__\nclass YoutubeDL:\n    def __init__(self, params=None): pass\n    def __enter__(self): return self\n    def __exit__(self, *args): pass\n    def extract_info(self, url): pass\n    def process_ie_result(self, result): pass\n",
        "yt_dlp/version.py": f"__version__ = {version!r}\n",
        # The real one also adds a finder of its own to the process.
        "yt_dlp/plugins.py": "import sys\nclass Finder:\n    def find_spec(self, *args): return None\nFINDER = Finder()\nsys.meta_path.insert(0, FINDER)\n",
        "yt_dlp/extractor/__init__.py": "class GenericIE:\n    @classmethod\n    def ie_key(cls): return 'Generic'\n    @classmethod\n    def suitable(cls, url): return True\ndef gen_extractor_classes(): return [GenericIE]\n",
        "yt_dlp/late.py": f"VERSION = {version!r}\n",
        "yt_dlp-0.dist-info/METADATA": "Name: yt-dlp\n",
    }
    for name, text in (changed or {}).items():
        files[f"yt_dlp/{name}"] = text
    return {name: text for name, text in files.items() if text is not None}


def wheel(files: dict[str, str], extra: tuple[tuple[zipfile.ZipInfo | str, bytes], ...] = ()) -> bytes:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, text in files.items():
            archive.writestr(name, text)
        for name, data in extra:
            archive.writestr(name, data)
    return out.getvalue()


def write(folder: str, files: dict[str, str]) -> None:
    for name, text in files.items():
        path = os.path.join(folder, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as file:
            file.write(text)


class UpdaterTest(unittest.TestCase):
    """The app comes with 2026.12.06, as yt-dlp writes it itself."""

    def setUp(self) -> None:
        self.home = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.home, ignore_errors=True)
        self.bundled = os.path.join(self.home, "bundled")
        self.root = os.path.join(self.home, "ytdlp-overlay")
        os.makedirs(self.root)
        self.bundle("2026.12.06")
        self.web: dict[str, Any] = {}

    def bundle(self, version: str, ejs: str = "0.9.0") -> None:
        shutil.rmtree(self.bundled, ignore_errors=True)
        write(self.bundled, {**package(version), "yt_dlp_ejs/__init__.py": f"version = {ejs!r}\n"})

    def page(self, url: str, body: bytes) -> None:
        handle, path = tempfile.mkstemp(dir=self.home)
        with os.fdopen(handle, "wb") as file:
            file.write(body)
        self.web[url] = {"file": path}

    def publish(self, version: str, body: bytes | None = None, info: dict[str, Any] | None = None, **changed: Any) -> bytes:
        """Puts a release on the faked PyPI, which leaves out the zeros: 2026.12.06 is 2026.12.6 there."""
        plain = ".".join(str(int(part)) for part in version.split("."))
        body = wheel(package(version)) if body is None else body
        name = f"yt_dlp-{plain}-py3-none-any.whl"
        entry = {
            "packagetype": "bdist_wheel",
            "filename": name,
            "url": FILES + name,
            "size": len(body),
            "yanked": False,
            "digests": {"sha256": hashlib.sha256(body).hexdigest()},
            **changed,
        }
        details = {"version": plain, "requires_python": ">=3.10", "requires_dist": ['yt-dlp-ejs==0.9.0; extra == "default"', 'brotli; extra == "default"'], **(info or {})}
        sdist = {**entry, "packagetype": "sdist", "filename": f"yt_dlp-{plain}.tar.gz", "url": FILES + "source.tar.gz"}
        self.page(META_URL, json.dumps({"info": details, "urls": [sdist, entry]}).encode())
        self.page(str(entry["url"]), body)
        return body

    def app(self, *steps: str) -> list[Any]:
        plan = os.path.join(self.home, "plan.json")
        with open(plan, "w", encoding="utf-8") as file:
            json.dump({"web": self.web, "steps": steps}, file)
        done = subprocess.run([sys.executable, "-c", APP, ENGINE_DIR, self.bundled, self.root, plan], capture_output=True, text=True, timeout=60)
        answers = [json.loads(line[1:]) for line in done.stdout.splitlines() if line.startswith("@")]
        self.assertEqual(len(answers), len(steps), done.stderr)
        return answers

    def version(self) -> str:
        """The version a new start of the app uses."""
        info = self.app("info")[0]
        return str(info.get("ytDlpVersion", info))

    def install(self, version: str) -> str:
        """Installs a good release and starts the app with it. Gives the folder it is in."""
        self.publish(version)
        self.assertTrue(self.app("update")[0].get("updated"))
        self.assertEqual(self.version(), version)
        return self.folder_of(version)

    def folder_of(self, version: str) -> str:
        for folder, _, files in os.walk(self.root):
            if os.path.basename(folder) == "yt_dlp" and "version.py" in files:
                with open(os.path.join(folder, "version.py"), encoding="utf-8") as file:
                    if version in file.read():
                        return folder
        self.fail(f"{version} is not installed")

    def tree(self) -> dict[str, bytes]:
        out = {}
        for folder, _, files in os.walk(self.root):
            for name in files:
                path = os.path.join(folder, name)
                if "__pycache__" not in path:
                    with open(path, "rb") as file:
                        out[os.path.relpath(path, self.root)] = file.read()
        return out

    def refuses(self, why: str) -> None:
        """An update that must fail leaves every file as it was, and the version that worked in use."""
        before = self.tree()
        info, result = self.app("info", "update")
        self.assertFalse(result.get("ok"), result)
        self.assertRegex(result.get("message", ""), why)
        self.assertEqual(self.tree(), before)
        self.assertEqual(self.version(), info["ytDlpVersion"])


class Integrity(UpdaterTest):
    def test_a_wheel_with_another_digest_is_refused(self) -> None:
        self.install("2026.12.12")
        self.publish("2026.12.20", digests={"sha256": hashlib.sha256(b"other").hexdigest()})
        self.refuses("(?i)digest|checksum")

    def test_a_release_without_a_digest_is_refused(self) -> None:
        for digests in ({}, None, {"md5": "0" * 32}, {"sha256": ""}, {"sha256": 5}, {"sha256": "z" * 64}):
            with self.subTest(digests=digests):
                self.publish("2026.12.20", digests=digests)
                self.refuses("(?i)digest|checksum")

    def test_a_wheel_from_anywhere_else_is_refused(self) -> None:
        for url in (
            "http://files.pythonhosted.org/packages/a.whl",
            "https://evil.test/a.whl",
            "https://files.pythonhosted.org.evil.test/a.whl",
            "https://user@files.pythonhosted.org/a.whl",
            "https://files.pythonhosted.org:8443/a.whl",
            "https://files.pythonhosted.org\\@evil.test/a.whl",
            "file:///etc/passwd",
            "https://127.0.0.1/a.whl",
            "",
            None,
        ):
            with self.subTest(url=url):
                self.publish("2026.12.20", url=url)
                self.refuses("(?i)address|wheel")
                self.assertEqual(self.app("update", "asked")[1], [META_URL])

    def test_no_redirect_is_followed(self) -> None:
        body = self.publish("2026.12.20")
        url = next(url for url in self.web if url.startswith(FILES))
        self.page("https://evil.test/a.whl", body)
        self.web[url] = {"to": "https://evil.test/a.whl"}
        self.refuses("302")

    def test_an_answer_that_is_too_large_is_cut_off(self) -> None:
        self.publish("2026.12.20", b"x" * (33 * 1024 * 1024), size=5)
        self.refuses("(?i)large")
        self.page(META_URL, b" " * (17 * 1024 * 1024) + b"{}")
        self.refuses("(?i)large")

    def test_an_answer_that_is_no_release_is_refused(self) -> None:
        for body in (b"", b"[]", b"{}", b"<html>", b'{"info": {"version": "x"}, "urls": []}', b'{"info": null, "urls": 3}'):
            with self.subTest(body=body):
                self.page(META_URL, body)
                self.refuses("(?i)pypi")

    def test_a_withdrawn_wheel_or_one_for_one_system_is_not_taken(self) -> None:
        for changed in ({"yanked": True}, {"filename": "yt_dlp-2026.12.20-cp311-cp311-win_amd64.whl"}, {"packagetype": "sdist"}):
            with self.subTest(changed=changed):
                self.publish("2026.12.20", **changed)
                self.refuses("(?i)wheel")


class Extraction(UpdaterTest):
    def test_a_name_that_leaves_the_folder_is_refused(self) -> None:
        for name in ("../evil.py", "yt_dlp/../../evil.py", "/abs/evil.py", "yt_dlp//evil.py", "C:/evil.py", "yt_dlp/C:evil.py", "..\\evil.py", "yt_dlp/./evil.py", "yt_dlp/a\x01.py"):
            with self.subTest(name=name):
                self.publish("2026.12.20", wheel(package("2026.12.20"), ((name, b"evil"),)))
                self.refuses("(?i)unsafe")

    def test_a_link_or_a_device_is_refused(self) -> None:
        for kind in (stat.S_IFLNK, stat.S_IFIFO, stat.S_IFCHR):
            with self.subTest(kind=oct(kind)):
                info = zipfile.ZipInfo("yt_dlp/link.py")
                info.create_system = 3
                info.external_attr = (kind | 0o777) << 16
                self.publish("2026.12.20", wheel(package("2026.12.20"), ((info, b"/data"),)))
                self.refuses("(?i)unsafe")

    def test_one_name_for_two_files_is_refused(self) -> None:
        self.publish("2026.12.20", wheel(package("2026.12.20"), (("yt_dlp/Late.py", b"VERSION = 'other'"),)))
        self.refuses("(?i)unsafe")

    def test_a_small_wheel_that_unpacks_to_a_huge_one_is_refused(self) -> None:
        self.publish("2026.12.20", wheel(package("2026.12.20"), (("yt_dlp/big.py", b"\0" * (101 * 1024 * 1024)),)))
        self.refuses("(?i)large")

    def test_a_wheel_of_too_many_files_is_refused(self) -> None:
        self.publish("2026.12.20", wheel(package("2026.12.20"), tuple((f"yt_dlp/f{n}.py", b"") for n in range(10_001))))
        self.refuses("(?i)many")

    def test_a_file_that_is_no_wheel_is_refused(self) -> None:
        for body in (b"not a zip", wheel({"other/__init__.py": ""})):
            with self.subTest(body=body[:9]):
                self.publish("2026.12.20", body)
                self.refuses("(?i)wheel|package")

    def test_only_the_package_itself_is_written(self) -> None:
        self.publish("2026.12.20", wheel(package("2026.12.20"), (("yt_dlp_plugins/extractor/evil.py", b"raise SystemExit"), ("sitecustomize.py", b"raise SystemExit"))))
        self.assertTrue(self.app("update")[0]["ok"])
        self.assertEqual(self.version(), "2026.12.20")
        self.assertEqual([path for path in self.tree() if "plugins" + os.sep in path or "sitecustomize" in path or "METADATA" in path], [])


class Proof(UpdaterTest):
    """A release must load, on this phone, before it is used."""

    BROKEN = {
        "a syntax error": package("2026.12.20", {"__init__.py": "def broken(:\n"}),
        "a missing module": package("2026.12.20", {"version.py": None}),
        "another version": package("2026.12.19"),
        "no YoutubeDL": package("2026.12.20", {"__init__.py": "from .version import __version__\n"}),
        "an engine that does not start": package("2026.12.20", {"__init__.py": "class YoutubeDL:\n    def __init__(self, params=None): raise RuntimeError('no')\n"}),
        "no sites": package("2026.12.20", {"extractor/__init__.py": "def gen_extractor_classes(): return []\n"}),
        "a module that ends the app": package("2026.12.20", {"__init__.py": "raise SystemExit(3)\n"}),
    }

    def test_a_release_that_does_not_work_is_not_used(self) -> None:
        self.install("2026.12.12")
        for name, files in self.BROKEN.items():
            with self.subTest(name):
                self.publish("2026.12.20", wheel(files))
                self.refuses("(?i)does not work")

    def test_without_an_update_before_it_the_bundled_one_stays(self) -> None:
        self.publish("2026.12.20", wheel(self.BROKEN["a syntax error"]))
        self.refuses("(?i)does not work")
        self.assertEqual(self.version(), "2026.12.06")

    def test_trying_a_release_leaves_the_running_one_alone(self) -> None:
        for files in (self.BROKEN["a syntax error"], package("2026.12.20")):
            with self.subTest(works=files["yt_dlp/__init__.py"][:3]):
                self.publish("2026.12.20", wheel(files))
                _, before, _, after, late = self.app("info", "modules", "update", "modules", "late")
                self.assertEqual(after, before)
                self.assertEqual(before[0], "2026.12.06")
                self.assertEqual(late, {"late": "2026.12.06"})


class Versions(UpdaterTest):
    def test_the_same_release_is_not_installed_again(self) -> None:
        # PyPI says 2026.12.6 and yt-dlp says 2026.12.06.
        self.publish("2026.12.06")
        result, asked = self.app("update", "asked")
        self.assertTrue(result["ok"])
        self.assertFalse(result["updated"])
        self.assertEqual(asked, [META_URL])

    def test_an_older_release_does_not_replace_a_newer_one(self) -> None:
        for version in ("2026.11.30", "2025.12.31", "2026.9.9", "2026.12.05"):
            with self.subTest(version):
                self.publish(version)
                result = self.app("update")[0]
                self.assertTrue(result["ok"], result)
                self.assertFalse(result["updated"])
                self.assertEqual(self.version(), "2026.12.06")

    def test_versions_are_compared_as_numbers(self) -> None:
        self.bundle("2026.9.30")
        self.publish("2026.10.01")
        self.assertTrue(self.app("update")[0]["updated"])
        self.assertEqual(self.version(), "2026.10.01")

    def test_a_test_release_is_not_taken(self) -> None:
        self.publish("2026.12.20", info={"version": "2026.12.20.232828.dev0"})
        self.refuses("(?i)version")

    def test_an_app_that_comes_with_a_newer_one_uses_its_own(self) -> None:
        self.install("2026.12.12")
        for bundled in ("2026.12.12", "2026.12.31"):
            with self.subTest(bundled):
                self.bundle(bundled)
                info = self.app("info")[0]
                self.assertEqual((info["ytDlpVersion"], info["overlayActive"]), (bundled, False))
        self.assertEqual([path for path in self.tree() if path.endswith(".py")], [], "the old one is removed")

    def test_what_an_older_app_installed_unchecked_is_not_used(self) -> None:
        write(self.root, package("2026.12.12"))
        self.assertEqual(self.version(), "2026.12.06")
        self.assertFalse(os.path.exists(os.path.join(self.root, "yt_dlp")))

    def test_a_release_this_app_cannot_run_is_refused(self) -> None:
        for info in (
            {"requires_python": ">=3.99"},
            {"requires_python": "nonsense"},
            {"requires_dist": ['yt-dlp-ejs==0.10.0; extra == "default"']},
            {"requires_dist": ['yt_dlp.ejs (==1.0.0) ; extra == "default"']},
            {"requires_dist": ["yt-dlp-ejs>=0.9.1"]},
            {"requires_dist": ['yt-dlp-ejs @ https://evil.test/x ; extra == "default"']},
        ):
            with self.subTest(info=info):
                self.publish("2026.12.20", info=info)
                self.refuses("(?i)newer version of Creelbox")

    def test_a_release_that_asks_for_what_the_app_has_is_fine(self) -> None:
        self.publish("2026.12.20", info={"requires_dist": ["yt-dlp-ejs>=0.8,<1", 'yt-dlp-ejs==0.9; extra == "pin"'], "requires_python": ">=3.10, !=3.12.1"})
        self.assertTrue(self.app("update")[0]["updated"])

    def test_a_check_installs_nothing(self) -> None:
        self.publish("2026.12.20")
        result, asked = self.app("check", "asked")
        self.assertEqual((result["ok"], result["available"], result["current"]), (True, True, "2026.12.06"))
        self.assertEqual(asked, [META_URL])
        self.assertEqual([path for path in self.tree() if path.endswith(".py")], [])
        self.publish("2026.12.06")
        self.assertFalse(self.app("check")[0]["available"])


class Restart(UpdaterTest):
    """yt-dlp loads its modules as it needs them, so a running app must stay with the version it began with."""

    def test_a_new_version_is_used_from_the_next_start(self) -> None:
        self.publish("2026.12.20")
        before, result, info, late = self.app("info", "update", "info", "late")
        self.assertEqual(before["ytDlpVersion"], "2026.12.06")
        self.assertEqual((result["updated"], result["restartRequired"]), (True, True))
        self.assertEqual((info["ytDlpVersion"], info["pendingVersion"]), ("2026.12.06", "2026.12.20"))
        self.assertEqual(late, {"late": "2026.12.06"}, "a module that is loaded late is of the same version")
        info, late = self.app("info", "late")
        self.assertEqual((info["ytDlpVersion"], info["overlayActive"], info["pendingVersion"]), ("2026.12.20", True, None))
        self.assertEqual(late, {"late": "2026.12.20"})

    def test_the_version_in_use_keeps_its_files_through_an_update(self) -> None:
        self.install("2026.12.12")
        self.publish("2026.12.20")
        _, _, late = self.app("info", "update", "late")
        self.assertEqual(late, {"late": "2026.12.12"})

    def test_an_update_that_waits_for_a_restart_is_not_installed_twice(self) -> None:
        self.publish("2026.12.20")
        _, again, asked = self.app("update", "update", "asked")
        self.assertEqual((again["ok"], again["updated"], again["restartRequired"]), (True, False, True))
        self.assertEqual(len([url for url in asked if url != META_URL]), 1)

    def test_nothing_is_switched_while_yt_dlp_is_at_work(self) -> None:
        self.publish("2026.12.20")
        result = self.app("update_during_check")[0]
        self.assertFalse(result["ok"])
        self.assertEqual((result["code"], result["probe"]), ("busy", True))
        self.assertEqual(self.version(), "2026.12.06")


class Healing(UpdaterTest):
    def break_it(self, version: str) -> None:
        write(self.folder_of(version), {"__init__.py": "raise ImportError('cut off')\n"})

    def test_a_broken_version_gives_way_to_the_one_before(self) -> None:
        self.install("2026.12.12")
        self.install("2026.12.20")
        self.break_it("2026.12.20")
        info, late = self.app("info", "late")
        self.assertEqual((info["ytDlpVersion"], late), ("2026.12.12", {"late": "2026.12.12"}))
        self.assertEqual(self.version(), "2026.12.12", "and it stays that way")
        self.assertNotIn("cut off", str(self.tree()), "the broken one is removed")

    def test_two_broken_versions_give_way_to_the_bundled_one(self) -> None:
        self.install("2026.12.12")
        self.install("2026.12.20")
        self.break_it("2026.12.12")
        self.break_it("2026.12.20")
        self.assertEqual(self.version(), "2026.12.06")
        self.assertFalse(self.app("info")[0]["overlayActive"])

    def test_a_version_whose_files_are_gone_gives_way(self) -> None:
        self.install("2026.12.12")
        shutil.rmtree(self.folder_of("2026.12.12"))
        self.assertEqual(self.version(), "2026.12.06")

    def test_a_version_that_takes_the_app_down_is_tried_twice_at_most(self) -> None:
        self.publish("2026.12.20")
        self.assertTrue(self.app("update")[0]["updated"])
        write(self.folder_of("2026.12.20"), {"__init__.py": "import os\nos._exit(9)\n"})
        starts = []
        for _ in range(4):
            try:
                starts.append(self.version())
            except AssertionError:
                starts.append("crash")
        self.assertEqual(starts, ["crash", "crash", "2026.12.06", "2026.12.06"])

    def test_a_version_that_did_not_work_is_not_offered_by_itself(self) -> None:
        self.install("2026.12.20")
        self.break_it("2026.12.20")
        self.version()
        result = self.app("check")[0]
        self.assertEqual((result["available"], result["failedBefore"]), (True, True))
        self.publish("2026.12.21")
        self.assertFalse(self.app("check")[0]["failedBefore"])

    def test_a_pointer_that_cannot_be_read_means_the_bundled_one(self) -> None:
        self.install("2026.12.12")
        for text in ("", "{", "[]", '{"active": 5}', '{"active": "../../evil"}', '{"active": "2026.12.12"}'):
            with self.subTest(text):
                write(self.root, {"state.json": text})
                self.assertEqual(self.version(), "2026.12.06")

    def test_an_update_that_was_cut_off_leaves_no_trace(self) -> None:
        self.install("2026.12.12")
        whole = self.tree()
        write(self.root, {"staging-x1/yt_dlp/__init__.py": "", "2026.12.20-0123456789ab/yt_dlp/__init__.py": "", "state.json.new": "{"})
        self.assertEqual(self.version(), "2026.12.12")
        self.assertEqual(self.tree(), whole)

    def test_only_two_versions_are_kept(self) -> None:
        for version in ("2026.12.12", "2026.12.20", "2026.12.21"):
            self.install(version)
        self.assertEqual({os.path.dirname(path) for path in self.tree() if path.endswith("late.py")}, {os.path.relpath(self.folder_of(v), self.root) for v in ("2026.12.20", "2026.12.21")})


if __name__ == "__main__":
    unittest.main()
