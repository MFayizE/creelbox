import {describe, expect, it, vi} from 'vite-plus/test'
import {hasAnalyticsConsent} from '@shared/analyticsConsent.js'
import {createHeartbeat} from '@main/services/heartbeat.js'
import {WarmupReporter} from '@main/services/WarmupReporter.js'

// Statistics need a clear yes. A value that is missing for any reason (an old
// or hand-edited settings file, a changed default) is a no.
describe('hasAnalyticsConsent', () => {
	it('is true only for an explicit yes', () => {
		expect(hasAnalyticsConsent({analyticsEnabled: true})).toBe(true)
		expect(hasAnalyticsConsent({analyticsEnabled: false})).toBe(false)
		expect(hasAnalyticsConsent({analyticsEnabled: undefined})).toBe(false)
		expect(hasAnalyticsConsent({})).toBe(false)
		expect(hasAnalyticsConsent(undefined)).toBe(false)
	})

	it('sends no heartbeat and records no day while the choice is unset', async () => {
		const send = vi.fn(async () => undefined)
		const record = vi.fn()
		const snapshot = {appVersion: '1.0.1', platform: 'win32' as const, arch: 'x64', osVersion: '10.0.26100', installChannel: 'direct' as const, appLocale: 'en', osLocale: 'en-US'}
		const heartbeat = createHeartbeat({send, now: () => new Date('2026-12-24T10:00:00Z'), isEnabled: () => hasAnalyticsConsent({}), snapshot: () => snapshot, history: () => ({}), hasEarlierInstall: async () => false, record})

		expect(await heartbeat.maybeSend()).toBe(false)
		expect(send).not.toHaveBeenCalled()
		expect(record).not.toHaveBeenCalled()
	})

	it('sends and keeps no warmup report while the choice is unset', async () => {
		const send = vi.fn(async () => true)
		const write = vi.fn()
		const reporter = new WarmupReporter({
			state: {read: () => ({attempt: 0, firstPending: false, kept: []}), write},
			send,
			context: () => ({appVersion: '1.0.1', platform: 'win32', arch: 'x64', osLocale: 'en-US'}),
			hasManagedInstall: async () => false,
			manifestSource: () => 'remote',
			isEnabled: () => hasAnalyticsConsent({}),
			now: () => 1_000
		})
		const run = reporter.runStarted()
		run.progress({binary: 'yt-dlp', phase: 'downloading', bytesDownloaded: 0, totalBytes: 18_000_000})
		await reporter.quit()

		expect(send).not.toHaveBeenCalled()
		expect(write).not.toHaveBeenCalledWith(expect.objectContaining({kept: [expect.anything()]}))
	})
})
