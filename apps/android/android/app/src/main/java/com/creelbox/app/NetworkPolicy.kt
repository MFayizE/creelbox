package com.creelbox.app

/** Shared connectivity rule used by native background monitoring to stop runs cleanly with partial files kept. */
internal object NetworkPolicy {
    fun shouldStopForNetwork(wifiOnly: Boolean, connected: Boolean, metered: Boolean): Boolean =
        !connected || (wifiOnly && metered)
}
