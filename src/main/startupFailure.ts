export interface StartupFailureDeps {
	logPath: string
	logError: (message: string, error: unknown) => void
	showErrorBox: (title: string, content: string) => void
	exit: (code: number) => void
}

/**
 * Handles a fatal startup error before the main window is usable:
 * logs the error, informs the user with the log path (no private data),
 * and exits with code 1 so the single-instance lock is released.
 */
export function reportStartupFailure(error: unknown, deps: StartupFailureDeps): void {
	deps.logError('Fatal startup error', error)
	try {
		deps.showErrorBox('Creelbox failed to start', `Creelbox could not finish starting up.\n\nDetails were written to:\n${deps.logPath}\n\nPlease try launching Creelbox again.`)
	} catch {
		// If showing the dialog itself fails, still exit cleanly to release the lock.
	}
	deps.exit(1)
}
