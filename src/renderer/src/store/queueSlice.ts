// Renderer-side queue slice — pure projection of QueueService (main).
// All mutations route through IPC commands; the queue array is hydrated
// from main's snapshot + diff events.
//
// Shims like addToQueue / addAndDownloadImmediately still build QueueItems
// from wizard state because the wizard data lives in the renderer; once
// built, the items are pushed to main via queue.cmd.add.

import type {DownloadProfile, QueueLane} from '@shared/types.js'
import {i18next} from '@shared/i18n/index.js'
import {bulkLogger} from '@renderer/lib/bulkLogger.js'
import {notify} from '@renderer/lib/notify.js'
import {editedProfileName, profileDisplayName} from '@renderer/lib/profileName.js'
import {replaceHash} from '@renderer/lib/navigation.js'
import type {GetState, SetState, QueueSlice} from './types.js'
import {persistFormatPrefs} from './wizard/persistFormatPrefs.js'
import {editedProfileDraft} from './wizard/wizardProfileState.js'
import {configuredCookiesRetryMode} from './wizard/probeErrorExperience.js'
import {prepareManualQueueSubmission, prepareMultiProfileQueueSubmission} from './wizard/queueSubmission.js'
import {submitPreparedQueueSubmission} from './wizard/queueSubmissionAdapter.js'
import {settlePlaceholder} from './quickDownload/quickDownloadPipeline.js'
import {isProbeErrorRow} from '../components/queue/queueAttention.js'
import {DownloadProfileOutputMissingError} from '@shared/downloadProfiles.js'
import {openFolder, openLink} from '@renderer/lib/hostActions.js'

function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error)
}

async function runQueueCommand<T>(action: string, run: () => Promise<{ok: boolean; error?: unknown; data?: T}>): Promise<void> {
	try {
		const result = await run()
		if (!result.ok) notify.queueCommandFailed(action, result.error)
	} catch (err) {
		notify.queueCommandFailed(action, err)
	}
}

async function runUndoableQueueCommand(action: string, run: () => Promise<{ok: boolean; error?: unknown; data?: {undoId?: string; count: number} | void}>): Promise<void> {
	try {
		const result = await run()
		if (!result.ok) {
			notify.queueCommandFailed(action, result.error)
			return
		}
		const undoId = result.data && 'undoId' in result.data ? result.data.undoId : undefined
		const count = result.data && 'count' in result.data ? result.data.count : 0
		if (undoId && count > 0) {
			notify.queueRemovedUndo(count, () => {
				void runQueueCommand('undoRemove', () => window.appApi.queue.cmd.undoRemove?.({undoId}) ?? Promise.resolve({ok: true, data: {restored: 0}}))
			})
		}
	} catch (err) {
		notify.queueCommandFailed(action, err)
	}
}

async function saveEditedProfile(get: GetState, profile: DownloadProfile): Promise<void> {
	try {
		// A failed write resolves false: the settings are rolled back and the user told, so no success here.
		if (await get().saveDownloadProfile(profile, false)) notify.profileSaved(profileDisplayName(profile))
	} catch (error) {
		notify.profileSaveFailed(error)
	}
}

async function submitWizardToQueue(set: SetState, get: GetState, lane: QueueLane): Promise<void> {
	// Re-entry guard: large playlists (e.g. 290 entries) take a perceptible
	// moment to enumerate, serialize over IPC, and commit on the main process.
	// Without this, a user who thinks the app froze will click the button again
	// and end up with duplicate queue items. Pair with `isSubmittingToQueue`
	// being read by StepConfirm to also disable the buttons.
	const stateBeforeSubmit = get()
	// While a range reloads, the list on screen is the previous one.
	if (stateBeforeSubmit.isSubmittingToQueue || stateBeforeSubmit.playlistScopeReloading) return
	if (stateBeforeSubmit.wizardMode === 'bulk') {
		bulkLogger.info('Bulk queue submission requested', {
			lane,
			selectedCount: stateBeforeSubmit.selectedPlaylistItemIds.length,
			total: stateBeforeSubmit.playlistItems.length,
			metadataStatus: stateBeforeSubmit.bulkMetadataStatus,
			metadataCompleted: stateBeforeSubmit.bulkMetadataCompleted,
			metadataTotal: stateBeforeSubmit.bulkMetadataTotal
		})
		get().cancelBulkMetadata('queue-submit')
	}
	set({isSubmittingToQueue: true})
	try {
		const prepared = stateBeforeSubmit.multiProfileMode ? prepareMultiProfileQueueSubmission(get(), lane) : prepareManualQueueSubmission(get(), lane)
		if (!prepared) return
		const reviewSourceRowId = stateBeforeSubmit.reviewSourceRowId
		if (prepared.items.length === 0) {
			// Everything selected is already queued: nothing failed and nothing
			// was queued. Tell the user and leave the wizard where it is, so they
			// can adjust the selection. A reviewed row has nothing left to wait for.
			if (reviewSourceRowId !== null) {
				await settlePlaceholder(reviewSourceRowId)
				// The wizard stays open on this list: its videos keep the row's profile.
				set({reviewSourceRowId: null})
			}
			notify.queueSkippedAlreadyQueued(prepared.skippedAlreadyQueued)
			return
		}
		const result = await submitPreparedQueueSubmission(prepared, reviewSourceRowId)
		if (!result.ok) {
			set({wizardStep: 'error', wizardError: {kind: 'other', code: 'unknown', message: result.error}, wizardErrorOrigin: null})
			return
		}
		const skippedAlreadyQueued = prepared.skippedAlreadyQueued + result.skippedAlreadyQueued
		if (skippedAlreadyQueued > 0) notify.queueSkippedAlreadyQueued(skippedAlreadyQueued)
		await persistFormatPrefs(set, get)
		const state = get()
		const edited = state.wizardProfile ? editedProfileDraft(state, editedProfileName(profileDisplayName(state.wizardProfile))) : null
		get().reset()
		if (edited) notify.offerSaveEdits(() => void saveEditedProfile(get, edited))
	} catch (error) {
		// prepareMultiProfileQueueSubmission can throw synchronously —
		// resolveDownloadProfileOutputDir throws for an assigned profile with no
		// resolvable output dir (e.g. a fixed dir left blank). The confirm
		// screen's breakdown guards the same call (downloadReviewProjection.ts's
		// safeProfileOutputDir) so it can render a blank row instead of
		// crashing; this call site has no such guard upstream, so left
		// uncaught, Add to Queue silently rejected with no wizard error shown.
		set({wizardStep: 'error', wizardError: {kind: 'other', code: 'unknown', message: error instanceof DownloadProfileOutputMissingError ? i18next.t('wizard.url.profile.outputMissing') : errorMessage(error)}, wizardErrorOrigin: null})
	} finally {
		set({isSubmittingToQueue: false})
	}
}

export function createQueueSlice(set: SetState, get: GetState): QueueSlice {
	return {
		queue: [],
		schedulerPaused: false,
		isSubmittingToQueue: false,
		queueFocus: null,
		// Filled by the transfer feed (queue:event:transfer), never by a command.
		queueTransfers: {},

		// "+ Queue" → normal lane: respects cap=1, waits for the active slot.
		// "Pull it!" → priority lane: spawns alongside running normal items,
		// gated by maxConcurrent ceiling. Both go through the same builder; the
		// only difference is the lane stamped on the QueueItem.
		addToQueue: () => submitWizardToQueue(set, get, 'normal'),

		addAndDownloadImmediately: () => submitWizardToQueue(set, get, 'priority'),

		setItemLane: async (itemId, lane) => {
			await runQueueCommand('setLane', () => window.appApi.queue.cmd.setLane({itemId, lane}))
		},

		cancelItemDownload: async itemId => {
			await runQueueCommand('cancel', () => window.appApi.queue.cmd.cancel({itemId}))
		},

		pauseItemDownload: async itemId => {
			await runQueueCommand('pause', () => window.appApi.queue.cmd.pause({itemId}))
		},

		resumeItemDownload: async itemId => {
			await runQueueCommand('resume', () => window.appApi.queue.cmd.resume({itemId}))
		},

		removeQueueItem: async itemId => {
			await runUndoableQueueCommand('remove', () => window.appApi.queue.cmd.remove({itemId}))
		},

		retryQueueItem: async itemId => {
			await runQueueCommand('retry', () => window.appApi.queue.cmd.retry({itemId}))
		},

		retryRow: async itemId => {
			const row = get().queue.find(item => item.id === itemId)
			await (row && isProbeErrorRow(row) ? get().retryQuickDownloadRow(itemId) : get().retryQueueItem(itemId))
		},

		retryDownloadWithCookies: async itemId => {
			const targetMode = configuredCookiesRetryMode(get().settings?.common)
			if (!targetMode) return
			await get().setCookiesMode(targetMode)
			await get().retryQueueItem(itemId)
		},

		applyQueueSelectionAction: async (action, itemIds) => {
			const result = await window.appApi.queue.cmd.applySelectionAction({action, itemIds})
			if (!result.ok) notify.queueCommandFailed(action, result.error)
			return result
		},

		changeQueueOutputTarget: async (itemIds, outputDir) => {
			const result = await window.appApi.queue.cmd.changeOutputTarget({itemIds, outputDir})
			if (!result.ok) notify.queueCommandFailed('changeOutputTarget', result.error)
			return result
		},

		clearCompleted: async () => {
			await runUndoableQueueCommand('clearCompleted', () => window.appApi.queue.cmd.clearCompleted())
		},

		clearFailedAndCancelled: async () => {
			await runUndoableQueueCommand('clearFailedAndCancelled', () => window.appApi.queue.cmd.clearFailedAndCancelled?.() ?? Promise.resolve({ok: true, data: undefined}))
		},

		// Delegated to QueueService — the global pauseAll/resumeAll route flips
		// the scheduler-paused flag atomically with the per-item pause/resume so
		// pause-all can't auto-spawn the next pending item mid-flight.
		pauseAll: async () => {
			await runQueueCommand('pauseAll', () => window.appApi.queue.cmd.pauseAll())
		},

		resumeAll: async () => {
			await runQueueCommand('resumeAll', () => window.appApi.queue.cmd.resumeAll())
		},

		cancelAll: async () => {
			await runQueueCommand('cancelAll', () => window.appApi.queue.cmd.cancel({itemId: null}))
		},

		queueCopy: async item => {
			try {
				const result = await window.appApi.queue.cmd.add([item])
				if (!result.ok) notify.queueCommandFailed('queueCopy', result.error)
				else if (result.data.ids.length === 0) notify.queueSkippedAlreadyQueued(1)
				else notify.quickDownloadAdded(item.title, () => get().showQueueItem(item.id))
			} catch (error) {
				notify.queueCommandFailed('queueCopy', error)
			}
		},

		openItemFolder: async itemId => {
			const item = get().queue.find(i => i.id === itemId)
			if (!item) return
			await openFolder(item.outputDir)
		},

		openItemUrl: itemId => {
			const item = get().queue.find(i => i.id === itemId)
			if (!item) return
			void openLink(item.url)
		},

		// The tab bar lives on the download home. A wizard run in progress is
		// never thrown away for it (P2-R41): the toasts offer no View then, and a
		// stray call does nothing.
		showQueueItem: itemId => {
			if (get().wizardStep !== 'url') return
			replaceHash('queue')
			if (itemId !== null) set(state => ({queueFocus: {itemId, seq: (state.queueFocus?.seq ?? 0) + 1}}))
		},

		clearQueueFocus: seq => {
			if (get().queueFocus?.seq === seq) set({queueFocus: null})
		}
	}
}
