import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {readFileSync} from 'node:fs'
import path from 'node:path'

const engineSrc = readFileSync(path.resolve(import.meta.dirname, '../src/bridge/installAndroidBridge.ts'), 'utf8')

describe('IMP-043 background downloads, network batching & waiting rows', () => {
	beforeEach(() => {
		vi.restoreAllMocks()
	})

	it('batches holdForNetwork and releaseHeld into a single queue persist (M-264)', () => {
		const holdMatch = /const holdForNetwork[\s\S]*?\n\t\}/m.exec(engineSrc)?.[0] ?? ''
		const releaseMatch = /const releaseHeld[\s\S]*?\n\t\}/m.exec(engineSrc)?.[0] ?? ''
		expect(holdMatch).toContain('savePersistedQueue')
		expect(holdMatch).not.toContain('setQueueItem(')
		expect(releaseMatch).toContain('savePersistedQueue')
		expect(releaseMatch).not.toContain('setQueueItem(')
	})

	it('lifts time-limit scheduler pause when cancelling a time-limit-held row (M-086)', () => {
		const cancelMatch = /const cancelRow[\s\S]*?\n\t\}/m.exec(engineSrc)?.[0] ?? ''
		expect(cancelMatch).toContain('liftTimeLimit')
	})
})
