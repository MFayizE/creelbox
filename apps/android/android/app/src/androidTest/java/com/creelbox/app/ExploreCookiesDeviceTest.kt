package com.creelbox.app

import android.webkit.WebView
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.webkit.ProfileStore
import androidx.webkit.WebViewFeature
import org.json.JSONObject
import org.json.JSONTokener
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** WebView hands out a profile on the main thread only, while downloads and link checks run on their own threads. */
@RunWith(AndroidJUnit4::class)
class ExploreCookiesDeviceTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()

    @Before
    fun hasProfiles() {
        instrumentation.runOnMainSync { WebView(instrumentation.targetContext).destroy() }
        assertTrue(
            "This WebView has no profiles, so these tests would prove nothing",
            WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)
        )
    }

    @Test
    fun aDownloadThreadReadsTheSignInOfExplore() {
        instrumentation.runOnMainSync {
            ProfileStore.getInstance().getOrCreateProfile(ExploreProfile.NAME).cookieManager
                .setCookie("https://www.instagram.com/", "device_test=1; Domain=.instagram.com; Path=/; Secure")
        }
        val worker = Executors.newSingleThreadExecutor()
        try {
            val cookies = worker.submit<String?> {
                ExploreProfile.cookieManager().getCookie("https://www.instagram.com/")
            }.get(30, TimeUnit.SECONDS)
            assertEquals("device_test=1", cookies)
        } finally {
            worker.shutdownNow()
        }
    }

    /** Needs no network: the address does not exist, and the engine has to be the one that says so. */
    @Test
    fun aLinkCheckGetsAsFarAsTheSite() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            waitUntil("the app's page") { evaluate(scenario, "String(!!(window.Capacitor && window.Capacitor.nativePromise))") == "true" }
            evaluate(
                scenario,
                """
                window.__probe = null;
                window.Capacitor.nativePromise('CreelboxEngine', 'probe', {jobId: 'device-test', url: 'https://device-test.invalid/video'})
                    .then(value => { window.__probe = value.json }, error => { window.__probe = JSON.stringify({rejected: String(error && error.message || error)}) });
                """.trimIndent()
            )
            var answer = ""
            waitUntil("the answer to the link check", seconds = 90) {
                answer = evaluate(scenario, "window.__probe || ''")
                answer.isNotEmpty()
            }
            val result = JSONObject(answer)
            assertFalse(answer, result.has("rejected"))
            assertEquals(answer, "ytdlp", result.optString("code"))
            assertTrue(answer, result.optString("message").contains("Unable to download webpage"))
        }
    }

    private fun evaluate(scenario: ActivityScenario<MainActivity>, script: String): String {
        val done = CountDownLatch(1)
        var value = ""
        scenario.onActivity { activity ->
            activity.bridge.webView.evaluateJavascript(script) { raw ->
                value = (JSONTokener(raw).nextValue() as? String).orEmpty()
                done.countDown()
            }
        }
        assertTrue("The page did not answer", done.await(30, TimeUnit.SECONDS))
        return value
    }

    private fun waitUntil(what: String, seconds: Long = 60, isTrue: () -> Boolean) {
        val end = System.nanoTime() + TimeUnit.SECONDS.toNanos(seconds)
        while (!isTrue()) {
            assertTrue("Waited too long for $what", System.nanoTime() < end)
            Thread.sleep(250)
        }
    }
}
