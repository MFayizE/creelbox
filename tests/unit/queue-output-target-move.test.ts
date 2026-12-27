// @vitest-environment node

import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem, QueueResumeContext} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

const fsMock = vi.hoisted(() => ({mkdir: vi.fn(), writeFile: vi.fn(), unlink: vi.fn()}))

vi.mock('node:fs/promises', () => fsMock)

// The queue as the command sees it. `items` is the live list, `cleaned` the rows
// whose partial files were deleted, each as it was at that moment.
function makeHost(items: QueueItem[], starting: string[] = []) {
	const cleaned: QueueItem[] = []
	const patchItem = vi.fn((itemId: string, _reason: string, patcher: (item: QueueItem) => QueueItem) => {
		const index = items.findIndex(item => item.id === itemId)
		const item = items[index]
		if (item) items[index] = patcher(item)
	})
	const cleanup = {
		cleanupResumeContext: (item: QueueItem) => {
			cleaned.push(item)
			return Promise.resolve()
		}
	}
	return {items, cleaned, patchItem, host: {findItem: (itemId: string) => items.find(item => item.id === itemId), patchItem, starting: new Set(starting), cleanup}}
}

const RESUME_CONTEXT: QueueResumeContext = {kind: 'media-retry', tempDir: '/mnt/source/.creelbox-temp/job', reason: 'media-transfer', failureKind: 'outOfDiskSpace'}

describe('changeQueueOutputTarget', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		fsMock.mkdir.mockResolvedValue(undefined)
		fsMock.writeFile.mockResolvedValue(undefined)
		fsMock.unlink.mockResolvedValue(undefined)
	})

	it('moves a pending item that never started', async () => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const {items, host} = makeHost([makeItem({id: 'fresh', status: 'pending', outputDir: '/mnt/source', progressPercent: 0})])

		const result = await changeQueueOutputTarget(host, ['fresh'], '/mnt/target')

		expect(result).toMatchObject({ok: true, data: {items: [{itemId: 'fresh', moved: [], missing: []}], skipped: []}})
		expect(items[0]?.outputDir).toBe('/mnt/target')
	})

	// The disk is full or the drive is gone: the row has to get to another folder.
	// Its partial files stay in the old one, so the download starts over.
	it('moves a failed item, and deletes the partial files it leaves behind', async () => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const failed = makeItem({id: 'failed', status: 'error', outputDir: '/mnt/source', progressPercent: 80, progressDetail: '80%', error: {kind: 'outOfDiskSpace', raw: 'No space left on device'}, resumeContext: RESUME_CONTEXT})
		const {items, cleaned, host} = makeHost([failed])

		const result = await changeQueueOutputTarget(host, ['failed'], '/mnt/target')

		expect(result).toMatchObject({ok: true, data: {items: [{itemId: 'failed'}], skipped: []}})
		expect(items[0]).toMatchObject({status: 'error', error: {kind: 'outOfDiskSpace', raw: 'No space left on device'}, outputDir: '/mnt/target', progressPercent: 0, progressDetail: null})
		expect(items[0]?.resumeContext).toBeUndefined()
		expect(items[0]?.tempDir).toBeUndefined()
		// The old folder is what proves those files are this row's.
		expect(cleaned).toEqual([failed])
	})

	it.each(['cancelled', 'paused-held'] as const)('moves a %s item', async status => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const {items, host} = makeHost([makeItem({id: 'row', status, outputDir: '/mnt/source'})])

		await changeQueueOutputTarget(host, ['row'], '/mnt/target')

		expect(items[0]).toMatchObject({status, outputDir: '/mnt/target'})
	})

	it('keeps the partial files when the chosen folder is the one the item has', async () => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const failed = makeItem({id: 'failed', status: 'error', outputDir: '/mnt/source', progressPercent: 80, error: {kind: 'outOfDiskSpace', raw: 'No space left on device'}, resumeContext: RESUME_CONTEXT})
		const {items, cleaned, host} = makeHost([failed])

		const result = await changeQueueOutputTarget(host, ['failed'], '/mnt/source')

		expect(result).toMatchObject({ok: true, data: {items: [{itemId: 'failed'}]}})
		expect(items).toEqual([failed])
		expect(cleaned).toEqual([])
	})

	// Its download already took the old folder; only the label would change.
	it.each(['pending', 'paused-held'] as const)('leaves a %s item alone while it is starting', async status => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const {items, host} = makeHost([makeItem({id: 'row', status, outputDir: '/mnt/source', progressPercent: 0})], ['row'])

		const result = await changeQueueOutputTarget(host, ['row'], '/mnt/target')

		expect(result).toMatchObject({ok: true, data: {items: [], skipped: [{itemId: 'row', status, reason: 'invalid-status'}]}})
		expect(items[0]?.outputDir).toBe('/mnt/source')
	})

	// A trailing space is part of a macOS or Linux folder's name; trimming it
	// would send the download to a sibling folder.
	it('keeps the folder as given, trailing space included, and still refuses a blank one', async () => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const {items, host} = makeHost([makeItem({id: 'fresh', status: 'pending', outputDir: '/mnt/source', progressPercent: 0})])

		const result = await changeQueueOutputTarget(host, ['fresh'], '/mnt/Down ')
		expect(result.ok && result.data.outputDir).toBe('/mnt/Down ')
		expect(items[0]?.outputDir).toBe('/mnt/Down ')

		const blank = await changeQueueOutputTarget(host, ['fresh'], '   ')
		expect(blank.ok).toBe(false)
	})

	it('does not create the output directory when no selected item can move', async () => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const {host} = makeHost([makeItem({id: 'done', status: 'done', outputDir: '/mnt/source'})])

		const result = await changeQueueOutputTarget(host, ['missing', 'done'], '/mnt/target')

		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.data.items).toEqual([])
		expect(result.data.skipped).toEqual([
			{itemId: 'missing', reason: 'not-found'},
			{itemId: 'done', status: 'done', reason: 'invalid-status'}
		])
		expect(fsMock.mkdir).not.toHaveBeenCalled()
		expect(fsMock.writeFile).not.toHaveBeenCalled()
	})

	it('fails without patching when an existing output directory is not writable', async () => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const {items, cleaned, host} = makeHost([makeItem({id: 'fresh', status: 'pending', outputDir: '/mnt/source', progressPercent: 0})])
		fsMock.writeFile.mockRejectedValue(new Error('EACCES'))

		const result = await changeQueueOutputTarget(host, ['fresh'], '/mnt/readonly')

		expect(result.ok).toBe(false)
		expect(items[0]?.outputDir).toBe('/mnt/source')
		expect(cleaned).toEqual([])
		expect(fsMock.mkdir).toHaveBeenCalledWith('/mnt/readonly', {recursive: true})
		expect(fsMock.writeFile).toHaveBeenCalledOnce()
	})

	it('revalidates item eligibility after the async directory probe', async () => {
		const {changeQueueOutputTarget} = await import('@main/services/queueOutputTargetMove.js')
		const {items, patchItem, host} = makeHost([makeItem({id: 'fresh', status: 'pending', outputDir: '/mnt/source', progressPercent: 0})])
		fsMock.unlink.mockImplementation(() => {
			items[0] = makeItem({id: 'fresh', status: 'running', outputDir: '/mnt/source', progressPercent: 12, lastJobId: 'job-1'})
			return Promise.resolve()
		})

		const result = await changeQueueOutputTarget(host, ['fresh'], '/mnt/target')

		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.data.items).toEqual([])
		expect(result.data.skipped).toEqual([{itemId: 'fresh', status: 'running', reason: 'invalid-status'}])
		expect(patchItem).not.toHaveBeenCalled()
	})
})
