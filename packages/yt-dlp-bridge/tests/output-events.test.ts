import {describe, expect, it} from 'vite-plus/test'
import {parseYtDlpOutputLine} from '../src/output-events.js'

describe('parseYtDlpOutputLine — correctness & linear-time ReDoS safety (M-217)', () => {
	it('parses standard destination, merger, already-downloaded, move, sidecar, sleep, and retry lines', () => {
		expect(parseYtDlpOutputLine('[download] Destination: /tmp/video.mp4')).toEqual({kind: 'destination', path: '/tmp/video.mp4'})
		expect(parseYtDlpOutputLine('[Merger] Merging formats into "/tmp/out.mkv"')).toEqual({kind: 'merge', path: '/tmp/out.mkv'})
		expect(parseYtDlpOutputLine('[Merger] Merging formats into /tmp/out.mp4')).toEqual({kind: 'merge', path: '/tmp/out.mp4'})
		expect(parseYtDlpOutputLine('[download] /tmp/video.mp4 has already been downloaded')).toEqual({kind: 'already-downloaded', path: '/tmp/video.mp4'})
		expect(parseYtDlpOutputLine('[MoveFiles] Moving file "/tmp/a.mkv" to "/out/a.mkv"')).toEqual({kind: 'move', from: '/tmp/a.mkv', to: '/out/a.mkv'})
		expect(parseYtDlpOutputLine('[info] Writing video metadata as JSON to: /tmp/info.json')).toEqual({kind: 'artifact', path: '/tmp/info.json'})
		expect(parseYtDlpOutputLine('Sleeping 3.5 seconds ...')).toEqual({kind: 'sleep', seconds: 4})
		expect(parseYtDlpOutputLine('Unable to communicate with SponsorBlock API: timeout. Retrying (2/5)')).toEqual({kind: 'sponsorblock-retry', attempt: 2, total: 5})
		expect(parseYtDlpOutputLine('Got error: connection reset. Retrying (1/3)')).toEqual({kind: 'transfer-retry', attempt: 1, total: 3})
	})

	it('parses 128 KB adversarial lines in < 50 ms without catastrophic backtracking', () => {
		const adversarial = [`[download]${' '.repeat(128 * 1024)}x`, `Unable to communicate with SponsorBlock API:${'a'.repeat(128 * 1024)}`, `Got error:${'a'.repeat(128 * 1024)}`, `[download] ${'x '.repeat(64 * 1024)}`]
		for (const line of adversarial) {
			const start = performance.now()
			parseYtDlpOutputLine(line)
			expect(performance.now() - start).toBeLessThan(50)
		}
	})
})
