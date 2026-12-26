"""Newer yt-dlp releases between two releases of the app: checked, tried, and only then used, from the next start on.

Every release has a folder of its own, `<version>-<digest>`, and `state.json` names the one to use. That file is
replaced in one step, so a crash leaves either the old choice or the new one. yt-dlp loads its modules as it needs
them, so a process stays with the version it began with, and nothing here deletes that version's files.
"""

from __future__ import annotations

import contextlib
import hashlib
import importlib
import importlib.machinery
import importlib.util
import io
import json
import os
import re
import shutil
import stat
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import zipfile
import zlib
from typing import Any, Iterator

_META_URL = "https://pypi.org/pypi/yt-dlp/json"
_FILE_HOST = "files.pythonhosted.org"
# yt-dlp 2026.12.12: 1.3 MB of details, a wheel of 3 MB, 1058 files, 11 MB unpacked.
_MAX_META = 16 * 1024 * 1024
_MAX_WHEEL = 32 * 1024 * 1024
_MAX_UNPACKED = 100 * 1024 * 1024
_MAX_FILES = 10_000
_META_SECONDS = 30
_WHEEL_SECONDS = 180
_SOCKET_SECONDS = 20
_MAX_STARTS = 2

_PACKAGE = "yt_dlp"
_STATE = "state.json"
_STAGING = "staging-"
_FOLDER = re.compile(r"(\d+(?:\.\d+)*)-[0-9a-f]{12}")

_lock = threading.RLock()
_updating = threading.Lock()
_started = False
# The folder yt-dlp was loaded from, or None for the one that came with the app.
_running: str | None = None

_gate = threading.Condition()
_users = 0
_trying = False


class UpdateRefused(Exception):
    """This update is not installed. The message is for the user."""

    def __init__(self, message: str, code: str = "failed") -> None:
        super().__init__(message)
        self.code = code


# --- who uses yt-dlp ---


@contextlib.contextmanager
def in_use() -> Iterator[None]:
    """Around everything that works with yt-dlp. Waits while a new release is tried."""
    global _users
    with _gate:
        while _trying:
            _gate.wait()
        _users += 1
    try:
        yield
    finally:
        with _gate:
            _users -= 1


def _refuse_when_busy() -> None:
    if _users:
        raise UpdateRefused("yt-dlp is at work. Try again when nothing is downloading.", "busy")


@contextlib.contextmanager
def _alone() -> Iterator[None]:
    global _trying
    with _gate:
        _refuse_when_busy()
        _trying = True
    try:
        yield
    finally:
        with _gate:
            _trying = False
            _gate.notify_all()


# --- versions ---


def _number(version: Any) -> tuple[int, ...] | None:
    """2026.12.06 and 2026.12.6 are the same release. None for a test release, or for anything else."""
    if not isinstance(version, str) or not re.fullmatch(r"\d{1,9}(\.\d{1,9}){0,5}", version):
        return None
    parts = [int(part) for part in version.split(".")]
    while len(parts) > 1 and parts[-1] == 0:
        parts.pop()
    return tuple(parts)


def _allows(wanted: str, version: tuple[int, ...]) -> bool:
    """Whether a list such as `>=3.10,!=3.12.1` allows a version. What it does not understand, it does not allow."""
    for part in filter(None, (piece.strip() for piece in wanted.strip().strip("()").split(","))):
        match = re.fullmatch(r"(==|!=|>=|<=|>|<)\s*(.+)", part)
        other = _number(match[2].strip()) if match else None
        if match is None or other is None:
            return False
        if not {"==": version == other, "!=": version != other, ">=": version >= other, "<=": version <= other, ">": version > other, "<": version < other}[match[1]]:
            return False
    return True


def _bundled_version() -> tuple[int, ...] | None:
    """Of the yt-dlp that came with the app, read without loading it."""
    try:
        package = importlib.machinery.PathFinder.find_spec(_PACKAGE)
        spec = importlib.machinery.PathFinder.find_spec(f"{_PACKAGE}.version", list(package.submodule_search_locations))
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return _number(module.__version__)
    except Exception:
        return None


def _ejs_version() -> tuple[int, ...] | None:
    try:
        import yt_dlp_ejs

        return _number(yt_dlp_ejs.version)
    except Exception:
        return None


def _folder_version(name: str) -> tuple[int, ...]:
    return _number(name.partition("-")[0]) or ()


def _shown(name: str) -> str:
    """A version as yt-dlp writes it itself."""
    first, *rest = name.partition("-")[0].split(".")
    return ".".join([first, *(part.zfill(2) for part in rest)])


# --- which one to use ---


def _read_state(root: str) -> dict[str, Any]:
    try:
        with open(os.path.join(root, _STATE), encoding="utf-8") as file:
            raw = json.load(file)
    except (OSError, ValueError):
        raw = None
    if not isinstance(raw, dict):
        raw = {}

    def name(value: Any) -> str | None:
        return value if isinstance(value, str) and _FOLDER.fullmatch(value) else None

    failed = raw.get("failed")
    return {
        "active": name(raw.get("active")),
        "previous": name(raw.get("previous")),
        # Starts of the active one that never came to an end. None once one did.
        "starts": raw["starts"] if isinstance(raw.get("starts"), int) else None,
        "failed": [entry for entry in failed if name(entry)][-5:] if isinstance(failed, list) else [],
    }


def _write_state(root: str, state: dict[str, Any]) -> None:
    path = os.path.join(root, _STATE)
    with open(path + ".new", "w", encoding="utf-8") as file:
        json.dump(state, file)
        file.flush()
        os.fsync(file.fileno())
    os.replace(path + ".new", path)


def _clean(root: str, state: dict[str, Any]) -> None:
    """Removes what is neither chosen nor in use: old releases, cut-off updates, and what older apps left unchecked."""
    keep = {_STATE, _running, state["active"], state["previous"]}
    for name in os.listdir(root):
        if name not in keep:
            path = os.path.join(root, name)
            if os.path.isdir(path) and not os.path.islink(path):
                shutil.rmtree(path, ignore_errors=True)
            else:
                with contextlib.suppress(OSError):
                    os.remove(path)


def start(root: str | None) -> bool:
    """Chooses and loads the yt-dlp of this process, the first time it is asked. True when it is an update.

    Everything that uses yt-dlp comes here first. Threads that load it at the same time get half of it, or an error.
    """
    global _started, _running
    with _lock:
        if not _started and root and os.path.isdir(root):
            _started = True
            if _PACKAGE not in sys.modules:
                _running = _choose(root)
        importlib.import_module(_PACKAGE)
        return _running is not None


def _choose(root: str) -> str | None:
    state = _read_state(root)
    bundled = _bundled_version()
    running = None
    left = [name for name in (state["active"], state["previous"]) if name and (bundled is None or _folder_version(name) > bundled)]
    while left and running is None:
        name = left.pop(0)
        starts = state["starts"] if name == state["active"] else 0
        state.update(active=name, previous=left[0] if left else None, starts=starts)
        if starts is not None:
            # A release that takes the app down with it would do so at every start.
            if starts >= _MAX_STARTS:
                state["failed"].append(name)
                continue
            with contextlib.suppress(OSError):
                _write_state(root, {**state, "starts": starts + 1})
        folder, finders = os.path.join(root, name), list(sys.meta_path)
        try:
            _load(folder, _folder_version(name))
            running = name
        except BaseException:
            _forget(folder, finders)
            state["failed"].append(name)
    state.update(active=running, previous=state["previous"] if running else None, starts=None)
    with contextlib.suppress(OSError):
        if state != _read_state(root):
            _write_state(root, state)
        _clean(root, state)
    return running


def _is_ours(name: str) -> bool:
    return name.partition(".")[0] in (_PACKAGE, "yt_dlp_plugins")


def _load(folder: str, version: tuple[int, ...]) -> None:
    """Loads yt-dlp from a folder, and makes sure that it is this one and that it works."""
    sys.path.insert(0, folder)
    importlib.invalidate_caches()
    package = importlib.import_module(_PACKAGE)
    if not os.path.abspath(package.__file__ or "").startswith(os.path.abspath(folder) + os.sep):
        raise ImportError("another yt-dlp was loaded")
    if _number(importlib.import_module(f"{_PACKAGE}.version").__version__) != version:
        raise ImportError("it is another version")
    with package.YoutubeDL({"quiet": True, "no_warnings": True}) as ydl:
        if not callable(ydl.extract_info) or not callable(ydl.process_ie_result):
            raise ImportError("it cannot read links")
    if not any(ie.ie_key() == "Generic" for ie in importlib.import_module(f"{_PACKAGE}.extractor").gen_extractor_classes()):
        raise ImportError("it knows no sites")


def _forget(folder: str, finders: list[Any]) -> None:
    """Undoes `_load`. `finders` is what the process looked for modules with before."""
    with contextlib.suppress(ValueError):
        sys.path.remove(folder)
    sys.meta_path[:] = finders
    for name in [name for name in sys.modules if _is_ours(name)]:
        del sys.modules[name]
    importlib.invalidate_caches()


def _try(folder: str, version: tuple[int, ...]) -> None:
    """Loads a release beside the running one, and puts everything back. Only while nobody uses yt-dlp."""
    modules = {name: module for name, module in sys.modules.items() if _is_ours(name)}
    finders = list(sys.meta_path)
    for name in modules:
        del sys.modules[name]
    try:
        _load(folder, version)
    except BaseException as exc:
        raise UpdateRefused(f"yt-dlp {_shown('.'.join(map(str, version)))} does not work on this phone, so it was not installed ({type(exc).__name__}: {exc})") from None
    finally:
        _forget(folder, finders)
        sys.modules.update(modules)


# --- PyPI ---


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *_args: Any) -> None:
        return None


def _is_at(url: Any, host: str) -> bool:
    if not isinstance(url, str) or re.search(r"[\s\\\x00-\x1f\x7f]", url):
        return False
    return url.startswith(f"https://{host}/")


def _fetch(url: str, limit: int, seconds: float) -> bytes:
    deadline = time.monotonic() + seconds
    request = urllib.request.Request(url, headers={"User-Agent": "Creelbox-Android"})
    out = bytearray()
    try:
        with urllib.request.build_opener(_NoRedirect).open(request, timeout=_SOCKET_SECONDS) as answer:
            while chunk := answer.read(64 * 1024):
                out += chunk
                if len(out) > limit:
                    raise UpdateRefused("PyPI's answer is too large")
                if time.monotonic() > deadline:
                    raise UpdateRefused("PyPI answers too slowly. Try again later.")
    except urllib.error.HTTPError as exc:
        raise UpdateRefused(f"PyPI answered with HTTP {exc.code}") from None
    except OSError as exc:
        raise UpdateRefused(f"Could not reach PyPI: {getattr(exc, 'reason', None) or exc}") from None
    return bytes(out)


def _latest() -> tuple[tuple[int, ...], dict[str, Any], list[Any]]:
    try:
        meta = json.loads(_fetch(_META_URL, _MAX_META, _META_SECONDS))
        info, files = meta["info"], meta["urls"]
        version = _number(info["version"])
        if not isinstance(files, list):
            raise TypeError
    except (ValueError, TypeError, KeyError, RecursionError):
        raise UpdateRefused("PyPI's answer could not be read") from None
    if version is None:
        raise UpdateRefused("PyPI names no version that can be compared")
    return version, info, files


def _needs_newer_app(info: dict[str, Any]) -> bool:
    """Whether a release asks for a Python or a yt-dlp-ejs that this app does not have."""
    python = info.get("requires_python")
    if python and not (isinstance(python, str) and _allows(python, tuple(sys.version_info[:3]))):
        return True
    needs = info.get("requires_dist")
    for need in needs if isinstance(needs, list) else []:
        match = re.match(r"yt[-_.]+dlp[-_.]+ejs(?![\w.-])([^;]*)", str(need), re.IGNORECASE)
        # YouTube needs the two to fit each other exactly.
        if match and not _allows(match[1], _ejs_version() or ()):
            return True
    return False


def _pick_wheel(files: list[Any]) -> tuple[str, str]:
    """The address and the digest of the wheel that runs on every system."""
    for file in files:
        if not isinstance(file, dict) or file.get("packagetype") != "bdist_wheel" or file.get("yanked") or not str(file.get("filename")).endswith("-py3-none-any.whl"):
            continue
        digests = file.get("digests")
        digest = digests.get("sha256") if isinstance(digests, dict) else None
        if not isinstance(digest, str) or not re.fullmatch(r"[0-9a-f]{64}", digest):
            raise UpdateRefused("PyPI gives no SHA-256 digest for this release, so it cannot be checked")
        if not _is_at(file.get("url"), _FILE_HOST):
            raise UpdateRefused("PyPI gives an unexpected address for this release")
        return file["url"], digest
    raise UpdateRefused("PyPI has no wheel of this release")


def _unpack(wheel: bytes, folder: str) -> None:
    """Writes the yt_dlp package of a wheel into an empty folder. Every name is checked before the first file."""
    try:
        with zipfile.ZipFile(io.BytesIO(wheel)) as archive:
            entries = archive.infolist()
            if len(entries) > _MAX_FILES:
                raise UpdateRefused("The wheel has too many files")
            if sum(entry.file_size for entry in entries) > _MAX_UNPACKED:
                raise UpdateRefused("The wheel is too large when unpacked")
            seen = set()
            for entry in entries:
                name = entry.orig_filename.removesuffix("/")
                kind = stat.S_IFMT(entry.external_attr >> 16)
                if (
                    re.search(r"[\\:\x00-\x1f\x7f]", name)
                    or any(part in ("", ".", "..") for part in name.split("/"))
                    or kind not in (0, stat.S_IFREG, stat.S_IFDIR)
                    or name.casefold() in seen
                ):
                    raise UpdateRefused("The wheel has an unsafe file in it")
                seen.add(name.casefold())
            left = _MAX_UNPACKED
            for entry in entries:
                if entry.is_dir() or not entry.filename.startswith(f"{_PACKAGE}/"):
                    continue
                path = os.path.join(folder, *entry.filename.split("/"))
                os.makedirs(os.path.dirname(path), exist_ok=True)
                # "x": never into a file that is already there.
                with archive.open(entry) as source, open(path, "xb") as target:
                    while chunk := source.read(64 * 1024):
                        # What the archive says about its sizes need not be true.
                        left -= len(chunk)
                        if left < 0:
                            raise UpdateRefused("The wheel is too large when unpacked")
                        target.write(chunk)
    except (zipfile.BadZipFile, zlib.error, NotImplementedError, RuntimeError, EOFError):
        raise UpdateRefused("The wheel is broken") from None
    if not os.path.isdir(os.path.join(folder, _PACKAGE)):
        raise UpdateRefused("The wheel has no yt_dlp package in it")


# --- what the app asks for ---


def _current() -> str:
    from yt_dlp.version import __version__

    return str(__version__)


def pending(root: str | None) -> str | None:
    """The version that waits for the next start, if any."""
    active = _read_state(root)["active"] if root and _started else None
    return _shown(active) if active and active != _running else None


def _find(root: str) -> tuple[dict[str, Any], tuple[int, ...], list[Any]]:
    with in_use():
        start(root)
        current = _current()
    version, info, files = _latest()
    shown = _shown(".".join(map(str, version)))
    waiting = pending(root)
    newest = max(_number(current) or (), _number(waiting) or ())
    if version <= newest:
        return {"available": False, "version": waiting or current, "current": current, "pendingVersion": waiting}, version, files
    if _needs_newer_app(info):
        raise UpdateRefused(f"yt-dlp {shown} needs a newer version of Creelbox", "needs_app")
    failed = any(_folder_version(name) == version for name in _read_state(root)["failed"])
    return {"available": True, "version": shown, "current": current, "pendingVersion": waiting, "failedBefore": failed}, version, files


def check(root: str) -> dict[str, Any]:
    """Whether PyPI has a newer release that this app can use. Installs nothing."""
    return _find(root)[0]


def install(root: str) -> dict[str, Any]:
    """Installs the newest release for the next start of the app. The running yt-dlp stays as it is."""
    if not _updating.acquire(blocking=False):
        raise UpdateRefused("yt-dlp is being updated already", "busy")
    staging = None
    try:
        _refuse_when_busy()
        found, version, files = _find(root)
        if not found["available"]:
            return {"updated": False, "version": found["version"], "restartRequired": found["pendingVersion"] is not None}
        url, digest = _pick_wheel(files)
        wheel = _fetch(url, _MAX_WHEEL, _WHEEL_SECONDS)
        if hashlib.sha256(wheel).hexdigest() != digest:
            raise UpdateRefused("The wheel does not match the digest PyPI gives for it, so it was not installed")
        staging = tempfile.mkdtemp(prefix=_STAGING, dir=root)
        _unpack(wheel, staging)
        with _alone():
            _try(staging, version)
        # A power cut must not leave a chosen release whose files are not on the disk yet.
        getattr(os, "sync", lambda: None)()
        name = f"{'.'.join(map(str, version))}-{digest[:12]}"
        target = os.path.join(root, name)
        shutil.rmtree(target, ignore_errors=True)
        os.replace(staging, target)
        with _lock:
            state = _read_state(root)
            state = {"active": name, "previous": _running, "starts": 0, "failed": [entry for entry in state["failed"] if entry != name]}
            _write_state(root, state)
            _clean(root, state)
        return {"updated": True, "previousVersion": found["current"], "version": found["version"], "restartRequired": True}
    except OSError as exc:
        raise UpdateRefused(f"Could not store the update: {exc.strerror or exc}") from None
    finally:
        if staging:
            shutil.rmtree(staging, ignore_errors=True)
        _updating.release()
