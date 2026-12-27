import {memo, type ReactNode} from 'react'
import {useShallow} from 'zustand/react/shallow'
import type {QueueItemStatus} from '@shared/types.js'
import {cn} from '@renderer/lib/utils.js'
import {Progress} from '../ui/progress.js'
import {selectItemTransfer} from '../../store/queueTransfers.js'
import {useAppStore} from '../../store/useAppStore.js'
import {formatTransferRate} from './queueFileSize.js'
import {QUEUE_PROGRESS_TRACK_TONE} from './queueManagerActions.js'

export const QueueProgressCell = memo(function QueueProgressCell({value, status, itemId, videoTitle}: {value: number; status: QueueItemStatus; itemId: string; videoTitle: string}): ReactNode {
	// Only this row's reading, held by value: the feed replaces the whole map
	// several times a second, and a row that is not moving must not re-render.
	const speedBps = useAppStore(useShallow(state => selectItemTransfer(state, itemId)?.speedBps ?? 0))

	return (
		<div className="min-w-0">
			{/* Percent left, live rate on the right, as the prototype lays it out. A
			    column too narrow for both puts the rate below rather than cutting it. */}
			<div className="flex flex-wrap items-baseline justify-between gap-x-1 font-mono text-xs text-muted-foreground tabular-nums">
				<span className="shrink-0">{Math.round(value)}%</span>
				{speedBps > 0 ? (
					<span className="outside-text text-subtle-foreground" data-testid={`queue-row-rate-${itemId}`}>
						{formatTransferRate(speedBps)}
					</span>
				) : null}
			</div>
			<Progress value={value} aria-label={videoTitle} className={cn('mt-1 gap-0 [&_[data-slot=progress-track]]:h-[5px]', QUEUE_PROGRESS_TRACK_TONE[status])} />
		</div>
	)
})
