import {waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem} from '@shared/types.js'

// The native engine, faked at the plugin boundary. It outlives the page: installing the bridge again is a new page.
const engine = vi.hoisted(() => ({startDownload: vi.fn(), cancelJob: vi.fn(), getNetworkInfo: vi.fn(), getPendingResults: vi.fn(), ackResult: vi.fn(), stopDownloadService: vi.fn(), requestStoragePermission: vi.fn()}))
const native = vi.hoisted(() => ({listeners: new Map<string, Array<(event: unknown) => void>>()}))
const listen = vi.hoisted(() => (name: string, listener: (event: unknown) => void) => {
	native.listeners.set(name, [...(native.listeners.get(name) ?? []), listener])
	return Promise.resolve({remove: () => undefined})
})

vi.mock('@capacitor/core', () => ({Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'}, registerPlugin: () => ({...engine, addListener: listen, requestNotificationPermission: vi.fn().mockResolvedValue({granted: true})})}))
vi.mock('@capacitor/network', () => ({Network: {addListener: listen}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'
import {setWifiOnly} from '../src/bridge/savePreferences.js'

const QUEUE_KEY = 'creelbox:android:queue:v1'
const SAVED = {ok: true, savedUri: 'content://saved/1', savedPath: 'Download/Creelbox/clip.mp4', filename: 'clip.mp4', title: 'Real title', fileSize: 1234}
const PAUSED = {ok: false, code: 'paused', message: 'Download cancelled'}
const CANCELLED = {ok: false, code: 'cancelled', message: 'Download cancelled'}
const WIFI = {connected: true, metered: false}
const MOBILE_DATA = {connected: true, metered: true}
const OFFLINE = {connected: false, metered: false}

type Row = QueueItem & {hold?: string}

function row(id: string, status: QueueItem['status'] = 'pending', extra: Partial<Row> = {}): Row {
	return {
		id,
		url: `https://site.test/${id}`,
		title: id,
		thumbnail: '',
		outputDir: 'Downloads/Creelbox',
		formatLabel: 'Full HD',
		status,
		lane: 'normal',
		progressPercent: 0,
		progressDetail: null,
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
		},
		...extra
	}
}

interface Run {
	jobId: string
	runId: string
	/** Ends the native run. Until then it still runs, whatever the queue asked of it. */
	finish: (result: object) => void
}
let runs: Run[] = []

async function queued(): Promise<Row[]> {
	const res = await window.appApi.queue.cmd.getSnapshot()
	if (!res.ok) throw new Error('no snapshot')
	return res.data.items
}
const statuses = async (): Promise<string[]> => (await queued()).map(item => item.status)
const started = (): string[] => runs.map(run => run.jobId)
const stops = (): unknown[] => engine.cancelJob.mock.calls.map(([options]) => options as unknown)
const settle = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 30))
const emit = (name: string, event: unknown): void => native.listeners.get(name)?.forEach(listener => listener(event))
const cmd = (): Window['appApi']['queue']['cmd'] => window.appApi.queue.cmd

async function network(state: {connected: boolean; metered: boolean}): Promise<void> {
	engine.getNetworkInfo.mockResolvedValue(state)
	emit('networkStatusChange', {connected: state.connected, connectionType: state.metered ? 'cellular' : 'wifi'})
	await settle()
}

async function openPage(rows: Row[], nativeState: {activeRuns?: unknown[]; results?: unknown[]} = {}): Promise<void> {
	localStorage.setItem(QUEUE_KEY, JSON.stringify(rows))
	engine.getPendingResults.mockResolvedValue({activeRuns: [], results: [], ...nativeState})
	installAndroidBridge()
	// The first row waits for the settings, which the fake app answers with a delay.
	await window.appApi.settings.get()
	await settle()
}

async function run(at: number): Promise<Run> {
	await waitFor(() => expect(runs.length).toBeGreaterThan(at))
	return runs[at]
}

beforeEach(() => {
	localStorage.clear()
	native.listeners.clear()
	delete (window as {appApi?: unknown}).appApi
	runs = []
	for (const mock of Object.values(engine)) mock.mockReset().mockResolvedValue(undefined)
	engine.startDownload.mockImplementation(({jobId, runId}: {jobId: string; runId: string}) => new Promise(resolve => runs.push({jobId, runId, finish: result => resolve({jobId, runId, ...result})})))
	engine.getNetworkInfo.mockResolvedValue(WIFI)
	engine.requestStoragePermission.mockResolvedValue({granted: true})
})

describe('the queue after the app was closed', () => {
	it('starts rows that still waited, one after the other', async () => {
		await openPage([row('one'), row('two')])
		expect(started()).toEqual(['one'])
		;(await run(0)).finish(SAVED)
		;(await run(1)).finish(SAVED)
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
	})

	it('starts rows that are resumed or retried together', async () => {
		const failed = {finishedAt: '2026-12-01T00:00:00.000Z', error: {kind: 'unknown' as const, raw: 'gone'}}
		await openPage([row('one', 'paused-active'), row('two', 'error', failed)])
		expect(started()).toEqual([])
		await cmd().applySelectionAction({action: 'resume', itemIds: ['one']})
		;(await run(0)).finish(SAVED)
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'error']))
		await cmd().applySelectionAction({action: 'retry', itemIds: ['two']})
		;(await run(1)).finish(SAVED)
		await waitFor(async () => expect(await statuses()).toEqual(['done', 'done']))
	})

	it('waits for a download that still runs', async () => {
		await openPage([row('one', 'running', {lastJobId: 'r1'}), row('two')], {activeRuns: [{jobId: 'one', runId: 'r1'}]})
		expect(started()).toEqual([])
		emit('downloadFinished', {...SAVED, jobId: 'one', runId: 'r1'})
		await run(0)
		expect(started()).toEqual(['two'])
	})

	it('starts nothing after the time limit was missed, until the user asks for a download', async () => {
		await openPage([row('one', 'running', {lastJobId: 'r1'}), row('two')], {results: [{ok: false, code: 'timeout', jobId: 'one', runId: 'r1'}]})
		expect(await statuses()).toEqual(['paused-active', 'pending'])
		expect(started()).toEqual([])

		// Closed and opened once more: the limit still counts.
		native.listeners.clear()
		await openPage(await queued())
		expect(started()).toEqual([])

		await cmd().resume({itemId: 'one'})
		await run(0)
		expect(started()).toEqual(['one'])
	})

	it('a link added after the time limit starts, and the stopped row stays paused', async () => {
		await openPage([row('one')])
		await run(0)
		emit('fgsTimeout', {timedOut: true})
		await cmd().add([row('two')])
		// The stopped download takes a moment to end. That is no new time limit.
		runs[0]?.finish({ok: false, code: 'timeout'})
		await run(1)
		expect(started()).toEqual(['one', 'two'])
		expect(await statuses()).toEqual(['paused-active', 'running'])
	})

	it('leaves rows alone that the user paused', async () => {
		await openPage([row('one', 'paused-held'), row('two', 'paused-active')])
		expect(started()).toEqual([])
		expect(await statuses()).toEqual(['paused-held', 'paused-active'])
	})

	it('starts rows that waited for a connection, once there is one', async () => {
		engine.getNetworkInfo.mockResolvedValue(OFFLINE)
		await openPage([row('one'), row('two')])
		expect(await statuses()).toEqual(['paused-held', 'paused-held'])
		const stored = await queued()
		native.listeners.clear()
		engine.getNetworkInfo.mockResolvedValue(WIFI)
		await openPage(stored)
		expect(started()).toEqual(['one'])
		expect(await statuses()).toEqual(['running', 'pending'])
	})

	it('sends the cookies the user chose, also with the first row', async () => {
		localStorage.setItem('creelbox:android:settings:v1', JSON.stringify({common: {cookiesMode: 'file', cookiesPath: '/data/cookies.txt'}}))
		await openPage([row('one')])
		await run(0)
		expect(engine.startDownload.mock.calls[0]?.[0]).toMatchObject({cookieFile: '/data/cookies.txt'})
	})
})

describe('why a row is paused', () => {
	it('a connection that comes back resumes only what waited for it', async () => {
		let grant: (answer: object) => void = () => undefined
		engine.requestStoragePermission.mockImplementation(() => new Promise(resolve => (grant = resolve)))
		engine.getNetworkInfo.mockResolvedValue(OFFLINE)
		await openPage([row('offline'), row('user', 'paused-held'), row('storage', 'paused-held', {hold: 'storage'})])
		expect((await queued()).map(item => [item.status, item.hold])).toEqual([
			['paused-held', 'network'],
			['paused-held', undefined],
			['paused-held', 'storage']
		])
		await network(WIFI)
		expect((await queued()).map(item => [item.status, item.hold])).toEqual([
			['pending', undefined],
			['paused-held', undefined],
			['paused-held', 'storage']
		])
		// Android was asked for the first row. Its answer is what the third one waits for.
		grant({granted: true})
		await run(0)
		expect(started()).toEqual(['offline'])
		expect(await statuses()).toEqual(['running', 'paused-held', 'pending'])
	})

	it('a row held for storage access stays held', async () => {
		engine.requestStoragePermission.mockResolvedValue({granted: false})
		await openPage([row('one', 'paused-held', {hold: 'storage', progressDetail: 'Storage access needed'})])
		await network(OFFLINE)
		await network(WIFI)
		expect(await queued()).toMatchObject([{status: 'paused-held', hold: 'storage'}])
		expect(started()).toEqual([])
	})

	it("a row the user pauses after it waited for a connection is the user's", async () => {
		await openPage([row('one')])
		await run(0)
		await network(OFFLINE)
		runs[0]?.finish(PAUSED)
		await network(WIFI)
		await run(1)
		await cmd().pause({itemId: 'one'})
		runs[1]?.finish(PAUSED)
		await network(OFFLINE)
		await network(WIFI)
		expect(await statuses()).toEqual(['paused-active'])
		expect(started()).toEqual(['one', 'one'])
	})

	it('Wi-Fi only stops a download when the phone moves to mobile data, and a change of the setting lets it go on', async () => {
		localStorage.setItem('creelbox:android:wifi-only:v1', 'true')
		// The setting also reaches the queues of the tests before this one, so these rows have names of their own.
		const mine = (): Run[] => runs.filter(item => item.jobId.startsWith('wifi'))
		await openPage([row('wifi-1'), row('wifi-2')])
		await network(MOBILE_DATA)
		expect(await queued()).toMatchObject([
			{status: 'paused-active', hold: 'network', progressDetail: 'Waiting for Wi-Fi (metered data paused)'},
			{status: 'paused-held', hold: 'network'}
		])
		expect(stops()).toContainEqual({jobId: 'wifi-1', runId: mine()[0]?.runId, keepPartial: true})
		mine()[0]?.finish(PAUSED)
		await settle()
		expect(mine()).toHaveLength(1)
		setWifiOnly(false)
		await waitFor(() => expect(mine().map(item => item.jobId)).toEqual(['wifi-1', 'wifi-1']))
	})

	it('an answer about the network that is out of date changes nothing', async () => {
		await openPage([row('one')])
		await run(0)
		let answer: (state: object) => void = () => undefined
		engine.getNetworkInfo.mockImplementationOnce(() => new Promise(resolve => (answer = resolve)))
		engine.getNetworkInfo.mockResolvedValueOnce({connected: false, metered: false})
		emit('networkStatusChange', {connected: true})
		emit('networkStatusChange', {connected: false})
		answer(WIFI)
		await settle()
		expect(await statuses()).toEqual(['paused-active'])
	})

	it('rows stored by an older version keep their reason', async () => {
		await openPage([row('one', 'paused-held', {progressDetail: 'Waiting for internet connection…'}), row('two', 'paused-held', {progressDetail: 'Storage access needed'}), row('three', 'paused-held', {hold: 'nonsense'})])
		expect(started()).toEqual(['one'])
		expect((await queued()).map(item => [item.status, item.hold])).toEqual([
			['running', undefined],
			['pending', undefined],
			['paused-held', undefined]
		])
	})
})

describe('one run after another of the same row', () => {
	it('every run has its own name, and a stop names the run it is for', async () => {
		await openPage([row('one')])
		const first = await run(0)
		await cmd().pause({itemId: 'one'})
		expect(stops()).toEqual([{jobId: 'one', runId: first.runId, keepPartial: true}])
		first.finish(PAUSED)
		await settle()
		await cmd().resume({itemId: 'one'})
		const second = await run(1)
		expect(first.runId).toBeTruthy()
		expect(second.runId).not.toBe(first.runId)
		await cmd().cancel({itemId: 'one'})
		expect(stops().at(-1)).toEqual({jobId: 'one', runId: second.runId, keepPartial: false})
	})

	it.each([
		['paused', PAUSED],
		['cancelled', CANCELLED],
		['an error', {ok: false, code: 'ytdlp', message: 'Connection reset'}]
	])('resume waits for the last run to stop, and its end (%s) does not count', async (_name, end) => {
		await openPage([row('one')])
		const first = await run(0)
		await cmd().pause({itemId: 'one'})
		await cmd().resume({itemId: 'one'})
		await settle()
		expect(started()).toEqual(['one'])
		expect(await statuses()).toEqual(['pending'])
		first.finish(end)
		;(await run(1)).finish(SAVED)
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
		expect(started()).toEqual(['one', 'one'])
	})

	it('a retry right after a cancel waits too', async () => {
		await openPage([row('one')])
		const first = await run(0)
		await cmd().cancel({itemId: 'one'})
		await cmd().retry({itemId: 'one'})
		first.finish(CANCELLED)
		;(await run(1)).finish(SAVED)
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
	})

	it('a file that was saved just as the user paused is kept, not downloaded again', async () => {
		await openPage([row('one')])
		const first = await run(0)
		await cmd().pause({itemId: 'one'})
		first.finish(SAVED)
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
		expect(started()).toEqual(['one'])
	})

	it('progress and results of an older run are ignored', async () => {
		await openPage([row('one', 'running', {lastJobId: 'r2', progressPercent: 5})], {activeRuns: [{jobId: 'one', runId: 'r2'}], results: [{...SAVED, jobId: 'one', runId: 'r1'}]})
		expect(await statuses()).toEqual(['running'])
		expect(engine.ackResult.mock.calls).toEqual([[{jobId: 'one', runId: 'r1'}]])

		emit('downloadProgress', {jobId: 'one', runId: 'r1', status: 'downloading', percent: 90})
		expect((await queued())[0]?.progressPercent).toBe(5)
		emit('downloadFinished', {...CANCELLED, jobId: 'one', runId: 'r1'})
		await settle()
		expect(await statuses()).toEqual(['running'])

		emit('downloadProgress', {jobId: 'one', runId: 'r2', status: 'downloading', percent: 60})
		expect((await queued())[0]?.progressPercent).toBe(60)
		emit('downloadFinished', {...SAVED, jobId: 'one', runId: 'r2'})
		await waitFor(async () => expect(await statuses()).toEqual(['done']))
	})

	it('a paused row that is cancelled or removed gives up the bytes it kept', async () => {
		await openPage([row('one', 'paused-active', {lastJobId: 'r1'}), row('two', 'paused-active', {lastJobId: 'r2'}), row('three', 'paused-held')])
		await cmd().cancel({itemId: 'one'})
		await cmd().remove({itemId: 'two'})
		await cmd().remove({itemId: 'three'})
		expect(stops()).toEqual([
			{jobId: 'one', runId: 'r1', keepPartial: false},
			{jobId: 'two', runId: 'r2', keepPartial: false}
		])
	})

	it('a network failure while offline holds the row instead of failing, and resumes when back online', async () => {
		await openPage([row('drop')])
		const first = await run(0)
		// Connection drops just before yt-dlp returns a network error.
		engine.getNetworkInfo.mockResolvedValue(OFFLINE)
		first.finish({ok: false, code: 'ytdlp', message: "Failed to resolve 'site.test' ([Errno 7] No address associated with hostname)"})
		await waitFor(async () => expect(await queued()).toMatchObject([{id: 'drop', status: 'paused-active', hold: 'network', error: null}]))
		await network(WIFI)
		await run(1)
		expect(started()).toEqual(['drop', 'drop'])
	})

	it('a failed row that is cancelled or removed cleans up its preserved work directory', async () => {
		const failed = {lastJobId: 'r-fail', finishedAt: '2026-12-01T00:00:00.000Z', error: {kind: 'network' as const, raw: 'Connection reset'}}
		await openPage([row('fail-cancel', 'error', failed), row('fail-remove', 'error', {...failed, lastJobId: 'r-fail-2'})])
		await cmd().cancel({itemId: 'fail-cancel'})
		await cmd().remove({itemId: 'fail-remove'})
		expect(stops()).toEqual([
			{jobId: 'fail-cancel', runId: 'r-fail', keepPartial: false},
			{jobId: 'fail-remove', runId: 'r-fail-2', keepPartial: false}
		])
	})
})
