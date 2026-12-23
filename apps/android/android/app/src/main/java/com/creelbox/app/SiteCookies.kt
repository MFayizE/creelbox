package com.creelbox.app

/**
 * Which cookies yt-dlp gets for a link: those of the link's own site and no other's. Either the imported file has
 * some for that site, or the site's sign-in in Explore is used; never both, which could mix two accounts.
 */
object SiteCookies {
    // Explore's Google and YouTube cookies are never used: Google forbids signing in from an app's browser.
    private val GOOGLE_NAMES = listOf("youtube.com", "youtu.be", "youtube-nocookie.com", "google.com")
    private val GOOGLE_COUNTRY = Regex("""(?:^|\.)google\.(?:(?:co|com)\.)?[a-z]{2}$""")

    /** Sites that go by several names. A link under one name can need the sign-in of another. */
    private val SAME_SITE = listOf(
        listOf("youtube.com", "youtu.be", "youtube-nocookie.com"),
        listOf("x.com", "twitter.com"),
        listOf("facebook.com", "fb.com", "fb.watch"),
        listOf("reddit.com", "redd.it"),
        listOf("bilibili.com", "b23.tv")
    )

    private const val HEADER = "# Netscape HTTP Cookie File"
    private const val HTTP_ONLY = "#HttpOnly_"
    private val WEB_LINK = Regex("""^(https?)://([^/?#\\@\s]+)(?:[/?#]\S*)?$""", RegexOption.IGNORE_CASE)
    private val ADDRESS = Regex("""[\d.]+|\[.*""")

    private data class Cookie(val domain: String, val path: String, val secure: String, val expires: Long, val name: String, val value: String, val httpOnly: Boolean = false) {
        // A leading dot is how the file says that subdomains get it too; yt-dlp refuses a file where the two differ.
        override fun toString() =
            listOf((if (httpOnly) HTTP_ONLY else "") + domain, if (domain.startsWith(".")) "TRUE" else "FALSE", path, secure, expires, name, value).joinToString("\t")
    }

    /**
     * The cookie file for one run, or null when the site has no cookies.
     * [readExplore] answers like CookieManager.getCookie: `a=1; b=2` for a page address.
     */
    fun forUrl(url: String, imported: String?, readExplore: (String) -> String?): String? {
        if (hasHiddenSigns(url)) return null
        val (scheme, authority) = WEB_LINK.find(url)?.destructured ?: return null
        val host = (if (authority.startsWith("[")) authority.substringBefore(']') + "]" else authority.substringBefore(':')).lowercase().trimEnd('.')
        if (host.isEmpty()) return null
        val names = namesOf(host)
        val cookies = imported?.let { fromFile(it, names) }?.takeIf { it.isNotEmpty() }
            ?: if (isGoogle(host)) emptyList() else fromExplore(scheme.lowercase(), host, names, readExplore)
        return if (cookies.isEmpty()) null else cookies.joinToString("\n", "$HEADER\n", "\n")
    }

    /** Whether a file has any cookie in it. One that has none is not a cookie file. */
    fun isReadable(text: String): Boolean = text.lineSequence().any { parse(it) != null }

    private fun isGoogle(host: String) = GOOGLE_NAMES.any { isWithin(host, it) } || GOOGLE_COUNTRY.containsMatchIn(host)

    private fun isWithin(host: String, site: String) = host == site || host.endsWith(".$site")

    private fun hasHiddenSigns(text: String) = text.any { it.isISOControl() }

    /** The host, the site it is a www or mobile page of, and that site's other names. */
    private fun namesOf(host: String): List<String> {
        if (ADDRESS.matches(host) || '.' !in host) return listOf(host)
        val bare = Regex("""^(?:www|m|mobile)\.(?=.+\.)""").replace(host, "")
        val family = SAME_SITE.firstOrNull { names -> names.any { isWithin(host, it) } }.orEmpty()
        return (listOf(host, bare) + family).distinct()
    }

    private fun fromFile(text: String, names: List<String>): List<Cookie> = text.lineSequence().mapNotNull(::parse).filter { cookie ->
        val domain = cookie.domain.removePrefix(".")
        names.any { isWithin(domain, it) || (cookie.domain.startsWith(".") && it.endsWith(cookie.domain)) }
    }.toList()

    private fun parse(line: String): Cookie? {
        val httpOnly = line.startsWith(HTTP_ONLY)
        if (line.startsWith("#") && !httpOnly) return null
        val fields = line.removePrefix(HTTP_ONLY).split('\t')
        if (fields.size != 7 || fields.any(::hasHiddenSigns)) return null
        val (domain, subdomains, path, secure, expires) = fields
        val name = fields[5]
        val host = domain.removePrefix(".")
        if (host.isEmpty() || host.any { it.isWhitespace() } || path.isBlank() || name.isBlank()) return null
        if (listOf(subdomains, secure).any { it != "TRUE" && it != "FALSE" }) return null
        val until = if (expires.isBlank()) 0.0 else expires.toDoubleOrNull()?.takeIf { it.isFinite() } ?: return null
        val scope = if (subdomains == "TRUE") ".$host" else host
        return Cookie(scope.lowercase(), path, secure, until.toLong().coerceAtLeast(0), name, fields[6], httpOnly)
    }

    /**
     * Android tells the cookies a page gets but not how far each reaches. One that a made-up subdomain gets too was set
     * for the whole domain; browsers accept none for a public ending such as co.uk. Any other stays with its host.
     */
    private fun fromExplore(scheme: String, host: String, names: List<String>, read: (String) -> String?): List<Cookie> {
        val secure = if (scheme == "https") "TRUE" else "FALSE"
        val seenBy = mutableMapOf<String, Set<Pair<String, String>>>()
        fun at(name: String) = seenBy.getOrPut(name) { pairs(read("$scheme://$name/")) }
        val hosts = if (names.size == 1 && (ADDRESS.matches(host) || '.' !in host)) names else names.flatMap { listOf(it, "www.${it.removePrefix("www.")}") }.distinct()
        return hosts.flatMap { from ->
            at(from).map { cookie ->
                val reach = if (hosts.size == 1) null else parents(from).firstOrNull { cookie in at("$SCOPE_CHECK.$it") }
                Cookie(reach?.let { ".$it" } ?: from, "/", secure, 0, cookie.first, cookie.second)
            }
        }.distinctBy { it.domain to it.name }
    }

    private const val SCOPE_CHECK = "creelbox-scope-check"

    /** The domains a host is in, the widest first: `b.com`, `a.b.com`. */
    private fun parents(host: String): List<String> {
        val labels = host.split('.')
        return (labels.size - 2 downTo 0).map { labels.drop(it).joinToString(".") }
    }

    private fun pairs(raw: String?): Set<Pair<String, String>> = raw.orEmpty().split(';').mapNotNull { part ->
        val at = part.indexOf('=')
        if (at <= 0 || hasHiddenSigns(part)) null else (part.substring(0, at).trim() to part.substring(at + 1).trim()).takeIf { it.first.isNotEmpty() }
    }.toSet()
}
