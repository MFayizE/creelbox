import {describe, expect, it} from 'vite-plus/test'
import {exploreSessionWindowWebPreferences, exploreViewWebPreferences, hiddenTokenWindowWebPreferences, mainWindowWebPreferences} from '@main/windowWebPreferences.js'

const FAKE_SESSION = {} as Electron.Session

describe('windowWebPreferences (M-134)', () => {
	it('locks down main window with sandbox, contextIsolation, and no nodeIntegration', () => {
		const prefs = mainWindowWebPreferences({preloadPath: '/preload.cjs', backgroundThrottling: true, zoomFactor: 1.25, additionalArguments: ['--ch=stable']})
		expect(prefs).toEqual({preload: '/preload.cjs', zoomFactor: 1.25, contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: true, additionalArguments: ['--ch=stable']})
	})

	it('locks down Explore view and disables devTools in packaged builds', () => {
		expect(exploreViewWebPreferences({session: FAKE_SESSION, isPackaged: true})).toEqual({session: FAKE_SESSION, sandbox: true, contextIsolation: true, nodeIntegration: false, devTools: false, backgroundThrottling: true})
		expect(exploreViewWebPreferences({session: FAKE_SESSION, isPackaged: false}).devTools).toBe(true)
	})

	it('locks down Explore session check window', () => {
		expect(exploreSessionWindowWebPreferences(FAKE_SESSION)).toEqual({session: FAKE_SESSION, sandbox: true, contextIsolation: true, nodeIntegration: false})
	})

	it('locks down hidden YouTube token window', () => {
		expect(hiddenTokenWindowWebPreferences(FAKE_SESSION)).toEqual({session: FAKE_SESSION, sandbox: true, nodeIntegration: false, contextIsolation: true})
	})
})
