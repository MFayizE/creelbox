import {waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem} from '@shared/types.js'

// The native engine, faked at the plugin boundary. It outlives the page: installing the bridge again is a new page.
const engine = vi.hoisted(() => ({startDownload: vi.fn(), cancelJob: vi.fn(), getNetworkInfo: vi.fn(), getPendingResults: vi.fn(), ackResult: vi.fn(), stopDownloadService: vi.fn()}))
const native = vi.hoisted(() => ({listeners: new Map<string, Array<(event: unknown) => void>>()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: (name: string, listener: (event: unknown) => void) => {
			native.listeners.set(name, [...(native.listeners.get(name) ?? []), listener])
			return Promise.resolve({remove: vi.fn()})
		},
		requestStoragePermission: vi.fn().mockResolvedValue({granted: true}),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const QUEUE_KEY = 'creelbox:android:queue:v1'
const SAVED = {ok: true, savedUri: 'content://saved/1', savedPath: 'Download/Creelbox/clip.mp4', filename: 'clip.mp4', title: 'Real title', thumbnail: 'https://site.test/t.jpg', mimeType: 'video/mp4', fileSize: 1234, muxed: false, subtitleCount: 0, subtitlesFailed: false}
const FINISHED_AT = Date.parse('2026-12-20T10:00:00.000Z')

function row(id: string, status: QueueItem['status'] = 'pending'): QueueItem {
	return {
		id,
		url: `https://site.test/${id}`,
		title: id,
		thumbnail: '',
		outputDir: 'Downloads/Creelbox',
		formatLabel: 'Full HD',
		status,
		lane: 'normal',
		progressPercent: status === 'running' ? 40 : 0,
		progressDetail: status === 'running' ? '40%' : 'Queued…',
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
const started = (): string[] => engine.startDownload.mock.calls.map(([options]) => (options as {jobId: string}).jobId)
const acked = (): string[] => engine.ackResult.mock.calls.map(([options]) => (options as {jobId: string}).jobId)
const stored = (): string[] => {
	const raw: unknown = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]')
	const items = Array.isArray(raw) ? raw : ((raw as {items?: unknown[]}).items ?? [])
	return (items as QueueItem[]).map(item => item.status)
}
const settle = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 30))
const emit = (name: string, event: unknown): void => native.listeners.get(name)?.forEach(listener => listener(event))

/** The app's page starts, with what the last page stored and what the native side still knows. */
function openPage(rows: QueueItem[], nativeState: {activeRuns?: Array<{jobId: string; runId?: string}>; results?: unknown[]} = {}): void {
	localStorage.setItem(QUEUE_KEY, JSON.stringify(rows))
	engine.getPendingResults.mockResolvedValue({activeRuns: [], results: [], ...nativeState})
	installAndroidBridge()
}

/** Downloads that finish only when the test says so. */
function heldDownloads(): Map<string, (result: unknown) => void> {
	const finish = new Map<string, (result: unknown) => void>()
	engine.startDownload.mockImplementation(({jobId}: {jobId: string}) => new Promise(resolve => finish.set(jobId, resolve)))
	return finish
}

beforeEach(() => {
	localStorage.clear()
	native.listeners.clear()
	delete (window as {appApi?: unknown}).appApi
	for (const mock of Object.values(engine)) mock.mockReset()
	engine.startDownload.mockResolvedValue(SAVED)
	engine.cancelJob.mockResolvedValue(undefined)
	engine.ackResult.mockResolvedValue(undefined)
	engine.stopDownloadService.mockResolvedValue(undefined)
	engine.getNetworkInfo.mockResolvedValue({connected: true, metered: false})
	engine.getPendingResults.mockResolvedValue({activeRuns: [], results: []})
})

describe('a download that ended while the page was gone', () => {
	it('shows a saved file as done, acknowledges it and starts the next row', async () => {
		openPage([row('one', 'running'), row('two')], {results: [{...SAVED, jobId: 'one', finishedAt: FINISHED_AT}]})
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
		const [one] = await queued()
		expect(one).toMatchObject({title: 'Real title', progressPercent: 100, progressDetail: null, error: null, finishedAt: '2026-12-20T10:00:00.000Z'})
		expect(one?.artifacts).toEqual([{id: 'one-media', kind: 'media', path: 'content://saved/1', fileName: 'clip.mp4', sizeBytes: 1234, discoveredAt: '2026-12-20T10:00:00.000Z'}])
		expect(started()).toEqual(['two'])
		expect(acked()).toEqual(['one', 'two'])
	})

	it.each([
		['error', {code: 'ytdlp', message: 'HTTP Error 403: Forbidden'}, {status: 'error', error: {raw: 'HTTP Error 403: Forbidden'}}],
		['item_changed', {code: 'item_changed', message: 'moved'}, {status: 'error', error: {sourceItemMissing: true}}],
		['cancelled', {code: 'cancelled', message: 'Cancelled'}, {status: 'cancelled'}],
		['timeout', {code: 'timeout', message: 'Cancelled'}, {status: 'paused-active', progressDetail: 'Paused after 6-hour background limit'}]
	])('shows the real outcome of one that ended with %s', async (_name, result, expected) => {
		openPage([row('one', 'running')], {results: [{ok: false, jobId: 'one', finishedAt: FINISHED_AT, ...result}]})
		await waitFor(async () => expect((await queued())[0]).toMatchObject(expected))
		await waitFor(() => expect(acked()).toEqual(['one']))
		expect(started()).toEqual([])
	})

	it('pauses the queue after the time limit instead of starting the next row', async () => {
		openPage([row('one', 'running'), row('two')], {results: [{ok: false, code: 'timeout', message: 'Cancelled', jobId: 'one', finishedAt: FINISHED_AT}]})
		const scheduler = vi.fn()
		window.appApi.queue.events.onScheduler(scheduler)
		await waitFor(() => expect(engine.stopDownloadService).toHaveBeenCalled())
		await settle()
		expect(await statuses()).toEqual(['paused-active', 'pending'])
		expect((await queued())[0]?.progressDetail).toBe('Paused after 6-hour background limit')
		expect(started()).toEqual([])
		expect(scheduler.mock.calls).toEqual([[{paused: true}]])
	})

	it('keeps a file saved just as the user paused the row, and does not download it again', async () => {
		openPage([row('one', 'paused-active')], {results: [{...SAVED, jobId: 'one', finishedAt: FINISHED_AT}]})
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
	})

	it('acknowledges a result whose row was stopped or removed, without touching the queue', async () => {
		const failed = {ok: false, code: 'ytdlp', message: 'failed', finishedAt: FINISHED_AT}
		openPage([row('one', 'cancelled'), row('two', 'paused-active')], {
			results: [
				{...SAVED, jobId: 'one', finishedAt: FINISHED_AT},
				{...failed, jobId: 'two'},
				{...failed, jobId: 'gone'}
			]
		})
		await waitFor(() => expect(acked()).toEqual(['one', 'two', 'gone']))
		expect(await statuses()).toEqual(['cancelled', 'paused-active'])
	})

	it('ignores stored results it cannot read', async () => {
		openPage([row('one', 'running')], {results: [null, 'x', {ok: true}, {jobId: 7, ok: true}, {jobId: 'one', ok: 'yes'}]})
		await waitFor(async () => expect(await statuses()).toEqual(['paused-active']))
		expect(acked()).toEqual([])
	})
})

describe('a download still running when the page comes back', () => {
	it('stays running, is not started twice, and the queue goes on once it ends', async () => {
		openPage([row('one', 'running'), row('two')], {activeRuns: [{jobId: 'one'}]})
		await settle()
		expect(await statuses()).toEqual(['running', 'pending'])
		expect(stored()).toEqual(['running', 'pending'])
		await window.appApi.queue.cmd.add([row('three')])
		await settle()
		expect(started()).toEqual([])

		emit('downloadProgress', {jobId: 'one', status: 'downloading', percent: 70})
		expect((await queued())[0]?.progressPercent).toBe(70)

		emit('downloadFinished', {...SAVED, jobId: 'one', finishedAt: FINISHED_AT})
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done', 'done']))
		expect((await queued())[0]?.artifacts[0]?.path).toBe('content://saved/1')
		expect(started()).toEqual(['two', 'three'])
		expect(acked()).toEqual(['one', 'two', 'three'])
	})

	it('is not missed when it ends before the page has asked about it', async () => {
		let answer: (state: unknown) => void = () => undefined
		localStorage.setItem(QUEUE_KEY, JSON.stringify([row('one', 'running')]))
		let listening = false
		engine.getPendingResults.mockImplementation(() => {
			listening = native.listeners.has('downloadFinished')
			return new Promise(resolve => (answer = resolve))
		})
		installAndroidBridge()
		expect(listening).toBe(true)
		emit('downloadFinished', {...SAVED, jobId: 'one', finishedAt: FINISHED_AT})
		answer({activeRuns: [{jobId: 'one'}], results: []})
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
	})

	it('pauses the queue when that download was stopped by the time limit', async () => {
		openPage([row('one', 'running'), row('two')], {activeRuns: [{jobId: 'one'}]})
		await settle()
		emit('downloadFinished', {ok: false, code: 'timeout', message: 'Cancelled', jobId: 'one', finishedAt: FINISHED_AT})
		await settle()
		expect(await statuses()).toEqual(['paused-active', 'pending'])
		expect(started()).toEqual([])
	})

	it('waits for one the user already stopped before it starts another', async () => {
		openPage([row('one', 'paused-active'), row('two')], {activeRuns: [{jobId: 'one'}]})
		await window.appApi.queue.cmd.resume({itemId: 'one'})
		await settle()
		expect(started()).toEqual([])
		emit('downloadFinished', {ok: false, code: 'cancelled', message: 'Cancelled', jobId: 'one', finishedAt: FINISHED_AT})
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
		expect(started()).toEqual(['one', 'two'])
	})

	it('still becomes one row per item when it turns out to be a post', async () => {
		const entry = (n: number): unknown => ({id: `e${n}`, url: 'https://site.test/post', title: `Item ${n}`, playlistIndex: n, videoId: `v${n}`})
		openPage([row('one', 'running')], {activeRuns: [{jobId: 'one'}]})
		await settle()
		emit('downloadFinished', {ok: false, code: 'multi_item', jobId: 'one', finishedAt: FINISHED_AT, webpageUrl: 'https://site.test/post', playlistTitle: 'Post', entries: [entry(1), entry(2)]})
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
	})
})

describe('a download that died with the app', () => {
	it('is paused, and the rows that waited behind it start', async () => {
		openPage([row('one', 'running'), row('two')])
		await waitFor(async () => expect(await statuses()).toEqual(['paused-active', 'done']))
		expect((await queued())[0]?.progressDetail).toBe('Paused after app restart')
		expect(started()).toEqual(['two'])
		expect(acked()).toEqual(['two'])
	})

	it('is paused too when the native side cannot answer', async () => {
		localStorage.setItem(QUEUE_KEY, JSON.stringify([row('one', 'running')]))
		engine.getPendingResults.mockRejectedValue(new Error('not implemented'))
		installAndroidBridge()
		await waitFor(async () => expect(await statuses()).toEqual(['paused-active']))
		await window.appApi.queue.cmd.add([row('two')])
		await waitFor(async () => expect(await statuses()).toEqual(['paused-active', 'done']))
	})
})

describe('the download service', () => {
	it('is kept between two rows and released once, when the queue is empty', async () => {
		const finish = heldDownloads()
		openPage([])
		await settle()
		engine.stopDownloadService.mockClear()
		await window.appApi.queue.cmd.add([row('one'), row('two')])
		await waitFor(() => expect(started()).toEqual(['one']))
		finish.get('one')?.(SAVED)
		await waitFor(() => expect(started()).toEqual(['one', 'two']))
		expect(engine.stopDownloadService).not.toHaveBeenCalled()
		finish.get('two')?.(SAVED)
		await waitFor(() => expect(engine.stopDownloadService).toHaveBeenCalledTimes(1))
		expect(await statuses()).toEqual(['done', 'done'])
	})

	it('is kept for a row that was added while the last one was downloading', async () => {
		const finish = heldDownloads()
		openPage([])
		await settle()
		engine.stopDownloadService.mockClear()
		await window.appApi.queue.cmd.add([row('one')])
		await waitFor(() => expect(started()).toEqual(['one']))
		await window.appApi.queue.cmd.add([row('two')])
		finish.get('one')?.(SAVED)
		await waitFor(() => expect(started()).toEqual(['one', 'two']))
		expect(engine.stopDownloadService).not.toHaveBeenCalled()
	})

	it.each([
		['cancel all', () => window.appApi.queue.cmd.cancel({itemId: null}), ['cancelled', 'cancelled']],
		['pause all', () => window.appApi.queue.cmd.pauseAll(), ['paused-active', 'paused-held']]
	])('is released after %s, once the running download has stopped', async (_name, command, expected) => {
		const finish = heldDownloads()
		openPage([])
		await settle()
		engine.stopDownloadService.mockClear()
		await window.appApi.queue.cmd.add([row('one'), row('two')])
		await waitFor(() => expect(started()).toEqual(['one']))
		await command()
		await settle()
		expect(engine.stopDownloadService).not.toHaveBeenCalled()
		finish.get('one')?.({ok: false, code: 'cancelled', message: 'Cancelled'})
		await waitFor(() => expect(engine.stopDownloadService).toHaveBeenCalledTimes(1))
		expect(await statuses()).toEqual(expected)
		expect(started()).toEqual(['one'])
	})

	it('is released when the next row has to wait for a connection', async () => {
		const finish = heldDownloads()
		openPage([])
		await settle()
		engine.stopDownloadService.mockClear()
		await window.appApi.queue.cmd.add([row('one'), row('two')])
		await waitFor(() => expect(started()).toEqual(['one']))
		engine.getNetworkInfo.mockResolvedValue({connected: false, metered: false})
		finish.get('one')?.(SAVED)
		await waitFor(() => expect(engine.stopDownloadService).toHaveBeenCalledTimes(1))
		expect(await statuses()).toEqual(['done', 'paused-held'])
	})

	it('notes in the log of the running row that Android refused it', async () => {
		heldDownloads()
		openPage([])
		await window.appApi.queue.cmd.add([row('one')])
		await waitFor(() => expect(started()).toEqual(['one']))
		emit('fgsRefused', {message: 'startForegroundService() not allowed'})
		const log = await window.appApi.queue.cmd.getLog({itemId: 'one'})
		expect(log.ok && log.data.join('\n')).toMatch(/startForegroundService\(\) not allowed/)
	})
})

describe('the native side is told that a result is stored', () => {
	const FAILED = {ok: false, code: 'ytdlp', message: 'failed', finishedAt: FINISHED_AT}

	/** The page's storage takes nothing more, until the returned function is called. */
	function storageIsFull(): () => void {
		vi.spyOn(console, 'error').mockImplementation(() => undefined)
		const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new DOMException('exceeded the quota', 'QuotaExceededError')
		})
		return () => spy.mockRestore()
	}

	afterEach(async () => {
		vi.restoreAllMocks()
		// Leaves nothing unsaved behind for the next test.
		await window.appApi.queue.cmd.clearCompleted()
		await window.appApi.queue.cmd.add([row('last')])
	})

	it('only after the queue was written with it', async () => {
		const storedAtAck: string[][] = []
		engine.ackResult.mockImplementation(() => {
			storedAtAck.push(stored())
			return Promise.resolve()
		})
		openPage([row('one', 'running'), row('two', 'error')], {results: [{...SAVED, jobId: 'one', finishedAt: FINISHED_AT}]})
		await waitFor(() => expect(storedAtAck).toEqual([['done', 'error']]))
	})

	it('not while it cannot be written, and then at the next start', async () => {
		localStorage.setItem(QUEUE_KEY, JSON.stringify([row('one', 'running')]))
		engine.getPendingResults.mockResolvedValue({activeRuns: [], results: [{...SAVED, jobId: 'one', finishedAt: FINISHED_AT}]})
		const storageHasRoom = storageIsFull()
		installAndroidBridge()
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
		await settle()
		expect(acked()).toEqual([])
		expect(stored()).toEqual(['running'])

		storageHasRoom()
		installAndroidBridge()
		await waitFor(() => expect(acked()).toEqual(['one']))
		expect(stored()).toEqual(['done'])
	})

	it('not when a download ends on the open page and cannot be written', async () => {
		const finish = heldDownloads()
		openPage([row('one')])
		await waitFor(() => expect(started()).toEqual(['one']))
		storageIsFull()
		finish.get('one')?.(SAVED)
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
		await settle()
		expect(acked()).toEqual([])
	})

	it('not when a download of an earlier page ends and cannot be written', async () => {
		openPage([row('one', 'running')], {activeRuns: [{jobId: 'one'}]})
		await settle()
		storageIsFull()
		emit('downloadFinished', {...SAVED, jobId: 'one', finishedAt: FINISHED_AT})
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
		await settle()
		expect(acked()).toEqual([])
	})

	it('once for a row the user cleared, so that it does not come back at every start', async () => {
		openPage([row('one', 'done')], {results: [{...SAVED, jobId: 'one', finishedAt: FINISHED_AT}]})
		await waitFor(() => expect(acked()).toEqual(['one']))
		engine.ackResult.mockClear()
		await window.appApi.queue.cmd.clearCompleted()
		installAndroidBridge()
		await waitFor(() => expect(acked()).toEqual(['one']))
		expect(await queued()).toEqual([])
	})

	it('not for a row whose removal is not stored yet, since that row comes back', async () => {
		openPage([row('one', 'done')], {activeRuns: [{jobId: 'one'}]})
		await settle()
		storageIsFull()
		await window.appApi.queue.cmd.clearCompleted()
		emit('downloadFinished', {...SAVED, jobId: 'one', finishedAt: FINISHED_AT})
		await settle()
		expect(await queued()).toEqual([])
		expect(acked()).toEqual([])
	})

	it('not while the stored queue cannot be read: its row may still be there', async () => {
		localStorage.setItem(QUEUE_KEY, '{not json')
		engine.getPendingResults.mockResolvedValue({activeRuns: [], results: [{...FAILED, jobId: 'one'}]})
		installAndroidBridge()
		await settle()
		expect(acked()).toEqual([])
	})
})

describe('clearing finished rows', () => {
	it('removes saved ones only, also from the storage, and stops nothing', async () => {
		const others = ['error', 'cancelled', 'needs-choice', 'paused-active', 'paused-held'] as const
		openPage([row('saved-1', 'done'), ...others.map(status => row(status, status)), row('busy', 'running'), row('saved-2', 'done'), row('waiting')], {activeRuns: [{jobId: 'busy'}]})
		await settle()
		await window.appApi.queue.cmd.clearCompleted()
		const left = [...others, 'running', 'pending']
		expect(await statuses()).toEqual(left)
		expect(stored()).toEqual(left)
		expect(engine.cancelJob).not.toHaveBeenCalled()
	})
})
