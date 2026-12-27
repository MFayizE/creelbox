package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import java.io.File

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

    /** The queue, the settings and the profiles are stored under the app's own origin. */
    @Test
    fun signOutNeverClearsTheAppsOwnOriginInASharedStore() {
        val stored = listOf("https://localhost/", "https://m.youtube.com/", "https://localhost", "https://LOCALHOST:443", "https://localhost.evil.test/", "http://localhost/")
        assertEquals(
            listOf("https://m.youtube.com/", "https://localhost.evil.test/", "http://localhost/"),
            ExploreProfile.foreignOrigins(stored, appUrl = "https://localhost")
        )
        assertEquals("without a known origin of its own nothing goes", emptyList<String>(), ExploreProfile.foreignOrigins(stored, appUrl = ""))
    }

    @Test
    fun onlyAStoreOfItsOwnIsClearedWhole() {
        val clearing = File("src/main/java/com/creelbox/app").walk().filter { it.extension == "kt" && it.readText().contains(".deleteAllData()") }.map { it.name }.toList()
        assertEquals(listOf("ExploreProfile.kt"), clearing)
    }
}
