// @vitest-environment jsdom
import {fireEvent, render, screen, within} from '@testing-library/react'
import {describe, expect, it} from 'vite-plus/test'
import {DownloadProfilesSettingsTab} from '@renderer/components/wizard/DownloadProfilesSettingsTab.js'

const NAV = ['Appearance', 'Behaviour', 'Files and folders', 'Downloads', 'Network', 'Playlists', 'Profiles', 'Cookies', 'Explore', 'About'] as const

describe('Settings sections', () => {
	it('walks the grouped sections down the side', () => {
		render(<DownloadProfilesSettingsTab />)

		const nav = screen.getByTestId('settings-sections')
		const labels = [...nav.querySelectorAll('[data-section-label]')].map(item => item.textContent?.trim())
		expect(labels).toEqual([...NAV])
	})

	it('shows one section at a time, and the one the nav marks', () => {
		render(<DownloadProfilesSettingsTab />)

		const shown = (): string[] => [...document.querySelectorAll<HTMLElement>('[data-settings-section]')].filter(section => !section.hidden).map(section => section.dataset.settingsSection ?? '')
		expect(shown()).toEqual(['appearance'])
		expect(screen.getByTestId('settings-heading-appearance')).toBeInTheDocument()

		fireEvent.click(screen.getByRole('button', {name: /^Cookies/}))

		expect(shown()).toEqual(['cookies'])
		expect(screen.getByTestId('cookies-source')).toBeInTheDocument()
	})

	it('reaches every section from the nav', () => {
		render(<DownloadProfilesSettingsTab />)

		const nav = within(screen.getByTestId('settings-sections'))
		for (const name of NAV) {
			fireEvent.click(nav.getByRole('button', {name: new RegExp(`^${name}`)}))
			const section = [...document.querySelectorAll<HTMLElement>('[data-settings-section]')].find(candidate => !candidate.hidden)
			expect(section?.querySelector('.settings-group'), name).not.toBeNull()
		}
	})

	it('searches across sections, not only the one on screen', () => {
		render(<DownloadProfilesSettingsTab query="cookies" />)

		const shown = [...document.querySelectorAll<HTMLElement>('[data-settings-section]')].filter(section => !section.hidden && !section.hasAttribute('data-filtered-out')).map(section => section.dataset.settingsSection ?? '')
		expect(shown).toEqual(['cookies'])
		expect(screen.queryByTestId('settings-heading-appearance')).toBeNull()
	})

	it('scrolls the sections, not the screen around them', () => {
		render(<DownloadProfilesSettingsTab />)

		// The nav has to stay put while a long settings screen moves under it.
		expect(screen.getByTestId('settings-scrollport')).toHaveClass('overflow-y-auto')
		expect(screen.getByTestId('settings-sections')).not.toHaveClass('overflow-y-hidden')
	})
})
