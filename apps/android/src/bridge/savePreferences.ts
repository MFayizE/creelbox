const SAF_FOLDER_STORAGE_KEY = 'creelbox:android:saf-folder:v1'
const WIFI_ONLY_STORAGE_KEY = 'creelbox:android:wifi-only:v1'

export interface PersistedSafFolder {
	treeUri: string
	displayName: string
}

export function readPersistedSafFolder(): PersistedSafFolder | null {
	try {
		const raw = window.localStorage.getItem(SAF_FOLDER_STORAGE_KEY)
		if (!raw) return null
		const parsed: unknown = JSON.parse(raw)
		if (typeof parsed !== 'object' || parsed === null) return null
		const rec = parsed as Record<string, unknown>
		if (typeof rec.treeUri === 'string' && rec.treeUri.length > 0 && typeof rec.displayName === 'string') {
			return {treeUri: rec.treeUri, displayName: rec.displayName}
		}
		return null
	} catch {
		return null
	}
}

export function savePersistedSafFolder(folder: PersistedSafFolder | null): void {
	try {
		if (!folder) {
			window.localStorage.removeItem(SAF_FOLDER_STORAGE_KEY)
			return
		}
		window.localStorage.setItem(SAF_FOLDER_STORAGE_KEY, JSON.stringify(folder))
	} catch {
		// Ignore quota errors
	}
}

export function isWifiOnlyEnabled(): boolean {
	try {
		return window.localStorage.getItem(WIFI_ONLY_STORAGE_KEY) === 'true'
	} catch {
		return false
	}
}
