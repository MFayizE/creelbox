"""Creelbox Android native Python engine (Chaquopy + yt-dlp).

Provides probe, progressive/audio download with throttled progress callbacks,
cooperative cancellation, and runtime pure-Python yt-dlp overlay support.
"""

from __future__ import annotations

import functools
import itertools
import json
import mimetypes
import mmap
import os
import re
import shutil
import sys
import threading
import time
import unicodedata
import urllib.parse
from typing import Any, Callable

import creelbox_links
import creelbox_updates

_cancelled_lock = threading.Lock()
# What was told to stop: runs of downloads, which have a name each, and link checks. Oldest first.
_cancelled: dict[str, None] = {}
_MAX_CANCELLED = 256


class _JobCancelled(Exception):
    """Raised inside yt-dlp hooks when the user cancels or pauses a job."""


def _works_with_ytdlp(action: Callable[..., str]) -> Callable[..., str]:
    """No release of yt-dlp is tried while `action` runs, and it waits while one is."""

    @functools.wraps(action)
    def wrapped(*args: Any, **kwargs: Any) -> str:
        with creelbox_updates.in_use():
            return action(*args, **kwargs)

    return wrapped


def _is_cancelled(run_id: str) -> bool:
    with _cancelled_lock:
        return run_id in _cancelled


def cancel_job(run_id: str) -> None:
    """Stops one run of a download, also one that has not come here yet, or a link check by its job id."""
    with _cancelled_lock:
        _cancelled.pop(run_id, None)
        _cancelled[run_id] = None
        while len(_cancelled) > _MAX_CANCELLED:
            del _cancelled[next(iter(_cancelled))]


def clear_cancelled(job_id: str) -> None:
    """For link checks, whose ids come back. A run of a download is never forgiven: no later run has its name."""
    with _cancelled_lock:
        _cancelled.pop(job_id, None)


@_works_with_ytdlp
def engine_info(overlay_dir: str | None = None) -> str:
    overlay_active = creelbox_updates.start(overlay_dir)
    import yt_dlp
    import yt_dlp.version

    return json.dumps(
        {
            "ok": True,
            "ytDlpVersion": getattr(yt_dlp.version, "__version__", "unknown"),
            "pythonVersion": f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
            "overlayActive": overlay_active,
            "pendingVersion": creelbox_updates.pending(overlay_dir),
        }
    )


def _update_step(step: Callable[[], dict[str, Any]]) -> str:
    try:
        return json.dumps({"ok": True, **step()})
    except creelbox_updates.UpdateRefused as exc:
        return json.dumps({"ok": False, "code": exc.code, "message": str(exc)})
    except Exception as exc:
        return json.dumps({"ok": False, "code": "failed", "message": str(exc) or type(exc).__name__})


def check_ytdlp_update(overlay_dir: str) -> str:
    """Asks PyPI whether there is a newer yt-dlp, and installs nothing."""
    return _update_step(lambda: creelbox_updates.check(overlay_dir))


def update_ytdlp_overlay(overlay_dir: str) -> str:
    """Installs the newest yt-dlp from PyPI, for the next start of the app."""
    return _update_step(lambda: creelbox_updates.install(overlay_dir))


def _best_thumbnail(info: dict[str, Any]) -> str:
    thumb = info.get("thumbnail")
    if isinstance(thumb, str) and thumb:
        return thumb
    thumbs = info.get("thumbnails")
    if isinstance(thumbs, list) and thumbs:
        for item in reversed(thumbs):
            if isinstance(item, dict) and isinstance(item.get("url"), str) and item["url"]:
                return item["url"]
    return ""


def _map_subtitles(raw_map: Any) -> dict[str, list[dict[str, str]]]:
    if not isinstance(raw_map, dict):
        return {}
    out: dict[str, list[dict[str, str]]] = {}
    for lang, tracks in raw_map.items():
        if not isinstance(lang, str) or not isinstance(tracks, list):
            continue
        mapped: list[dict[str, str]] = []
        for tr in tracks:
            if not isinstance(tr, dict):
                continue
            ext = tr.get("ext")
            if isinstance(ext, str) and ext:
                entry: dict[str, str] = {"ext": ext}
                if isinstance(tr.get("name"), str) and tr["name"]:
                    entry["name"] = tr["name"]
                mapped.append(entry)
        if mapped:
            out[lang] = mapped
    return out


def _map_formats(raw_formats: Any) -> list[dict[str, Any]]:
    if not isinstance(raw_formats, list):
        return []
    out: list[dict[str, Any]] = []
    for fmt in raw_formats:
        if not isinstance(fmt, dict):
            continue
        fmt_id = fmt.get("format_id")
        if not isinstance(fmt_id, str) or not fmt_id:
            continue
        ext = str(fmt.get("ext") or "mp4")
        vcodec = str(fmt.get("vcodec") or "none")
        acodec = str(fmt.get("acodec") or "none")
        height = fmt.get("height")
        width = fmt.get("width")
        fps = fmt.get("fps")
        tbr = fmt.get("tbr")
        abr = fmt.get("abr")
        filesize = fmt.get("filesize") or fmt.get("filesize_approx")

        has_video = vcodec != "none"
        has_audio = acodec != "none"
        if not has_video and not has_audio:
            continue

        quality_parts: list[str] = []
        if isinstance(height, (int, float)) and height > 0:
            quality_parts.append(f"{int(height)}p")
            if isinstance(fps, (int, float)) and fps > 30:
                quality_parts.append(f"{int(round(fps))}fps")
        elif has_audio:
            quality_parts.append(f"{int(round(abr))}kbps" if isinstance(abr, (int, float)) and abr > 0 else "Audio")
        else:
            quality_parts.append(str(fmt.get("format_note") or fmt_id))

        out.append(
            {
                "formatId": fmt_id,
                "ext": ext,
                "quality": " ".join(quality_parts),
                "height": int(height) if isinstance(height, (int, float)) else None,
                "width": int(width) if isinstance(width, (int, float)) else None,
                "fps": float(fps) if isinstance(fps, (int, float)) else None,
                "vcodec": vcodec,
                "acodec": acodec,
                "hasVideo": has_video,
                "hasAudio": has_audio,
                "filesize": int(filesize) if isinstance(filesize, (int, float)) and filesize > 0 else None,
                "tbr": float(tbr) if isinstance(tbr, (int, float)) else None,
                "abr": float(abr) if isinstance(abr, (int, float)) else None,
                "formatNote": str(fmt.get("format_note") or ""),
            }
        )
    return out


def _js_runtime_opts(qjs_path: str | None) -> dict[str, Any]:
    opts: dict[str, Any] = {"remote_components": ["ejs:github"]}
    if qjs_path and os.path.isfile(qjs_path):
        opts["js_runtimes"] = {"quickjs": {"path": qjs_path}}
    return opts


_YOUTUBE_HOSTS = ("youtube.com", "youtu.be", "youtube-nocookie.com")


def _is_youtube(url: str) -> bool:
    host = (urllib.parse.urlparse(url).hostname or "").lower()
    return any(host == known or host.endswith(f".{known}") for known in _YOUTUBE_HOSTS)


def _is_refused(exc: Exception) -> bool:
    return bool(re.search(r"\b403\b|\bforbidden\b", str(exc), re.IGNORECASE))


def _should_retry_youtube_client(exc: Exception, url: str) -> bool:
    msg = str(exc).lower()
    # yt-dlp starts an error with the site's name, which also tells a YouTube video inside another page.
    if not _is_youtube(url) and "[youtube" not in msg:
        return False
    return ("confirm you" in msg and "not a bot" in msg) or _is_refused(exc)


def _normalize_url(url: str) -> str:
    trimmed = url.strip()
    if trimmed.startswith("https://m.youtube.com/"):
        return "https://www.youtube.com/" + trimmed[len("https://m.youtube.com/") :]
    if trimmed.startswith("http://m.youtube.com/"):
        return "https://www.youtube.com/" + trimmed[len("http://m.youtube.com/") :]
    return trimmed


# Clients the pinned yt-dlp knows, does not ask by default, and needs no PO token for.
# `ios_producer` also works without a JavaScript runtime.
_YT_FALLBACK_EXTRACTOR_ARGS: dict[str, Any] = {
    "youtube": {
        "player_client": ["tv_downgraded", "ios_producer"],
    }
}


_ANSI = re.compile(r"\x1b\[[0-9;]*m")


def _error_text(exc: Exception) -> str:
    return _ANSI.sub("", str(exc)).strip() or type(exc).__name__


class _ErrorLog:
    """yt-dlp's logger. With `ignoreerrors`, this is the only place an error shows up."""

    def __init__(self) -> None:
        self.errors: list[str] = []

    def debug(self, _message: str) -> None:
        pass

    def warning(self, _message: str) -> None:
        pass

    def error(self, message: str) -> None:
        # yt-dlp sends everything it would write to stderr here; only its errors start like this.
        text = _ANSI.sub("", str(message)).strip()
        if text.startswith("ERROR:"):
            self.errors.append(text)


def _failure(errors: list[str]) -> Exception:
    """What to say about a list of which nothing could be read. To yt-dlp, each picture in a post is an error."""
    reasons = [error for error in errors if "no video formats found" not in error.lower()]
    return RuntimeError(reasons[-1] if reasons else "There is no video in this post.")


def _with_client_fallback(url: str, opts: dict[str, Any], run: Callable[[dict[str, Any]], Any], is_cancelled: Callable[[], bool]) -> tuple[Any, dict[str, Any]]:
    """`run(opts)`, and once more with other YouTube clients if YouTube refused. Also returns the options that worked."""
    try:
        return run(opts), opts
    except _JobCancelled:
        raise
    except Exception as first_exc:
        if is_cancelled():
            raise _JobCancelled() from None
        if "cookiefile" in opts or not _should_retry_youtube_client(first_exc, url):
            raise
        fallback_opts = {**opts, "extractor_args": _YT_FALLBACK_EXTRACTOR_ARGS}
        try:
            return run(fallback_opts), fallback_opts
        except _JobCancelled:
            raise
        except Exception:
            if is_cancelled():
                raise _JobCancelled() from None
            # The first answer is about the link; the second may only be about the other clients.
            raise first_exc from None


# As many entries as one link may put in the queue.
_MAX_ENTRIES = 200

# The page draws each report. More of them than this keep a slow phone from doing anything else.
_REPORT_SECONDS = 0.25


def _playlist_details(info: dict[str, Any], url: str) -> dict[str, Any]:
    extractor = str(info.get("extractor") or "generic")
    return {
        "extractor": extractor,
        "extractorKey": str(info.get("extractor_key") or extractor),
        "webpageUrl": str(info.get("webpage_url") or url),
        "isMultiVideo": info.get("_type") == "multi_video",
        "playlistId": str(info.get("id") or "playlist"),
        "playlistTitle": str(info.get("title") or "Playlist"),
    }


def _is_position(value: Any) -> bool:
    # bool is an int in Python, and True is no position.
    return isinstance(value, int) and not isinstance(value, bool) and value >= 1


def _map_entries_with_meta(raw_entries: Any, extractor: str, url: str) -> tuple[list[dict[str, Any]], bool, int | None]:
    is_list = isinstance(raw_entries, list)
    if is_list:
        total_count: int | None = len(raw_entries)
        entries_iter: Any = raw_entries
        truncated_raw = len(raw_entries) > _MAX_ENTRIES
    else:
        buffered = list(itertools.islice(raw_entries, _MAX_ENTRIES + 1))
        truncated_raw = len(buffered) > _MAX_ENTRIES
        total_count = None if truncated_raw else len(buffered)
        entries_iter = buffered[:_MAX_ENTRIES]
    mapped = _map_entries_from_iter(entries_iter, extractor, url)
    return mapped, truncated_raw, total_count


def _map_entries(raw_entries: Any, extractor: str, url: str) -> list[dict[str, Any]]:
    return _map_entries_with_meta(raw_entries, extractor, url)[0]


def _map_entries_from_iter(entries_iter: Any, extractor: str, url: str) -> list[dict[str, Any]]:
    is_yt = "youtube" in extractor.lower()
    mapped_entries: list[dict[str, Any]] = []
    for idx, entry in enumerate(entries_iter):
        if len(mapped_entries) >= _MAX_ENTRIES:
            break
        if not isinstance(entry, dict):
            continue
        raw_title = str(entry.get("title") or "").strip()
        if raw_title in ("[Private video]", "[Deleted video]"):
            continue
        e_id = str(entry.get("id") or f"entry-{idx + 1}")
        e_url = entry.get("webpage_url") or entry.get("url") or ""
        if is_yt and len(e_id) == 11 and (not isinstance(e_url, str) or not e_url.startswith("http") or "watch?v=" not in e_url):
            e_url = f"https://www.youtube.com/watch?v={e_id}"
        thumb = _best_thumbnail(entry)
        if not thumb and is_yt and len(e_id) == 11:
            thumb = f"https://i.ytimg.com/vi/{e_id}/hqdefault.jpg"
        position = entry.get("playlist_index")
        mapped_entries.append(
            {
                "id": e_id,
                "url": str(e_url or url),
                "title": raw_title or f"Untitled #{idx + 1}",
                "thumbnail": thumb,
                "duration": int(entry["duration"]) if isinstance(entry.get("duration"), (int, float)) else None,
                # The place in the whole list, skipped entries included: `playlist_items` counts the same way.
                "playlistIndex": position if _is_position(position) else idx + 1,
                "videoId": str(entry.get("id")) if entry.get("id") else None,
                "uploader": str(entry.get("uploader") or entry.get("channel") or "") or None,
            }
        )
    return mapped_entries


def _has_post_items(entries: list[dict[str, Any]]) -> bool:
    """Whether different media share one URL. The same rule as `withSourceItems` in src/shared/sourceItem.ts."""
    media_by_url: dict[str, set[tuple[str, str]]] = {}
    for entry in entries:
        media = ("row", entry["id"]) if entry["videoId"] is None else ("id", entry["videoId"])
        media_by_url.setdefault(entry["url"], set()).add(media)
    return any(len(media) > 1 for media in media_by_url.values())


def _find_item(info: Any, item_index: int, item_id: str | None) -> dict[str, Any] | None:
    """The one item that was asked for, or None when the post no longer has it there."""
    if not isinstance(info, dict):
        return None
    if info.get("_type") in ("playlist", "multi_video") or "entries" in info:
        # `playlist_items` already left only the item at that position.
        entry = next((e for e in info.get("entries") or () if isinstance(e, dict)), None)
    else:
        # The post is a single video now: without an id, only the first position can mean it.
        entry = info if item_id or item_index == 1 else None
    if entry is None or (item_id and str(entry.get("id") or "") != item_id):
        return None
    return entry


def _item_changed() -> str:
    return json.dumps({"ok": False, "code": "item_changed", "message": "This item is no longer at that position in the post"})


class _NothingFound(Exception):
    """yt-dlp read the link without an error, and there is nothing to download."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def _read_link(ydl_opts: dict[str, Any], url: str) -> tuple[dict[str, Any], list[dict[str, Any]] | None]:
    """What yt-dlp knows about the link, and the entries of a list. Raises when nothing in it can be used."""
    import yt_dlp

    log = _ErrorLog()
    with yt_dlp.YoutubeDL({**ydl_opts, "logger": log}) as ydl:
        info = ydl.extract_info(url, download=False)
    entries: list[dict[str, Any]] | None = None
    listed: list[Any] = []
    if isinstance(info, dict):
        raw_entries = info.get("entries")
        if raw_entries is None:
            return info, None
        was_list = isinstance(raw_entries, list)
        listed = raw_entries if was_list else list(itertools.islice(raw_entries, _MAX_ENTRIES + 1))
        entries, truncated, measured_total = _map_entries_with_meta(listed, str(info.get("extractor") or "generic"), url)
        known_total = info.get("playlist_count")
        if isinstance(known_total, int) and known_total >= len(entries):
            total_count: int | None = known_total
        elif was_list:
            total_count = measured_total
        else:
            total_count = None
        if entries:
            # Entries that failed are left out; they do not spoil the others.
            return {**info, "_creelbox_truncated": truncated, "_creelbox_total_count": total_count}, entries
    if log.errors:
        raise RuntimeError(log.errors[-1]) if entries is None else _failure(log.errors)
    if entries is None:
        raise _NothingFound("parse", "No metadata returned for this link.")
    if any(isinstance(entry, dict) for entry in listed):
        raise _NothingFound("playlist_empty", "Every video in this playlist is private or deleted.")
    raise _NothingFound("playlist_empty", "This playlist has no videos.")


def _has_own_reader(url: str) -> bool:
    """Whether yt-dlp knows this kind of link, and need not guess from the page."""
    from yt_dlp.extractor import gen_extractor_classes

    return any(ie.suitable(url) for ie in gen_extractor_classes() if ie.ie_key() != "Generic")


@_works_with_ytdlp
def resolve_link(url: str, overlay_dir: str | None = None) -> str:
    """The page behind a share or short link. Cookies are chosen for that page, not for the link."""
    creelbox_updates.start(overlay_dir)
    try:
        return json.dumps({"ok": True, "url": creelbox_links.follow(_normalize_url(url), _has_own_reader)})
    except creelbox_links.LinkRefused as exc:
        return json.dumps({"ok": False, "code": "blocked_link", "message": str(exc)})


@_works_with_ytdlp
def probe(
    url: str,
    overlay_dir: str | None = None,
    playlist_mode: str = "auto",
    job_id: str = "",
    qjs_path: str | None = None,
    cookiefile: str | None = None,
) -> str:
    creelbox_updates.start(overlay_dir)
    if job_id:
        clear_cancelled(job_id)

    url = _normalize_url(url)
    want_playlist = playlist_mode == "playlist"
    if want_playlist:
        qs = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
        list_ids = qs.get("list")
        if list_ids and list_ids[0] and _is_youtube(url):
            url = f"https://www.youtube.com/playlist?list={urllib.parse.quote(list_ids[0], safe='')}"
    ydl_opts: dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "socket_timeout": 25,
        "retries": 2,
        "noplaylist": playlist_mode == "video",
        "extract_flat": "in_playlist" if playlist_mode != "video" else False,
        # One broken entry (an image in a post, a private video) must not cost the others.
        # `_read_link` raises what this swallows when nothing is left.
        "ignoreerrors": True,
        **_js_runtime_opts(qjs_path),
    }
    if cookiefile and os.path.isfile(cookiefile):
        ydl_opts["cookiefile"] = cookiefile

    def is_cancelled() -> bool:
        return bool(job_id) and _is_cancelled(job_id)

    try:
        (info, entries), _ = _with_client_fallback(url, ydl_opts, lambda opts: _read_link(opts, url), is_cancelled)
        if True:
            if is_cancelled():
                raise _JobCancelled()

            extractor = str(info.get("extractor") or "generic")
            extractor_key = str(info.get("extractor_key") or extractor)
            webpage_url = str(info.get("webpage_url") or url)

            if entries is not None:
                return json.dumps(
                    {
                        "ok": True,
                        "kind": "playlist",
                        **_playlist_details(info, url),
                        "entries": entries,
                        "truncated": bool(info.get("_creelbox_truncated")),
                        "totalCount": info.get("_creelbox_total_count"),
                    }
                )

            formats = _map_formats(info.get("formats"))
            has_any_video = any(f["hasVideo"] for f in formats)
            chapters_raw = info.get("chapters")
            chapters = []
            if isinstance(chapters_raw, list):
                for ch in chapters_raw:
                    if isinstance(ch, dict) and isinstance(ch.get("title"), str):
                        chapters.append(
                            {
                                "title": ch["title"],
                                "startSeconds": int(ch.get("start_time") or 0),
                                "endSeconds": int(ch.get("end_time") or 0),
                            }
                        )

            return json.dumps(
                {
                    "ok": True,
                    "kind": "video",
                    "extractor": extractor,
                    "extractorKey": extractor_key,
                    "webpageUrl": webpage_url,
                    "isAudioOnlySource": not has_any_video and len(formats) > 0,
                    "videoId": str(info.get("id")) if info.get("id") else None,
                    "title": str(info.get("title") or "Untitled video"),
                    "thumbnail": _best_thumbnail(info),
                    "duration": int(info["duration"]) if isinstance(info.get("duration"), (int, float)) else None,
                    "uploader": str(info.get("uploader") or info.get("channel") or info.get("creator") or "") or None,
                    "uploadDate": str(info.get("upload_date") or "") or None,
                    "isLive": _is_running_stream(info),
                    "hasDrm": bool(info.get("has_drm")),
                    "formats": formats,
                    "subtitles": _map_subtitles(info.get("subtitles")),
                    "automaticCaptions": _map_subtitles(info.get("automatic_captions")),
                    "chapters": chapters,
                }
            )
    except _JobCancelled:
        return json.dumps({"ok": False, "code": "cancelled", "message": "Probe cancelled"})
    except _NothingFound as exc:
        return json.dumps({"ok": False, "code": exc.code, "message": str(exc)})
    except Exception as exc:
        return json.dumps({"ok": False, "code": "ytdlp", "message": _error_text(exc)})


# Android's shared storage allows 255 bytes per name, and counts what Android itself adds:
# ".pending-<expiry>-" while the file is written, and " (12)" when the name is taken.
_NAME_BYTES = 255 - 25
_TITLE_CHARS = 110
# Ids are kept whole up to here; a generic link's id is the last part of its address, of any length.
_ID_BYTES = 100


def _joins(before: str, after: str) -> bool:
    """Whether `after` belongs to the letter or emoji that `before` is part of."""
    return unicodedata.category(after).startswith("M") or "\u200d" in (before, after) or "\U0001f3fb" <= after <= "\U0001f3ff"


def _clip(text: str, max_bytes: int, max_chars: int = _TITLE_CHARS) -> str:
    """The start of `text` that fits, cut between whole letters and emoji."""
    size = 0
    for cut, char in enumerate(text):
        size += len(char.encode("utf-8"))
        if size > max_bytes or cut >= max_chars:
            whole = cut
            while whole > 0 and _joins(text[whole - 1], text[whole]):
                whole -= 1
            return text[: whole or cut]
    return text


def _clean_name(name: str, max_bytes: int) -> str:
    valid = name.encode("utf-8", "replace").decode("utf-8")
    cleaned = "".join("_" if ch in '\\/:*?"<>|\x7f' or ch < " " else ch for ch in valid)
    return _clip(cleaned.strip(" ."), max_bytes).strip(" .")


def _media_stem(info: dict[str, Any], suffixes: list[str]) -> str:
    """The name shared by a video and its subtitles, short enough for the longest of `suffixes` (ADR 0004)."""
    video_id = _clean_name(str(info.get("id") or ""), _ID_BYTES)
    tail = f" [{video_id}]" if video_id else ""
    room = _NAME_BYTES - len(tail.encode("utf-8")) - max(len(suffix.encode("utf-8")) for suffix in suffixes)
    return (_clean_name(str(info.get("title") or ""), room) or "Creelbox Video") + tail


_CODECS = {
    "avc1": "h264", "avc3": "h264", "h264": "h264",
    "hev1": "hevc", "hvc1": "hevc", "hevc": "hevc", "h265": "hevc",
    "av01": "av1", "av1": "av1",
    "vp9": "vp9", "vp09": "vp9", "vp8": "vp8", "vp08": "vp8",
    "mp4a": "aac", "aac": "aac", "opus": "opus", "vorbis": "vorbis",
}  # fmt: skip
# At one height: what the most players and TVs can play.
_VIDEO_RANK = {"h264": 5, "hevc": 4, "av1": 3, "vp9": 2, "vp8": 1}
_AUDIO_EXT = {"mp4": "m4a", "webm": "webm"}
_DOLBY = re.compile(r"\bac-?[34]\b|\bec-?3\b|dolby|atmos", re.IGNORECASE)
_ANDROID_8, _ANDROID_10, _ANDROID_14 = 26, 29, 34


def _codec(raw: Any) -> str:
    name, _, profile = str(raw or "").lower().partition(".")
    if name == "mp4a" and profile and not profile.startswith("40"):
        return ""  # AC-3 or MP3 in an MP4 track
    return _CODECS.get(name, "")


def _can_mux(container: str, video: str, audio: str, sdk_int: int) -> bool:
    """Whether Android's MediaMuxer writes these codecs into this container (its MPEG4Writer and WebmWriter)."""
    if container == "mp4":
        return audio == "aac" and (video in ("h264", "hevc") or (video == "av1" and sdk_int >= _ANDROID_14))
    if container == "webm":
        return video in ("vp8", "vp9") and (audio == "vorbis" or (audio == "opus" and sdk_int >= _ANDROID_10))
    return False


def _has(track: Any) -> bool:
    return track not in (None, "none")


def _is_hls(fmt: dict[str, Any]) -> bool:
    return str(fmt.get("protocol") or "").startswith("m3u8")


def _is_running_stream(info: dict[str, Any]) -> bool:
    """A stream that still runs. yt-dlp leaves its pieces to FFmpeg, which is not on the phone; one endless file is no trouble."""
    # YouTube also lists pictures of the video, with neither.
    media = [f for f in info.get("formats") or [info] if not (f.get("vcodec") == "none" and f.get("acodec") == "none")]
    return bool(info.get("is_live")) and all(_is_hls(f) or "dash" in str(f.get("protocol") or "") for f in media)


def _is_unnamed_hls_sound(fmt: dict[str, Any]) -> bool:
    """A sound track that a playlist lists on its own. yt-dlp never says its codec."""
    return _is_hls(fmt) and fmt.get("vcodec") == "none" and not fmt.get("acodec")


def _sound_codec(fmt: dict[str, Any]) -> str:
    if not _is_unnamed_hls_sound(fmt):
        return _codec(fmt.get("acodec"))
    # Players have to support AAC, so sites offer another one only next to it, and name it.
    return "" if _DOLBY.search(f"{fmt.get('format_id')} {fmt.get('format_note')}") else "aac"


def _short_side(fmt: dict[str, Any]) -> int:
    """The number in "1080p", whichever way the picture stands. 0 when the site does not say."""
    height, width = (value if isinstance(value, (int, float)) and value > 0 else 0 for value in (fmt.get("height"), fmt.get("width")))
    return int(min(height, width) if width else height)


def _within(fmt: dict[str, Any], limit: int | None) -> bool:
    return limit is None or 0 < _short_side(fmt) <= limit


def _pick_combined(formats: list[dict[str, Any]], limit: int | None, h264_first: bool) -> dict[str, Any] | None:
    """The best file with picture and sound within `limit`. `formats` go from worst to best, as yt-dlp sorts them."""
    # A codec that the site does not name may well be there; only "none" means it is not.
    combined = [f for f in formats if f.get("url") and f.get("vcodec") != "none" and f.get("acodec") != "none" and _within(f, limit)]
    named = [f for f in combined if f.get("vcodec") and f.get("acodec")]
    mp4 = [f for f in named if f.get("ext") == "mp4"]
    h264 = [f for f in mp4 if _codec(f["vcodec"]) == "h264" and _codec(f["acodec"]) == "aac"]
    any_mp4 = [f for f in combined if f.get("ext") == "mp4"]
    chosen = next((group[-1] for group in ([h264] if h264_first else []) + [mp4, named, any_mp4, combined] if group), None)
    if chosen is None or h264_first or not _is_hls(chosen):
        return chosen
    # A whole file that is as large goes before a stream in pieces, even if the site does not name its codecs.
    whole = [f for f in any_mp4 if not _is_hls(f) and _short_side(f) >= _short_side(chosen)]
    return whole[-1] if whole else chosen


def _has_separate_hls_only(formats: list[dict[str, Any]]) -> bool:
    """True when picture and sound only come as separate HLS tracks."""
    if any(f.get("vcodec") != "none" and f.get("acodec") != "none" for f in formats):
        return False
    has_picture = any(_is_hls(f) and _has(f.get("vcodec")) and not _has(f.get("acodec")) for f in formats)
    has_sound = any(_is_hls(f) and not _has(f.get("vcodec")) and (_has(f.get("acodec")) or _is_unnamed_hls_sound(f)) for f in formats)
    return has_picture and has_sound


def _pick_adaptive_pair(
    formats: list[dict[str, Any]],
    max_height: int | None,
    sdk_int: int,
    h264_only: bool,
) -> tuple[dict[str, Any], dict[str, Any], bool] | None:
    """The best (video, audio, is_webm) that this Android version can join, highest resolution first."""

    def choose_from(pool: list[dict[str, Any]], allow_same_ext: bool) -> tuple[dict[str, Any], dict[str, Any], bool] | None:
        videos = [
            f
            for f in pool
            if _has(f.get("vcodec"))
            and not _has(f.get("acodec"))
            and _short_side(f)
            and _within(f, max_height)
            and (not h264_only or _codec(f["vcodec"]) == "h264")
        ]
        audios = [
            f
            for f in pool
            if (_is_unnamed_hls_sound(f) or (_has(f.get("acodec")) and not _has(f.get("vcodec")))) and "drc" not in str(f.get("format_id") or "").lower()
        ]

        def partners(v: dict[str, Any]) -> list[dict[str, Any]]:
            ext = str(v.get("ext"))
            allowed_audio_exts = {_AUDIO_EXT.get(ext), ext} if allow_same_ext else {_AUDIO_EXT.get(ext)}
            return [a for a in audios if a.get("ext") in allowed_audio_exts and _can_mux(ext, _codec(v["vcodec"]), _sound_codec(a), sdk_int)]

        def rank(v: dict[str, Any]) -> tuple[int, int, float, float]:
            return (_short_side(v), _VIDEO_RANK[_codec(v["vcodec"])], float(v.get("fps") or 0), float(v.get("tbr") or 0))

        def sound_rank(a: dict[str, Any]) -> tuple[int, bool, float]:
            # The original language first: a dubbed track can have a few more bits than the original.
            language = a.get("language_preference")
            return (language if isinstance(language, int) else -1, _has(a.get("acodec")), float(a.get("abr") or a.get("tbr") or 0))

        video = max((v for v in videos if partners(v)), key=rank, default=None)
        if video is None:
            return None
        # Of equals yt-dlp puts the best last.
        return (video, max(reversed(partners(video)), key=sound_rank), video["ext"] == "webm")

    direct = [f for f in formats if f.get("url") and str(f.get("protocol") or "").startswith("http")]
    pair = choose_from(direct, allow_same_ext=False)
    if pair is not None:
        return pair
    return choose_from([f for f in formats if f.get("url") and _is_hls(f)], allow_same_ext=True)


def _pick_tracks(
    formats: list[dict[str, Any]],
    limit: int | None,
    sdk_int: int,
    compatible: bool,
    is_retry: bool,
) -> tuple[dict[str, Any], dict[str, Any], bool] | None:
    """The two tracks for the phone to join, or None when one combined file is the better choice, or the only one."""

    def pair(within: int | None, h264_only: bool = compatible) -> tuple[dict[str, Any], dict[str, Any], bool] | None:
        return _pick_adaptive_pair(formats, within, sdk_int, h264_only)

    found = pair(limit)
    if found is None and compatible and not is_retry and _pick_combined(formats, limit, h264_first=True) is None:
        # Nothing compatible at all: another codec is better than no video, or one above the limit.
        found = pair(limit, h264_only=False)
    if found is None and limit is not None and _pick_combined(formats, None, compatible) is None:
        # Only separate tracks, and all above the limit: the closest one is better than no video.
        larger = sorted({_short_side(f) for f in formats if _short_side(f) > limit})
        wanted_codecs = [compatible] if is_retry or not compatible else [True, False]
        found = next((above for h264_only in wanted_codecs for size in larger if (above := pair(size, h264_only)) is not None), None)
    if found is None or compatible or not _is_hls(found[0]):
        return found
    # One whole file goes before two streams in pieces.
    whole = _pick_combined(formats, limit, h264_first=False)
    return None if whole is not None and not _is_hls(whole) and _short_side(whole) >= _short_side(found[0]) else found


_SUBTITLE_STEM = "subtitles"


def _download_sidecar_subtitles(
    fetch: Callable[[dict[str, Any]], Any],
    out_dir: str,
    subtitle_langs: list[str],
    include_auto_subs: bool,
) -> tuple[list[dict[str, str]], bool]:
    """Soft phase-2 subtitle download (ADR 0002): never fails the media download. `_name_files` names the results."""
    if not subtitle_langs:
        return ([], False)
    sub_dir = os.path.join(out_dir, "_subs")
    os.makedirs(sub_dir, exist_ok=True)
    sub_opts = {
        "skip_download": True,
        "writesubtitles": True,
        "writeautomaticsub": include_auto_subs,
        "subtitleslangs": subtitle_langs,
        "subtitlesformat": "vtt/srt/best",
        "outtmpl": os.path.join(sub_dir, f"{_SUBTITLE_STEM}.%(ext)s"),
    }
    try:
        fetch(sub_opts)
        results: list[dict[str, str]] = []
        for fname in sorted(os.listdir(sub_dir)):
            fpath = os.path.join(sub_dir, fname)
            if not os.path.isfile(fpath):
                continue
            ext = os.path.splitext(fname)[1].lower()
            if ext not in (".vtt", ".srt", ".ass", ".ssa", ".ttml", ".lrc"):
                continue
            mime = "text/vtt" if ext == ".vtt" else "application/x-subrip" if ext == ".srt" else "text/plain"
            results.append({"filePath": fpath, "suffix": fname[len(_SUBTITLE_STEM) :], "mimeType": mime})
        return (results, False)
    except Exception:
        return ([], True)


def _name_files(info: dict[str, Any], media_ext: str, subtitles: list[dict[str, str]]) -> tuple[str, list[dict[str, str]]]:
    """The names to save under. Staged files have fixed names, so no title ever reaches a path or a yt-dlp template."""
    stem = _media_stem(info, [media_ext, *(sub["suffix"] for sub in subtitles)])
    return stem + media_ext, [{"filePath": sub["filePath"], "filename": stem + sub["suffix"], "mimeType": sub["mimeType"]} for sub in subtitles]


def _is_transport_stream(path: str) -> bool:
    """MPEG-TS, whatever the file is called: packets of 188 bytes that all start with the same byte."""
    with open(path, "rb") as media:
        head = media.read(3 * 188)
    return len(head) == 3 * 188 and all(head[at] == 0x47 for at in (0, 188, 376))


def _repack(path: str, audio_only: bool, fmt: dict[str, Any], info: dict[str, Any]) -> dict[str, Any] | None:
    """What the phone has to make of a file, or None when it is fine as it is.

    yt-dlp leaves it to FFmpeg to turn the pieces of a stream into a real MP4, and to take the sound out of a video.
    """
    ext = os.path.splitext(path)[1].lower()
    in_pieces = _is_hls(fmt) or _is_transport_stream(path)
    if audio_only:
        wanted = ext in (".mp4", ".m4v", ".ts") or (ext in (".m4a", ".aac") and in_pieces)
    else:
        wanted = ext in (".mp4", ".m4v", ".ts") and in_pieces
    if not wanted:
        return None
    duration = info.get("duration")
    return {
        "video": not audio_only,
        "audio": audio_only or fmt.get("acodec") != "none",
        "filename": _name_files(info, ".m4a" if audio_only else ".mp4", [])[0],
        "mimeType": "audio/mp4" if audio_only else "video/mp4",
        "duration": float(duration) if isinstance(duration, (int, float)) else 0.0,
    }


def _sound_without_notes(data: mmap.mmap) -> list[tuple[int, int]] | None:
    """Where the frames of bare AAC are, or None when this is something else, or has no notes in it."""
    ranges: list[tuple[int, int]] = []
    at, notes = 0, 0
    while at < len(data):
        head = data[at : at + 10]
        if head[:3] == b"ID3" and len(head) == 10:
            at += 10 + (head[6] << 21 | head[7] << 14 | head[8] << 7 | head[9])
            notes += 1
            continue
        size = (head[3] & 3) << 11 | head[4] << 3 | head[5] >> 5 if len(head) >= 7 and head[0] == 0xFF and head[1] & 0xF6 == 0xF0 else 0
        if size < 7:
            return None
        end = min(at + size, len(data))
        if ranges and ranges[-1][1] == at:
            ranges[-1] = (ranges[-1][0], end)
        else:
            ranges.append((at, end))
        at = end
    return ranges if ranges and notes else None


def _drop_notes_in_sound(path: str) -> None:
    """The sound of some streams is bare AAC with ID3 notes between its frames. Android stops reading at the first."""
    if os.path.getsize(path) == 0:
        return
    clean = f"{path}.clean"
    with open(path, "rb") as media, mmap.mmap(media.fileno(), 0, access=mmap.ACCESS_READ) as data:
        ranges = _sound_without_notes(data)
        if ranges is None:
            return
        with open(clean, "wb") as out:
            for start, end in ranges:
                out.write(data[start:end])
    os.replace(clean, path)


def _track_id(fmt: dict[str, Any]) -> list[Any]:
    """Tells one file on the server from another."""
    return [str(fmt["format_id"]), fmt.get("ext"), fmt.get("vcodec"), fmt.get("acodec"), fmt.get("filesize")]


# The addresses of files expire, on some sites within minutes. A younger one that is refused will be refused again.
_ADDRESS_IS_NEW_SECONDS = 60

_RESUME_NOTE = "resume.json"
_SAFETY_MARGIN_BYTES = 32 * 1024 * 1024


def _retry_sleep(attempt: int) -> float:
    """Exponential retry backoff capped at 15s for transient mobile drops."""
    return min(15.0, float(2 ** max(0, int(attempt) - 1)))


def _dir_bytes(path: str) -> int:
    total = 0
    try:
        for entry in os.scandir(path):
            if entry.is_file(follow_symlinks=False):
                total += entry.stat(follow_symlinks=False).st_size
    except OSError:
        return 0
    return total


def _has_staging_space(out_dir: str, expected_bytes: int) -> bool:
    """Checks 2x peak staging headroom minus bytes already on disk, plus safety margin."""
    if expected_bytes <= 0:
        return True
    try:
        free = shutil.disk_usage(out_dir).free
    except OSError:
        return True
    required = max(0, 2 * expected_bytes - _dir_bytes(out_dir)) + _SAFETY_MARGIN_BYTES
    return free >= required


def _low_storage() -> str:
    return json.dumps({"ok": False, "code": "outOfDiskSpace", "message": "Not enough free space on this phone."})


def _keep_only_partials_of(source: dict[str, Any], out_dir: str, cookiefile: str | None) -> None:
    """Clears the staging folder, except for what an earlier run left of exactly this `source`.

    yt-dlp goes on from any file of the right name (`continuedl`), so bytes of another format, link or item
    would end up in the middle of this one.
    """
    note = os.path.join(out_dir, _RESUME_NOTE)
    try:
        with open(note, encoding="utf-8") as stored:
            same = json.load(stored) == source
    except (OSError, ValueError):
        same = False
    for entry in list(os.scandir(out_dir)):
        if cookiefile and os.path.abspath(entry.path) == os.path.abspath(cookiefile):
            continue
        if entry.is_dir():
            shutil.rmtree(entry.path, ignore_errors=True)
        elif not (same and entry.name.startswith(("track_", "media-"))):
            os.remove(entry.path)
    with open(note, "w", encoding="utf-8") as out:
        json.dump(source, out)


@_works_with_ytdlp
def download(
    job_id: str,
    run_id: str,
    url: str,
    out_dir: str,
    format_selector: str = "",
    audio_only: bool = False,
    overlay_dir: str | None = None,
    progress_cb: Callable[[str], None] | None = None,
    qjs_path: str | None = None,
    max_height: int | None = None,
    cookiefile: str | None = None,
    subtitle_langs: str = "",
    include_auto_subs: bool = False,
    item_index: int | None = None,
    item_id: str | None = None,
    sdk_int: int = _ANDROID_8,
    goal: str | None = None,
    mux_fallback: str = "",
) -> str:
    """Download one video. `item_index` (from 1) and `item_id` name one item of a post that holds several.

    `run_id` names this attempt at the queue row `job_id`: a stop is for one run. A stopped run leaves its files
    in `out_dir`, and the next one goes on from them if it wants the same tracks.

    `goal` is the profile's: "smart-tv" prefers H.264 in MP4. `mux_fallback` is for the one retry after the
    phone could not join the tracks: "compatible" asks for H.264 with AAC, "progressive" for one combined file.
    """
    if item_index is not None and not _is_position(item_index):
        return json.dumps({"ok": False, "code": "invalid_item", "message": f"Invalid item position: {item_index!r}"})
    creelbox_updates.start(overlay_dir)
    os.makedirs(out_dir, exist_ok=True)

    import yt_dlp

    url = _normalize_url(url)
    last_emit = 0.0
    saw_first_byte = False
    final_path: dict[str, Any] = {"path": "", "info": None}
    read_at = 0.0
    subs_unreadable = False

    def stopped() -> bool:
        return _is_cancelled(run_id)

    def emit(payload: dict[str, Any], force: bool = False) -> None:
        nonlocal last_emit
        if progress_cb is None:
            return
        now = time.monotonic()
        if not force and (now - last_emit) < _REPORT_SECONDS:
            return
        last_emit = now
        message = {"jobId": job_id, "runId": run_id, **payload}
        try:
            if hasattr(progress_cb, "onProgress"):
                progress_cb.onProgress(json.dumps(message))
            else:
                progress_cb(json.dumps(message))
        except Exception:
            pass

    def make_hook(pct_offset: float, pct_scale: float, fallback_total: float = 0.0) -> Callable[[dict[str, Any]], None]:
        def progress_hook(d: dict[str, Any]) -> None:
            nonlocal saw_first_byte
            status = d.get("status")
            # At the last byte yt-dlp may still give the file its final name: no server continues a complete `.part`.
            complete = status == "downloading" and d.get("total_bytes") and d.get("downloaded_bytes") == d["total_bytes"]
            if stopped() and not complete:
                raise _JobCancelled()
            if status == "downloading":
                downloaded = float(d.get("downloaded_bytes") or 0)
                total = float(d.get("total_bytes") or d.get("total_bytes_estimate") or fallback_total or 0)
                frag_idx = d.get("fragment_index")
                frag_cnt = d.get("fragment_count")
                if total > 0:
                    raw_pct = min(100.0, (downloaded / total) * 100.0)
                elif isinstance(frag_idx, (int, float)) and isinstance(frag_cnt, (int, float)) and frag_cnt > 0:
                    raw_pct = min(100.0, (float(frag_idx) / float(frag_cnt)) * 100.0)
                else:
                    raw_pct = 0.0
                scaled = min(97.0, max(1.0, pct_offset + raw_pct * pct_scale))
                speed = float(d.get("speed") or 0)
                eta = d.get("eta")
                is_first = not saw_first_byte
                saw_first_byte = True
                emit(
                    {
                        "status": "downloading",
                        "percent": round(scaled, 1),
                        "speedBps": int(speed),
                        "etaSeconds": int(eta) if isinstance(eta, (int, float)) else None,
                        "downloadedBytes": int(downloaded),
                        "totalBytes": int(total) if total > 0 else None,
                    },
                    force=is_first,
                )
            elif status == "finished":
                fn = d.get("filename")
                if isinstance(fn, str) and fn:
                    final_path["path"] = fn
                    final_path["info"] = d.get("info_dict")

        return progress_hook

    base_opts: dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "playlistend": 200,
        "writesubtitles": False,
        "writeautomaticsub": False,
        "socket_timeout": 10,
        "retries": 10,
        "fragment_retries": 10,
        "retry_sleep_functions": {
            "http": _retry_sleep,
            "fragment": _retry_sleep,
            "file_access": _retry_sleep,
        },
        "continuedl": True,
        # yt-dlp would leave some streams to FFmpeg, which is not on the phone.
        "hls_prefer_native": True,
        **_js_runtime_opts(qjs_path),
    }
    if cookiefile and os.path.isfile(cookiefile):
        base_opts["cookiefile"] = cookiefile
    if item_index is not None:
        # Every yt-dlp call below inherits this: extraction, each track, and subtitles.
        base_opts["playlist_items"] = str(item_index)
    compatible = goal == "smart-tv" or bool(mux_fallback)
    parsed_sub_langs = [lang.strip() for lang in (subtitle_langs or "").split(",") if lang.strip()]

    try:
        emit({"status": "preparing", "percent": 0.0, "speedBps": 0}, force=True)
        # 1. Inspect available formats to decide between HD adaptive muxing vs single-file stream
        adaptive_pair: tuple[dict[str, Any], dict[str, Any], bool] | None = None
        info_meta: dict[str, Any] = {}

        wanted_subs = {"writesubtitles": bool(parsed_sub_langs), "writeautomaticsub": bool(parsed_sub_langs) and include_auto_subs}

        def inspect(opts: dict[str, Any], subs: dict[str, bool] = wanted_subs) -> Any:
            """What yt-dlp knows about the link. In a list, what cannot be read is None."""
            nonlocal read_at
            read_at = time.monotonic()
            log = _ErrorLog()
            # One picture in a post must not cost the videos.
            with yt_dlp.YoutubeDL({**opts, **subs, "skip_download": True, "ignoreerrors": True, "logger": log}) as probe_ydl:
                info = probe_ydl.extract_info(url, download=False)
            if isinstance(info, dict) and info.get("entries") is not None:
                # Read once: yt-dlp may hand over a generator; peek +1 to detect truncation past _MAX_ENTRIES.
                info = {**info, "entries": list(itertools.islice(info["entries"], _MAX_ENTRIES + 1))}
                if log.errors and not any(isinstance(entry, dict) for entry in info["entries"]):
                    raise _failure(log.errors)
            elif info is None and log.errors:
                raise RuntimeError(log.errors[-1])
            return info

        def read_link() -> tuple[Any, dict[str, Any]]:
            nonlocal subs_unreadable
            try:
                return _with_client_fallback(url, base_opts, inspect, stopped)
            except _JobCancelled:
                raise
            except Exception as reason:
                # Some sites read the subtitles along with the link. They never cost the video (ADR 0002).
                if not parsed_sub_langs or _is_youtube(url):
                    raise
                subs_unreadable = True
                try:
                    return inspect(base_opts, {}), base_opts
                except Exception:
                    if stopped():
                        raise _JobCancelled() from None
                    raise reason from None

        # Audio-only pulls are inspected too: only this shows that a link is a post with several items.
        extracted, active_opts = read_link()
        if stopped():
            return json.dumps({"ok": False, "code": "cancelled", "message": "Download cancelled"})
        if item_index is not None:
            extracted = _find_item(extracted, item_index, item_id)
            if extracted is None:
                return _item_changed()
        elif isinstance(extracted, dict) and extracted.get("_type") in ("playlist", "multi_video") and extracted.get("entries") is not None:
            listed = extracted["entries"]
            details = _playlist_details(extracted, url)
            entries, truncated, measured_total = _map_entries_with_meta(listed, details["extractor"], url)
            known_total = extracted.get("playlist_count")
            total_count = int(known_total) if isinstance(known_total, int) and known_total >= len(entries) else measured_total
            if _has_post_items(entries):
                return json.dumps(
                    {
                        "ok": False,
                        "code": "multi_item",
                        "message": "This link is a post with several items",
                        **details,
                        "entries": entries,
                        "truncated": truncated,
                        "totalCount": total_count,
                    }
                )
            # The only video among the pictures of a post, or, should a raw playlist URL reach download(), its first video.
            usable = [entry for entry in listed[:_MAX_ENTRIES] if isinstance(entry, dict)]
            if usable and (not audio_only or len(usable) == 1):
                extracted = usable[0]
        if isinstance(extracted, dict) and _is_running_stream(extracted):
            return json.dumps({"ok": False, "code": "live_stream", "message": "This stream is still running. Try again once it has ended."})
        if isinstance(extracted, dict):
            info_meta = extracted
            emit(
                {
                    "status": "downloading",
                    "percent": 1.0,
                    "title": str(extracted.get("title") or ""),
                    "thumbnail": _best_thumbnail(extracted),
                },
                force=True,
            )
            fmts = extracted.get("formats")
            if isinstance(fmts, list) and not audio_only:
                # Only pick adaptive if a specific single format without '+' wasn't explicitly forced
                if mux_fallback != "progressive" and (not format_selector or "+" in format_selector):
                    adaptive_pair = _pick_tracks(fmts, max_height, sdk_int, compatible, is_retry=bool(mux_fallback))

        # A playlist is not one video: yt-dlp goes through it by itself.
        known = None if info_meta.get("entries") is not None else info_meta or None

        def go_on(info: dict[str, Any] | None, opts: dict[str, Any]) -> tuple[Any, str]:
            """Lets yt-dlp save what `opts` ask for, from an answer it gave before: `--load-info-json` does the same."""
            with yt_dlp.YoutubeDL(opts) as ydl:
                done = ydl.extract_info(url, download=True) if info is None else ydl.process_ie_result(ydl.sanitize_info(info, True), download=True)
                return done, ydl.prepare_filename(done) if isinstance(done, dict) and "outtmpl" in opts else ""

        def fetch(opts: dict[str, Any], track: dict[str, Any] | None = None) -> tuple[Any, str]:
            """Saves without asking the site again, unless the server refuses an address that is old, or meant for other YouTube clients."""
            nonlocal known, active_opts
            try:
                return go_on(known, {**active_opts, **opts})
            except _JobCancelled:
                raise
            except Exception as first_exc:
                if stopped():
                    raise _JobCancelled() from None
                other_clients = "extractor_args" not in active_opts and "cookiefile" not in active_opts and _should_retry_youtube_client(first_exc, url)
                too_old = known is not None and _is_refused(first_exc) and time.monotonic() - read_at > _ADDRESS_IS_NEW_SECONDS
                if not other_clients and not too_old:
                    raise
                again = {**active_opts, "extractor_args": _YT_FALLBACK_EXTRACTOR_ARGS} if other_clients else active_opts
                try:
                    if known is not None:
                        info = inspect(again, {} if subs_unreadable else wanted_subs)
                        if item_index is not None:
                            info = _find_item(info, item_index, item_id)
                        elif isinstance(info, dict) and info.get("entries") is not None:
                            info = next((entry for entry in info["entries"] if isinstance(entry, dict)), None)
                        if not isinstance(info, dict) or info.get("id") != known.get("id"):
                            raise first_exc
                        # The file goes on where it stopped, so it has to be the same one.
                        if track is not None and _track_id(track) not in [_track_id(f) for f in info.get("formats") or [] if f.get("format_id")]:
                            raise first_exc
                        known = info
                    active_opts = again
                    return go_on(known, {**active_opts, **opts})
                except _JobCancelled:
                    raise
                except Exception:
                    if stopped():
                        raise _JobCancelled() from None
                    # The first answer is about the file; the second may only be about the new attempt.
                    raise first_exc from None

        def fetch_subtitles() -> tuple[list[dict[str, str]], bool]:
            if subs_unreadable:
                return ([], True)
            return _download_sidecar_subtitles(fetch, out_dir, parsed_sub_langs, include_auto_subs)

        source: dict[str, Any] = {"url": url, "item": [item_index, item_id], "id": info_meta.get("id")}

        # 2. Adaptive HD video + audio download -> hand off both tracks to AndroidMediaMuxer
        if adaptive_pair is not None:
            v_fmt, a_fmt, is_webm = adaptive_pair
            v_ext = str(v_fmt.get("ext") or ("webm" if is_webm else "mp4"))
            a_ext = str(a_fmt.get("ext") or ("webm" if is_webm else "m4a"))
            v_target = os.path.join(out_dir, f"track_video.{v_ext}")
            a_target = os.path.join(out_dir, f"track_audio.{a_ext}")
            v_expected = float(v_fmt.get("filesize") or v_fmt.get("filesize_approx") or 0)
            a_expected = float(a_fmt.get("filesize") or a_fmt.get("filesize_approx") or 0)
            source["tracks"] = [_track_id(v_fmt), _track_id(a_fmt)]
            _keep_only_partials_of(source, out_dir, cookiefile)
            if not _has_staging_space(out_dir, int(v_expected + a_expected)):
                return _low_storage()

            fetch({"format": str(v_fmt["format_id"]), "outtmpl": v_target, "progress_hooks": [make_hook(2.0, 0.76, v_expected)]}, v_fmt)
            if stopped():
                return json.dumps({"ok": False, "code": "cancelled", "message": "Download cancelled"})

            fetch({"format": str(a_fmt["format_id"]), "outtmpl": a_target, "progress_hooks": [make_hook(78.0, 0.18, a_expected)]}, a_fmt)
            if stopped():
                return json.dumps({"ok": False, "code": "cancelled", "message": "Download cancelled"})
            if _is_hls(a_fmt):
                _drop_notes_in_sound(a_target)

            emit({"status": "saving", "percent": 98.0, "speedBps": 0}, force=True)

            subs, subs_failed = fetch_subtitles()
            out_name, sub_files = _name_files(info_meta, ".webm" if is_webm else ".mp4", subs)

            return json.dumps(
                {
                    "ok": True,
                    "needsMux": True,
                    "isWebm": is_webm,
                    "videoPath": v_target,
                    "audioPath": a_target,
                    "compatible": _codec(v_fmt["vcodec"]) == "h264",
                    "filename": out_name,
                    "title": str(info_meta.get("title") or "Creelbox Video"),
                    "thumbnail": _best_thumbnail(info_meta),
                    "mimeType": "video/webm" if is_webm else "video/mp4",
                    "height": int(v_fmt.get("height") or 0),
                    "subtitleFiles": sub_files,
                    "subtitlesFailed": subs_failed,
                }
            )

        # 3. Single-file path (audio-only or progressive stream)
        if audio_only:
            effective_format = format_selector or "bestaudio[ext=m4a]/bestaudio/best"
        else:
            # Some sites give one address and no list.
            fmts = info_meta.get("formats") or [info_meta]
            if _has_separate_hls_only(fmts):
                return json.dumps(
                    {
                        "ok": False,
                        "code": "unsupported_streams",
                        "message": "This site only offers separate HLS streams that cannot be combined on Android.",
                    }
                )
            combined = _pick_combined(fmts, max_height, compatible) or _pick_combined(fmts, None, compatible)
            # Only counts when YouTube's other clients do not offer that file. yt-dlp cannot compare the short side.
            effective_format = "best" if max_height is None else f"best[height<={max_height}]/best[width<={max_height}]/best[height<=?{max_height}]/best"
            if combined is not None and combined.get("format_id") is not None:
                # As a filter, since an id could also read as a selector.
                quoted_id = str(combined["format_id"]).replace("\\", "\\\\").replace('"', '\\"')
                effective_format = f'b*[format_id="{quoted_id}"]/{effective_format}'
            if format_selector and "+" not in format_selector:
                effective_format = f"{format_selector}/{effective_format}"

        source["format"] = effective_format
        _keep_only_partials_of(source, out_dir, cookiefile)
        if not audio_only:
            single_expected = int((combined or {}).get("filesize") or (combined or {}).get("filesize_approx") or 0) if "combined" in locals() else 0
            if single_expected > 0 and not _has_staging_space(out_dir, single_expected):
                return _low_storage()
        ydl_opts = {
            "format": effective_format,
            # yt-dlp chooses the format only now. With its id and size in the name, another choice starts a new file.
            "outtmpl": os.path.join(out_dir, "media-%(autonumber)s-%(format_id).60B-%(filesize|0)s.%(ext)s"),
            "progress_hooks": [make_hook(0.0, 0.98)],
        }

        saved, prepared_name = fetch(ydl_opts)
        info = known or saved
        if True:
            if stopped():
                return json.dumps({"ok": False, "code": "cancelled", "message": "Download cancelled"})

            emit({"status": "saving", "percent": 99.0, "speedBps": 0}, force=True)

            resolved = final_path["path"]
            if not resolved or not os.path.isfile(resolved):
                if prepared_name and os.path.isfile(prepared_name):
                    resolved = prepared_name
            if not resolved or not os.path.isfile(resolved):
                files = [
                    os.path.join(out_dir, f)
                    for f in os.listdir(out_dir)
                    if f.startswith("media-") and os.path.isfile(os.path.join(out_dir, f)) and not f.endswith(".part")
                ]
                if files:
                    resolved = max(files, key=os.path.getmtime)

            if not resolved or not os.path.isfile(resolved):
                return json.dumps({"ok": False, "code": "no_output", "message": "Download finished but no output file was found."})

            subs, subs_failed = fetch_subtitles()
            # A playlist is read as a whole, but the saved file is the last video of it.
            named = known or final_path["info"] or info
            named = named if isinstance(named, dict) else {}
            filename, sub_files = _name_files(named, os.path.splitext(resolved)[1], subs)
            repack = _repack(resolved, audio_only, final_path["info"] or {}, named)
            if repack is not None and audio_only:
                _drop_notes_in_sound(resolved)
            mime_type = mimetypes.guess_type(filename)[0] or ("audio/mp4" if audio_only else "video/mp4")
            size_bytes = os.path.getsize(resolved)
            raw_title = str((info.get("title") if isinstance(info, dict) else None) or "Creelbox Video")
            thumb_url = _best_thumbnail(info) if isinstance(info, dict) else ""

            return json.dumps(
                {
                    "ok": True,
                    "needsMux": False,
                    "filePath": resolved,
                    "filename": filename,
                    "title": raw_title,
                    "thumbnail": thumb_url,
                    "mimeType": mime_type,
                    "fileSize": size_bytes,
                    "repack": repack,
                    "subtitleFiles": sub_files,
                    "subtitlesFailed": subs_failed,
                }
            )
    except _JobCancelled:
        return json.dumps({"ok": False, "code": "cancelled", "message": "Download cancelled"})
    except Exception as exc:
        if stopped():
            return json.dumps({"ok": False, "code": "cancelled", "message": "Download cancelled"})
        return json.dumps({"ok": False, "code": "ytdlp", "message": _error_text(exc)})
