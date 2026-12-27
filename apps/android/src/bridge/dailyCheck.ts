import {CreelboxEngine} from './androidEnginePlugin.js'

const DAY_MS = 24 * 60 * 60 * 1000

/** Whether something may look for an update by itself now: once a day, and not on mobile data. */
export async function isDailyCheckDue(checkedAtKey: string): Promise<boolean> {
	const age = Date.now() - Number(window.localStorage.getItem(checkedAtKey))
	// A clock that was set back must not stop the checks.
	if (age >= 0 && age < DAY_MS) return false
	const {connected, metered} = await CreelboxEngine.getNetworkInfo()
	return connected && !metered
}

/** Only after an answer: a check that failed is tried again at the next start. */
export function noteDailyCheck(checkedAtKey: string): void {
	window.localStorage.setItem(checkedAtKey, String(Date.now()))
}
