import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {defaultAppSettings} from '@shared/constants.js'
import {ok} from '@shared/result.js'
import type {AppSettings} from '@shared/types.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

// The native menu works over the startup splash, so a language or theme pick
// can land while initialize() is still waiting on its first reads. The settings
// it read before that pick must not overwrite it. The read being gated here is
// settings.get itself, which is the one initialize() waits on.

type MockApi = ReturnType<typeof buildMockAppApi>
type SettingsResult = Awaited<ReturnType<MockApi['settings']['get']>>

function persisted(): AppSettings {
	const base = defaultAppSettings('/tmp')
	return {...base, common: {...base.common, language: 'de', uiTheme: 'light'}}
}

describe('initialize', () => {
	let api: MockApi
	let resolveSettings!: (value: SettingsResult) => void
	let writes: Promise<unknown>[]

	// Saving a pick is queued, and initialize() does not wait for that queue, so
	// the last write can still be in flight when it returns.
	async function settled(): Promise<void> {
		for (let before = -1; before !== writes.length;) {
			before = writes.length
			await Promise.all(writes)
			await Promise.resolve()
			await Promise.resolve()
		}
	}

	beforeEach(() => {
		api = buildMockAppApi()
		vi.mocked(api.settings.get).mockReturnValue(
			new Promise(resolve => {
				resolveSettings = resolve
			})
		)
		// Saving a pick writes it back into the store from the reply, so the reply
		// has to carry the patch the way the main process does. The shared mock
		// echoes untouched defaults, which would land after initialize() and undo
		// the very pick these tests are about.
		let saved = persisted()
		writes = []
		vi.mocked(api.settings.update).mockImplementation(patch => {
			saved = {...saved, common: {...saved.common, ...patch.common}}
			const reply = Promise.resolve(ok(saved))
			writes.push(reply)
			return reply
		})
		window.appApi = api
		useAppStore.setState({initialized: false, initializing: false, settings: null, language: 'en', uiTheme: 'system'})
	})

	it('keeps a language and theme picked while it waits on its first reads', async () => {
		const starting = useAppStore.getState().initialize()
		await Promise.resolve()

		useAppStore.getState().setLanguage('fr')
		useAppStore.getState().setUiTheme('dark')
		resolveSettings(ok(persisted()))
		await starting
		await settled()

		const state = useAppStore.getState()
		expect([state.language, state.uiTheme]).toEqual(['fr', 'dark'])
		expect(state.settings?.common).toMatchObject({language: 'fr', uiTheme: 'dark'})
		expect(document.documentElement.lang).toBe('fr')
		expect(vi.mocked(api.app.setLanguage).mock.calls.at(-1)).toEqual(['fr'])
	})

	it('keeps a pick that matches the value the store started with', async () => {
		const starting = useAppStore.getState().initialize()
		await Promise.resolve()

		// Saved theme is light; the store starts at system, so this pick changes nothing until the reads land.
		useAppStore.getState().setUiTheme('system')
		useAppStore.getState().setLanguage('fr')
		useAppStore.getState().setLanguage('en')
		resolveSettings(ok(persisted()))
		await starting
		await settled()

		const state = useAppStore.getState()
		expect([state.language, state.uiTheme]).toEqual(['en', 'system'])
		expect(state.settings?.common).toMatchObject({language: 'en', uiTheme: 'system'})
	})

	it('applies the saved language and theme when nothing was picked', async () => {
		const starting = useAppStore.getState().initialize()
		resolveSettings(ok(persisted()))
		await starting
		await settled()

		const state = useAppStore.getState()
		expect([state.language, state.uiTheme]).toEqual(['de', 'light'])
	})
})
