package com.creelbox.app

/** How many Explore pages stay in memory, and when the app may start its own page again. */
internal object LivePages {
    /** Each page takes 100 MB and more; a phone with 3 GB ends the app when there are many. */
    const val MAX = 4
    const val RESTART_PAUSE_MS = 10_000L

    /** The pages to put away: those used longest ago, never the one on screen. */
    fun toPutAway(lastUsed: Map<String, Int>, activeId: String, max: Int = MAX): List<String> =
        lastUsed.filterKeys { it != activeId }.entries.sortedBy { it.value }.map { it.key }
            .take((lastUsed.size - max).coerceAtLeast(0))

    /** A page that ends again right after its start would do so for ever. */
    fun mayRestart(lastRestartMs: Long?, nowMs: Long): Boolean =
        lastRestartMs == null || nowMs - lastRestartMs >= RESTART_PAUSE_MS
}
