package com.creelbox.app

/** What the notifications about ended downloads say. Plain Kotlin, so that a test can read it. */
internal class DownloadNotices {
    enum class Kind { SAVED, FAILED, WAITING }

    class Notice(val title: String, val text: String)

    private val titles = mutableMapOf<Kind, MutableList<String>>()

    /**
     * One notification of each kind, which counts on: a playlist must not ring for each of its videos.
     * [detail] says more about the last download, such as where its file is.
     */
    @Synchronized
    fun add(kind: Kind, title: String, detail: String): Notice {
        val all = titles.getOrPut(kind) { mutableListOf() }.apply { add(title) }
        val one = all.size == 1
        return when (kind) {
            Kind.SAVED -> if (one) Notice("Saved: $title", detail) else Notice("${all.size} downloads saved", title)
            Kind.FAILED ->
                if (one) Notice("Download failed: $title", "Open Creelbox to see why and to try again.")
                else Notice("${all.size} downloads failed", "Open Creelbox to see why and to try again.")
            Kind.WAITING -> Notice(detail, "Creelbox goes on with your downloads by itself.")
        }
    }

    /** The user is in the app and sees the list. */
    @Synchronized
    fun seen() = titles.clear()

    companion object {
        // What a run ends with when nothing went wrong with the download itself.
        private val STOPS = setOf(Halt.TIMEOUT.code, Halt.PAUSE.code, Halt.CANCEL.code, "multi_item")

        /** What to tell about a run that ended, or null: the user stopped it, or it has a notification of its own. */
        fun kindOf(ok: Boolean, code: String, stoppedForWifi: Boolean, connected: Boolean): Kind? = when {
            ok -> Kind.SAVED
            code == Halt.PAUSE.code && stoppedForWifi -> Kind.WAITING
            code in STOPS -> null
            // The page holds such a download until the connection is back.
            !connected -> Kind.WAITING
            else -> Kind.FAILED
        }
    }
}
