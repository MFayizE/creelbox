import {render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import type {WindowApi} from '@shared/api.js'

function installWindowApi(platform: NodeJS.Platform): void {
	window.platform = platform
	const windowApi = {close: vi.fn().mockResolvedValue(undefined), isMaximized: vi.fn().mockResolvedValue(false), maximize: vi.fn().mockResolvedValue(undefined), minimize: vi.fn().mockResolvedValue(undefined), onMaximizedChange: vi.fn().mockReturnValue(() => undefined)} satisfies WindowApi
	Object.defineProperty(window, 'appApi', {configurable: true, value: {window: windowApi}})
}

async function renderTitleBar(platform: NodeJS.Platform): Promise<void> {
	vi.resetModules()
	installWindowApi(platform)
	const {TitleBar} = await import('@renderer/components/layout/TitleBar.js')
	render(<TitleBar />)
}

describe('TitleBar window controls', () => {
	afterEach(() => {
		vi.restoreAllMocks()
	})

	it('uses native macOS traffic lights instead of renderer window controls', async () => {
		await renderTitleBar('darwin')

		expect(screen.getByTestId('title-bar')).toHaveTextContent('Creelbox')
		expect(screen.getByTestId('native-window-controls-spacer')).toBeInTheDocument()
		expect(screen.queryByTestId('window-controls-mac')).not.toBeInTheDocument()
		expect(screen.queryByTestId('wc-close')).not.toBeInTheDocument()
	})

	it('carries no share button; sharing lives in the footer and About', async () => {
		await renderTitleBar('linux')

		expect(screen.getAllByRole('button').map(button => button.getAttribute('data-testid'))).toEqual(['wc-minimize', 'wc-maximize', 'wc-close'])
	})

	it('keeps renderer window controls on Windows and Linux', async () => {
		await renderTitleBar('linux')

		expect(screen.getByTestId('window-controls-win')).toBeInTheDocument()
		expect(screen.getByTestId('wc-close')).toBeInTheDocument()
		expect(screen.queryByTestId('native-window-controls-spacer')).not.toBeInTheDocument()
	})

	it('uses logical RTL-safe padding classes for both macOS and Windows/Linux (M-242)', async () => {
		await renderTitleBar('linux')
		expect(screen.getByTestId('title-bar').className).toContain('ps-4')
		expect(screen.getByTestId('title-bar').className).toContain('pe-0')
		expect(screen.getByTestId('title-bar').className).not.toContain('pl-4')
	})

	it('warns when an unknown browser-mock platform knob is passed (M-242)', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const {readKnobs} = await import('@renderer/dev/browserMockKnobs.js')
		expect(readKnobs({search: '?platform=mac'}).platform).toBeNull()
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown platform "mac"'))
		warn.mockRestore()
	})

	it('omits desktop window chrome on Android', async () => {
		await renderTitleBar('android')

		expect(screen.queryByTestId('title-bar')).not.toBeInTheDocument()
		expect(window.appApi.window.isMaximized).not.toHaveBeenCalled()
	})
})
