import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {YT_DLP_PIN} from '../../src/main/services/binary/YtDlpPin.js'

describe('single yt-dlp pin source (M-172)', () => {
	it('exports a valid pinned yt-dlp version and release URL', () => {
		expect(YT_DLP_PIN.version).toMatch(/^\d{4}\.\d{2}\.\d{2}$/)
		expect(YT_DLP_PIN.releaseUrl).toBe(`https://github.com/yt-dlp/yt-dlp/releases/download/${YT_DLP_PIN.version}`)
		expect(YT_DLP_PIN.zipapp.sha256).toMatch(/^[a-f0-9]{64}$/)
	})

	it('is consumed by BundledRuntimeBinaryIndex, check-filename-parity, and check-selection-parity', () => {
		for (const file of ['src/main/services/binary/BundledRuntimeBinaryIndex.ts', 'scripts/check-filename-parity.ts', 'scripts/check-selection-parity.ts']) {
			const text = readFileSync(path.resolve(file), 'utf8')
			expect(text, `${file} should import YtDlpPin`).toContain('YtDlpPin')
		}
	})
})
