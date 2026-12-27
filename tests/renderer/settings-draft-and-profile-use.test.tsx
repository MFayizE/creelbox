import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {setupUser} from '../helpers/userEvent.js'
import {ConcurrencyFields, FilenameTemplateSetting} from '@renderer/components/settings/DownloadSettingsFields.js'
import {DownloadProfilesSettingsTab} from '@renderer/components/wizard/DownloadProfilesSettingsTab.js'
import {NetworkPacingSettings} from '@renderer/components/wizard/NetworkPacingSettings.js'
import {TooltipProvider} from '@renderer/components/ui/tooltip.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {defaultAppSettings} from '@shared/constants.js'
import {ok} from '@shared/result.js'
import type {SettingsPatch} from '@shared/api.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

const INITIAL_STORE = useAppStore.getState()

beforeEach(() => {
	useAppStore.setState(INITIAL_STORE, true)
	window.appApi = buildMockAppApi()
	const base = defaultAppSettings('/tmp')
	vi.mocked(window.appApi.settings.update).mockImplementation(async (patch: SettingsPatch) => {
		const current = useAppStore.getState().settings ?? base
		return ok({...current, common: {...current.common, ...patch.common}, playlist: {...current.playlist, ...patch.playlist}, profiles: {...current.profiles, ...patch.profiles}})
	})
	useAppStore.setState({settings: base})
})

describe('FilenameTemplateSetting local draft (M-063)', () => {
	it('keeps spaces and empty drafts locally while typing and commits on blur or Enter', async () => {
		render(<FilenameTemplateSetting />)
		const input = screen.getByTestId('filename-template-input')

		fireEvent.change(input, {target: {value: ''}})
		expect(input).toHaveValue('')
		expect(window.appApi.settings.update).not.toHaveBeenCalled()

		fireEvent.change(input, {target: {value: '{title} - [{id}]'}})
		expect(input).toHaveValue('{title} - [{id}]')
		expect(window.appApi.settings.update).not.toHaveBeenCalled()

		fireEvent.blur(input)
		await waitFor(() => {
			expect(window.appApi.settings.update).toHaveBeenCalledWith({common: {filenameTemplate: '{title} - [{id}]'}})
		})
	})
})

// Main answers every save with the password masked (settingsHandlers.ts).
function answerWithMaskedProxy(): void {
	vi.mocked(window.appApi.settings.update).mockImplementation(async (patch: SettingsPatch) => {
		const current = useAppStore.getState().settings ?? defaultAppSettings('/tmp')
		const common = {...current.common, ...patch.common}
		return ok({...current, common: {...common, proxyUrl: common.proxyUrl?.replace(/:[^:@/]+@/, ':***@')}})
	})
}

function renderProxyField(): HTMLElement {
	useAppStore.setState({settingsSection: 'network'})
	render(
		<TooltipProvider>
			<DownloadProfilesSettingsTab />
		</TooltipProvider>
	)
	return screen.getByTestId('profiles-settings-proxy-url')
}

describe('proxy address', () => {
	it('saves a typed address once, whole, with its password', async () => {
		answerWithMaskedProxy()
		const user = setupUser()
		const input = renderProxyField()

		await user.type(input, 'http://user:secret@host.example:8080')
		expect(window.appApi.settings.update).not.toHaveBeenCalled()
		expect(input).toHaveValue('http://user:secret@host.example:8080')

		await user.keyboard('{Enter}')
		await waitFor(() => expect(input).toHaveValue('http://user:***@host.example:8080'))
		await user.tab()
		expect(vi.mocked(window.appApi.settings.update).mock.calls).toEqual([[{common: {proxyUrl: 'http://user:secret@host.example:8080'}}]])
	})

	it('brings the saved address back on Escape', async () => {
		const user = setupUser()
		const input = renderProxyField()
		await user.type(input, 'http://one.example:1{Enter}')
		await user.type(input, '23{Escape}')
		expect(input).toHaveValue('http://one.example:1')
		await user.tab()
		expect(window.appApi.settings.update).toHaveBeenCalledTimes(1)
	})

	it('clears without saving what was being typed', async () => {
		const user = setupUser()
		const input = renderProxyField()
		await user.type(input, 'http://one.example:1')
		await user.click(screen.getByTestId('profiles-settings-proxy-url-clear'))
		expect(input).toHaveValue('')
		await waitFor(() => expect(vi.mocked(window.appApi.settings.update).mock.calls).toEqual([[{common: {proxyUrl: ''}}]]))
	})
})

describe('a proxy address nothing can use', () => {
	it('is not saved, and says what an address looks like until it is one', async () => {
		const user = setupUser()
		const input = renderProxyField()

		await user.type(input, 'ftp://host.example:21{Enter}')

		expect(input).toHaveValue('ftp://host.example:21')
		expect(input).toHaveAttribute('aria-invalid', 'true')
		expect(input).toHaveAccessibleDescription(/socks5:\/\/host:port/)
		expect(window.appApi.settings.update).not.toHaveBeenCalled()

		await user.clear(input)
		await user.type(input, 'socks5://host.example:1080{Enter}')
		await waitFor(() => expect(window.appApi.settings.update).toHaveBeenCalledWith({common: {proxyUrl: 'socks5://host.example:1080'}}))
		expect(screen.queryByTestId('profiles-settings-proxy-url-error')).not.toBeInTheDocument()
	})

	it('is named as the fault when it was saved by an earlier version', () => {
		const base = defaultAppSettings('/tmp')
		useAppStore.setState({settings: {...base, common: {...base.common, proxyUrl: 'not a proxy'}}})
		renderProxyField()
		expect(screen.getByTestId('profiles-settings-proxy-url-error')).toBeVisible()
	})
})

describe('number settings', () => {
	it('saves on Enter, and brings the stored number back on Escape', async () => {
		const user = setupUser()
		render(<ConcurrencyFields />)
		const input = screen.getByTestId('concurrent-downloads-input')

		await user.clear(input)
		await user.type(input, '6{Enter}')
		await waitFor(() => expect(window.appApi.settings.update).toHaveBeenCalledWith({common: {concurrentDownloads: 6}}))

		await user.clear(input)
		await user.type(input, '2{Escape}')
		expect(input).toHaveValue(6)
		await user.tab()
		expect(window.appApi.settings.update).toHaveBeenCalledTimes(1)
	})

	it('saves a typed number when the settings page goes away', async () => {
		const user = setupUser()
		const {unmount} = render(<ConcurrencyFields />)
		const input = screen.getByTestId('concurrent-downloads-input')
		await user.clear(input)
		await user.type(input, '6')
		unmount()
		await waitFor(() => expect(window.appApi.settings.update).toHaveBeenCalledWith({common: {concurrentDownloads: 6}}))
	})

	it('saves a wait on Enter and keeps one it refuses in the field', async () => {
		const base = defaultAppSettings('/tmp')
		useAppStore.setState({settings: {...base, common: {...base.common, networkPacingPreset: 'custom'}}})
		const user = setupUser()
		render(
			<TooltipProvider>
				<NetworkPacingSettings />
			</TooltipProvider>
		)
		const input = screen.getByTestId('pacing-sleep-requests')
		await user.type(input, '999{Enter}')
		expect(input).toHaveValue(999)
		expect(screen.getByTestId('pacing-sleep-requests-error')).toBeInTheDocument()

		await user.clear(input)
		await user.type(input, '4{Enter}')
		await waitFor(() => expect(window.appApi.settings.update).toHaveBeenCalledWith({common: {pacingSleepRequests: 4}}))
		expect(screen.queryByTestId('pacing-sleep-requests-error')).not.toBeInTheDocument()
	})
})

describe('setActiveDownloadProfile on hidden profile (M-064 / OD-019)', () => {
	it('re-enables a hidden built-in profile when it is activated', async () => {
		const base = defaultAppSettings('/tmp')
		useAppStore.setState({settings: {...base, profiles: {...base.profiles, active: {kind: 'builtin', id: 'balanced'}, enabledOverrides: {'audio-only': false}}}})

		await act(async () => {
			await useAppStore.getState().setActiveDownloadProfile({kind: 'builtin', id: 'audio-only'})
		})

		const next = useAppStore.getState().settings?.profiles
		expect(next?.active).toEqual({kind: 'builtin', id: 'audio-only'})
		expect(next?.enabledOverrides?.['audio-only']).not.toBe(false)
	})
})
