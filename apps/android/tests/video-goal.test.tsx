import {cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

// The native engine, faked at the plugin boundary, so the bridge's own queue runs.
const engine = vi.hoisted(() => ({startDownload: vi.fn(), cancelJob: vi.fn(), probe: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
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
import {parseNativeProbeJson} from '../src/bridge/androidEnginePlugin.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const POST = 'https://www.instagram.com/p/post/'
const entry = (index: number): Record<string, unknown> => ({id: `media-${index}`, url: POST, title: `Video ${index}`, thumbnail: '', duration: 10, playlistIndex: index, videoId: `media-${index}`, uploader: null})
const NATIVE_POST = JSON.stringify({ok: true, kind: 'playlist', extractor: 'Instagram', extractorKey: 'Instagram', webpageUrl: POST, isMultiVideo: false, playlistId: 'post', playlistTitle: 'Post', entries: [entry(1), entry(2)]})

async function open(profile: string): Promise<void> {
	localStorage.setItem('creelbox:android:active-profile:v1', profile)
	installAndroidBridge()
	const probed = parseNativeProbeJson(NATIVE_POST, POST)
	if (!probed.ok) throw new Error('expected a post')
	vi.spyOn(window.appApi.downloads, 'probe').mockResolvedValue({ok: true, data: probed.data})
	render(<AndroidApp />)
	fireEvent.change(await screen.findByLabelText(/Video or playlist links/i), {target: {value: POST}})
}

async function askedGoals(count: number): Promise<unknown[]> {
	await waitFor(() => expect(engine.startDownload).toHaveBeenCalledTimes(count))
	return engine.startDownload.mock.calls.map(([options]) => (options as {goal?: string}).goal)
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	delete (window as {appApi?: unknown}).appApi
	engine.startDownload.mockReset().mockResolvedValue({ok: true, savedPath: 'Downloads/Creelbox/a.mp4', filename: 'a.mp4'})
})

afterEach(cleanup)

describe('the engine is told what the video is for', () => {
	it.each([
		['1080p', 'smart-tv'],
		['best', 'best-picture'],
		['audio', undefined]
	])('Quick Pull with the %s profile asks for %s', async (profile, goal) => {
		await open(profile)
		fireEvent.click(screen.getByRole('button', {name: /Quick Pull/i}))
		expect(await askedGoals(1)).toEqual([goal])
	})

	it.each([
		['1080p', /Best quality/i, 'best-picture'],
		['best', /Smart TV H\.264/i, 'smart-tv']
	])('the choice in Interactive wins over the %s profile', async (profile, choice, goal) => {
		await open(profile)
		fireEvent.click(screen.getByRole('button', {name: /Interactive/i}))
		await screen.findByText('Video 2')
		fireEvent.click(screen.getByRole('button', {name: /Format \(2\)/i}))
		fireEvent.click(within(screen.getByRole('group', {name: 'Codec'})).getByRole('button', {name: choice}))
		fireEvent.click(screen.getByRole('button', {name: /^Review$/i}))
		fireEvent.click(screen.getByRole('button', {name: /Queue 2 Videos/i}))
		expect(await askedGoals(2)).toEqual([goal, goal])
	})
})
