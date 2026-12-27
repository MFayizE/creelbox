import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem} from '@shared/types.js'

const engine = vi.hoisted(() => ({cancelJob: vi.fn(), openSavedUri: vi.fn(), openDownloadsFolder: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		getPendingResults: vi.fn().mockResolvedValue({activeRuns: [], results: []}),
		// No connection: what waits is held, and nothing starts.
		getNetworkInfo: vi.fn().mockResolvedValue({connected: false, metered: false}),
		warmUp: vi.fn().mockResolvedValue({ytDlpVersion: '2026.03.17', pythonVersion: '3.11'}),
		getEngineVersion: vi.fn().mockResolvedValue({version: '2026.03.17', pythonVersion: '3.11'}),
		readClipboard: vi.fn().mockResolvedValue({text: ''}),
		stopDownloadService: vi.fn().mockResolvedValue(undefined)
	})
}))
vi.mock('@capacitor/network', () => ({Network: {getStatus: vi.fn().mockResolvedValue({connected: true, connectionType: 'wifi'}), addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined), notification: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT', Medium: 'MEDIUM', Heavy: 'HEAVY'}, NotificationType: {Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {AndroidApp} from '../src/AndroidApp.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'
import {DownloadsScreen} from '../src/ui/DownloadsScreen.js'
import {QueueDetailSheet} from '../src/ui/QueueDetailSheet.js'

const QUEUE_KEY = 'creelbox:android:queue:v1'
const CLEAR = /^Clear finished/

function row(id: string, status: QueueItem['status']): QueueItem {
	return {
		id,
		url: `https://site.test/${id}?token=SECRET`,
		title: `Title ${id}`,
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
		finishedAt: status === 'done' ? '2026-12-02T00:00:00.000Z' : null,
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

const shown = (): string[] => screen.queryAllByRole('button', {name: /^Open details for/}).map(button => button.getAttribute('aria-label')?.replace('Open details for Title ', '') ?? '')
const stored = (): string[] => {
	const raw: unknown = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]')
	const items = Array.isArray(raw) ? raw : ((raw as {items?: unknown[]}).items ?? [])
	return (items as QueueItem[]).map(item => item.id)
}

const press = (name: string | RegExp): void => void fireEvent.click(screen.getByRole('button', {name}))
/** What a long queue can be told as a whole, beside the first of it. */
const pressMore = async (name: string | RegExp): Promise<void> => {
	press('More actions')
	fireEvent.click(await screen.findByRole('button', {name}))
}
const queued = async (): Promise<QueueItem[]> => {
	const res = await window.appApi.queue.cmd.getSnapshot()
	return res.ok ? res.data.items : []
}
const statuses = async (): Promise<string[]> => (await queued()).map(item => item.status)

async function openDownloads(rows: QueueItem[]): Promise<void> {
	localStorage.setItem(QUEUE_KEY, JSON.stringify(rows))
	installAndroidBridge()
	render(<AndroidApp />)
	fireEvent.click(await screen.findByRole('button', {name: /^Downloads$/}))
	await waitFor(() => expect(shown()).toHaveLength(rows.length))
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	engine.cancelJob.mockReset().mockResolvedValue(undefined)
	engine.openSavedUri.mockReset()
	engine.openDownloadsFolder.mockReset()
	delete (window as {appApi?: unknown}).appApi
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('what a long list can be told as a whole', () => {
	const ALL = [row('one', 'pending'), row('two', 'pending'), row('saved', 'done'), row('failed', 'error'), row('stopped', 'cancelled'), row('held', 'paused-active')]

	it('is paused and resumed', async () => {
		await openDownloads(ALL)
		press('Resume all')
		await waitFor(async () => expect(await statuses()).toEqual(['paused-held', 'paused-held', 'done', 'error', 'cancelled', 'paused-held']))
		expect((await queued())[0]).toMatchObject({hold: 'network'})
		await pressMore('Pause all')
		// Paused by the user now, not until the connection is back.
		await waitFor(async () => expect((await queued()).filter(item => 'hold' in item)).toEqual([]))
	})

	it('is cancelled after a question, and what has ended stays as it is', async () => {
		await openDownloads(ALL)
		await pressMore('Cancel all (3)')
		const question = await screen.findByRole('alertdialog', {name: 'Cancel all downloads?'})
		expect(await statuses()).not.toContain('paused')
		expect(question.textContent).toContain('3 downloads will stop')
		press('Keep')
		expect((await statuses()).filter(status => status === 'cancelled')).toHaveLength(1)

		await pressMore('Cancel all (3)')
		press('Cancel all')
		await waitFor(async () => expect(await statuses()).toEqual(['cancelled', 'cancelled', 'done', 'error', 'cancelled', 'cancelled']))
	})

	it('tries again what failed, not what the user cancelled', async () => {
		await openDownloads([row('failed-1', 'error'), row('stopped', 'cancelled'), row('failed-2', 'error')])
		await pressMore('Retry failed (2)')
		await waitFor(async () => expect(await statuses()).toEqual(['paused-held', 'cancelled', 'paused-held']))
	})

	it('drops what failed or was cancelled, and brings it back', async () => {
		await openDownloads(ALL)
		await pressMore('Clear failed and cancelled (2)')
		await waitFor(() => expect(shown()).toEqual(['one', 'two', 'saved', 'held']))
		press('Undo')
		await waitFor(() => expect(shown().toSorted()).toEqual(['failed', 'held', 'one', 'saved', 'stopped', 'two']))
	})

	it('stores the list once, not once per download', async () => {
		await openDownloads(Array.from({length: 40}, (_, n) => row(`row-${n}`, 'paused-held')))
		const write = vi.spyOn(Storage.prototype, 'setItem')
		await window.appApi.queue.cmd.cancel({itemId: null})
		expect(write.mock.calls.filter(([key]) => key === QUEUE_KEY)).toHaveLength(1)
		expect(new Set(await statuses())).toEqual(new Set(['cancelled']))
	})

	it('does not keep a later download from starting', async () => {
		await openDownloads(ALL)
		await window.appApi.queue.cmd.pauseAll()
		const snapshot = await window.appApi.queue.cmd.getSnapshot()
		expect(snapshot.ok && snapshot.data.schedulerPaused).toBe(false)
	})
})

describe('the list offers', () => {
	it('no filter that can never find anything', async () => {
		await openDownloads([row('one', 'pending')])
		expect(screen.queryByRole('button', {name: 'Choose format'})).toBeNull()
		expect(screen.getByRole('button', {name: 'Active'})).toBeTruthy()
	})

	it('a turn before the others only to a download that still waits', async () => {
		await openDownloads([row('saved', 'done'), row('one', 'pending')])
		press('Open details for Title saved')
		expect(screen.getByRole('button', {name: 'Open folder'})).toBeTruthy()
		expect(screen.queryByRole('button', {name: 'Prioritize'})).toBeNull()
		press('Close')
		press('Open details for Title one')
		expect(screen.getByRole('button', {name: 'Prioritize'})).toBeTruthy()
	})
})

describe('the details of a download', () => {
	const actions = {pause: vi.fn(), resume: vi.fn(), retry: vi.fn(), bulk: vi.fn(), open: vi.fn()}

	it.each([
		['running', 'Pause'],
		['pending', 'Pause'],
		['paused-held', 'Resume'],
		['error', 'Retry'],
		['done', 'Open File']
	] as const)('offer for one that is %s: %s (M-268)', (status, name) => {
		render(<QueueDetailSheet item={row('one', status)} actions={actions} renderError={() => null} showToast={vi.fn()} askFirst={vi.fn()} onClose={vi.fn()} />)
		expect(screen.getByRole('button', {name})).toBeTruthy()
	})

	it('leave a working app behind when the download goes from the list', async () => {
		await openDownloads([row('one', 'paused-held'), row('two', 'paused-held')])
		press('Open details for Title one')
		await window.appApi.queue.cmd.remove({itemId: 'one'})
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
		expect(document.querySelector('.cb-main')?.hasAttribute('inert')).toBe(false)
	})
})

describe('a saved file', () => {
	const SAVED: QueueItem = {...row('saved', 'done'), artifacts: [{id: 'a', kind: 'media', path: 'content://saved/1.mp4', fileName: '1.mp4', discoveredAt: '2026-12-02T00:00:00.000Z'}]}

	it.each([
		['missing', 'This file is no longer there.'],
		['no_app', 'No app on this phone can open this file.'],
		[undefined, 'Creelbox could not open this file.']
	])('that cannot be opened (%s) says so', async (reason, message) => {
		engine.openSavedUri.mockResolvedValue({opened: false, reason})
		await openDownloads([SAVED])
		press(/^Open details for/)
		press('Open File')
		expect(await screen.findByText(message)).toBeTruthy()
	})

	it('in a folder that cannot be shown says so', async () => {
		engine.openDownloadsFolder.mockResolvedValue({opened: false})
		await openDownloads([SAVED])
		press(/^Open details for/)
		press('Open folder')
		expect(await screen.findByText('Creelbox could not open the folder. Look for it in your file manager.')).toBeTruthy()
	})
})

describe('progress of one download', () => {
	/** A row that counts how often its title is read, which is once per drawing or more. */
	function counted(id: string, status: QueueItem['status']): {item: QueueItem; reads: () => number} {
		let reads = 0
		const item = row(id, status)
		Object.defineProperty(item, 'title', {
			enumerable: true,
			get: () => {
				reads += 1
				return id
			}
		})
		return {item, reads: () => reads}
	}

	it('draws no other row again', () => {
		const others = Array.from({length: 5}, (_, n) => counted(`other-${n}`, 'pending'))
		const running = row('running', 'running')
		const props = {searchOpen: false, isOffline: false, onSelectItem: vi.fn(), onPause: vi.fn(), onResume: vi.fn(), onRetry: vi.fn(), onBulk: vi.fn(), onOpenBulk: vi.fn(), onGoToPull: vi.fn()}
		const {rerender} = render(<DownloadsScreen {...props} items={[running, ...others.map(({item}) => item)]} />)
		const before = others.map(({reads}) => reads())
		expect(before.every(reads => reads > 0)).toBe(true)
		rerender(<DownloadsScreen {...props} items={[{...running, progressPercent: 50}, ...others.map(({item}) => item)]} />)
		expect(screen.getByText('50%')).toBeTruthy()
		expect(others.map(({reads}) => reads())).toEqual(before)
	})
})

describe('Clear finished', () => {
	it('removes the saved downloads and leaves every other one', async () => {
		await openDownloads([row('saved-1', 'done'), row('failed', 'error'), row('paused', 'paused-active'), row('stopped', 'cancelled'), row('saved-2', 'done')])
		const clear = vi.spyOn(window.appApi.queue.cmd, 'clearCompleted')
		await pressMore(CLEAR)

		await waitFor(() => expect(shown()).toEqual(['failed', 'paused', 'stopped']))
		expect(clear).toHaveBeenCalledOnce()
		expect(stored()).toEqual(['failed', 'paused', 'stopped'])
		expect(engine.cancelJob).not.toHaveBeenCalled()
		press('More actions')
		expect(screen.getByRole('button', {name: /^Retry failed/})).toBeTruthy()
		expect(screen.queryByRole('button', {name: CLEAR})).toBeNull()
	})

	it('can be undone', async () => {
		await openDownloads([row('saved-1', 'done'), row('failed', 'error'), row('saved-2', 'done')])
		fireEvent.click(screen.getByRole('button', {name: CLEAR}))
		await waitFor(() => expect(shown()).toEqual(['failed']))
		expect(screen.getByText('Removed 2 finished downloads from the list')).toBeTruthy()

		fireEvent.click(screen.getByRole('button', {name: 'Undo'}))
		await waitFor(() => expect(shown().sort()).toEqual(['failed', 'saved-1', 'saved-2']))
		expect(stored().sort()).toEqual(['failed', 'saved-1', 'saved-2'])
	})

	it('is not offered when nothing was saved', async () => {
		await openDownloads([row('failed', 'error'), row('stopped', 'cancelled'), row('paused', 'paused-held')])
		press('More actions')
		expect(screen.queryByRole('button', {name: CLEAR})).toBeNull()
	})
})

describe('a queue that cannot be stored', () => {
	it('is said on the screen, stays there when the next message comes, and names no link', async () => {
		await openDownloads([row('failed', 'error')])
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new DOMException('exceeded the quota', 'QuotaExceededError')
		})
		fireEvent.click(screen.getByRole('button', {name: /^Pull$/}))
		fireEvent.change(await screen.findByLabelText(/Video or playlist links/i), {target: {value: 'https://site.test/new?token=SECRET'}})
		fireEvent.click(screen.getByRole('button', {name: /Quick Pull/i}))

		await waitFor(() => expect(shown()).toHaveLength(2))
		await new Promise(resolve => setTimeout(resolve, 50))
		const toast = document.querySelector('.cb-toast')
		expect(toast?.querySelector('span')?.textContent).toBe("Couldn't save your download list. New downloads may be missing after a restart. Clear finished ones to make room.")
		expect(toast?.querySelector('button')?.textContent).toBe('Dismiss')
		expect(log.mock.calls.filter(([text]) => String(text).startsWith('[queue]'))).toEqual([['[queue] could not be saved', 'QuotaExceededError']])
	})
})

describe('Downloads search', () => {
	it('focuses on open, clears the query on close, and re-opens empty and focused', async () => {
		await openDownloads([row('alpha', 'error'), row('beta', 'paused-active')])

		fireEvent.click(screen.getByRole('button', {name: 'Search downloads'}))
		const input = screen.getByRole('searchbox', {name: 'Search downloads'})
		expect(document.activeElement).toBe(input)

		fireEvent.change(input, {target: {value: 'alpha'}})
		await waitFor(() => expect(shown()).toEqual(['alpha']))

		fireEvent.click(screen.getByRole('button', {name: 'Close search'}))
		await waitFor(() => expect(shown()).toEqual(['alpha', 'beta']))

		fireEvent.click(screen.getByRole('button', {name: 'Search downloads'}))
		const reopened = screen.getByRole('searchbox', {name: 'Search downloads'}) as HTMLInputElement
		expect(reopened.value).toBe('')
		expect(document.activeElement).toBe(reopened)
	})
})
