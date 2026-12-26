import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem} from '@shared/types.js'

const engine = vi.hoisted(() => ({cancelJob: vi.fn()}))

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

const QUEUE_KEY = 'creelbox:android:queue:v1'
const CLEAR = 'Clear finished'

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

async function openDownloads(rows: QueueItem[]): Promise<void> {
	localStorage.setItem(QUEUE_KEY, JSON.stringify(rows))
	installAndroidBridge()
	render(<AndroidApp />)
	fireEvent.click(await screen.findByRole('button', {name: /^Downloads$/}))
	await waitFor(() => expect(shown()).toHaveLength(rows.length))
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox.android.onboarded.v1', '1')
	engine.cancelJob.mockReset().mockResolvedValue(undefined)
	delete (window as {appApi?: unknown}).appApi
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('Clear finished', () => {
	it('removes the saved downloads and leaves every other one', async () => {
		await openDownloads([row('saved-1', 'done'), row('failed', 'error'), row('paused', 'paused-active'), row('stopped', 'cancelled'), row('saved-2', 'done')])
		const clear = vi.spyOn(window.appApi.queue.cmd, 'clearCompleted')
		fireEvent.click(screen.getByRole('button', {name: CLEAR}))

		await waitFor(() => expect(shown()).toEqual(['failed', 'paused', 'stopped']))
		expect(clear).toHaveBeenCalledOnce()
		expect(stored()).toEqual(['failed', 'paused', 'stopped'])
		expect(engine.cancelJob).not.toHaveBeenCalled()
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
