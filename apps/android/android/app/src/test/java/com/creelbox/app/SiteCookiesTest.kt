package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SiteCookiesTest {
    /** Explore's cookies: domain (with a dot if subdomains get it too) to `name=value`. Answers as Android does, without domains. */
    private fun explore(vararg cookies: Pair<String, String>): (String) -> String? = { url ->
        val host = url.substringAfter("://").substringBefore('/')
        cookies.filter { (domain, _) -> host == domain.removePrefix(".") || (domain.startsWith(".") && host.endsWith(domain)) }
            .joinToString("; ") { it.second }.ifEmpty { null }
    }

    private fun lines(url: String, imported: String? = null, read: (String) -> String? = { null }) =
        SiteCookies.forUrl(url, imported, read)?.trim()?.lines()?.drop(1)?.map { it.replace('\t', ' ') }

    private val file = """
        # Netscape HTTP Cookie File
        .youtube.com	TRUE	/	TRUE	1900000000	SID	yt
        #HttpOnly_.instagram.com	TRUE	/	TRUE	1900000000	sessionid	ig
        i.instagram.com	FALSE	/api	TRUE	0	rur	api
        .notinstagram.com	TRUE	/	TRUE	0	sessionid	other
    """.trimIndent()

    @Test
    fun `an imported file gives a site only its own cookies`() {
        assertEquals(
            listOf("#HttpOnly_.instagram.com TRUE / TRUE 1900000000 sessionid ig", "i.instagram.com FALSE /api TRUE 0 rur api"),
            lines("https://www.instagram.com/reel/1/", file)
        )
        assertEquals(listOf(".youtube.com TRUE / TRUE 1900000000 SID yt"), lines("https://youtu.be/abc", file))
    }

    @Test
    fun `a site the imported file does not know keeps its Explore sign-in`() {
        val read = explore(".x.com" to "auth=1", ".instagram.com" to "sessionid=explore")
        assertEquals(listOf(".x.com TRUE / TRUE 0 auth 1"), lines("https://x.com/a/status/1", file, read))
        assertEquals("never two accounts at once", 2, lines("https://www.instagram.com/reel/1/", file, read)?.size)
    }

    @Test
    fun `a cookie goes only as far as its own site set it`() {
        val read = explore(".instagram.com" to "sessionid=a", "www.instagram.com" to "only=here", ".evil.com" to "b=2")
        assertEquals(
            listOf(".instagram.com TRUE / TRUE 0 sessionid a", "www.instagram.com FALSE / TRUE 0 only here"),
            lines("https://www.instagram.com/reel/1/", null, read)
        )
    }

    @Test
    fun `the other names of a site count as the site`() {
        val read = explore(".x.com" to "auth=1", "www.site.com" to "s=1")
        assertEquals(listOf(".x.com TRUE / TRUE 0 auth 1"), lines("https://twitter.com/a/status/1", null, read))
        assertEquals(listOf("www.site.com FALSE / TRUE 0 s 1"), lines("https://site.com/v", null, read))
        assertEquals(listOf("www.site.com FALSE / TRUE 0 s 1"), lines("https://m.site.com/v", null, read))
    }

    @Test
    fun `a site that only looks like another gets nothing of it`() {
        val read = explore(".instagram.com" to "a=1", ".google.com" to "g=1")
        for (host in listOf("notinstagram.com", "instagram.com.evil.com", "evil-instagram.com")) {
            assertNull(host, lines("https://$host/", null, read))
            assertTrue(host, lines("https://$host/", file, read).orEmpty().none { " ig" in it })
        }
    }

    @Test
    fun `the Google sign-in of Explore is never used`() {
        val all: (String) -> String? = { "SID=secret" }
        for (host in listOf("youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com", "google.com", "accounts.google.com", "google.de", "accounts.google.co.uk", "www.google.com.br", "YouTube.com", "youtube.com.")) {
            assertNull(host, lines("https://$host/x", null, all))
        }
    }

    @Test
    fun `sites that only end like Google are ordinary sites`() {
        for (host in listOf("notgoogle.com", "evil-youtube.com", "myyoutu.be", "google.xyz", "google.com.evil.com")) {
            assertEquals(host, listOf(".$host TRUE / TRUE 0 a 1"), lines("https://$host/", null, explore(".$host" to "a=1")))
        }
    }

    @Test
    fun `nothing in a cookie can write a line of its own`() {
        val bad = listOf("a=1\n.bank.com\tTRUE\t/\tTRUE\t0\tb\t2", "a\r=1", "a=1\t2", "a\u0000=1", "a=\u007f", "a=1\u0085", "=1", "novalue", "")
        for (cookie in bad) assertNull(cookie, lines("https://site.com/", null, explore(".site.com" to cookie)))
        assertEquals(listOf(".site.com TRUE / TRUE 0 good 1=2"), lines("https://site.com/", null, explore(".site.com" to "a=1\t2", ".site.com" to "good=1=2")))
    }

    @Test
    fun `lines of an imported file that are broken are left out`() {
        val broken = "# Netscape HTTP Cookie File\r\n.site.com\tTRUE\t/\tTRUE\tsoon\ta\t1\r\n.site.com\tTRUE\t/\n.site.com\tMAYBE\t/\tTRUE\t0\tb\t1\r\n.site.com\tTRUE\t/\tTRUE\t0\tc\t1\u0000\r\n.site.com\tTRUE\t/\tFALSE\t1.5\tok\t1\r\n"
        assertEquals(listOf(".site.com TRUE / FALSE 1 ok 1"), lines("https://site.com/", broken))
    }

    @Test
    fun `a cookie for one host only is written as one`() {
        val file = ".site.com\tFALSE\t/\tTRUE\t0\ta\t1\nwww.site.com\tFALSE\t/\tTRUE\t0\tb\t2\nsite.com\tTRUE\t/\tTRUE\t0\tc\t3"
        assertEquals(
            listOf("site.com FALSE / TRUE 0 a 1", "www.site.com FALSE / TRUE 0 b 2", ".site.com TRUE / TRUE 0 c 3"),
            lines("https://site.com/", file)
        )
    }

    @Test
    fun `a line with a field no cookie can have is left out`() {
        val bad = listOf(
            ".site.com\tTRUE\t/\tTRUE\tNaN\ta\t1", ".site.com\tTRUE\t/\tTRUE\tInfinity\ta\t1", ".site.com\tTRUE\t/\tTRUE\t-Infinity\ta\t1",
            ".\tTRUE\t/\tTRUE\t0\ta\t1", ".\tFALSE\t/\tTRUE\t0\ta\t1", "\tTRUE\t/\tTRUE\t0\ta\t1", "a b.site.com\tTRUE\t/\tTRUE\t0\ta\t1", ".site.com \tTRUE\t/\tTRUE\t0\ta\t1",
            ".site.com\tTRUE\t\tTRUE\t0\ta\t1", ".site.com\tTRUE\t \tTRUE\t0\ta\t1", ".site.com\tTRUE\t/\tTRUE\t0\t\t1", ".site.com\tTRUE\t/\tTRUE\t0\t \t1"
        )
        assertEquals("taken as cookies", emptyList<String>(), bad.filter(SiteCookies::isReadable))
        assertNull(lines("https://site.com/", bad.joinToString("\n")))
    }

    @Test
    fun `only web pages get cookies`() {
        val all: (String) -> String? = { "a=1" }
        for (url in listOf("file:///etc/passwd", "ftp://site.com/", "content://site.com/", "javascript:alert(1)", "https://", "", "not a link", "https://evil.com\\@site.com/", "https://site.com/\nx")) {
            assertNull(url, lines(url, file, all))
        }
    }

    @Test
    fun `a login in the link does not choose the site`() {
        assertNull(lines("https://site.com@evil.com/", null, explore(".site.com" to "a=1")))
    }

    @Test
    fun `a page without encryption gets only what was meant for it`() {
        val read: (String) -> String? = { url -> if (url.startsWith("https:")) "open=1; secret=2" else "open=1" }
        assertEquals(setOf("open"), lines("http://site.com/", null, read)?.map { it.split(' ')[5] }?.toSet())
    }

    @Test
    fun `an address without a name keeps its cookies to itself`() {
        val asked = mutableListOf<String>()
        assertEquals(listOf("192.168.1.5 FALSE / FALSE 0 a 1"), lines("http://192.168.1.5:8080/v", null) { asked += it; "a=1" })
        assertEquals(listOf("http://192.168.1.5/"), asked)
    }

    @Test
    fun `a file that is no cookie file is told apart from one without the site`() {
        assertTrue(SiteCookies.isReadable(file))
        for (text in listOf("""[{"name":"a"}]""", "", "hello")) assertTrue(text, !SiteCookies.isReadable(text))
    }
}
