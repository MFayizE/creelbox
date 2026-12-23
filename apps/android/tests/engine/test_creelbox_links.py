"""Offline tests of how share links are followed. No request leaves the machine: hops and names are faked."""

from __future__ import annotations

import http.server
import json
import os
import sys
import threading
import types
import unittest
from typing import Any
from unittest import mock

ENGINE_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "android", "app", "src", "main", "python")
sys.path.insert(0, os.path.abspath(ENGINE_DIR))

import creelbox_engine as engine  # noqa: E402
import creelbox_links as links  # noqa: E402

SHARE = "https://short.test/abc"
PAGE = "https://video.test/watch/1"
PUBLIC = "93.184.216.34"

NOT_PUBLIC = (
    "127.0.0.1",
    "127.9.9.9",
    "0.0.0.0",
    "0.1.2.3",
    "10.0.0.1",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "169.254.169.254",
    "100.64.0.1",
    "100.127.255.255",
    "192.0.2.1",
    "198.51.100.1",
    "203.0.113.1",
    "198.18.0.1",
    "224.0.0.1",
    "239.255.255.250",
    "240.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "fe80::1",
    "fe80::1%wlan0",
    "fec0::1",
    "fc00::1",
    "fd12:3456::1",
    "ff02::1",
    "ff0e::1",
    "2001:db8::1",
    "::ffff:127.0.0.1",
    "::ffff:169.254.169.254",
    "::ffff:10.0.0.1",
    "::127.0.0.1",
    "::10.0.0.1",
    "64:ff9b::127.0.0.1",
    "64:ff9b::a9fe:a9fe",
    "2002:7f00:1::1",
    "2002:c0a8:101::1",
    "not an address",
    "",
)


class PublicAddresses(unittest.TestCase):
    def test_nothing_but_the_internet_is_public(self) -> None:
        for address in NOT_PUBLIC:
            with self.subTest(address):
                self.assertFalse(links.is_public(address))

    def test_the_internet_is(self) -> None:
        # 64:ff9b:: is how a mobile network without IPv4 writes an IPv4 address.
        for address in (PUBLIC, "8.8.8.8", "172.15.0.1", "172.32.0.1", "100.63.0.1", "100.128.0.1", "2606:4700::1111", "::ffff:8.8.8.8", "64:ff9b::808:808"):
            with self.subTest(address):
                self.assertTrue(links.is_public(address))


class Following(unittest.TestCase):
    """`hops` says where each address leads, `names` what each host resolves to."""

    def follow(self, url: str, hops: dict[str, str | None], names: dict[str, list[str]] | None = None, known: tuple[str, ...] = (PAGE,)) -> str:
        self.asked: list[tuple[str, list[str]]] = []

        def ask(current: str, addresses: list[str], _seconds: float) -> str | None:
            self.asked.append((current, addresses))
            return hops.get(current)

        return links.follow(url, known.__contains__, ask=ask, look_up=lambda host: (names or {}).get(host, [PUBLIC]))

    def refuses(self, *args: Any, **options: Any) -> None:
        with self.assertRaises(links.LinkRefused):
            self.follow(*args, **options)

    def test_a_share_link_becomes_the_page_behind_it(self) -> None:
        self.assertEqual(self.follow(SHARE, {SHARE: PAGE}), PAGE)

    def test_the_last_page_yt_dlp_knows_is_the_one(self) -> None:
        # pin.it leads over an address on api.pinterest.com that yt-dlp's reader takes for a collection.
        between = "https://api.video.test/shortener/abc"
        self.assertEqual(self.follow(SHARE, {SHARE: between, between: PAGE}, known=(between, PAGE)), PAGE)
        self.assertEqual(self.follow(SHARE, {SHARE: PAGE, PAGE: "https://video.test/home"}), PAGE)

    def test_a_sign_in_page_is_not_the_page(self) -> None:
        # Sites send a visitor who is not signed in from the video on to such a page.
        for login in ("https://video.test/accounts/login/?next=x", "https://video.test/login.php", "https://video.test/checkpoint", "https://video.test/sign-in"):
            with self.subTest(login):
                self.assertEqual(self.follow(SHARE, {SHARE: PAGE, PAGE: login}, known=(PAGE, login)), PAGE)
                self.assertEqual([url for url, _ in self.asked], [SHARE, PAGE])

    def test_a_page_found_is_kept_when_the_way_on_fails(self) -> None:
        hops: dict[str, str | None] = {SHARE: PAGE, PAGE: "http://video.test/other"}
        self.assertEqual(self.follow(SHARE, hops), PAGE)
        hops = {SHARE: PAGE, PAGE: SHARE}
        self.assertEqual(self.follow(SHARE, hops), PAGE)

    def test_a_relative_target_belongs_to_the_page_that_named_it(self) -> None:
        hops = {SHARE: "https://video.test/a/b", "https://video.test/a/b": "../watch/1"}
        self.assertEqual(self.follow(SHARE, hops), PAGE)
        self.assertEqual(self.follow(SHARE, {SHARE: "//video.test/watch/1"}), PAGE)

    def test_a_link_yt_dlp_knows_is_not_asked(self) -> None:
        self.assertEqual(self.follow(PAGE, {}), PAGE)
        self.assertEqual(self.asked, [])

    def test_a_link_that_leads_nowhere_new_stays_as_it_was(self) -> None:
        self.assertEqual(self.follow(SHARE, {SHARE: None}), SHARE)
        self.assertEqual(self.follow(SHARE, {SHARE: "https://video.test/home", "https://video.test/home": None}), SHARE)

    def test_a_link_into_the_users_own_network_is_theirs_to_give(self) -> None:
        for url, names in (
            ("http://127.0.0.1:8098/a.mp4", {}),
            ("http://192.168.1.5/a.mp4", {}),
            ("https://nas.home/a.mp4", {"nas.home": ["192.168.1.5"]}),
        ):
            with self.subTest(url):
                self.assertEqual(self.follow(url, {}, names), url)
                self.assertEqual(self.asked, [])

    def test_no_site_can_point_into_a_private_network(self) -> None:
        for address in NOT_PUBLIC[:-2]:
            with self.subTest(address):
                self.refuses(SHARE, {SHARE: "https://inside.test/"}, {"inside.test": [address]})
                self.assertEqual([url for url, _ in self.asked], [SHARE])

    def test_one_private_address_among_public_ones_is_enough(self) -> None:
        self.refuses(SHARE, {SHARE: "https://inside.test/"}, {"inside.test": [PUBLIC, "10.0.0.1"]})

    def test_a_later_hop_is_checked_like_the_first(self) -> None:
        hops = {SHARE: "https://a.test/", "https://a.test/": "https://b.test/", "https://b.test/": "http://inside.test/admin"}
        self.refuses(SHARE, hops, {"inside.test": ["169.254.169.254"]})

    def test_a_page_yt_dlp_knows_is_checked_too(self) -> None:
        self.refuses(SHARE, {SHARE: PAGE}, {"video.test": ["127.0.0.1"]})

    def test_only_web_pages_can_be_led_to(self) -> None:
        for target in ("file:///etc/passwd", "ftp://a.test/", "gopher://a.test/", "javascript:alert(1)", "data:text/html,x", "content://a/b", "intent://a#Intent;end", "https://me:secret@video.test/", "https://video.test:99999/"):
            with self.subTest(target):
                self.refuses(SHARE, {SHARE: target})

    def test_a_link_that_is_no_web_link_is_refused(self) -> None:
        for url in ("file:///etc/passwd", "gopher://a.test/", "javascript:alert(1)", "ytsearch:cats", "", "https://", "https://a.test\\@127.0.0.1/", "https://a.test/\r\nHost: b.test", "https://me:secret@a.test/", "https://a.test:port/", "https:///x"):
            with self.subTest(url):
                self.refuses(url, {})

    def test_an_endless_chain_is_cut(self) -> None:
        hops = {f"https://loop.test/{n}": f"https://loop.test/{n + 1}" for n in range(100)}
        self.refuses("https://loop.test/0", hops)
        self.assertEqual(len(self.asked), links.MAX_HOPS)

    def test_a_page_that_leads_back_to_itself_is_left_to_yt_dlp(self) -> None:
        # Such a page waits for a cookie, which only yt-dlp keeps.
        self.assertEqual(self.follow(SHARE, {SHARE: "/x", "https://short.test/x": SHARE}), SHARE)
        self.assertEqual(len(self.asked), 2)

    def test_a_slow_chain_is_left_to_yt_dlp(self) -> None:
        clock = iter(range(0, 1000, 7))
        hops = {f"https://slow.test/{n}": f"https://slow.test/{n + 1}" for n in range(8)}
        seconds: list[float] = []

        def ask(url: str, _addresses: list[str], timeout: float) -> str:
            seconds.append(timeout)
            return hops[url]

        url = "https://slow.test/0"
        self.assertEqual(links.follow(url, lambda _url: False, ask=ask, look_up=lambda _host: [PUBLIC], clock=lambda: next(clock)), url)
        self.assertEqual(seconds, [6, 1])

    def test_plain_http_is_never_asked(self) -> None:
        self.assertEqual(self.follow("http://short.test/abc", {}), "http://short.test/abc")
        self.assertEqual(self.follow(SHARE, {SHARE: "http://video.test/other"}), SHARE)
        self.assertEqual(self.follow(SHARE, {SHARE: "http://video.test/watch/1"}, known=("http://video.test/watch/1",)), "http://video.test/watch/1")
        self.assertEqual([url for url, _ in self.asked], [SHARE])

    def test_the_connection_goes_to_the_addresses_that_were_checked(self) -> None:
        self.follow(SHARE, {SHARE: None}, {"short.test": [PUBLIC, "8.8.8.8"]})
        self.assertEqual(self.asked, [(SHARE, [PUBLIC, "8.8.8.8"])])

    def test_no_connection_leaves_the_link_to_yt_dlp(self) -> None:
        def fails(*_args: Any) -> Any:
            raise OSError("no route")

        self.assertEqual(links.follow(SHARE, lambda _url: False, ask=fails, look_up=lambda _host: [PUBLIC]), SHARE)
        self.assertEqual(links.follow(SHARE, lambda _url: False, ask=fails, look_up=fails), SHARE)

    def test_spaces_and_letters_in_a_target_are_encoded(self) -> None:
        known = ("https://video.test/w%20x/%E0%B4%85",)
        self.assertEqual(self.follow(SHARE, {SHARE: "https://video.test/w x/\u0d05"}, known=known), known[0])


class Asking(unittest.TestCase):
    """The request itself, against a server on this machine."""

    def setUp(self) -> None:
        seen = self.seen = []

        class Handler(http.server.BaseHTTPRequestHandler):
            def do_GET(self) -> None:
                seen.append((self.path, dict(self.headers)))
                self.send_response(302 if self.path.startswith("/go") else 200)
                self.send_header("Location", "https://video.test/watch/1")
                self.end_headers()

            def log_message(self, *_args: Any) -> None:
                pass

        self.server = http.server.HTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def test_it_connects_to_the_given_address_and_names_the_host(self) -> None:
        context = mock.Mock()
        context.wrap_socket.side_effect = lambda sock, server_hostname: self.names.append(server_hostname) or sock
        self.names: list[str] = []
        port = self.server.server_address[1]
        with mock.patch.object(links.ssl, "create_default_context", lambda: context):
            # The name does not exist: only the address can have been used.
            self.assertEqual(links._ask(f"https://short.invalid:{port}/go?a=1", ["127.0.0.1"], 5), PAGE)
            self.assertIsNone(links._ask(f"https://short.invalid:{port}/stay", ["127.0.0.1"], 5))
        self.assertEqual(self.names, ["short.invalid"] * 2)
        path, headers = self.seen[0]
        self.assertEqual((path, headers["Host"]), ("/go?a=1", f"short.invalid:{port}"))
        self.assertNotIn("Cookie", headers)

    def test_a_certificate_is_asked_for(self) -> None:
        with self.assertRaises(OSError):
            links._ask(f"https://short.invalid:{self.server.server_address[1]}/go", ["127.0.0.1"], 5)


class EngineAnswer(unittest.TestCase):
    def setUp(self) -> None:
        def ie(key: str, prefix: str) -> Any:
            return types.SimpleNamespace(ie_key=lambda: key, suitable=lambda url: url.startswith(prefix))

        extractor = types.ModuleType("yt_dlp.extractor")
        extractor.gen_extractor_classes = lambda: [ie("Video", "https://video.test/"), ie("Generic", "")]  # type: ignore[attr-defined]
        patcher = mock.patch.dict(sys.modules, {"yt_dlp": types.ModuleType("yt_dlp"), "yt_dlp.extractor": extractor})
        patcher.start()
        self.addCleanup(patcher.stop)

    def resolve(self, url: str, target: str | None = None, addresses: list[str] | None = None) -> dict[str, Any]:
        with mock.patch.object(links, "_ask", lambda *_args: target), mock.patch.object(links, "_look_up", lambda _host: addresses or [PUBLIC]):
            return json.loads(engine.resolve_link(url))

    def test_the_answer_names_the_page(self) -> None:
        self.assertEqual(self.resolve(SHARE, PAGE), {"ok": True, "url": PAGE})
        self.assertEqual(self.resolve(PAGE), {"ok": True, "url": PAGE})
        self.assertEqual(self.resolve(SHARE), {"ok": True, "url": SHARE})

    def test_only_youtube_itself_is_read_as_youtube(self) -> None:
        asked: list[str] = []

        def read(_opts: Any, url: str) -> Any:
            asked.append(url)
            raise RuntimeError("stop")

        with mock.patch.object(engine, "_read_link", read):
            for host in ("notyoutube.com", "youtube.com.evil.test", "music.youtube.com"):
                engine.probe(f"https://{host}/watch?v=1&list=abc", playlist_mode="playlist")
        self.assertEqual(asked, ["https://notyoutube.com/watch?v=1&list=abc", "https://youtube.com.evil.test/watch?v=1&list=abc", "https://www.youtube.com/playlist?list=abc"])

    def test_a_refusal_says_why_without_the_address(self) -> None:
        with mock.patch.object(links, "_look_up", lambda host: ["10.0.0.7"] if host == "inside.test" else [PUBLIC]), mock.patch.object(links, "_ask", lambda *_args: "https://inside.test/"):
            answer = json.loads(engine.resolve_link(SHARE))
        self.assertEqual((answer["ok"], answer["code"]), (False, "blocked_link"))
        self.assertIn("private network", answer["message"])
        self.assertNotIn("10.0.0.7", answer["message"])


if __name__ == "__main__":
    unittest.main()
