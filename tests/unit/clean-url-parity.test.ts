// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {cleanUrl, ensureCleanUrlReady} from '@shared/cleanUrl.js'

describe('cleanUrl — YouTube-scoped fallback & parity (M-218 / FUNC-040)', () => {
	it('strips si, pp, and feature on YouTube hosts while preserving them on non-YouTube hosts in fallback mode', () => {
		expect(cleanUrl('https://www.youtube.com/watch?v=abc123&si=tok&pp=foo&feature=share&t=30')).toBe('https://www.youtube.com/watch?v=abc123&t=30')
		expect(cleanUrl('https://youtu.be/abc123?si=tok&feature=youtu.be')).toBe('https://youtu.be/abc123')
		expect(cleanUrl('https://music.youtube.com/watch?v=abc123&si=tok')).toBe('https://music.youtube.com/watch?v=abc123')

		// Non-YouTube hosts keep si/pp/feature when those are legitimate app parameters.
		const nonYt = 'https://example.com/watch?v=1&si=keep&pp=keep&feature=keep'
		expect(cleanUrl(nonYt)).toBe(nonYt)
	})

	it('loads ClearURLs lazily and produces identical output on repeated calls', async () => {
		const sample = 'https://www.youtube.com/watch?v=abc123&utm_source=x&fbclid=y&si=z'
		const before = cleanUrl(sample)
		await ensureCleanUrlReady()
		const after = cleanUrl(sample)
		expect(after).toBe('https://www.youtube.com/watch?v=abc123')
		expect(before).toBe(after)
	})
})
