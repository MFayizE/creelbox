package com.creelbox.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SaveFolderTest {
    private fun assertNames(vararg cases: Pair<String, String>) =
        cases.forEach { (profile, folder) -> assertEquals("for '$profile'", folder, SaveFolder.nameOf(profile)) }

    @Test
    fun `the folder is called like the profile`() =
        assertNames("Full HD 1080p" to "Full HD 1080p", "  Musik für Müller " to "Musik für Müller", "音楽 🎵" to "音楽 🎵", "a.b" to "a.b")

    @Test
    fun `a name never leads out of the Creelbox folder, or into a hidden one`() =
        assertNames(".." to "", "../../DCIM" to "_.._DCIM", "a/../b" to "a_.._b", "." to "", ".hidden" to "hidden", "/" to "_")

    @Test
    fun `what a memory card cannot store is replaced`() =
        assertNames("a:b*c?d\"e<f>g|h\\i" to "a_b_c_d_e_f_g_h_i", "a\nb\u0000c" to "a_b_c", "Best. " to "Best", "..." to "")

    @Test
    fun `a long name is cut between characters`() {
        val name = SaveFolder.nameOf("🎵".repeat(100))
        assertTrue(name.toByteArray().size <= 120)
        assertEquals("🎵".repeat(30), name)
    }

    @Test
    fun `without a profile files go into the Creelbox folder itself`() = assertNames("" to "", "   " to "")
}
