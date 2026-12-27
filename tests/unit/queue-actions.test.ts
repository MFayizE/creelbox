import {describe, expect, it} from 'vite-plus/test'
import {admitAgainstLive, canApplyQueueActionToItem, planQueueAction} from '@shared/queueActions.js'
import type {QueueItem} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

describe('planQueueAction', () => {
	it('pauses pending and running items while skipping invalid statuses', () => {
		const result = planQueueAction('pause', [makeItem({id: 'pending', status: 'pending'}), makeItem({id: 'running', status: 'running'}), makeItem({id: 'done', status: 'done'}), makeItem({id: 'paused', status: 'paused-active'})])

		expect(result.applicableIds).toEqual(['pending', 'running'])
		expect(result.skipped).toEqual([
			{itemId: 'done', status: 'done', reason: 'invalid-status'},
			{itemId: 'paused', status: 'paused-active', reason: 'invalid-status'}
		])
	})

	it('resumes both pause states only', () => {
		const result = planQueueAction('resume', [makeItem({id: 'held', status: 'paused-held'}), makeItem({id: 'active', status: 'paused-active'}), makeItem({id: 'running', status: 'running'})])

		expect(result.applicableIds).toEqual(['held', 'active'])
		expect(result.skipped).toEqual([{itemId: 'running', status: 'running', reason: 'invalid-status'}])
	})

	it('cancels in-flight queue items only', () => {
		const result = planQueueAction('cancel', [makeItem({id: 'pending', status: 'pending'}), makeItem({id: 'running', status: 'running'}), makeItem({id: 'held', status: 'paused-held'}), makeItem({id: 'active', status: 'paused-active'}), makeItem({id: 'error', status: 'error'})])

		expect(result.applicableIds).toEqual(['pending', 'running', 'held', 'active'])
		expect(result.skipped).toEqual([{itemId: 'error', status: 'error', reason: 'invalid-status'}])
	})

	it('retries error and cancelled items only', () => {
		const result = planQueueAction('retry', [makeItem({id: 'error', status: 'error'}), makeItem({id: 'cancelled', status: 'cancelled'}), makeItem({id: 'done', status: 'done'})])

		expect(result.applicableIds).toEqual(['error', 'cancelled'])
		expect(result.skipped).toEqual([{itemId: 'done', status: 'done', reason: 'invalid-status'}])
	})

	it('does not offer retry for terminal probe errors with no runnable job', () => {
		const probeError = makeItem({id: 'probe-error', status: 'error', job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video', error: {kind: 'unknown', raw: 'probe failed'}})

		expect(canApplyQueueActionToItem('retry', probeError)).toBe(false)
		expect(planQueueAction('retry', [probeError]).applicableIds).toEqual([])
	})

	it('removes non-running items only', () => {
		const result = planQueueAction('remove', [makeItem({id: 'pending', status: 'pending'}), makeItem({id: 'running', status: 'running'}), makeItem({id: 'done', status: 'done'})])

		expect(result.applicableIds).toEqual(['pending', 'done'])
		expect(result.skipped).toEqual([{itemId: 'running', status: 'running', reason: 'invalid-status'}])
	})

	it('changes output target only for items with no download of their own in the old folder', () => {
		const result = planQueueAction('change-output-target', [
			makeItem({id: 'fresh', status: 'pending', lastJobId: undefined, tempDir: undefined, progressPercent: 0}),
			makeItem({id: 'started-pending', status: 'pending', lastJobId: 'job-old', progressPercent: 0}),
			makeItem({id: 'resume-pending', status: 'pending', progressPercent: 0, resumeContext: {kind: 'media-retry', tempDir: '/tmp/.creelbox-temp/resume', reason: 'media-transfer', failureKind: 'network'}}),
			makeItem({id: 'running', status: 'running'}),
			makeItem({id: 'active', status: 'paused-active'}),
			makeItem({id: 'held', status: 'paused-held'}),
			// Paused while its parked job was resuming: that job still works in the old folder.
			makeItem({id: 'held-with-job', status: 'paused-held', lastJobId: 'job-parked'}),
			makeItem({id: 'done', status: 'done'}),
			makeItem({id: 'cancelled', status: 'cancelled'}),
			makeItem({id: 'failed', status: 'error', error: {kind: 'outOfDiskSpace', raw: 'No space left on device'}}),
			// A link that never resolved has no download to send anywhere.
			makeItem({id: 'failed-link', status: 'error', job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video', error: {kind: 'unknown', raw: 'probe failed'}})
		])

		expect(result.applicableIds).toEqual(['fresh', 'held', 'cancelled', 'failed'])
		expect(result.skipped).toEqual([
			{itemId: 'started-pending', status: 'pending', reason: 'invalid-status'},
			{itemId: 'resume-pending', status: 'pending', reason: 'invalid-status'},
			{itemId: 'running', status: 'running', reason: 'invalid-status'},
			{itemId: 'active', status: 'paused-active', reason: 'invalid-status'},
			{itemId: 'held-with-job', status: 'paused-held', reason: 'invalid-status'},
			{itemId: 'done', status: 'done', reason: 'invalid-status'},
			{itemId: 'failed-link', status: 'error', reason: 'invalid-status'}
		])
	})

	it('keeps output-target planning out of the generic queue command action set', () => {
		expect(canApplyQueueActionToItem('change-output-target', makeItem({id: 'fresh', status: 'pending', lastJobId: undefined, tempDir: undefined, progressPercent: 0}))).toBe(true)
	})
})

describe('admitAgainstLive', () => {
	const POST = 'https://www.instagram.com/p/post/'
	const item = (id: string, index: number, overrides: Partial<QueueItem> = {}): QueueItem => makeItem({id, status: 'pending', url: POST, sourceItem: {index, id: `media-${index}`}, ...overrides})

	it('admits every item of one post, though they share its URL', () => {
		const admission = admitAgainstLive([item('a', 1), item('b', 2), item('c', 3)], [])
		expect(admission).toMatchObject({ok: true, skippedAlreadyQueued: 0})
		expect(admission.ok && admission.admitted.map(row => row.id)).toEqual(['a', 'b', 'c'])
	})

	it('leaves out and counts only the items already live', () => {
		const admission = admitAgainstLive([item('a', 1), item('b', 2)], [item('live', 1), item('finished', 2, {status: 'done'})])
		expect(admission).toMatchObject({ok: true, skippedAlreadyQueued: 1})
		expect(admission.ok && admission.admitted.map(row => row.id)).toEqual(['b'])
	})

	it('refuses a batch whose items are all live', () => {
		expect(admitAgainstLive([item('a', 1), item('b', 2)], [item('live-1', 1), item('live-2', 2)])).toMatchObject({ok: false, duplicate: {id: 'a'}})
	})

	it('still queues an ordinary URL once, however often it is listed', () => {
		const row = (id: string): QueueItem => makeItem({id, status: 'pending', url: 'https://youtu.be/x'})
		const admission = admitAgainstLive([row('first'), row('repeat')], [])
		expect(admission.ok && admission.admitted.map(entry => entry.id)).toEqual(['first'])
		expect(admitAgainstLive([row('again')], [row('live')]).ok).toBe(false)
	})
})
