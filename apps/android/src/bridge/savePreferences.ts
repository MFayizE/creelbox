const SAF_FOLDER_STORAGE_KEY = 'creelbox:android:saf-folder:v1'
const WIFI_ONLY_STORAGE_KEY = 'creelbox:android:wifi-only:v1'

export interface PersistedSafFolder {
	treeUri: string
	displayName: string
}

/** The folder files go to, as shown: inside the save folder, the profile can have one of its own. */
export function folderLabel(saveFolder: string, subfolder?: string): string {
	return subfolder ? `${saveFolder}/${subfolder}` : saveFolder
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

const wifiOnlyListeners = new Set<() => void>()

export function onWifiOnlyChange(listener: () => void): void {
	wifiOnlyListeners.add(listener)
}

export function setWifiOnly(enabled: boolean): void {
	if (enabled === isWifiOnlyEnabled()) return
	window.localStorage.setItem(WIFI_ONLY_STORAGE_KEY, String(enabled))
	for (const listener of wifiOnlyListeners) listener()
}

export function isWifiOnlyEnabled(): boolean {
	try {
		return window.localStorage.getItem(WIFI_ONLY_STORAGE_KEY) === 'true'
	} catch {
		return false
	}
}
