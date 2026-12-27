package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** What another app may hand over. The page takes the creelbox link apart (incomingLinks.ts), so there is one parser. */
class IncomingLinksTest {
    @Test
    fun `a creelbox link is passed on whole`() {
        val link = "creelbox://open?url=https%3A%2F%2Fsite.com%2Fv"
        assertEquals(link, IncomingLinks.opened(" $link "))
        assertEquals("CREELBOX://Open?url=x", IncomingLinks.opened("CREELBOX://Open?url=x"))
    }

    @Test
    fun `no other link can open the app this way`() {
        for (link in listOf("file:///etc/passwd", "javascript:alert(1)", "content://a/b", "intent://a#Intent;end", "https://site.com/", "creelbox:open", "creelboxx://open", "", "  ", null)) {
            assertNull(link, IncomingLinks.opened(link))
        }
    }

    @Test
    fun `a link of any size or with hidden characters stops here`() {
        assertNull(IncomingLinks.opened("creelbox://open?url=" + "a".repeat(IncomingLinks.MAX_LINK)))
        for (sign in listOf("\n", "\r", "\t", "\u0000", "\u001b", "\u007f", "\u0085")) {
            assertNull(IncomingLinks.opened("creelbox://open?url=a${sign}b"))
        }
    }

    @Test
    fun `the link is found in shared text`() {
        assertEquals("https://site.com/v?a=1", IncomingLinks.shared("Look at this!\nhttps://site.com/v?a=1\nfrom me"))
        assertEquals("HTTPS://site.com/v", IncomingLinks.shared("HTTPS://site.com/v"))
    }

    @Test
    fun `shared text without a usable link is ignored`() {
        for (text in listOf(null, "", "just words", "file:///etc/passwd", "javascript:alert(1)", "https://" + "a".repeat(IncomingLinks.MAX_LINK), "https://site.com/\u0000x")) {
            assertNull(text?.take(40), IncomingLinks.shared(text))
        }
        assertNull("only the start of a huge text is read", IncomingLinks.shared(" ".repeat(IncomingLinks.MAX_TEXT) + "https://site.com/v"))
    }

    @Test
    fun `links that come before the page listens all wait, the newest few of a flood`() {
        val inbox = LinkInbox<String>(max = 3)
        listOf("a", "b", "a").forEach(inbox::add)
        assertEquals(listOf("b", "a"), inbox.takeAll())
        assertEquals(emptyList<String>(), inbox.takeAll())
        (1..50).forEach { inbox.add("$it") }
        assertEquals(listOf("48", "49", "50"), inbox.takeAll())
    }
}
