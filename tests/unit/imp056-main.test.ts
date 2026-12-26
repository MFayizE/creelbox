// @vitest-environment node
import {describe, expect, it, vi, beforeEach} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import type {MenuItemConstructorOptions} from 'electron'

const mockTrayInstance = {setToolTip: vi.fn(), setContextMenu: vi.fn(), on: vi.fn(), destroy: vi.fn(), isDestroyed: vi.fn().mockReturnValue(false)}

vi.mock('electron', () => {
	class MockTray {
		setToolTip = mockTrayInstance.setToolTip
		setContextMenu = mockTrayInstance.setContextMenu
		on = mockTrayInstance.on
		destroy = mockTrayInstance.destroy
		isDestroyed = mockTrayInstance.isDestroyed
	}
	const Menu = {buildFromTemplate: vi.fn().mockImplementation(items => ({_items: items}))}
	const nativeImage = {createFromPath: vi.fn().mockReturnValue({isEmpty: vi.fn().mockReturnValue(false)})}
	return {Tray: MockTray, Menu, nativeImage}
})

import {Menu} from 'electron'
import {TrayManager} from '@main/services/TrayManager.js'

class FakeQueueService extends EventEmitter {
	snapshot() {
		return []
	}
}

function makeWindow(visible = true) {
	return {isDestroyed: vi.fn().mockReturnValue(false), isMinimized: vi.fn().mockReturnValue(false), restore: vi.fn(), isVisible: vi.fn().mockReturnValue(visible), show: vi.fn(), focus: vi.fn(), hide: vi.fn()}
}

describe('IMP-056 TrayManager fixes (M-243)', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockTrayInstance.setToolTip.mockReset()
		mockTrayInstance.setContextMenu.mockReset()
		mockTrayInstance.on.mockReset()
	})

	it('Open menu item always shows the window even when already visible', () => {
		const win = makeWindow(true)
		const langRef = {current: 'en' as const}
		const tray = new TrayManager(win as never, new FakeQueueService() as never, langRef, vi.fn())
		tray.start()

		const calls = vi.mocked(Menu.buildFromTemplate).mock.calls
		const items = calls[calls.length - 1][0] as MenuItemConstructorOptions[]
		const openItem = items.find(item => item.label === 'Open Creelbox' || item.label === 'Open')
		expect(openItem).toBeDefined()
		openItem!.click?.({} as never, undefined, {})
		expect(win.hide).not.toHaveBeenCalled()
		expect(win.show).toHaveBeenCalled()
		expect(win.focus).toHaveBeenCalled()
		tray.destroy()
	})

	it('registers balloon-click handler that shows the window', () => {
		const win = makeWindow(false)
		const langRef = {current: 'en' as const}
		const tray = new TrayManager(win as never, new FakeQueueService() as never, langRef, vi.fn())
		tray.start()

		const balloonCall = mockTrayInstance.on.mock.calls.find(call => call[0] === 'balloon-click')
		expect(balloonCall).toBeDefined()
		;(balloonCall![1] as () => void)()
		expect(win.show).toHaveBeenCalled()
		expect(win.focus).toHaveBeenCalled()
		tray.destroy()
	})

	it('updates tooltip and menu when refreshLanguage is called', () => {
		const win = makeWindow(true)
		const langRef = {current: 'en' as 'en' | 'de'}
		const tray = new TrayManager(win as never, new FakeQueueService() as never, langRef, vi.fn())
		tray.start()

		mockTrayInstance.setToolTip.mockClear()
		langRef.current = 'de'
		tray.refreshLanguage()
		expect(mockTrayInstance.setToolTip).toHaveBeenCalledTimes(1)
		tray.destroy()
	})
})
