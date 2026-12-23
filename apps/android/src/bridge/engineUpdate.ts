import {CreelboxEngine, type NativeWarmUpResult} from './androidEnginePlugin.js'
import {messageOf} from './errorClassification.js'

/** Where the update of yt-dlp stands. A new version is used from the next start of the app on, never before. */
export type EngineUpdate = {kind: 'idle'} | {kind: 'checking'} | {kind: 'upToDate'} | {kind: 'available'; version: string; message?: string} | {kind: 'installing'; version: string} | {kind: 'installed'; version: string; message?: string} | {kind: 'failed'; message: string}

const CHECKED_AT_KEY = 'creelbox:android:engine-checked-at:v1'
const DAY_MS = 24 * 60 * 60 * 1000

let state: EngineUpdate = {kind: 'idle'}
const listeners = new Set<() => void>()

function set(next: EngineUpdate): EngineUpdate {
	state = next
	for (const listener of listeners) listener()
	return next
}

export const engineUpdate = (): EngineUpdate => state

export function onEngineUpdate(listener: () => void): () => void {
	listeners.add(listener)
	return () => void listeners.delete(listener)
}

/** An update that was installed before this page was loaded still waits for the restart. */
export function noteEngineStart({pendingVersion}: NativeWarmUpResult): void {
	if (pendingVersion) set({kind: 'installed', version: pendingVersion})
}

export async function checkEngineUpdate(): Promise<EngineUpdate> {
	set({kind: 'checking'})
	try {
		const found = await CreelboxEngine.checkYtDlp()
		if (!found.ok) return set({kind: 'failed', message: found.message ?? 'Could not check for a yt-dlp update'})
		return set(found.available && found.version ? {kind: 'available', version: found.version} : {kind: 'upToDate'})
	} catch (error) {
		return set({kind: 'failed', message: messageOf(error)})
	}
}

export async function installEngineUpdate(version: string): Promise<void> {
	set({kind: 'installing', version})
	try {
		const done = await CreelboxEngine.updateYtDlp()
		if (!done.ok) set({kind: 'available', version, message: done.message ?? 'Could not update yt-dlp'})
		else set(done.restartRequired ? {kind: 'installed', version: done.version ?? version} : {kind: 'upToDate'})
	} catch (error) {
		set({kind: 'available', version, message: messageOf(error)})
	}
}

export async function restartForEngineUpdate(version: string): Promise<void> {
	try {
		const {ok, message} = await CreelboxEngine.restartApp()
		if (!ok) set({kind: 'installed', version, message})
	} catch (error) {
		set({kind: 'installed', version, message: messageOf(error)})
	}
}

/** Looks for an update once a day, not on mobile data. Gives the version to tell the user about, and installs nothing. */
export async function findEngineUpdateDaily(): Promise<string | null> {
	try {
		if (state.kind !== 'idle') return null
		const age = Date.now() - Number(window.localStorage.getItem(CHECKED_AT_KEY))
		// A clock that was set back must not stop the checks.
		if (age >= 0 && age < DAY_MS) return null
		const {connected, metered} = await CreelboxEngine.getNetworkInfo()
		if (!connected || metered) return null
		const found = await CreelboxEngine.checkYtDlp()
		if (!found.ok) return null
		window.localStorage.setItem(CHECKED_AT_KEY, String(Date.now()))
		if (!found.available || !found.version || found.failedBefore || engineUpdate().kind !== 'idle') return null
		set({kind: 'available', version: found.version})
		return found.version
	} catch {
		return null
	}
}
