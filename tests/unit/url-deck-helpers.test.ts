import {describe, expect, it} from 'vite-plus/test'
import {cleanDeckPasteText, dropUrlFromBatchText} from '@renderer/components/wizard/urlDeckHelpers.js'

describe('urlDeckHelpers', () => {
	it('cleans tracking parameters across multi-line pasted links while preserving line breaks', () => {
		const raw = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=track123\nhttps://www.youtube.com/watch?v=9bZkp7q19f0&pp=ygU'
		const cleaned = cleanDeckPasteText(raw)
		expect(cleaned).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://www.youtube.com/watch?v=9bZkp7q19f0')
	})

	it('drops matching batch URLs even when the raw line includes tracking params', () => {
		const raw = 'https://www.youtube.com/watch?v=one11111111&si=foo\nhttps://www.youtube.com/watch?v=two22222222'
		expect(dropUrlFromBatchText(raw, 'https://www.youtube.com/watch?v=one11111111')).toBe('https://www.youtube.com/watch?v=two22222222')
	})

	it('drops only the matching link token when links share a line, list prefix, or trailing dot (M-220)', () => {
		expect(dropUrlFromBatchText('https://vimeo.com/1, https://vimeo.com/2', 'https://vimeo.com/1')).toBe('https://vimeo.com/2')
		expect(dropUrlFromBatchText('https://vimeo.com/1 https://vimeo.com/2', 'https://vimeo.com/2')).toBe('https://vimeo.com/1')
		expect(dropUrlFromBatchText('1. https://vimeo.com/1\n2. https://vimeo.com/2', 'https://vimeo.com/1')).toBe('2. https://vimeo.com/2')
		expect(dropUrlFromBatchText('https://vimeo.com/1. https://vimeo.com/2', 'https://vimeo.com/1')).toBe('https://vimeo.com/2')
		// Must never truncate a longer URL sharing the same prefix.
		expect(dropUrlFromBatchText('https://vimeo.com/1 https://vimeo.com/11', 'https://vimeo.com/1')).toBe('https://vimeo.com/11')
	})
})
