import {STATUS_KEY} from '@shared/schemas.js'
import {checkDiskSpace, directorySizeBytes} from '@main/utils/diskSpace.js'
import {checkWritableDirectory} from '@main/utils/writableDirectory.js'
import {QueueResumeLifecycle} from '../download/QueueResumeLifecycle.js'
import type {LocalizedError} from '@shared/types.js'
import type {Phase, PhaseContext, PhaseOutcome} from './types.js'

// A full disk refuses the write probe too. Those codes fall through to the
// disk-space check so the user gets the free-space message, not a permissions one.
const DISK_FULL_CODES: ReadonlySet<string> = new Set(['ENOSPC', 'EDQUOT'])

function formatGB(bytes: number): string {
	return `${Math.round(bytes / 1e8) / 10} GB`
}

export function PreflightPhase(expectedBytes: number | undefined): Phase {
	return {
		kind: 'preflight',
		async run(ctx: PhaseContext): Promise<PhaseOutcome> {
			const {job} = ctx.active
			// Before the disk check: an unwritable folder would otherwise let
			// yt-dlp start, then die on its first write. The temp folder lives
			// under outputDir, so this covers it too.
			const writable = await checkWritableDirectory(job.outputDir)
			if (!writable.ok && !(writable.code !== undefined && DISK_FULL_CODES.has(writable.code))) {
				const error: LocalizedError = {kind: 'outputNotWritable', raw: `${job.outputDir}: ${writable.error}`}
				const resumeContext = QueueResumeLifecycle.buildResumeContext(ctx.active, error)
				if (resumeContext) {
					ctx.active.resumeContext = resumeContext
					ctx.emitStatus('error', STATUS_KEY.outputNotWritable, {dir: job.outputDir}, error, resumeContext)
				} else {
					ctx.emitStatus('error', STATUS_KEY.outputNotWritable, {dir: job.outputDir}, error)
				}
				return {kind: 'hard-failed', error, resumeContext}
			}
			const existingBytes = ctx.active.suppliedTempDir ? await directorySizeBytes(ctx.active.suppliedTempDir) : 0
			const check = await checkDiskSpace(job.outputDir, expectedBytes, undefined, undefined, existingBytes)
			if (!check.ok) {
				const requiredFmt = check.requiredBytes !== undefined ? formatGB(check.requiredBytes) : '—'
				const freeFmt = check.freeBytes !== undefined ? formatGB(check.freeBytes) : '—'
				const raw = check.error !== undefined ? `Cannot read disk space at ${job.outputDir}: ${check.error}` : `Need ${requiredFmt} free, only ${freeFmt} available`
				const error: LocalizedError = {kind: 'outOfDiskSpace', raw}
				const resumeContext = QueueResumeLifecycle.buildResumeContext(ctx.active, error)
				if (resumeContext) {
					ctx.active.resumeContext = resumeContext
					ctx.emitStatus('error', STATUS_KEY.diskSpaceInsufficient, {required: requiredFmt, free: freeFmt}, error, resumeContext)
				} else {
					ctx.emitStatus('error', STATUS_KEY.diskSpaceInsufficient, {required: requiredFmt, free: freeFmt}, error)
				}
				return {kind: 'hard-failed', error, resumeContext}
			}
			return {kind: 'continue'}
		}
	}
}
