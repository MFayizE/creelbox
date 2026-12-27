// @vitest-environment jsdom
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const {setBarsStyle, setStatusStyle, listener} = vi.hoisted(() => ({setBarsStyle: vi.fn(async (_options: {style: string}) => undefined), setStatusStyle: vi.fn(async (_options: {style: string}) => undefined), listener: async () => ({remove: async () => undefined})}))

vi.mock('@capacitor/core', () => ({Capacitor: {isNativePlatform: () => true}, SystemBars: {setStyle: setBarsStyle}, SystemBarsStyle: {Dark: 'DARK', Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: listener, minimizeApp: async () => undefined}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/keyboard', () => ({Keyboard: {addListener: listener}}))
vi.mock('@capacitor/network', () => ({Network: {addListener: listener, getStatus: async () => ({connected: true, connectionType: 'wifi'})}}))
vi.mock('@capacitor/status-bar', () => ({Style: {Dark: 'DARK', Light: 'LIGHT'}, StatusBar: {setOverlaysWebView: async () => undefined, setStyle: setStatusStyle, setBackgroundColor: async () => undefined}}))
vi.mock('../src/bridge/insetsPlugin.js', () => ({applyKeyboard: vi.fn(), attachNativeInsetsBridge: async () => async () => undefined}))

import {startCapacitorRuntime} from '../src/bridge/capacitorRuntime.js'

describe('the bars of the phone follow the theme of the app, not of the phone', () => {
	let stop: () => Promise<void>

	beforeEach(async () => {
		document.documentElement.classList.add('dark')
		stop = await startCapacitorRuntime({onBackAction: () => true, onIncomingUrl: () => undefined})
	})
	afterEach(async () => {
		await stop()
		document.documentElement.classList.remove('dark')
		vi.clearAllMocks()
	})

	it('asks for both bars, so the navigation buttons get no light band under a dark app', async () => {
		await vi.waitFor(() => expect(setBarsStyle).toHaveBeenLastCalledWith({style: 'DARK'}))
	})

	it('switches both when the theme changes', async () => {
		await vi.waitFor(() => expect(setBarsStyle).toHaveBeenCalled())
		document.documentElement.classList.remove('dark')
		await vi.waitFor(() => expect(setBarsStyle).toHaveBeenLastCalledWith({style: 'LIGHT'}))
		expect(setStatusStyle).toHaveBeenLastCalledWith({style: 'LIGHT'})
	})

	it('leaves the navigation bar clear on Android 8 and 9, where the colour is fixed at the start', () => {
		const activity = readFileSync(path.resolve(import.meta.dirname, '../android/app/src/main/java/com/creelbox/app/MainActivity.kt'), 'utf8')
		expect(activity).toContain('enableEdgeToEdge(navigationBarStyle = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT))')
	})
})
