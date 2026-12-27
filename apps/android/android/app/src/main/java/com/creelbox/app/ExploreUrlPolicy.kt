package com.creelbox.app

/** Which addresses Explore opens, and which files it offers to pull. */
internal object ExploreUrlPolicy {
    // No URI parser: it refuses signs that browsers and many sites use as they are, such as `|` and `{`.
    private val WEB_ADDRESS = Regex("""^https?://[^/?#\\\s]+.*$""", setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL))
    private val PLAYLIST_TYPES = setOf("application/vnd.apple.mpegurl", "application/x-mpegurl", "application/dash+xml")
    // `bin` is what Android calls a file without a name or type of its own.
    private val MEDIA_ENDINGS = setOf(
        "mp4", "m4v", "mkv", "webm", "mov", "avi", "flv", "3gp", "ts", "mpg", "mpeg", "m3u8", "mpd",
        "mp3", "m4a", "aac", "ogg", "oga", "opus", "wav", "flac", "bin"
    )

    fun isAllowedScheme(rawUrl: String): Boolean = WEB_ADDRESS.matches(rawUrl.trim())

    fun canPullFile(url: String, fileName: String, mimeType: String?): Boolean {
        if (!isAllowedScheme(url)) return false
        val type = mimeType.orEmpty().lowercase()
        return type.startsWith("video/") || type.startsWith("audio/") || type in PLAYLIST_TYPES ||
            fileName.substringAfterLast('.', "").lowercase() in MEDIA_ENDINGS
    }
}
