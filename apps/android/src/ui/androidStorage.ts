import {isWifiOnlyEnabled} from '../bridge/savePreferences.js'
import type {AndroidProfileSummary} from './PullScreen.js'
import {SEARCH_ENGINES} from './searchEngines.js'
import type {AndroidPrefsState} from './SettingsScreen.js'

export type ThemeMode = 'system' | 'light' | 'dark'

export const THEME_STORAGE_KEY = 'creelbox:android:theme:v1'
export const ACTIVE_PROFILE_KEY = 'creelbox:android:active-profile:v1'
export const PINNED_PROFILES_KEY = 'creelbox:android:pinned-profiles:v1'
export const PROFILES_STORAGE_KEY = 'creelbox:android:profiles:v1'
export const PREFS_STORAGE_KEY = 'creelbox:android:prefs:v1'
export const ONBOARDED_KEY = 'creelbox:android:onboarded:v1'
/** The link last taken from the clipboard by itself, so that a restart does not offer it again. */
export const LAST_CLIPBOARD_KEY = 'creelbox:android:last-clipboard:v1'
export const YOUTUBE_NOTICE_KEY = 'creelbox:android:youtube-notice-closed:v1'

export const DEFAULT_PROFILES: readonly AndroidProfileSummary[] = [
	{id: '1080p', name: 'Full HD 1080p', codec: 'MP4 · H.264', tier: '1080', res: 'Up to 1080p', opt: 'tv', subfolder: 'Full HD 1080p', icon: 'film'},
	{id: 'best', name: 'Best available', codec: 'AV1 · VP9', tier: 'best', res: 'Best quality', opt: 'best', subfolder: 'Best available', icon: 'film'},
	{id: '4k', name: '4K UHD 2160p', codec: 'AV1 · VP9', tier: '2160', res: 'Up to 4K', opt: 'best', subfolder: '4K UHD 2160p', icon: 'film'},
	{id: '720p', name: 'Balanced 720p', codec: 'MP4 · H.264', tier: '720', res: 'Up to 720p', opt: 'tv', subfolder: 'Balanced 720p', icon: 'sliders'},
	{id: '480p', name: 'Data saver 480p', codec: 'MP4 · H.264', tier: '480', res: 'Up to 480p', opt: 'tv', subfolder: 'Data saver 480p', icon: 'scissors'},
	{id: 'audio', name: 'Audio only', codec: 'M4A · Opus', tier: 'audio', res: 'Audio only', opt: 'best', subfolder: 'Audio only', icon: 'audio'}
]

export const RES_TO_TIER: Record<string, string> = {'Best quality': 'best', 'Up to 4K': '2160', 'Up to 1080p': '1080', 'Up to 720p': '720', 'Up to 480p': '480', 'Audio only': 'audio'}

export function readStoredText(key: string): string {
	try {
		return window.localStorage.getItem(key) ?? ''
	} catch {
		return ''
	}
}

/** True as well if it cannot be read: the welcome page would come back at every start. */
export function isOnboarded(): boolean {
	try {
		return window.localStorage.getItem(ONBOARDED_KEY) === 'true'
	} catch {
		return true
	}
}

export function storeText(key: string, value: string): void {
	try {
		window.localStorage.setItem(key, value)
	} catch {
		// Only a convenience is lost.
	}
}

export function readStoredProfiles(): AndroidProfileSummary[] {
	try {
		const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY)
		if (raw) {
			const parsed: unknown = JSON.parse(raw)
			if (Array.isArray(parsed) && parsed.length > 0) return parsed as AndroidProfileSummary[]
		}
	} catch {
		// ignore
	}
	return [...DEFAULT_PROFILES]
}

/** Never a profile that is hidden or gone: it would take a place that nobody sees. */
export function readStoredPins(profiles: readonly AndroidProfileSummary[]): string[] {
	let pins = ['1080p', 'best', '720p', 'audio']
	try {
		const parsed: unknown = JSON.parse(readStoredText(PINNED_PROFILES_KEY) || 'null')
		if (Array.isArray(parsed)) pins = parsed.filter((id): id is string => typeof id === 'string')
	} catch {
		// ignore
	}
	return pins.filter(id => profiles.some(profile => profile.id === id && !profile.hidden))
}

export function readStoredPrefs(): AndroidPrefsState {
	let stored: Record<string, unknown> = {}
	try {
		const parsed: unknown = JSON.parse(window.localStorage.getItem(PREFS_STORAGE_KEY) ?? '{}')
		if (typeof parsed === 'object' && parsed !== null) stored = parsed as Record<string, unknown>
	} catch {
		// ignore
	}
	// The queue reads `wifiOnly` by itself, so that it is stored in one place only.
	return {wifiOnly: isWifiOnlyEnabled(), showExplore: stored.showExplore !== false, searchEngine: SEARCH_ENGINES.find(engine => engine === stored.searchEngine) ?? 'DuckDuckGo'}
}

export function readStoredTheme(): ThemeMode {
	try {
		const raw = window.localStorage.getItem(THEME_STORAGE_KEY)
		if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
	} catch {
		// ignore
	}
	return 'dark'
}

export function applyThemeToDocument(mode: ThemeMode): 'light' | 'dark' {
	const resolved: 'light' | 'dark' = mode === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode
	document.documentElement.dataset.theme = resolved
	document.documentElement.classList.toggle('dark', resolved === 'dark')
	return resolved
}
