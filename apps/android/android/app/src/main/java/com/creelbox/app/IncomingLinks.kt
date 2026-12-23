package com.creelbox.app

/**
 * The gate for what other apps hand over: anyone can send an intent. It only decides what reaches the page, which
 * takes a creelbox link apart and checks the web link in it (incomingLinks.ts).
 */
object IncomingLinks {
    const val MAX_LINK = 8192
    const val MAX_TEXT = 64 * 1024
    private const val SCHEME = "creelbox://"
    private val WEB_LINK = Regex("""https?://\S+""", RegexOption.IGNORE_CASE)

    /** A link the app was opened with. */
    fun opened(data: String?): String? = data?.trim { it == ' ' }?.takeIf { it.startsWith(SCHEME, ignoreCase = true) && isPlain(it) }

    /** The first web link in shared text. */
    fun shared(text: String?): String? = WEB_LINK.find(text.orEmpty().take(MAX_TEXT))?.value?.takeIf(::isPlain)

    private fun isPlain(link: String) = link.length <= MAX_LINK && link.none { it.isISOControl() }
}
