import {describe, expect, it} from 'vite-plus/test'
import {formatDuration, formatEntryDuration} from '@renderer/lib/formatDuration.js'

describe('formatDuration', () => {
	it('reads as minutes and seconds, with hours only when there are any', () => {
		expect(formatDuration(59)).toBe('0:59')
		expect(formatDuration(61)).toBe('1:01')
		expect(formatDuration(3_725)).toBe('1:02:05')
	})

	// Many sites report 93.483 seconds, which used to be shown as "1:33.483".
	it('rounds a fraction of a second away, and carries it into the minute', () => {
		expect(formatDuration(93.483)).toBe('1:33')
		expect(formatDuration(119.7)).toBe('2:00')
		expect(formatDuration(3_599.6)).toBe('1:00:00')
	})

	it('names a live stream, and leaves an unknown length open', () => {
		expect(formatDuration(0, 'live')).toBe('live')
		expect(formatEntryDuration(undefined, 'live')).toBe('—')
	})
})
