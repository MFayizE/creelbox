package com.creelbox.app

/** Runs the final Android save stages in strict order and skips staging cleanup if saving media fails. */
internal object FinishOrder {
    fun run(
        saveMedia: () -> Unit,
        saveSubtitles: () -> Unit,
        cleanupStaging: () -> Unit
    ) {
        saveMedia()
        saveSubtitles()
        cleanupStaging()
    }
}
