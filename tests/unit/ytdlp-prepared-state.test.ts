// @vitest-environment node
import {describe, expect, it, vi} from 'vite-plus/test'
import {YtDlp} from '@main/services/YtDlp.js'
import type {BinaryManager} from '@main/services/BinaryManager.js'
import type {TokenService} from '@main/services/TokenService.js'

vi.mock('@main/services/ytDlpJsRuntime.js', async importOriginal => {
	const actual = await importOriginal<typeof import('@main/services/ytDlpJsRuntime.js')>()
	return {...actual, probeElectronNodeRuntime: vi.fn().mockResolvedValue({ok: true, runtime: {kind: 'electron-node', executablePath: process.execPath, version: '24.21.0'}, output: 'v24.21.0'})}
})

describe('YtDlp atomic prepared state (M-225)', () => {
	it('leaves nothing prepared if a later step fails, and clears prepared state when BinaryManager invalidates', async () => {
		const hook: {listener: (() => void) | null} = {listener: null}
		const binaryManager = {
			ensureYtDlp: vi.fn().mockResolvedValue('/bin/yt-dlp'),
			ensureFFmpeg: vi.fn().mockRejectedValueOnce(new Error('ffmpeg missing')).mockResolvedValue('/bin/ffmpeg'),
			ensureFFprobe: vi.fn().mockResolvedValue('/bin/ffprobe'),
			getLastDiagnostic: vi.fn().mockReturnValue(null),
			onInvalidateResolved: vi.fn((listener: () => void) => {
				hook.listener = listener
				return () => {
					hook.listener = null
				}
			})
		} as unknown as BinaryManager
		const tokenService = {} as TokenService
		const settingsStore = {get: vi.fn().mockResolvedValue({common: {}})}

		const ytDlp = new YtDlp(binaryManager, tokenService, settingsStore)

		await expect(ytDlp.prepare()).rejects.toThrow('ffmpeg missing')
		expect(ytDlp.ffmpegPath).toBeNull()

		await ytDlp.prepare()
		expect(ytDlp.ffmpegPath).toBe('/bin/ffmpeg')

		expect(hook.listener).not.toBeNull()
		hook.listener?.()
		expect(ytDlp.ffmpegPath).toBeNull()
	})
})
