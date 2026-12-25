// Typed, reusable fake DownloadService for integration and unit tests (M-141, M-142).
// Tracks active jobs explicitly so tests can prove stopActiveProcesses() actually
// halts running work rather than passing against a silent no-op.

import {vi} from 'vite-plus/test'
import {ok, type Result} from '@shared/result.js'

export interface FakeDownloadStartInput {
	url: string
	outputDir: string
}

export interface FakeDownloadStartResult {
	jobId: string
}

export interface FakeDownloadService {
	start: ReturnType<typeof vi.fn<(input: FakeDownloadStartInput) => Promise<Result<FakeDownloadStartResult>>>>
	cancel: ReturnType<typeof vi.fn<(jobId: string) => Promise<Result<{cancelled: boolean}>>>>
	stopActiveProcesses: () => Promise<void>
	activeCount: () => number
	activeIds: () => string[]
}

export function createFakeDownloadService(): FakeDownloadService {
	const active = new Map<string, FakeDownloadStartInput>()
	let nextId = 1

	const start = vi.fn(async (input: FakeDownloadStartInput): Promise<Result<FakeDownloadStartResult>> => {
		const jobId = `fake-job-${nextId++}`
		active.set(jobId, input)
		return ok({jobId})
	})

	const cancel = vi.fn(async (jobId: string): Promise<Result<{cancelled: boolean}>> => {
		const existed = active.delete(jobId)
		return ok({cancelled: existed})
	})

	return {
		start,
		cancel,
		stopActiveProcesses: async () => {
			active.clear()
		},
		activeCount: () => active.size,
		activeIds: () => [...active.keys()]
	}
}
