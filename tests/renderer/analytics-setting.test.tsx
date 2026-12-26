// @vitest-environment jsdom
import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vite-plus/test'
import {AppBehaviorFields} from '@renderer/components/settings/DownloadSettingsFields.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {defaultAppSettings} from '@shared/constants.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

function mount(analyticsEnabled: boolean | undefined): HTMLElement {
	const settings = defaultAppSettings('/tmp')
	Object.defineProperty(window, 'appApi', {writable: true, value: buildMockAppApi()})
	useAppStore.setState({initialized: true, initializing: false, settings: {...settings, common: {...settings.common, analyticsEnabled}}})
	render(<AppBehaviorFields />)
	return screen.getByRole('switch', {name: /anonymous heartbeat/i})
}

describe('anonymous reports setting', () => {
	it('shows off while the choice is unset, which is what the app then does', () => {
		expect(mount(undefined)).not.toBeChecked()
	})

	it('shows the stored choice', () => {
		expect(mount(true)).toBeChecked()
	})
})
