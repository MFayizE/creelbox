import {isDailyCheckDue, noteDailyCheck} from './dailyCheck.js'
import {messageOf} from './errorClassification.js'

/** Where the update of the app stands. Nothing is loaded before the user asks. */
export type AppUpdate =
	| {kind: 'idle'}
	| {kind: 'checking'}
	| {kind: 'upToDate'}
	/** `declined`: the user wants to hear no more of this version. `message`: why it is not installed yet. */
	| {kind: 'available'; version: string; declined: boolean; message?: string}
	/** `percent` is null until the size is known. */
	| {kind: 'loading'; version: string; percent: number | null}
	| {kind: 'failed'; message: string}

const CHECKED_AT_KEY = 'creelbox:android:app-checked-at:v1'
const DECLINED_KEY = 'creelbox:android:app-update-declined:v1'

let state: AppUpdate = {kind: 'idle'}
const listeners = new Set<() => void>()

function set(next: AppUpdate): AppUpdate {
	state = next
	for (const listener of listeners) listener()
	return next
}

export const appUpdate = (): AppUpdate => state

export function onAppUpdate(listener: () => void): () => void {
	listeners.add(listener)
	return () => void listeners.delete(listener)
}

async function look(): Promise<AppUpdate> {
	const found = await window.appApi.updater.check()
	if (found.kind === 'available') return {kind: 'available', version: found.info.version, declined: window.localStorage.getItem(DECLINED_KEY) === found.info.version}
	return found.kind === 'error' ? {kind: 'failed', message: found.message} : {kind: 'upToDate'}
}

export async function checkAppUpdate(): Promise<void> {
	set({kind: 'checking'})
	set(await look())
}

/** Loads the new version and opens Android's installer. */
export async function installAppUpdate(version: string): Promise<void> {
	if (state.kind === 'loading') return
	set({kind: 'loading', version, percent: null})
	const stop = window.appApi.updater.onProgress(({percent}) => {
		if (percent > 0) set({kind: 'loading', version, percent: Math.min(100, Math.round(percent))})
	})
	let message: string | undefined
	try {
		const done = await window.appApi.updater.install()
		if (!done.ok) message = done.error
	} catch (error) {
		message = messageOf(error)
	} finally {
		stop()
	}
	// The installer can be left without installing, so the button stays.
	set({kind: 'available', version, declined: false, message})
}

export function declineAppUpdate(version: string): void {
	window.localStorage.setItem(DECLINED_KEY, version)
	set({kind: 'available', version, declined: true})
}

/** Looks for a new version once a day. A failure is nobody's business: the user did not ask. */
export async function findAppUpdateDaily(): Promise<void> {
	try {
		if (state.kind !== 'idle' || !(await isDailyCheckDue(CHECKED_AT_KEY))) return
		const found = await look()
		if (found.kind === 'failed') return
		noteDailyCheck(CHECKED_AT_KEY)
		if (appUpdate().kind === 'idle') set(found)
	} catch {
		// The next start tries again.
	}
}
