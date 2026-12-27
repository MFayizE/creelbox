package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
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

    @Test
    fun `an imported file is deleted, and only that one`() {
        val imported = folder.newFolder("cookies")
        val cleared = File(imported, "cookies.txt").apply { writeText("x") }
        val other = File(imported, "other.txt").apply { writeText("x") }
        assertTrue(CookieFiles.deleteImported(cleared.path, imported))
        assertFalse(cleared.exists())
        assertTrue(other.exists())
        assertTrue("it is gone already", CookieFiles.deleteImported(cleared.path, imported))
    }

    @Test
    fun `nothing outside the folder of imported files is deleted`() {
        val imported = folder.newFolder("cookies")
        val inside = File(imported, "deeper/cookies.txt").apply { parentFile!!.mkdirs(); writeText("x") }
        val other = File(folder.root, "other.txt").apply { writeText("x") }
        for (path in listOf(other.path, "${imported.path}/../other.txt", "../other.txt", inside.path, imported.path, folder.root.path, "")) {
            CookieFiles.deleteImported(path, imported)
            assertTrue(path, other.exists() && inside.exists())
        }
    }

    private val imports by lazy { File(folder.root, "cookies").apply { mkdirs() } }
    private val good = "# Netscape HTTP Cookie File\n.vimeo.com\tTRUE\t/\tTRUE\t0\tsession\tabc\n"
    private fun import(bytes: ByteArray) = CookieFiles.import(bytes.inputStream(), imports)

    @Test
    fun `an imported file replaces every one from before`() {
        File(imports, "old_cookies.txt").writeText("old sign-ins")
        val first = import(good.toByteArray())!!
        assertEquals(good, first.readText())
        val second = import(good.replace("abc", "def").toByteArray())!!
        assertEquals(listOf(second.name), imports.list()!!.toList())
        assertTrue(second.readText().contains("def"))
    }

    @Test
    fun `a file without cookies is refused, and the imported one stays`() {
        val kept = import(good.toByteArray())!!
        val picture = byteArrayOf(-119, 80, 78, 71, 13, 10, 26, 10) + ByteArray(4000) { it.toByte() }
        for (bad in listOf(picture, "hello".toByteArray(), ByteArray(0), good.toByteArray() + ByteArray(CookieFiles.MAX_IMPORT_BYTES))) {
            assertNull(import(bad))
            assertEquals(good, kept.readText())
            assertEquals(1, imports.list()!!.size)
        }
    }
}
