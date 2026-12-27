import {act, cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import type {ReactNode} from 'react'
import {afterEach, expect, it, vi} from 'vite-plus/test'

const seen = vi.hoisted((): Array<Record<string, unknown>> => [])
const listeners = vi.hoisted(() => new Map<string, (event: unknown) => void>())

vi.mock('../src/ui/DownloadsScreen.js', () => ({
	DownloadsScreen: (props: Record<string, unknown>): ReactNode => {
		seen.push(props)
		return null
	}
}))
vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		addListener: (name: string, listener: (event: unknown) => void) => {
			listeners.set(name, listener)
			return Promise.resolve({remove: vi.fn()})
		},
		getPendingResults: vi.fn().mockResolvedValue({activeRuns: [], results: []}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: true, metered: false}),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true}),
		requestStoragePermission: vi.fn().mockResolvedValue({granted: true}),
		warmUp: vi.fn().mockResolvedValue({ytDlpVersion: '2026.03.17', pythonVersion: '3.11'}),
		readClipboard: vi.fn().mockResolvedValue({text: ''}),
		stopDownloadService: vi.fn().mockResolvedValue(undefined),
		cancelJob: vi.fn().mockResolvedValue(undefined),
		startDownload: () => new Promise(() => undefined)
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import type {QueueItem} from '@shared/types.js'
import {AndroidApp} from '../src/AndroidApp.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

afterEach(cleanup)

const rows = (): QueueItem[] => seen.at(-1)?.items as QueueItem[]

/** With hundreds of rows a phone cannot draw all of them for every percent of one. */
it('a report of progress gives the list one new row and nothing else', async () => {
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	installAndroidBridge()
	render(<AndroidApp />)
	await act(() => Promise.resolve())
	fireEvent.change(screen.getByLabelText('Video or playlist links'), {target: {value: 'https://site.test/1\nhttps://site.test/2'}})
	fireEvent.click(screen.getByRole('button', {name: 'Pull 2'}))
	await waitFor(() => expect(rows().map(row => row.status)).toEqual(['running', 'pending']))
	await act(() => new Promise(resolve => setTimeout(resolve, 20)))

	const before = seen.at(-1)
	const [running, waiting] = rows()
	act(() => listeners.get('downloadProgress')?.({jobId: running?.id, runId: running?.lastJobId, status: 'downloading', percent: 40}))
	expect(rows()[0]?.progressPercent).toBe(40)
	expect(rows()[1]).toBe(waiting)
	const {items: _before, ...oldProps} = before ?? {}
	const {items: _after, ...newProps} = seen.at(-1) ?? {}
	for (const [name, value] of Object.entries(newProps)) expect(value, name).toBe(oldProps[name])
})
