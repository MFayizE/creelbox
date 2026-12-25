// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vite-plus/test'
import {NetworkPacingSettings} from '@renderer/components/wizard/NetworkPacingSettings.js'
import {TooltipProvider} from '@renderer/components/ui/tooltip.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {defaultAppSettings} from '@shared/constants.js'
import type {CommonSettings} from '@shared/types.js'

function summaryFor(common: Partial<CommonSettings>): string {
	window.appApi = buildMockAppApi()
	const base = defaultAppSettings('/tmp')
	useAppStore.setState({settings: {...base, common: {...base.common, ...common}}})
	render(
		<TooltipProvider>
			<NetworkPacingSettings />
		</TooltipProvider>
	)
	const summary = screen.getByTestId('network-pacing-summary').textContent
	cleanup()
	return summary
}

describe('NetworkPacingSettings summary', () => {
	it.each([
		['off', {networkPacingPreset: 'off'}, '0s', '1-3s', '3s'],
		['balanced', {networkPacingPreset: 'balanced'}, '1s', '5-10s', '3s'],
		['careful', {networkPacingPreset: 'careful'}, '2s', '15-45s', '5s'],
		['custom, all empty', {networkPacingPreset: 'custom'}, '1s', '5-10s', '3s'],
		['custom, one field set', {networkPacingPreset: 'custom', pacingSleepRequests: 4}, '4s', '5-10s', '3s'],
		['custom, shortest pause above the balanced longest', {networkPacingPreset: 'custom', pacingSleepInterval: 30}, '1s', '30s', '3s'],
		['custom, no shortest pause', {networkPacingPreset: 'custom', pacingSleepInterval: 0}, '1s', '0s', '3s']
	] satisfies [string, Partial<CommonSettings>, string, string, string][])('names the waits yt-dlp gets: %s', (_name, common, requests, downloads, subtitles) => {
		expect(summaryFor(common)).toBe(`Waits: ${requests} between checks, ${downloads} before media starts, ${subtitles} before subtitle files.`)
	})
})
