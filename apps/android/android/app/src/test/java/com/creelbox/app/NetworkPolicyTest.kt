package com.creelbox.app

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class NetworkPolicyTest {
    @Test
    fun `stops active download when offline (M-081, M-257)`() {
        assertTrue(NetworkPolicy.shouldStopForNetwork(wifiOnly = false, connected = false, metered = false))
        assertTrue(NetworkPolicy.shouldStopForNetwork(wifiOnly = true, connected = false, metered = false))
    }

    @Test
    fun `stops active download on metered network only when wifiOnly is enabled (M-081)`() {
        assertTrue(NetworkPolicy.shouldStopForNetwork(wifiOnly = true, connected = true, metered = true))
        assertFalse(NetworkPolicy.shouldStopForNetwork(wifiOnly = false, connected = true, metered = true))
        assertFalse(NetworkPolicy.shouldStopForNetwork(wifiOnly = true, connected = true, metered = false))
        assertFalse(NetworkPolicy.shouldStopForNetwork(wifiOnly = false, connected = true, metered = false))
    }
}
