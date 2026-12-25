import {QueueResumeLifecycle} from '@main/services/download/QueueResumeLifecycle.js'
import type {QueueStore} from '@main/stores/QueueStore.js'
import {queueItemSchema} from '@shared/queueItemSchema.js'
import {fail, ok, type Result} from '@shared/result.js'
import type {AppError, QueueItem} from '@shared/types.js'

export interface FakeQueueStoreOptions {
	initialItems?: unknown[]
	schedulerPaused?: boolean
}

export interface FakeQueueStore extends Pick<QueueStore, 'load' | 'save'> {
	/** Snapshot of items currently persisted after real schema validation. */
	readStored(): QueueItem[]
	/** Whether the scheduler pause flag is persisted. */
	readSchedulerPaused(): boolean
	/** Number of save() calls made so far. */
	readonly saveCount: number
	/** Number of load() calls made so far. */
	readonly loadCount: number
	/** Raw persisted payloads (may include corrupt rows seeded for load tests). */
	seedRaw(rows: unknown[], schedulerPaused?: boolean): void
	/** Inject a failure for the next save() call only. */
	failNextSave(error: AppError): void
	/** Inject a failure for the next load() call only. */
	failNextLoad(error: AppError): void
	/** Reset stored items and injected errors. */
	reset(items?: unknown[], schedulerPaused?: boolean): void
}

/**
 * Schema-validating in-memory QueueStore fake.
 * Mirrors QueueStore.save() (per-row prepareItemForPersistence + queueItemSchema
 * validation, keeping the previous saved form for rejected rows) and
 * QueueStore.load() (drops invalid rows, fails only when injected or non-array).
 */
export function createFakeQueueStore(options: FakeQueueStoreOptions = {}): FakeQueueStore {
	let rawItems: unknown = structuredClone(options.initialItems ?? [])
	let storedSchedulerPaused = options.schedulerPaused ?? false
	let pendingSaveError: AppError | null = null
	let pendingLoadError: AppError | null = null
	let saves = 0
	let loads = 0

	function savedForm(itemId: string): QueueItem | undefined {
		if (!Array.isArray(rawItems)) return undefined
		const row: unknown = rawItems.find(candidate => typeof candidate === 'object' && candidate !== null && 'id' in candidate && candidate.id === itemId)
		const validated = queueItemSchema.safeParse(row)
		return validated.success ? validated.data : undefined
	}

	return {
		get saveCount() {
			return saves
		},
		get loadCount() {
			return loads
		},
		readStored(): QueueItem[] {
			if (!Array.isArray(rawItems)) return []
			return rawItems.flatMap(row => {
				const parsed = queueItemSchema.safeParse(row)
				return parsed.success ? [parsed.data] : []
			})
		},
		readSchedulerPaused(): boolean {
			return storedSchedulerPaused
		},
		seedRaw(rows: unknown[], schedulerPaused = false): void {
			rawItems = structuredClone(rows)
			storedSchedulerPaused = schedulerPaused
		},
		failNextSave(error: AppError): void {
			pendingSaveError = error
		},
		failNextLoad(error: AppError): void {
			pendingLoadError = error
		},
		reset(items: unknown[] = [], schedulerPaused = false): void {
			rawItems = structuredClone(items)
			storedSchedulerPaused = schedulerPaused
			pendingSaveError = null
			pendingLoadError = null
			saves = 0
			loads = 0
		},
		async save(items: QueueItem[], schedulerPaused = false): Promise<Result<void>> {
			saves++
			if (pendingSaveError) {
				const error = pendingSaveError
				pendingSaveError = null
				await Promise.resolve()
				return fail(error)
			}
			let refused = 0
			const toStore = items.flatMap((item): QueueItem[] => {
				const persisted = QueueResumeLifecycle.prepareItemForPersistence(item)
				if (!persisted) return []
				const validated = queueItemSchema.safeParse(persisted)
				if (validated.success) return [validated.data]
				refused++
				const previous = savedForm(item.id)
				return previous ? [previous] : []
			})
			rawItems = toStore
			storedSchedulerPaused = schedulerPaused
			await Promise.resolve()
			return refused === 0 ? ok(undefined) : fail({code: 'validation', message: `${refused} queue row(s) could not be saved`})
		},
		async load(): Promise<Result<{items: QueueItem[]; schedulerPaused: boolean}>> {
			loads++
			if (pendingLoadError) {
				const error = pendingLoadError
				pendingLoadError = null
				await Promise.resolve()
				return fail(error)
			}
			if (!Array.isArray(rawItems)) {
				await Promise.resolve()
				return fail({code: 'validation', message: 'Queue file is corrupted: the queue is not a list'})
			}
			const items: QueueItem[] = []
			for (const row of rawItems) {
				const validated = queueItemSchema.safeParse(row)
				if (validated.success) items.push(validated.data)
			}
			await Promise.resolve()
			return ok({items, schedulerPaused: storedSchedulerPaused})
		}
	}
}
