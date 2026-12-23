package com.creelbox.app

/** The folder a profile saves to, inside the Creelbox folder or the one the user chose. */
internal object SaveFolder {
    // Android and memory cards allow 255 bytes. No folder needs that many.
    private const val MAX_BYTES = 120

    /** One folder name made of a profile's name, or "" for no folder of its own. Never a path. */
    fun nameOf(profile: String): String {
        val name = StringBuilder()
        var bytes = 0
        for (point in profile.trim().codePoints().toArray()) {
            val char = if (point < 0x20 || point == 0x7f || point.toChar() in "/\\:*?\"<>|" && point < 0x80) "_" else String(Character.toChars(point))
            bytes += char.toByteArray().size
            if (bytes > MAX_BYTES) break
            name.append(char)
        }
        // A dot in front hides a folder, and memory cards drop dots and spaces at the end.
        return name.trimStart('.', ' ').trimEnd('.', ' ').toString()
    }
}
