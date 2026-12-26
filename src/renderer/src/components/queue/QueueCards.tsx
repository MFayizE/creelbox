import {memo, useRef, type ReactNode} from 'react'
import {useVirtualizer} from '@tanstack/react-virtual'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {compactSize} from '@shared/format.js'
import {visibleQueueArtifacts} from '@shared/queueArtifacts.js'
import type {QueueItem} from '@shared/types.js'
import {cn} from '@renderer/lib/utils.js'
import {formatLocalizedError, useAppStore} from '../../store/useAppStore.js'
import {selectItemTransfer} from '../../store/queueTransfers.js'
import {Progress} from '../ui/progress.js'
import {Button} from '../ui/button.js'
import {QUEUE_PROGRESS_TRACK_TONE} from './queueManagerActions.js'
import {QueueRowActions, QueueRowCheckbox} from './queueSelectionContext.js'
import {QueueRowThumbnail} from './QueueRowThumbnail.js'
import {QueueStatusBadge} from './QueueStatusBadge.js'
import {formatTransferRate, queueItemSizeBytes} from './queueFileSize.js'

const CARD_HEIGHT = 96

const CardProgress = memo(function CardProgress({item}: {item: QueueItem}): ReactNode {
	const speedBps = useAppStore(useShallow(state => selectItemTransfer(state, item.id)?.speedBps ?? 0))
	return (
		<div className="flex flex-col gap-1">
			{(item.progressPercent > 0 || speedBps > 0) && (
				<div className="flex items-baseline justify-between gap-2 font-mono text-caption text-muted-foreground tabular-nums">
					<span>{Math.round(item.progressPercent)}%</span>
					{speedBps > 0 ? <span className="text-subtle-foreground">{formatTransferRate(speedBps)}</span> : null}
				</div>
			)}
			<Progress value={item.progressPercent} aria-label={item.title} className={cn('gap-0 [&_[data-slot=progress-track]]:h-[5px] [&_[data-slot=progress-track]]:bg-foreground/12', QUEUE_PROGRESS_TRACK_TONE[item.status])} />
		</div>
	)
})

/**
 * The same downloads, read as cards rather than a table.
 *
 * A table is for comparing rows against each other; a card is for taking one
 * in on its own, and it survives a narrow window, where a table can only
 * scroll sideways. Both lists are virtualised: a long queue draws only what
 * is on screen.
 */
export function QueueCards({items, selectedIds, onSelectRow, emptyLabel, emptyDescription}: {items: readonly QueueItem[]; selectedIds: ReadonlySet<string>; onSelectRow: (itemId: string) => void; emptyLabel: string; emptyDescription: ReactNode}): ReactNode {
	const {t} = useTranslation()
	const scrollRef = useRef<HTMLDivElement>(null)
	// TanStack Virtual returns function-bearing objects that React Compiler cannot safely memoize.
	// oxlint-disable-next-line react-hooks-js/incompatible-library
	const virtualizer = useVirtualizer({count: items.length, getScrollElement: () => scrollRef.current, estimateSize: () => CARD_HEIGHT, overscan: 6})

	if (items.length === 0) {
		return (
			<div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 rounded-deck-tile border border-border bg-card p-10 text-center" data-testid="queue-cards-empty">
				<p className="m-0 text-sm font-semibold text-foreground">{emptyLabel}</p>
				<div className="text-caption text-subtle-foreground">{emptyDescription}</div>
			</div>
		)
	}

	return (
		<div ref={scrollRef} role="list" aria-label={t('queue.view.cards')} className="min-h-0 flex-1 overflow-y-auto rounded-deck-tile border border-border bg-card p-2.5 sm:p-3" data-testid="queue-cards">
			<div className="relative w-full" style={{height: `${virtualizer.getTotalSize()}px`}}>
				{virtualizer.getVirtualItems().map(virtualRow => {
					const item = items[virtualRow.index]
					if (!item) return null
					const sizeBytes = queueItemSizeBytes(item.artifacts)
					const fileCount = visibleQueueArtifacts(item.artifacts).length
					const errorLine = item.status === 'error' ? formatLocalizedError(item.error) || t('queue.item.defaultError') : ''
					return (
						<div key={item.id} ref={virtualizer.measureElement} data-index={virtualRow.index} className="absolute top-0 start-0 w-full pb-2" style={{transform: `translateY(${virtualRow.start}px)`}}>
							{/* A listitem rather than an option or button: it holds checkboxes
							    and action buttons that must remain reachable to screen readers (M-115). */}
							<div
								role="listitem"
								data-selected={selectedIds.has(item.id) || undefined}
								className={cn('flex w-full flex-col gap-2.5 rounded-deck-tile border bg-secondary px-3 py-2.5 text-start transition-colors sm:flex-row sm:items-center sm:gap-3 sm:px-3.5 sm:py-3', selectedIds.has(item.id) ? 'border-accent-border bg-accent' : 'border-border hover:border-border-strong')}
								data-testid={`queue-card-${item.id}`}
								data-status={item.status}
							>
								<div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center sm:gap-3">
									<div className="pt-0.5 sm:pt-0">
										<QueueRowCheckbox itemId={item.id} itemTitle={item.title} />
									</div>
									<QueueRowThumbnail item={item} />
									<div className="flex min-w-0 flex-1 flex-col gap-1.5">
										<div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
											<Button type="button" variant="ghost" size="inline" onClick={() => onSelectRow(item.id)} className="min-w-0 flex-1 justify-start truncate text-start text-sm font-semibold text-foreground hover:bg-transparent">
												{item.title}
											</Button>
											<QueueStatusBadge item={item} />
										</div>
										<div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-subtle-foreground">
											<span className="truncate">{item.formatLabel}</span>
											{sizeBytes === null ? null : <span className="whitespace-nowrap">· {compactSize(sizeBytes)}</span>}
											<span className="whitespace-nowrap">· {t('queue.inspector.files', {count: fileCount})}</span>
											<span className="min-w-0 truncate font-mono text-subtle-foreground">{item.outputDir}</span>
										</div>
										{errorLine ? <p className="m-0 truncate text-caption text-destructive">{errorLine}</p> : null}
										<CardProgress item={item} />
									</div>
								</div>
								<div className="max-sm:flex max-sm:w-full max-sm:justify-end max-sm:border-t max-sm:border-border/60 max-sm:pt-2 sm:shrink-0">
									<QueueRowActions item={item} />
								</div>
							</div>
						</div>
					)
				})}
			</div>
		</div>
	)
}
