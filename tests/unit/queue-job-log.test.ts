// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {QueueJobLog} from '@main/services/download/queueJobLog.js'

describe('QueueJobLog redaction (IMP-016 hand-off / M-197)', () => {
	it('redacts ffmpeg segment opens, signed URLs, public IPs, and encoded tokens before storing in memory', () => {
		const log = new QueueJobLog()
		log.record('row-1', 'job-1', "[https @ 0x7f1a] Opening 'https://rr1---sn-abc.googlevideo.com/videoplayback?expire=1700000000&ip=203.0.113.42&sig=SUPERSECRET&sq=12' for reading")
		log.record('row-1', 'job-1', "Input #0, mov,mp4, from 'https://cdn.example.com/media.mp4?auth_token=TOPSECRET&client_ip=198.51.100.7'")
		log.record('row-1', 'job-1', 'WARNING: redirect failed for https://example.com/watch?next=https%3A%2F%2Fcdn.example.com%2Fv%3Fip%3D203.0.113.99%26sig%3DENCODEDSECRET')

		const lines = log.read('row-1')
		expect(lines).toHaveLength(3)
		expect(lines[0]).toContain('Opening segment 12 on rr1---sn-abc.googlevideo.com')
		expect(lines[0]).not.toContain('203.0.113.42')
		expect(lines[0]).not.toContain('SUPERSECRET')
		expect(lines[1]).not.toContain('TOPSECRET')
		expect(lines[1]).not.toContain('198.51.100.7')
		expect(lines[2]).not.toContain('203.0.113.99')
		expect(lines[2]).not.toContain('ENCODEDSECRET')
	})
})

describe('QueueJobLog rows', () => {
	it('keeps the log of a run that ended until the next run of the row says something', () => {
		const log = new QueueJobLog()
		log.record('row-1', 'job-1', 'ERROR: the site refused the download')
		log.record('row-2', 'job-2', '[download] Destination: other.mp4')
		expect(log.read('row-1')).toEqual(['ERROR: the site refused the download'])

		log.record('row-1', 'job-3', '[download] Destination: video.mp4')
		expect(log.read('row-1')).toEqual(['[download] Destination: video.mp4'])
		expect(log.read('row-2')).toEqual(['[download] Destination: other.mp4'])
	})

	it('holds a limited number of rows, the least recently written going first', () => {
		const log = new QueueJobLog()
		for (let row = 0; row < 41; row++) log.record(`row-${row}`, `job-${row}`, 'line')
		expect(log.read('row-0')).toEqual([])
		expect(log.read('row-1')).toEqual(['line'])
	})
})
