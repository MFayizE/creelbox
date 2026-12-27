import {fail, ok, type Result} from '@shared/result.js'
import {canApplyQueueActionToItem} from '@shared/queueActions.js'
import {createAppError} from '@main/utils/errorFactory.js'
import {checkWritableDirectory} from '@main/utils/writableDirectory.js'
import type {QueueArtifactCleanup} from './download/queueArtifactCleanup.js'
import type {QueueActionSkippedItem, QueueItem, QueueOutputTargetChangeItemResult, QueueOutputTargetChangeResult} from '@shared/types.js'

type QueueItemPatcher = (item: QueueItem) => QueueItem

export interface QueueOutputTargetMoveHost {
	findItem(itemId: string): QueueItem | undefined
	patchItem(itemId: string, reason: string, patcher: QueueItemPatcher): void
	// Items whose start is under way. The download already took the old folder, so
	// a change now would only be a wrong label.
	starting: ReadonlySet<string>
	cleanup: Pick<QueueArtifactCleanup, 'cleanupResumeContext'>
}

function canChange(host: QueueOutputTargetMoveHost, item: QueueItem): boolean {
	return !host.starting.has(item.id) && canApplyQueueActionToItem('change-output-target', item)
}

async function ensureWritableDirectory(outputDir: string): Promise<Result<void>> {
	const check = await checkWritableDirectory(outputDir)
	return check.ok ? ok(undefined) : fail(createAppError('validation', `outputDir is not writable: ${check.error}`))
}

export async function changeQueueOutputTarget(host: QueueOutputTargetMoveHost, itemIds: string[], outputDir: string): Promise<Result<QueueOutputTargetChangeResult>> {
	// Kept as given: a trailing space is part of a macOS or Linux folder's name.
	if (!outputDir.trim()) return fail(createAppError('validation', 'outputDir is required'))

	const items: QueueOutputTargetChangeItemResult[] = []
	const skipped: QueueActionSkippedItem[] = []
	const applicableItemIds: string[] = []
	const leftBehind: QueueItem[] = []

	for (const itemId of itemIds) {
		const item = host.findItem(itemId)
		if (!item) {
			skipped.push({itemId, reason: 'not-found'})
			continue
		}
		if (!canChange(host, item)) {
			skipped.push({itemId: item.id, status: item.status, reason: 'invalid-status'})
			continue
		}
		applicableItemIds.push(item.id)
	}

	if (applicableItemIds.length === 0) return ok({outputDir, items, skipped})

	const writable = await ensureWritableDirectory(outputDir)
	if (!writable.ok) return fail(writable.error)

	for (const itemId of applicableItemIds) {
		const item = host.findItem(itemId)
		if (!item) {
			skipped.push({itemId, reason: 'not-found'})
			continue
		}
		// The folder check takes time: the item may have started, or finished, since.
		if (!canChange(host, item)) {
			skipped.push({itemId: item.id, status: item.status, reason: 'invalid-status'})
			continue
		}
		items.push({itemId: item.id, moved: [], missing: []})
		if (item.outputDir === outputDir) continue
		// Partial files stay behind with the old folder, so the download starts over.
		host.patchItem(item.id, 'changeOutputTarget', prev => ({...prev, outputDir, tempDir: undefined, resumeContext: undefined, progressPercent: 0, progressDetail: null}))
		leftBehind.push(item)
	}
	// Each item as it was: its old folder is what proves the files are its own.
	for (const item of leftBehind) await host.cleanup.cleanupResumeContext(item)

	return ok({outputDir, items, skipped})
}
