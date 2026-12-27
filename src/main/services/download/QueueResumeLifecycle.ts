import {stat} from 'node:fs/promises'
import log from 'electron-log/main.js'
import type {LocalizedError, QueueItem, QueueResumeContext, YtDlpErrorKind} from '@shared/types.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {Disposable, ActiveJob} from '../phases/types.js'
import {cleanupTempDirByPath} from './cleanup.js'

const logger = log.scope('queue')

const RESUMABLE_MEDIA_FAILURES: ReadonlySet<YtDlpErrorKind> = new Set(['chunkTransferFailure', 'network', 'rateLimit', 'postprocessFailure', 'outOfDiskSpace', 'mediaUrlRefused', 'botBlock', 'ipBlock', 'loginRequired', 'formatUnavailable', 'missingDependency', 'outputNotWritable'])

function hasSuppliedTempDir(active: ActiveJob): boolean {
	return active.tempDir !== undefined && active.suppliedTempDir === active.tempDir
}

function hasMediaTransferStarted(active: ActiveJob): boolean {
	return active.mediaDownloadStarted === true || (active.mediaComponentPaths?.length ?? 0) > 0
}

function hasMediaAcquired(active: ActiveJob): boolean {
	return hasMediaTransferStarted(active) || active.mediaPath !== undefined
}

function hasMediaPostprocessStarted(active: ActiveJob): boolean {
	return active.mediaPostprocessStarted === true || Object.keys(active.postProcEmitted ?? {}).length > 0
}

async function validateTempDir(tempDir: string | undefined): Promise<string | undefined> {
	if (!tempDir) return undefined
	try {
		const s = await stat(tempDir)
		return s.isDirectory() ? tempDir : undefined
	} catch {
		return undefined
	}
}

// The folder with the item's partial files, when it still exists.
async function keptTempDir(item: QueueItem): Promise<string | undefined> {
	const tempDir = await validateTempDir(item.tempDir)
	if (item.tempDir && !tempDir) logger.debug('resume: persisted tempDir missing — restarting fresh', {itemId: item.id, tempDir: item.tempDir})
	return tempDir
}

function rememberMediaComponent(active: ActiveJob, path: string): void {
	active.mediaDownloadStarted = true
	const components = (active.mediaComponentPaths ??= [])
	if (!components.includes(path)) components.push(path)
	active.mediaPath = path
}

function markMediaPostprocessStarted(active: ActiveJob): void {
	active.mediaPostprocessStarted = true
}

function buildResumeContext(active: ActiveJob, payload: LocalizedError): QueueResumeContext | undefined {
	const tempDir = active.tempDir
	if (!tempDir) return undefined
	const supplied = hasSuppliedTempDir(active)
	if (!RESUMABLE_MEDIA_FAILURES.has(payload.kind) && !(supplied && payload.kind === 'unknown')) return undefined

	if (payload.kind === 'postprocessFailure' || payload.kind === 'outOfDiskSpace' || hasMediaPostprocessStarted(active)) {
		if (!hasMediaAcquired(active) && !supplied) return undefined
		return {kind: 'media-retry', tempDir, reason: 'postprocess', failureKind: payload.kind}
	}

	if (!hasMediaTransferStarted(active) && !supplied) return undefined
	return {kind: 'media-retry', tempDir, reason: 'media-transfer', failureKind: payload.kind}
}

function shouldPreserveTempData(active: ActiveJob, tempDir: string): boolean {
	return active.resumeContext?.tempDir === tempDir
}

function registerInputTempDirCleanup(active: ActiveJob): void {
	const tempDir = active.tempDir
	if (!tempDir) return
	active.disposables.defer(() => {
		if (shouldPreserveTempData(active, tempDir)) return
		return cleanupTempDirByPath(tempDir, active.job.outputDir)
	})
}

// The job's partial files live in its own temp folder, so that folder is all
// it removes: a .part beside it in the output folder is another download's.
function registerVideoTempDataCleanup(active: ActiveJob, tempDir: string, register: (disposable: Disposable) => void): void {
	register(() => {
		if (shouldPreserveTempData(active, tempDir)) return
		return cleanupTempDirByPath(tempDir, active.job.outputDir)
	})
}

function tempDirForQueueStart(item: QueueItem, explicitTempDir: string | undefined): string | undefined {
	return explicitTempDir ?? item.tempDir ?? item.resumeContext?.tempDir
}

async function validResumeContext(item: QueueItem): Promise<QueueResumeContext | undefined> {
	const resumeContext = item.resumeContext
	if (!resumeContext) return undefined
	return (await validateTempDir(resumeContext.tempDir)) ? resumeContext : undefined
}

async function cleanupResumeContext(item: QueueItem): Promise<void> {
	const tempDir = item.tempDir ?? item.resumeContext?.tempDir
	if (!tempDir) return
	await cleanupTempDirByPath(tempDir, item.outputDir)
}

function prepareItemForPersistence(item: QueueItem): QueueItem | null {
	if (item.status === QUEUE_STATUS.cancelled) return null
	const wasRunning = item.status === QUEUE_STATUS.running
	return {...item, status: wasRunning ? QUEUE_STATUS.pending : item.status, progressPercent: wasRunning ? 0 : item.progressPercent, progressDetail: wasRunning ? null : item.progressDetail, lastJobId: wasRunning ? undefined : item.lastJobId}
}

export const QueueResumeLifecycle = {buildResumeContext, cleanupResumeContext, keptTempDir, markMediaPostprocessStarted, prepareItemForPersistence, registerInputTempDirCleanup, registerVideoTempDataCleanup, rememberMediaComponent, shouldPreserveTempData, tempDirForQueueStart, validResumeContext, validateTempDir}
