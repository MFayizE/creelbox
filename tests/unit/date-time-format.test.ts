import {describe, expect, it} from 'vite-plus/test'
import {dateLocale, formatDateTime} from '@renderer/lib/dateTimeFormat.js'

const FINISHED_AT = '2026-05-15T12:00:00.000Z'

describe('dateLocale', () => {
	it('keeps the region of the system while the app speaks its language', () => {
		expect(dateLocale('en', ['en-GB', 'de'])).toBe('en-GB')
		expect(dateLocale('zh-Hant', ['zh-TW'])).toBe('zh-TW')
	})

	it('follows the app when it speaks another language than the system', () => {
		expect(dateLocale('de', ['en-US', 'en'])).toBe('de')
		expect(dateLocale('de', [])).toBe('de')
	})
})

describe('formatDateTime', () => {
	it('writes a date in the language of the app, not of the system', () => {
		expect(formatDateTime(FINISHED_AT, 'fr')).toBe(new Intl.DateTimeFormat('fr', {dateStyle: 'medium', timeStyle: 'short'}).format(new Date(FINISHED_AT)))
		expect(formatDateTime(FINISHED_AT, 'fr')).toContain('mai')
		expect(formatDateTime(FINISHED_AT, 'de')).toContain('15.05.2026')
	})

	it('has nothing to say about a missing or unreadable date', () => {
		expect(formatDateTime(null, 'en')).toBeNull()
		expect(formatDateTime(undefined, 'en')).toBeNull()
		expect(formatDateTime('not a date', 'en')).toBeNull()
	})
})
