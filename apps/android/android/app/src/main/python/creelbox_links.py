"""Finds the page behind a share or short link, without letting a site lead the phone into a private network.

yt-dlp has no reader for links such as instagram.com/share/… or b23.tv/…: it knows only the page they lead to.
The hops are followed here, one by one, and each is checked before it is asked.
"""

from __future__ import annotations

import http.client
import ipaddress
import re
import socket
import ssl
import time
import urllib.parse
from typing import Callable

MAX_HOPS = 8
_HOP_SECONDS = 6
_TOTAL_SECONDS = 15
_REDIRECTS = (301, 302, 303, 307, 308)
_USER_AGENT = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
# How an IPv6-only network writes an IPv4 address (RFC 6052).
_NAT64 = ipaddress.ip_network("64:ff9b::/96")
# Where sites send a visitor who is not signed in, away from the page itself.
_SIGN_IN = re.compile(r"/(?:log-?in|sign-?in|checkpoint|consent)(?:[/._-]|$)", re.IGNORECASE)
_HIDDEN = re.compile(r"[\x00-\x1f\x7f-\x9f]")


class LinkRefused(Exception):
    """This link must not be opened."""


def is_public(address: str) -> bool:
    """Whether an address is on the internet, and not on this phone, its network, or reserved."""
    try:
        ip = ipaddress.ip_address(address.partition("%")[0])
    except ValueError:
        return False
    if isinstance(ip, ipaddress.IPv6Address):
        inner = ip.ipv4_mapped or ip.sixtofour
        if ip in _NAT64:
            inner = ipaddress.IPv4Address(int(ip) & 0xFFFFFFFF)
        if inner is not None:
            return is_public(str(inner))
        if ip.is_site_local or ip.teredo is not None:
            return False
    return ip.is_global and not ip.is_multicast and not ip.is_reserved


def _web_link(url: str) -> urllib.parse.SplitResult:
    """The parts of a plain http(s) link. A login, or a host that programs read differently, is refused."""
    try:
        parts = urllib.parse.urlsplit(url)
        parts.port  # Raises when it is not a number a port can have.
    except ValueError:
        parts = None
    if parts is None or _HIDDEN.search(url) or " " in url or parts.scheme not in ("http", "https") or not parts.hostname or "@" in parts.netloc or "\\" in parts.netloc:
        raise LinkRefused("Unsupported URL: this is not a plain web link")
    return parts


def _target(url: str, location: str) -> str:
    """Where a redirect leads, with the letters and spaces a header may hold encoded."""
    location = location.strip()
    if _HIDDEN.search(location):
        raise LinkRefused("Unsupported URL: this link leads to a broken address")
    try:
        return urllib.parse.quote(urllib.parse.urljoin(url, location), safe="%/:=&?~#+!$,;'@()*[]|\\")
    except ValueError:
        raise LinkRefused("Unsupported URL: this link leads to a broken address") from None


def _look_up(host: str) -> list[str]:
    return list(dict.fromkeys(str(entry[4][0]) for entry in socket.getaddrinfo(host, None, type=socket.SOCK_STREAM)))


class _CheckedConnection(http.client.HTTPSConnection):
    """Connects to the addresses that were checked. Asking for the name again could give others (DNS rebinding).

    The certificate is still the named host's.
    """

    def __init__(self, host: str, port: int, addresses: list[str], seconds: float) -> None:
        self._tls = ssl.create_default_context()
        super().__init__(host, port, timeout=seconds, context=self._tls)
        self._addresses = addresses

    def connect(self) -> None:
        failure: OSError = OSError("no address")
        for address in self._addresses:
            try:
                sock = socket.create_connection((address, self.port), self.timeout)
            except OSError as exc:
                failure = exc
                continue
            try:
                self.sock = self._tls.wrap_socket(sock, server_hostname=self.host)
            except BaseException:
                sock.close()
                raise
            return
        raise failure


def _ask(url: str, addresses: list[str], seconds: float) -> str | None:
    """Where the page at `url` sends its visitors, or None. Its content is not read, and no cookie is sent."""
    parts = urllib.parse.urlsplit(url)
    connection = _CheckedConnection(parts.hostname or "", parts.port or 443, addresses, seconds)
    try:
        path = urllib.parse.urlunsplit(("", "", parts.path or "/", parts.query, ""))
        connection.request("GET", path, headers={"User-Agent": _USER_AGENT, "Accept": "text/html,*/*;q=0.8", "Accept-Language": "en"})
        response = connection.getresponse()
        location = response.getheader("Location") if response.status in _REDIRECTS else None
        # http.client reads a header as Latin-1; sites send UTF-8.
        return location.encode("latin-1", "replace").decode("utf-8", "replace") if location else None
    finally:
        connection.close()


def follow(
    url: str,
    is_known: Callable[[str], bool],
    ask: Callable[[str, list[str], float], str | None] | None = None,
    look_up: Callable[[str], list[str]] | None = None,
    clock: Callable[[], float] = time.monotonic,
) -> str:
    """The last page behind `url` that yt-dlp has a reader for, or `url` itself when there is none.

    Raises LinkRefused when a site leads somewhere no site may. The user's own link may lead into the user's own
    network: it is not followed then. Hops are asked over https only. A failed request leaves the link to yt-dlp.
    """
    ask = ask or _ask
    look_up = look_up or _look_up
    current = url
    parts = _web_link(url)
    if is_known(url):
        return url
    deadline = clock() + _TOTAL_SECONDS
    page = url
    seen = {url}
    try:
        addresses = look_up(parts.hostname or "")
        if not _all_public(addresses):
            return url
        for _hop in range(MAX_HOPS):
            left = deadline - clock()
            if parts.scheme != "https" or left <= 0:
                return page
            location = ask(current, addresses, min(left, _HOP_SECONDS))
            if not location:
                return page
            current = _target(current, location)
            parts = _web_link(current)
            addresses = look_up(parts.hostname or "")
            if not _all_public(addresses):
                raise LinkRefused("Unsupported URL: this link leads into a private network")
            if current in seen or _SIGN_IN.search(parts.path):
                return page
            seen.add(current)
            if is_known(current):
                page = current
    except (OSError, http.client.HTTPException, ValueError):
        return page
    raise LinkRefused("Unsupported URL: this link leads on without end")


def _all_public(addresses: list[str]) -> bool:
    return bool(addresses) and all(map(is_public, addresses))
