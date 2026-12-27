import {useCallback, useRef} from 'react'
import type {QueueItem} from '@shared/types.js'
import type {ConfirmRequest} from './ConfirmDialog.js'
import {rowsFor, type BulkAction} from './queueRows.js'

interface DownloadActionsInput {
	items: readonly QueueItem[]
	showToast: (message: string, undo?: () => void) => void
	showWarning: (message: string) => void
	askFirst: (request: ConfirmRequest) => void
}

export interface DownloadActions {
	pause: (itemId: string) => void
	resume: (itemId: string) => void
	retry: (itemId: string) => void
	bulk: (action: BulkAction) => void
	/** Opens a saved file, or the save folder without one. */
	open: (path?: string) => void
}

const downloads = (count: number): string => (count === 1 ? '1 download' : `${count} downloads`)
const command = (): typeof window.appApi.queue.cmd => window.appApi.queue.cmd

/** What the user can do with downloads. The functions stay the same ones, so that rows need no new drawing. */
export function useDownloadActions({items, showToast, showWarning, askFirst}: DownloadActionsInput): DownloadActions {
	const itemsRef = useRef(items)
	itemsRef.current = items

	const pause = useCallback((itemId: string) => void command().pause({itemId}), [])
	const resume = useCallback((itemId: string) => void command().resume({itemId}), [])
	const retry = useCallback((itemId: string) => void command().retry({itemId}), [])

	const bulk = useCallback(
		(action: BulkAction) => {
			const rows = rowsFor(action, itemsRef.current)
			const itemIds = rows.map(row => row.id)
			const bringBack = (): void => void command().add(rows)
			switch (action) {
				case 'pause':
					void command().pauseAll()
					showToast('All downloads paused')
					return
				case 'resume':
					void command().resumeAll()
					showToast('Downloads go on')
					return
				case 'cancel':
					askFirst({
						title: 'Cancel all downloads?',
						message: `${downloads(rows.length)} will stop, and what is loaded of them so far will be removed. Saved downloads stay.`,
						cancelLabel: 'Keep',
						confirmLabel: 'Cancel all',
						onConfirm: () => {
							void command().cancel({itemId: null})
							showToast(`Cancelled ${downloads(rows.length)}`)
						}
					})
					return
				case 'retry-failed':
					void command().applySelectionAction({action: 'retry', itemIds})
					showToast(`Trying ${downloads(rows.length)} again`)
					return
				case 'clear-failed':
					void command().applySelectionAction({action: 'remove', itemIds})
					showToast(`Removed ${downloads(rows.length)} from the list`, bringBack)
					return
				case 'clear-finished':
					void command().clearCompleted()
					showToast(`Removed ${rows.length} finished download${rows.length === 1 ? '' : 's'} from the list`, bringBack)
			}
		},
		[askFirst, showToast]
	)

	const open = useCallback(
		(path?: string) => {
			void window.appApi.shell.openFolder(path).then(res => {
				if (!res.ok) showWarning(res.error.message)
			})
		},
		[showWarning]
	)

	return {pause, resume, retry, bulk, open}
}
