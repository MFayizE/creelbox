import {describe, expect, it} from 'vite-plus/test'
import {defaultAppSettings} from '@shared/constants.js'
import {i18next} from '@shared/i18n/index.js'
import {SETTINGS_NAV_GROUPS, SETTINGS_SECTIONS, settingsSectionPill} from '@renderer/components/settings/settingsSectionsMeta.js'

describe('settingsSectionsMeta', () => {
	it('groups all 10 settings sections across the 4 sidebar groups without duplication', () => {
		const groupedValues = SETTINGS_NAV_GROUPS.flatMap(group => group.items.map(item => item.value))
		expect(groupedValues).toHaveLength(10)
		expect(new Set(groupedValues)).toEqual(new Set(SETTINGS_SECTIONS.map(section => section.value)))
	})

	it('derives concise live status pills from settings state', () => {
		const origPlatform = process.platform
		Object.defineProperty(process, 'platform', {value: 'win32', configurable: true})
		try {
			const settings = defaultAppSettings('/tmp')
			settings.common.hotkeyEnabled = true
			settings.common.hotkeyAccelerator = 'Ctrl+Shift+D'
			settings.common.concurrentDownloads = 3
			settings.common.networkPacingPreset = 'careful'
			settings.common.playlistProbeLimit = 50
			settings.common.hdrPreference = 'sdr'
			settings.common.cookiesMode = 'explore'
			settings.common.exploreEnabled = false

			const base = {uiTheme: 'dark' as const, settings, appVersion: '0.7.4', t: i18next.t}
			expect(settingsSectionPill('appearance', base)).toBe('Dark mode')
			expect(settingsSectionPill('behavior', base)).toBe('Ctrl+Shift+D')
			expect(settingsSectionPill('files', base)).toBeNull()
			expect(settingsSectionPill('downloads', base)).toBe('3×')
			expect(settingsSectionPill('network', base)).toBe('Careful')
			expect(settingsSectionPill('playlists', base)).toBe('50')
			expect(settingsSectionPill('profiles', base)).toBe('SDR')
			expect(settingsSectionPill('cookies', base)).toBe('Explore sign-in')
			expect(settingsSectionPill('explore', base)).toBe('Hidden')
			expect(settingsSectionPill('about', base)).toBe('0.7.4')
		} finally {
			Object.defineProperty(process, 'platform', {value: origPlatform, configurable: true})
		}
	})

	it('formats the behavior hotkey pill using macOS symbols on darwin', () => {
		const origPlatform = process.platform
		Object.defineProperty(process, 'platform', {value: 'darwin', configurable: true})
		try {
			const settings = defaultAppSettings('/tmp')
			settings.common.hotkeyEnabled = true
			settings.common.hotkeyAccelerator = 'Ctrl+Shift+D'

			const base = {uiTheme: 'dark' as const, settings, appVersion: '0.7.4', t: i18next.t}
			expect(settingsSectionPill('behavior', base)).toBe('⌃+⇧+D')
		} finally {
			Object.defineProperty(process, 'platform', {value: origPlatform, configurable: true})
		}
	})
})
