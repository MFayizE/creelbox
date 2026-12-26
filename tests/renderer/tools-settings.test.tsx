import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {ok} from '@shared/result.js'
import {ToolsSettingsFields} from '@renderer/components/system/ToolsSettingsFields.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

afterEach(() => {
	cleanup()
})

describe('ToolsSettingsFields (M-065 / FUNC-027)', () => {
	it('shows active yt-dlp and FFmpeg source/version and resets a custom path back to default', async () => {
		const api = buildMockAppApi()
		const getToolsInfo = vi
			.fn()
			.mockResolvedValueOnce(ok({ytDlp: {source: 'custom', version: '2026.03.17', resolvedPath: '/opt/custom/yt-dlp', customPath: '/opt/custom/yt-dlp'}, ffmpeg: {source: 'managed', version: 'ffmpeg 7.1', resolvedPath: '/managed/ffmpeg', customPath: null}}))
			.mockResolvedValueOnce(ok({ytDlp: {source: 'managed', version: '2026.03.17', resolvedPath: '/managed/yt-dlp', customPath: null}, ffmpeg: {source: 'managed', version: 'ffmpeg 7.1', resolvedPath: '/managed/ffmpeg', customPath: null}}))
		api.app.getToolsInfo = getToolsInfo
		window.appApi = api

		render(<ToolsSettingsFields />)

		await waitFor(() => expect(screen.getByTestId('setting-tool-ytDlp').textContent).toContain('2026.03.17'))
		expect(screen.getByTestId('setting-tool-ytDlp').textContent).toContain('/opt/custom/yt-dlp')
		expect(screen.getByTestId('setting-tool-ffmpeg').textContent).toContain('ffmpeg 7.1')
		expect(screen.queryByTestId('btn-reset-tool-ffmpeg')).toBeNull()

		fireEvent.click(screen.getByTestId('btn-reset-tool-ytDlp'))

		await waitFor(() => expect(api.settings.update).toHaveBeenCalledWith({common: {binaryOverrides: {ytDlp: undefined}}}))
		expect(api.app.warmUp).toHaveBeenCalledWith({force: true})
		await waitFor(() => expect(screen.queryByTestId('btn-reset-tool-ytDlp')).toBeNull())
	})
})
