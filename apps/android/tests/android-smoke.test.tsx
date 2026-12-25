import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		warmUp: vi.fn().mockResolvedValue({ok: true, ytDlpVersion: '2026.03.17', pythonVersion: '3.11', overlayActive: false, downloadsDir: 'Downloads/Creelbox'}),
		getPendingResults: vi.fn().mockResolvedValue({activeRuns: [], results: []}),
		ackResult: vi.fn().mockResolvedValue(undefined),
		stopDownloadService: vi.fn().mockResolvedValue(undefined),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true}),
		hasCookieFile: vi.fn().mockResolvedValue({exists: false}),
		deleteCookieFile: vi.fn().mockResolvedValue({ok: true}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: true, metered: false, type: 'wifi'}),
		getDeviceAbi: vi.fn().mockResolvedValue({abi: 'arm64-v8a'}),
		getEngineVersion: vi.fn().mockResolvedValue({version: '2026.03.17', pythonVersion: '3.11'}),
		getTempCacheStats: vi.fn().mockResolvedValue({bytes: 1024 * 1024 * 12, mb: 12, files: 3}),
		clearTempCache: vi.fn().mockResolvedValue({clearedBytes: 1024 * 1024 * 12}),
		readClipboard: vi.fn().mockResolvedValue({text: ''}),
		probe: vi.fn().mockResolvedValue({json: JSON.stringify({ok: true, kind: 'video', title: 'Sample Video', thumbnail: '', duration: 120, formats: []})}),
		startDownload: vi.fn().mockResolvedValue({ok: true}),
		cancelJob: vi.fn().mockResolvedValue(undefined),
		setBounds: vi.fn().mockResolvedValue({ok: true}),
		hide: vi.fn().mockResolvedValue({ok: true}),
		navigate: vi.fn().mockResolvedValue({ok: true}),
		setAdBlock: vi.fn().mockResolvedValue({ok: true})
	})
}))

vi.mock('@capacitor/network', () => ({Network: {getStatus: vi.fn().mockResolvedValue({connected: true, connectionType: 'wifi'}), addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined), notification: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT', Medium: 'MEDIUM', Heavy: 'HEAVY'}, NotificationType: {Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR'}}))

vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {AndroidApp} from '../src/AndroidApp.js'
import {createNativeAndroidUpdater, pickApkAsset} from '../src/bridge/androidUpdater.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'
import {formatDuration, isLikelyPlaylistUrl, isMixedVideoAndPlaylistUrl, isPurePlaylistUrl, stripPlaylistParam} from '../src/ui/playlistUtils.js'

describe('Creelbox for Android smoke tests', () => {
	beforeEach(() => {
		localStorage.clear()
		localStorage.setItem('creelbox.android.onboarded.v1', '1')
		delete (window as {appApi?: unknown}).appApi
	})

	afterEach(() => {
		cleanup()
		vi.restoreAllMocks()
	})

	it('installs the complete window.appApi bridge and persists settings', async () => {
		installAndroidBridge()
		expect(window.appApi).toBeDefined()

		const settingsRes = await window.appApi.settings.get()
		expect(settingsRes.ok).toBe(true)

		const updateRes = await window.appApi.settings.update({common: {clipboardAutoDownload: true}})
		expect(updateRes.ok).toBe(true)
		if (updateRes.ok) {
			expect(updateRes.data.common.clipboardAutoDownload).toBe(true)
		}

		const queueRes = await window.appApi.queue.cmd.getSnapshot()
		expect(queueRes.ok).toBe(true)
		if (queueRes.ok) {
			expect(Array.isArray(queueRes.data.items)).toBe(true)
		}
	})

	it('matches ABI-specific APK assets and compares v* semver in androidUpdater (M-138)', async () => {
		const assets = [
			{name: 'Creelbox-android-x86_64.apk', url: 'https://github.com/MFayizE/creelbox/releases/download/v1.1.0/Creelbox-android-x86_64.apk'},
			{name: 'Creelbox-android-arm64-v8a.apk', url: 'https://github.com/MFayizE/creelbox/releases/download/v1.1.0/Creelbox-android-arm64-v8a.apk'},
			{name: 'Creelbox-android-universal.apk', url: 'https://github.com/MFayizE/creelbox/releases/download/v1.1.0/Creelbox-android-universal.apk'}
		]
		expect(pickApkAsset(assets, 'arm64-v8a')?.name).toBe('Creelbox-android-arm64-v8a.apk')
		expect(pickApkAsset(assets, 'x86_64')?.name).toBe('Creelbox-android-x86_64.apk')
		expect(pickApkAsset(assets, 'armeabi-v7a')?.name).toBe('Creelbox-android-universal.apk')
		expect(pickApkAsset([assets[0]!], 'arm64-v8a')).toBeNull()

		const fetchSpy = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(new Response(JSON.stringify({tag_name: 'v1.1.0', html_url: 'https://github.com/MFayizE/creelbox/releases/tag/v1.1.0', assets: assets.map(a => ({name: a.name, browser_download_url: a.url}))}), {status: 200, headers: {'Content-Type': 'application/json'}}))

		const updater = createNativeAndroidUpdater('1.0.0')
		const state = await updater.check()
		expect(fetchSpy).toHaveBeenCalledTimes(1)
		expect(state.kind).toBe('available')
		if (state.kind === 'available') {
			expect(state.info.version).toBe('1.1.0')
		}

		fetchSpy.mockResolvedValueOnce(new Response(JSON.stringify({tag_name: 'v1.0.0', html_url: 'https://github.com/MFayizE/creelbox/releases/tag/v1.0.0', assets: []}), {status: 200, headers: {'Content-Type': 'application/json'}}))
		const upToDate = await updater.check()
		expect(upToDate.kind).toBe('upToDate')
	})

	it('detects pure playlists, mixed watch+playlist URLs, and formats durations', () => {
		expect(isPurePlaylistUrl('https://www.youtube.com/playlist?list=PL12345')).toBe(true)
		expect(isPurePlaylistUrl('https://www.youtube.com/watch?v=abc12345678&list=PL12345')).toBe(false)
		expect(isMixedVideoAndPlaylistUrl('https://www.youtube.com/watch?v=abc12345678&list=PL12345')).toBe(true)
		expect(isMixedVideoAndPlaylistUrl('https://youtu.be/abc12345678?list=PL12345')).toBe(true)
		expect(isLikelyPlaylistUrl('https://soundcloud.com/artist/sets/album')).toBe(true)
		expect(isLikelyPlaylistUrl('https://www.youtube.com/watch?v=abc12345678')).toBe(false)
		expect(stripPlaylistParam('https://www.youtube.com/watch?v=abc12345678&list=PL12345&index=2')).toBe('https://www.youtube.com/watch?v=abc12345678')
		expect(formatDuration(245)).toBe('4:05')
		expect(formatDuration(3725)).toBe('1:02:05')
	})

	it('lists playlist videos in Interactive Download, toggles selection, and queues selected entries', async () => {
		installAndroidBridge()
		const probeSpy = vi.spyOn(window.appApi.downloads, 'probe').mockResolvedValue({
			ok: true,
			data: {
				kind: 'playlist',
				extractor: 'youtube:tab',
				extractorKey: 'YoutubeTab',
				webpageUrl: 'https://www.youtube.com/playlist?list=PLtest123',
				isAudioOnlySource: false,
				isMultiVideo: false,
				playlistId: 'PLtest123',
				playlistTitle: 'My Chill Mix',
				entries: [
					{id: 'vid1', url: 'https://www.youtube.com/watch?v=vid1aaaaaaa', title: 'Track One', thumbnail: '', duration: 185, playlistIndex: 1, videoId: 'vid1', uploader: 'Artist A'},
					{id: 'vid2', url: 'https://www.youtube.com/watch?v=vid2bbbbbbb', title: 'Track Two', thumbnail: '', duration: 240, playlistIndex: 2, videoId: 'vid2', uploader: 'Artist B'},
					{id: 'vid3', url: 'https://www.youtube.com/watch?v=vid3ccccccc', title: 'Track Three', thumbnail: '', duration: 300, playlistIndex: 3, videoId: 'vid3', uploader: 'Artist C'}
				]
			}
		})
		const addSpy = vi.spyOn(window.appApi.queue.cmd, 'add')

		render(<AndroidApp />)

		const input = await screen.findByLabelText(/Video or playlist links/i)
		fireEvent.change(input, {target: {value: 'https://www.youtube.com/playlist?list=PLtest123'}})
		fireEvent.click(screen.getByRole('button', {name: /Interactive/i}))

		await waitFor(() => {
			expect(probeSpy).toHaveBeenCalled()
			expect(screen.getByText('My Chill Mix')).toBeTruthy()
			expect(screen.getByText('Track One')).toBeTruthy()
			expect(screen.getByText('Track Two')).toBeTruthy()
			expect(screen.getByText('Track Three')).toBeTruthy()
		})

		// Uncheck Track Two -> 2 of 3 selected
		fireEvent.click(screen.getByRole('checkbox', {name: /Track Two/i}))
		fireEvent.click(screen.getByRole('button', {name: /Format \(2\)/i}))
		fireEvent.click(screen.getByRole('button', {name: /^Review$/i}))
		fireEvent.click(screen.getByRole('button', {name: /Queue 2 Videos/i}))

		await waitFor(() => {
			expect(addSpy).toHaveBeenCalledTimes(1)
			const queued = addSpy.mock.calls[0]?.[0] ?? []
			expect(queued).toHaveLength(2)
			expect(queued.map(i => i.title)).toEqual(['Track One', 'Track Three'])
			expect(queued[0]?.playlistGroupId).toBe('My Chill Mix')
		})
	})

	it('renders AndroidApp shell, switches bottom tabs, opens Profiles + New, and opens Settings', async () => {
		installAndroidBridge()
		render(<AndroidApp />)

		await waitFor(() => {
			expect(screen.getByRole('button', {name: /^Pull$/i})).toBeTruthy()
		})

		fireEvent.click(screen.getByRole('button', {name: /^Downloads$/i}))
		await waitFor(() => {
			expect(screen.getByLabelText(/Search downloads/i)).toBeTruthy()
		})

		fireEvent.click(screen.getByRole('button', {name: /^Profiles$/i}))
		await waitFor(() => {
			expect(screen.getByRole('button', {name: /^New$/i})).toBeTruthy()
		})

		fireEvent.click(screen.getByLabelText(/Open Settings/i))
		await waitFor(() => {
			expect(screen.getByPlaceholderText(/Search settings/i)).toBeTruthy()
		})
	})
})
