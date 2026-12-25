/** Ordered Back-button handler step: return `true` to consume Back, `false` to let the next step run. */
export type BackStep = () => boolean

let activeAppBackHandler: BackStep | null = null

/** Runs Back steps in strict order and stops at the first step that handles Back. */
export function runBackChain(steps: readonly BackStep[]): boolean {
	for (const step of steps) {
		if (step()) return true
	}
	return false
}

/** Registers the mounted app's Back handler (Settings -> Explore -> Tab). Returns an unregister callback. */
export function registerAndroidBackHandler(handler: BackStep): () => void {
	activeAppBackHandler = handler
	return () => {
		if (activeAppBackHandler === handler) {
			activeAppBackHandler = null
		}
	}
}

/** Dispatches the Android Back button through dialogs first, then the mounted app handler. */
export function invokeAndroidBackHandler(onHandled?: () => void): boolean {
	const handled = runBackChain([
		// 1. Open dialog / bottom sheet / alertdialog closes first via Escape.
		() => {
			const openDialog = document.querySelector('[role="dialog"], [role="alertdialog"]')
			if (!openDialog) return false
			document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}))
			return true
		},
		// 2. Settings overlay -> Explore history -> non-root tab -> minimize (returns false).
		() => {
			if (activeAppBackHandler) return activeAppBackHandler()
			const openSettings = document.querySelector('.cb-settings-overlay')
			if (!openSettings) return false
			document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}))
			return true
		}
	])
	if (handled) onHandled?.()
	return handled
}
