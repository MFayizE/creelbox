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

const innerBackSteps: BackStep[] = []

/** Registers a step inside the open screen, such as the pages of Settings. Returns an unregister callback. */
export function registerInnerBackStep(step: BackStep): () => void {
	innerBackSteps.push(step)
	return () => {
		innerBackSteps.splice(innerBackSteps.indexOf(step), 1)
	}
}

/** Goes back inside the screen that was opened last. False when that has to close. */
export function runInnerBackStep(): boolean {
	return innerBackSteps.at(-1)?.() ?? false
}

/** Sends Escape. False when nothing took it. */
function escape(): boolean {
	return !document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}))
}

/** Dispatches the Android Back button through dialogs first, then the mounted app handler. */
export function invokeAndroidBackHandler(onHandled?: () => void): boolean {
	const handled = runBackChain([
		// 1. Open dialog / bottom sheet / alertdialog closes first via Escape. The welcome page takes none: Back leaves the app there.
		() => document.querySelector('[role="dialog"], [role="alertdialog"]') !== null && escape(),
		// 2. Settings overlay -> Explore history -> non-root tab -> minimize (returns false).
		() => {
			if (activeAppBackHandler) return activeAppBackHandler()
			return document.querySelector('.cb-settings-overlay') !== null && escape()
		}
	])
	if (handled) onHandled?.()
	return handled
}
