import {describe, expect, it} from 'vite-plus/test'
import {selectClearCompletedIds, selectClearFailedAndCancelledIds, selectPauseTarget, selectResumeTarget} from '@shared/queueCommandTargets.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'
import {createFakeDownloadService} from '../helpers/fakeDownloadService.js'

describe('IMP-065 stand-ins follow production rules', () => {
	it('M-141 & M-142: createFakeDownloadService provides a typed shared stand-in with stop tracking', async () => {
		const fake = createFakeDownloadService()
		expect(fake.activeCount()).toBe(0)
		const started = await fake.start({url: 'https://www.youtube.com/watch?v=abc', outputDir: '/tmp'})
		expect(started.ok).toBe(true)
		expect(fake.activeCount()).toBe(1)
		await fake.stopActiveProcesses()
		expect(fake.activeCount()).toBe(0)
	})

	it('M-151: queueCommandTargets selects exact rows for pause, resume, clearCompleted, and clearFailedAndCancelled', () => {
		const rows = [
			{id: 'a', status: QUEUE_STATUS.running},
			{id: 'b', status: QUEUE_STATUS.pending},
			{id: 'c', status: QUEUE_STATUS.pausedActive},
			{id: 'd', status: QUEUE_STATUS.done},
			{id: 'e', status: QUEUE_STATUS.error},
			{id: 'f', status: QUEUE_STATUS.cancelled}
		]
		expect(selectPauseTarget(rows[0])).toBe(QUEUE_STATUS.pausedActive)
		expect(selectPauseTarget(rows[1])).toBe(QUEUE_STATUS.pausedHeld)
		expect(selectPauseTarget(rows[3])).toBeNull()
		expect(selectResumeTarget(rows[2])).toBe(QUEUE_STATUS.pending)
		expect(selectResumeTarget(rows[3])).toBeNull()
		expect(selectClearCompletedIds(rows)).toEqual(['d'])
		expect(selectClearFailedAndCancelledIds(rows)).toEqual(['e', 'f'])
	})

	it('M-152: buildMockAppApi validates settings.update and persists valid updates in memory', async () => {
		const api = buildMockAppApi()
		const invalid = await api.settings.update({common: {clipboardWatchEnabled: 'not-a-boolean' as unknown as boolean}})
		expect(invalid.ok).toBe(false)
		const valid = await api.settings.update({common: {clipboardWatchEnabled: true}})
		expect(valid.ok).toBe(true)
		const loaded = await api.settings.get()
		expect(loaded.ok).toBe(true)
		if (loaded.ok) expect(loaded.data.common.clipboardWatchEnabled).toBe(true)
	})

	it('M-310: global test setup blocks unmocked external fetch calls with a clear error', async () => {
		await expect(fetch('https://example.com/blocked')).rejects.toThrow(/External network call blocked/i)
	})
})
