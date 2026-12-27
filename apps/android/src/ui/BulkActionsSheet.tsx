import type {ReactNode} from 'react'
import type {QueueItem} from '@shared/types.js'
import {BottomSheet} from './BottomSheet.js'
import {bulkLabel, bulkOffer, type BulkAction} from './queueRows.js'

interface BulkActionsSheetProps {
	open: boolean
	items: readonly QueueItem[]
	onBulk: (action: BulkAction) => void
	onClose: () => void
}

/** What the list of downloads can be told as a whole. */
export function BulkActionsSheet({open, items, onBulk, onClose}: BulkActionsSheetProps): ReactNode {
	return (
		<BottomSheet open={open} title="All downloads" onClose={onClose}>
			{open
				? bulkOffer(items).more.map(action => (
						<button
							key={action}
							type="button"
							className={action === 'cancel' ? 'cb-btn-tonal danger' : 'cb-btn-tonal'}
							onClick={() => {
								onClose()
								onBulk(action)
							}}
						>
							{bulkLabel(action, items)}
						</button>
					))
				: null}
		</BottomSheet>
	)
}
