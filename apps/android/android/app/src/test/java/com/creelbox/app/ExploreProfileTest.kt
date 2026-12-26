package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ExploreProfileTest {
    @Test
    fun selectsDedicatedExploreProfileWhenMultiProfileIsSupported() {
        assertEquals("explore", ExploreProfile.selectProfileName(multiProfileSupported = true))
    }

    @Test
    fun fallsBackToDefaultProfileWhenMultiProfileIsUnsupported() {
        assertNull(ExploreProfile.selectProfileName(multiProfileSupported = false))
    }

    @Test
    fun resolvesProfileCookieManagerAndWebStorageWithFallback() {
        val isolatedCookies = ExploreProfile.resolveCookieManager(
            multiProfileSupported = true,
            profileCookieManager = { "explore-cookies" },
            defaultCookieManager = { "default-cookies" }
        )
        assertEquals("explore-cookies", isolatedCookies)

        val fallbackCookies = ExploreProfile.resolveCookieManager(
            multiProfileSupported = false,
            profileCookieManager = { "explore-cookies" },
            defaultCookieManager = { "default-cookies" }
        )
        assertEquals("default-cookies", fallbackCookies)

        val isolatedStorage = ExploreProfile.resolveWebStorage(
            multiProfileSupported = true,
            profileWebStorage = { "explore-storage" },
            defaultWebStorage = { "default-storage" }
        )
        assertEquals("explore-storage", isolatedStorage)

        val fallbackStorage = ExploreProfile.resolveWebStorage(
            multiProfileSupported = false,
            profileWebStorage = { "explore-storage" },
            defaultWebStorage = { "default-storage" }
        )
        assertEquals("default-storage", fallbackStorage)
    }
}
