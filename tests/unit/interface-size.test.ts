import {EventEmitter} from 'node:events'
import {describe, expect, it, vi} from 'vite-plus/test'
import {applyInterfaceSize, keepInterfaceSize} from '@main/interfaceSize.js'

function fakeWindow() {
	const webContents = Object.assign(new EventEmitter(), {setZoomFactor: vi.fn()})
	return {webContents, isDestroyed: vi.fn(() => false)}
}

describe('interface size of the main window', () => {
	it('puts the saved size back on every load, because Chromium restores its own', () => {
		const window = fakeWindow()
		let zoom = 1.25
		keepInterfaceSize(window as never, () => zoom)
		window.webContents.emit('dom-ready')
		zoom = 1.5
		window.webContents.emit('dom-ready')
		expect(window.webContents.setZoomFactor.mock.calls).toEqual([[1.25], [1.5]])
	})

	it('leaves a closed window alone', () => {
		const window = fakeWindow()
		window.isDestroyed.mockReturnValue(true)
		applyInterfaceSize(window as never, 1.5)
		expect(window.webContents.setZoomFactor).not.toHaveBeenCalled()
	})
})
