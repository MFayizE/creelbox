package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class CookieFilesTest {
    @get:Rule
    val folder = TemporaryFolder()

    private val dir by lazy { File(folder.root, "run-cookies") }
    private val files by lazy { CookieFiles(dir) }
    private fun left() = dir.list().orEmpty().size

    @Test
    fun `a run has a file of its own, and it is gone afterwards`() {
        val paths = files.use("one") { one ->
            files.use("two") { two ->
                assertEquals("one", File(one!!).readText())
                assertEquals("two", File(two!!).readText())
                listOf(one, two)
            }
        }
        assertNotEquals(paths[0], paths[1])
        assertEquals(0, left())
    }

    @Test
    fun `it is gone after a failure and after a stop`() {
        for (error in listOf(IllegalStateException("failed"), InterruptedException("stopped"), OutOfMemoryError())) {
            try {
                files.use("secret") { throw error }
                fail("must throw")
            } catch (e: Throwable) {
                assertEquals(error, e)
            }
            assertEquals(error.toString(), 0, left())
        }
    }

    @Test
    fun `without cookies there is no file`() {
        files.use(null) { assertNull(it) }
        assertEquals(0, left())
    }

    @Test
    fun `what a killed app left behind is cleared`() {
        files.write("secret")
        files.sweep()
        assertEquals(0, left())
    }

    @Test
    fun `only an imported file can be named`() {
        val imported = folder.newFolder("cookies")
        val good = File(imported, "cookies.txt").apply { writeText("x") }
        val other = File(folder.root, "settings.xml").apply { writeText("x") }
        assertEquals(good.canonicalFile, CookieFiles.imported(good.path, imported))
        for (path in listOf(other.path, "${imported.path}/../settings.xml", imported.path, "${imported.path}/missing.txt", "", "cookies.txt")) {
            assertNull(path, CookieFiles.imported(path, imported))
        }
        assertTrue(good.exists())
    }
}
