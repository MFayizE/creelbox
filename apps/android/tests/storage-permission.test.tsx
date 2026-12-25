import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem} from '@shared/types.js'

// The native engine, faked at the plugin boundary, so the bridge's own queue runs.
const engine = vi.hoisted(() => ({requestStoragePermission: vi.fn(), startDownload: vi.fn(), chooseFolder: vi.fn(), saveDiagnostics: vi.fn(), openSavedUri: vi.fn(), openDownloadsFolder: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		cancelJob: vi.fn().mockResolvedValue(undefined),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: true, metered: false}),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true}),
		warmUp: vi.fn().mockResolvedValue({ok: true, ytDlpVersion: '2026.12.12', pythonVersion: '3.11', overlayActive: false, downloadsDir: ''}),
		readClipboard: vi.fn().mockResolvedValue({text: ''})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {AndroidApp} from '../src/AndroidApp.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const SAF_KEY = 'creelbox:android:saf-folder:v1'
const SAF = {treeUri: 'content://tree/movies', displayName: 'Movies'}

function row(id: string): QueueItem {
	return {
		id,
		url: `https://site.test/${id}`,
		title: id,
		thumbnail: '',
		outputDir: 'Downloads/Creelbox',
		formatLabel: 'Full HD',
		status: 'pending',
		lane: 'normal',
		progressPercent: 0,
		progressDetail: 'Queued…',
		lastStatus: null,
		error: null,
		addedAt: '2026-12-01T00:00:00.000Z',
		finishedAt: null,
		writeM3u: false,
		retryCount: 0,
		artifacts: [],
		job: {
			kind: 'ranged-format',
			extractor: 'generic',
			extractorKey: 'Generic',
			intent: {kind: 'video-audio', goal: 'best-picture', tier: '1080', fileType: 'auto', audio: {native: {kind: 'default'}}},
			filenameTemplate: '%(title)s [%(id)s].%(ext)s',
			sponsorBlock: {mode: 'off'},
			embed: {chapters: false, metadata: false, thumbnail: false, description: false, thumbnailSidecar: false}
		}
	}
}

async function queued(): Promise<QueueItem[]> {
	const res = await window.appApi.queue.cmd.getSnapshot()
	if (!res.ok) throw new Error('no snapshot')
	return res.data.items
}
const statuses = async (): Promise<string[]> => (await queued()).map(item => item.status)
const add = (...ids: string[]): Promise<unknown> => window.appApi.queue.cmd.add(ids.map(row))

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	delete (window as {appApi?: unknown}).appApi
	for (const mock of Object.values(engine)) mock.mockReset()
	engine.requestStoragePermission.mockResolvedValue({granted: true})
	engine.startDownload.mockResolvedValue({ok: true, savedUri: 'content://saved/1', savedPath: 'Download/Creelbox/a.mp4', filename: 'a.mp4'})
	engine.openSavedUri.mockResolvedValue({opened: true})
	engine.openDownloadsFolder.mockResolvedValue({opened: true})
})

afterEach(cleanup)

describe('saving to Downloads needs storage access (Android 8 and 9)', () => {
	it('holds the queue before anything downloads, asks once, and says what to do', async () => {
		engine.requestStoragePermission.mockResolvedValue({granted: false, permanentlyDenied: false})
		installAndroidBridge()
		await add('one', 'two')
		await waitFor(async () => expect(await statuses()).toEqual(['paused-held', 'paused-held']))
		expect(engine.requestStoragePermission).toHaveBeenCalledTimes(1)
		expect(engine.startDownload).not.toHaveBeenCalled()

		render(<AndroidApp />)
		fireEvent.click(screen.getByRole('button', {name: /Downloads/i}))
		expect(await screen.findAllByText('Storage access needed')).toHaveLength(2)
		fireEvent.click(screen.getByRole('button', {name: 'Open details for one'}))
		expect(await screen.findByText(/Tap Resume and allow storage access, or choose a save folder in Settings/)).toBeTruthy()
	})

	it('points to the system settings once Android no longer asks', async () => {
		engine.requestStoragePermission.mockResolvedValue({granted: false, permanentlyDenied: true})
		installAndroidBridge()
		await add('one')
		await waitFor(async () => expect((await queued())[0]?.error?.raw).toMatch(/Android Settings/))
	})

	it('downloads every held row once access is granted from one of them', async () => {
		engine.requestStoragePermission.mockResolvedValueOnce({granted: false, permanentlyDenied: false})
		installAndroidBridge()
		await add('one', 'two')
		await waitFor(async () => expect(await statuses()).toEqual(['paused-held', 'paused-held']))
		await window.appApi.queue.cmd.resume({itemId: 'two'})
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
		expect((await queued()).map(item => [item.error, item.progressDetail])).toEqual([
			[null, null],
			[null, null]
		])
	})

	it('leaves a row the user paused alone when access is granted', async () => {
		let answer: (result: {granted: boolean}) => void = () => undefined
		engine.requestStoragePermission.mockReturnValueOnce(new Promise(resolve => (answer = resolve)))
		installAndroidBridge()
		await add('one', 'two')
		await waitFor(() => expect(engine.requestStoragePermission).toHaveBeenCalledTimes(1))
		await window.appApi.queue.cmd.pause({itemId: 'two'})
		answer({granted: false})
		await waitFor(async () => expect(await statuses()).toEqual(['paused-held', 'paused-held']))
		await window.appApi.queue.cmd.resume({itemId: 'one'})
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'paused-held']))
	})

	it('downloads the held rows as soon as a save folder is chosen, without asking again', async () => {
		engine.requestStoragePermission.mockResolvedValue({granted: false, permanentlyDenied: true})
		engine.chooseFolder.mockResolvedValue({cancelled: false, ...SAF})
		installAndroidBridge()
		await add('one', 'two')
		await waitFor(async () => expect(await statuses()).toEqual(['paused-held', 'paused-held']))
		await window.appApi.dialog.chooseFolder()
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
		expect(engine.requestStoragePermission).toHaveBeenCalledTimes(1)
		expect(engine.startDownload.mock.calls.map(([options]) => (options as {treeUri?: string}).treeUri)).toEqual([SAF.treeUri, SAF.treeUri])
	})

	it.each(['cancel', 'pause', 'remove'] as const)('does not download a row after a %s while Android asks', async command => {
		let answer: (result: {granted: boolean}) => void = () => undefined
		engine.requestStoragePermission.mockReturnValueOnce(new Promise(resolve => (answer = resolve)))
		installAndroidBridge()
		await add('one', 'two')
		await waitFor(() => expect(engine.requestStoragePermission).toHaveBeenCalledTimes(1))
		expect(engine.startDownload).not.toHaveBeenCalled()
		await window.appApi.queue.cmd[command]({itemId: 'one'})
		answer({granted: true})
		await waitFor(async () => expect((await queued()).at(-1)?.status).toBe('done'))
		expect(engine.startDownload.mock.calls.map(([options]) => (options as {jobId: string}).jobId)).toEqual(['two'])
		expect(await statuses()).toEqual([...(command === 'remove' ? [] : [command === 'cancel' ? 'cancelled' : 'paused-held']), 'done'])
	})

	it('asks before saving diagnostics too', async () => {
		engine.requestStoragePermission.mockResolvedValue({granted: false, permanentlyDenied: false})
		installAndroidBridge()
		const res = await window.appApi.logs.saveDiagnostics()
		expect(res).toMatchObject({ok: false, error: {message: 'Allow storage access for Creelbox to save diagnostics to Downloads.'}})
		expect(engine.saveDiagnostics).not.toHaveBeenCalled()
	})
})

describe('no question where none is needed', () => {
	it('does not ask when a save folder is chosen', async () => {
		localStorage.setItem(SAF_KEY, JSON.stringify(SAF))
		installAndroidBridge()
		await add('one')
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
		expect(engine.requestStoragePermission).not.toHaveBeenCalled()
		expect(engine.startDownload.mock.calls[0]?.[0]).toMatchObject({treeUri: SAF.treeUri})
	})

	it('downloads straight away where access is always granted (Android 10 and later)', async () => {
		installAndroidBridge()
		await add('one', 'two')
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
		expect(engine.startDownload).toHaveBeenCalledTimes(2)
	})
})

describe('opening a saved file', () => {
	it.each([
		['content://saved/1', '*/*'],
		['file:///storage/emulated/0/Download/Creelbox/a%20b.mp4', 'video/mp4']
	])('opens %s itself with mimeType %s, not the Downloads list', async (uri, mimeType) => {
		installAndroidBridge()
		await window.appApi.shell.openFolder(uri)
		expect(engine.openSavedUri).toHaveBeenCalledWith({uri, mimeType})
		expect(engine.openDownloadsFolder).not.toHaveBeenCalled()
	})
})
