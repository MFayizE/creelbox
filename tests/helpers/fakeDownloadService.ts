// Typed, reusable fake DownloadService for integration and unit tests (M-141, M-142).
// Extends EventEmitter so QueueService tests share one stand-in instead of
// duplicating inline classes, and tracks active jobs explicitly so
// stopActiveProcesses() proves running work is halted rather than a no-op.

import {EventEmitter} from 'node:events'
import {vi} from 'vite-plus/test'
import {ok, type Result} from '@shared/result.js'

export interface FakeDownloadStartInput {
	url: string
	outputDir: string
}

export interface FakeDownloadStartResult {
	jobId: string
}

export interface FakeDownloadService extends EventEmitter {
	start: ReturnType<typeof vi.fn<(input: FakeDownloadStartInput) => Promise<Result<unknown>>>>
	cancel: ReturnType<typeof vi.fn<(jobId: string) => Promise<Result<{cancelled: boolean}>>>>
	pause: ReturnType<typeof vi.fn<(...args: unknown[]) => unknown>>
	resume: ReturnType<typeof vi.fn<(...args: unknown[]) => unknown>>
	stopActiveProcesses: () => Promise<void>
	activeCount: () => number
	activeIds: () => string[]
}

export function createFakeDownloadService(): FakeDownloadService {
	const active = new Map<string, FakeDownloadStartInput>()
	let nextId = 1

	const emitter = new EventEmitter()
	const start = vi.fn(async (input: FakeDownloadStartInput): Promise<Result<FakeDownloadStartResult>> => {
		const jobId = `fake-job-${nextId++}`
		active.set(jobId, input)
		return ok({jobId})
	})
	const cancel = vi.fn(async (jobId: string): Promise<Result<{cancelled: boolean}>> => {
		const existed = active.delete(jobId)
		return ok({cancelled: existed})
	})
	const pause = vi.fn()
	const resume = vi.fn()

	return Object.assign(emitter, {
		start,
		cancel,
		pause,
		resume,
		stopActiveProcesses: async () => {
			active.clear()
		},
		activeCount: () => active.size,
		activeIds: () => [...active.keys()]
	})
}
