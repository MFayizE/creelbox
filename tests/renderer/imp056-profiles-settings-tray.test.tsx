import {cleanup, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {DownloadProfileEditor} from '@renderer/components/wizard/DownloadProfileEditor.js'
import {HotkeySettingsSection} from '@renderer/components/wizard/HotkeySettingsSection.js'
import {NetworkPacingSettings} from '@renderer/components/wizard/NetworkPacingSettings.js'
import {ConcurrencyFields} from '@renderer/components/settings/DownloadSettingsFields.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {createDownloadProfileDraft, downloadProfileFromDraft} from '@renderer/store/wizard/downloadProfileDraft.js'
import {BUILTIN_DOWNLOAD_PROFILES} from '@shared/downloadProfiles.js'
import {defaultAppSettings} from '@shared/constants.js'
import {notify, setNotificationSink} from '@renderer/lib/notify.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'
import {setupUser} from '../helpers/userEvent.js'

beforeEach(() => {
	Object.assign(window, {appApi: buildMockAppApi()})
})

afterEach(() => {
	cleanup()
})

describe('IMP-056 profiles, settings, and controls (red-before-green)', () => {
	it('M-104: Escape with a dirty profile draft opens a discard confirmation dialog', async () => {
		const user = setupUser()
		const onOpenChange = vi.fn()
		render(<DownloadProfileEditor open onOpenChange={onOpenChange} initialProfile={BUILTIN_DOWNLOAD_PROFILES[0]} />)

		const nameInput = screen.getByTestId('profiles-editor-name')
		await user.clear(nameInput)
		await user.type(nameInput, 'My Edited Profile')
		await user.keyboard('{Escape}')

		expect(onOpenChange).not.toHaveBeenCalledWith(false)
		expect(screen.getByTestId('profiles-editor-discard-dialog')).toBeInTheDocument()
	})

	it('M-230: downloadProfileFromDraft preserves embed.chapters for audio-only profiles', () => {
		const audioProfile = BUILTIN_DOWNLOAD_PROFILES.find(profile => profile.media.kind === 'audio-only')
		expect(audioProfile).toBeDefined()
		const draft = createDownloadProfileDraft({...audioProfile!, embed: {...audioProfile!.embed, chapters: true}}, {fallbackName: 'Audio', subtitleLanguage: 'en'})
		const saved = downloadProfileFromDraft(draft, '2026-06-18T10:00:00.000Z', () => 'id-1')
		expect(saved.embed.chapters).toBe(true)
	})

	it('M-231: concurrentDownloads stepper stops at min 1 instead of allowing 0', () => {
		const base = defaultAppSettings('/downloads')
		useAppStore.setState({settings: {...base, common: {...base.common, concurrentDownloads: 1}}})
		render(<ConcurrencyFields />)

		const decrease = screen.getByTestId('concurrent-downloads-input-decrease')
		expect(decrease).toBeDisabled()
	})

	it('M-284: clicking Cancel in HotkeySettingsSection stops recording immediately', async () => {
		const user = setupUser()
		render(<HotkeySettingsSection />)

		await user.click(screen.getByTestId('profiles-settings-hotkey-change'))
		const cancel = screen.getByTestId('profiles-settings-hotkey-recording')
		expect(cancel).toBeInTheDocument()
		await user.click(cancel)
		await waitFor(() => {
			expect(screen.queryByTestId('profiles-settings-hotkey-recording')).toBeNull()
		})
	})

	it('M-285: NetworkPacingSettings shows an inline range error when an invalid sleep value is entered', async () => {
		const user = setupUser()
		const base = defaultAppSettings('/downloads')
		useAppStore.setState({settings: {...base, common: {...base.common, networkPacingPreset: 'custom'}}})
		render(<NetworkPacingSettings />)

		const input = screen.getByTestId('pacing-sleep-requests')
		await user.clear(input)
		await user.type(input, '9999')
		await user.tab()

		expect(input).toHaveAttribute('aria-invalid', 'true')
		expect(screen.getByTestId('pacing-sleep-requests-error')).toBeInTheDocument()
	})

	it('M-105: notify.profileDeleted emits an Undo toast action that restores the deleted profile', () => {
		const sink = vi.fn()
		const restore = vi.fn()
		setNotificationSink(sink)
		try {
			notify.profileDeleted(restore)
			expect(sink).toHaveBeenCalledTimes(1)
			const [level, message, id, actions] = sink.mock.calls[0]
			expect(level).toBe('info')
			expect(message).toBe('Profile deleted')
			expect(id).toBe('profile-deleted')
			expect(actions?.[0]?.label).toBe('Undo')
			actions?.[0]?.onClick()
			expect(restore).toHaveBeenCalledTimes(1)
		} finally {
			setNotificationSink(null)
		}
	})
})
