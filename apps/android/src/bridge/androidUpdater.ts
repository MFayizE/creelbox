import type {AppApi} from '@shared/api.js'
import {RELEASES_URL} from '@shared/constants.js'
import type {UpdateAvailablePayload, UpdateInstallResult} from '@shared/types.js'
import type {UpdateCheckStatus, UpdateProgressPayload} from '@shared/updaterTypes.js'
import {CreelboxEngine} from './androidEnginePlugin.js'

const GITHUB_LATEST_RELEASE_API = 'https://api.github.com/repos/MFayizE/creelbox/releases/latest'

function parseSemver(raw: string): [number, number, number] {
	const cleaned = raw.trim().replace(/^v/i, '').split('-')[0] ?? '0.0.0'
	const parts = cleaned.split('.').map(n => Number.parseInt(n, 10))
	return [Number.isFinite(parts[0]) ? parts[0] : 0, Number.isFinite(parts[1]) ? parts[1] : 0, Number.isFinite(parts[2]) ? parts[2] : 0]
}

function isNewerVersion(candidate: string, current: string): boolean {
	const a = parseSemver(candidate)
	const b = parseSemver(current)
	for (let i = 0; i < 3; i += 1) {
		if (a[i] > b[i]) return true
		if (a[i] < b[i]) return false
	}
	return false
}

interface ReleaseAsset {
	name: string
	url: string
}

function parseReleaseAssets(raw: unknown): ReleaseAsset[] {
	if (!Array.isArray(raw)) return []
	const out: ReleaseAsset[] = []
	for (const entry of raw) {
		if (typeof entry !== 'object' || entry === null) continue
		const rec = entry as Record<string, unknown>
		if (typeof rec.name === 'string' && typeof rec.browser_download_url === 'string') {
			out.push({name: rec.name, url: rec.browser_download_url})
		}
	}
	return out
}

export function pickApkAsset(assets: readonly ReleaseAsset[], abi: string): ReleaseAsset | null {
	const apks = assets.filter(asset => asset.name.toLowerCase().endsWith('.apk'))
	if (apks.length === 0) return null
	const abiLower = abi.toLowerCase()
	return apks.find(a => a.name.toLowerCase().includes(abiLower)) ?? apks.find(a => a.name.toLowerCase().includes('universal')) ?? null
}

async function deviceAbi(): Promise<string> {
	try {
		return (await CreelboxEngine.getDeviceAbi()).abi
	} catch {
		return 'arm64-v8a'
	}
}

export function createNativeAndroidUpdater(currentVersion: string): AppApi['updater'] {
	let status: UpdateCheckStatus = {kind: 'idle'}
	let latestApkUrl: string | null = null
	let latestReleaseUrl: string = RELEASES_URL

	const availableListeners = new Set<(info: UpdateAvailablePayload) => void>()
	const progressListeners = new Set<(progress: UpdateProgressPayload) => void>()
	const statusListeners = new Set<(next: UpdateCheckStatus) => void>()

	const setStatus = (next: UpdateCheckStatus): UpdateCheckStatus => {
		status = next
		for (const listener of statusListeners) listener(next)
		return next
	}

	void CreelboxEngine.addListener('updateProgress', progress => {
		for (const listener of progressListeners) listener(progress)
	})

	return {
		getState: () => Promise.resolve(status),
		check: async () => {
			setStatus({kind: 'checking'})
			try {
				const [res, abi] = await Promise.all([fetch(GITHUB_LATEST_RELEASE_API, {headers: {Accept: 'application/vnd.github+json'}}), deviceAbi()])
				if (!res.ok) {
					return setStatus({kind: 'error', message: `GitHub Releases returned HTTP ${res.status}`})
				}
				const json: unknown = await res.json()
				if (typeof json !== 'object' || json === null) {
					return setStatus({kind: 'error', message: 'Unexpected release payload'})
				}
				const rec = json as Record<string, unknown>
				const tagName = typeof rec.tag_name === 'string' ? rec.tag_name : ''
				const version = tagName.replace(/^v/i, '')
				latestReleaseUrl = typeof rec.html_url === 'string' ? rec.html_url : `${RELEASES_URL}/tag/${tagName}`
				const assets = parseReleaseAssets(rec.assets)
				latestApkUrl = pickApkAsset(assets, abi)?.url ?? null

				if (!version || !isNewerVersion(version, currentVersion)) {
					return setStatus({kind: 'upToDate', checkedAt: Date.now()})
				}

				const info: UpdateAvailablePayload = {version, currentVersion, installChannel: 'direct', homebrewAvailable: false}
				for (const listener of availableListeners) listener(info)
				return setStatus({kind: 'available', info})
			} catch (error) {
				return setStatus({kind: 'error', message: error instanceof Error ? error.message : 'Update check failed'})
			}
		},
		install: async (): Promise<UpdateInstallResult> => {
			if (latestApkUrl) {
				const res = await CreelboxEngine.installApkFromUrl({url: latestApkUrl})
				if (res.ok) return {ok: true}
				return {ok: false, error: res.message ?? 'Could not install the new version. Try again.'}
			}
			window.open(latestReleaseUrl, '_blank', 'noopener,noreferrer')
			return {ok: true}
		},
		onUpdateAvailable: listener => {
			availableListeners.add(listener)
			return () => {
				availableListeners.delete(listener)
			}
		},
		onProgress: listener => {
			progressListeners.add(listener)
			return () => {
				progressListeners.delete(listener)
			}
		},
		onStatusChanged: listener => {
			statusListeners.add(listener)
			return () => {
				statusListeners.delete(listener)
			}
		}
	}
}
