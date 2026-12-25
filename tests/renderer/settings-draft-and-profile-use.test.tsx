import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {FilenameTemplateSetting} from '@renderer/components/settings/DownloadSettingsFields.js'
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
