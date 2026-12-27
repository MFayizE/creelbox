import {render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {UpdateCheckControl} from '@renderer/components/system/UpdateCheckControl.js'
import {useUpdateStore} from '@renderer/store/updateStore.js'
import type {UpdateAvailablePayload} from '@shared/types.js'
import {setupUser} from '../helpers/userEvent.js'

const initial = useUpdateStore.getState()

function announce(overrides: Partial<UpdateAvailablePayload>): void {
	useUpdateStore.getState().announce({version: '1.2.0', currentVersion: '1.0.0', installChannel: 'direct', homebrewAvailable: false, ...overrides})
}

describe('UpdateCheckControl', () => {
	const platform = window.platform

	beforeEach(() => {
		window.platform = 'linux'
	})

	afterEach(() => {
		window.platform = platform
		useUpdateStore.setState(initial, true)
		vi.unstubAllGlobals()
	})

	it('sends a read-only AppImage to the download instead of offering an install that main refuses', () => {
		announce({installChannel: 'appimage', appImageSelfUpdateAvailable: false})
		render(<UpdateCheckControl />)

		expect(screen.getByRole('button', {name: 'Download ↗'})).toBeInTheDocument()
		expect(screen.queryByRole('button', {name: 'Install & Restart'})).toBeNull()
	})

	it.each([
		['scoop', 'scoop update creelbox'],
		['flatpak', 'flatpak update io.github.MFayizE.Creelbox']
	] as const)('shows the command a %s user has to run', (installChannel, command) => {
		announce({installChannel})
		render(<UpdateCheckControl />)

		expect(screen.getByTestId('update-command')).toHaveTextContent(command)
		expect(screen.getByRole('button', {name: 'Copy command to clipboard'})).toBeInTheDocument()
		expect(screen.queryByTestId('update-install')).toBeNull()
	})

	it('runs the Homebrew upgrade', async () => {
		const install = vi.fn()
		window.platform = 'darwin'
		useUpdateStore.setState({install})
		announce({installChannel: 'homebrew'})
		render(<UpdateCheckControl />)

		expect(screen.getByRole('status')).toHaveTextContent('Creelbox 1.2.0 is available — update with Homebrew.')
		await setupUser().click(screen.getByRole('button', {name: 'Run & Restart'}))
		expect(install).toHaveBeenCalledOnce()
	})

	it('offers a retry when the install call itself breaks', async () => {
		vi.stubGlobal('appApi', {...window.appApi, updater: {...window.appApi?.updater, install: vi.fn().mockRejectedValue(new Error('no answer'))}})
		announce({})
		render(<UpdateCheckControl />)

		await setupUser().click(screen.getByRole('button', {name: 'Install & Restart'}))

		expect(await screen.findByRole('button', {name: 'Retry'})).toBeEnabled()
		expect(screen.getByRole('status')).toHaveTextContent('no answer')
	})
})
