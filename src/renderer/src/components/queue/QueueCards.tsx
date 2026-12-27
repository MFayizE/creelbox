import {memo, useCallback, useEffect, useEffectEvent, useRef, type ReactNode} from 'react'
import {useVirtualizer} from '@tanstack/react-virtual'
import {useTranslation} from 'react-i18next'
import {ListVideo} from 'lucide-react'
import {useShallow} from 'zustand/react/shallow'
import {compactSize} from '@shared/format.js'
import {visibleQueueArtifacts} from '@shared/queueArtifacts.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {cn} from '@renderer/lib/utils.js'
import {useAppStore} from '../../store/useAppStore.js'
import {selectItemTransfer} from '../../store/queueTransfers.js'
import {Progress} from '../ui/progress.js'
import {Button} from '../ui/button.js'
import {Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle} from '../ui/empty.js'
import {QUEUE_PROGRESS_TRACK_TONE} from './queueManagerActions.js'
import {QueueRowActions, QueueRowCheckbox} from './queueSelectionContext.js'
import {QueueRowThumbnail} from './QueueRowThumbnail.js'
import {QueueRowNotes, type QueueNoteFrame} from './QueueRowNotes.js'
import {QueueRowBadge, QueueRowNotices} from './QueueRowStatus.js'
import {useSiteWaits} from './useSiteWaits.js'
import {formatTransferRate, queueItemSizeBytes} from './queueFileSize.js'
import {PathText} from '../shared/PathText.js'

const CARD_HEIGHT = 96

const CardProgress = memo(function CardProgress({item}: {item: QueueItem}): ReactNode {
	const speedBps = useAppStore(useShallow(state => selectItemTransfer(state, item.id)?.speedBps ?? 0))
	// An empty bar says nothing about a row that waits, failed or was cancelled.
	if (item.progressPercent === 0 && item.status !== QUEUE_STATUS.running) return null
	return (
		<div className="flex flex-col gap-1">
			{(item.progressPercent > 0 || speedBps > 0) && (
				<div className="flex items-baseline justify-between gap-2 font-mono text-caption text-muted-foreground tabular-nums">
					<span>{Math.round(item.progressPercent)}%</span>
					{speedBps > 0 ? <span className="outside-text text-subtle-foreground">{formatTransferRate(speedBps)}</span> : null}
				</div>
			)}
			<Progress value={item.progressPercent} aria-label={item.title} className={cn('gap-0 [&_[data-slot=progress-track]]:h-[5px] [&_[data-slot=progress-track]]:bg-foreground/12', QUEUE_PROGRESS_TRACK_TONE[item.status])} />
		</div>
	)
})

// A card has the room for its notes in its own foot.
const cardNoteFrame: QueueNoteFrame = ({kind, testId, content}) => (
	<div className={cn('min-w-0', kind === 'attention' && 'border-t border-border/60 pt-2.5')} data-testid={testId}>
		{content}
	</div>
)

/**
 * The same downloads, read as cards rather than a table.
 *
 * A table is for comparing rows against each other; a card is for taking one
 * in on its own, and it survives a narrow window, where a table can only
 * scroll sideways. Both lists are virtualised: a long queue draws only what
 * is on screen.
 */
export function QueueCards({
	items,
	selectedIds,
	highlightedId,
	onSelectRow,
	onCancelProbing,
	emptyLabel,
	emptyDescription
}: {
	items: readonly QueueItem[]
	selectedIds: ReadonlySet<string>
	// The card a View command pointed at: scrolled into view and briefly highlighted.
	highlightedId: string | null
	onSelectRow: (itemId: string) => void
	onCancelProbing: (itemId: string) => void
	emptyLabel: string
	emptyDescription: ReactNode
}): ReactNode {
	const {t, i18n} = useTranslation()
	const siteWaitOf = useSiteWaits()
	const scrollRef = useRef<HTMLDivElement>(null)
	// Measured sizes follow the card when a filter or the order moves it.
	const getItemKey = useCallback((index: number) => items[index]?.id ?? index, [items])
	// TanStack Virtual returns function-bearing objects that React Compiler cannot safely memoize.
	// oxlint-disable-next-line react-hooks-js/incompatible-library
	const virtualizer = useVirtualizer({count: items.length, getScrollElement: () => scrollRef.current, estimateSize: () => CARD_HEIGHT, getItemKey, overscan: 6})

	const showCard = useEffectEvent((itemId: string): void => {
		const index = items.findIndex(item => item.id === itemId)
		if (index >= 0) virtualizer.scrollToIndex(index, {align: 'center'})
	})
	useEffect(() => {
		if (highlightedId) showCard(highlightedId)
	}, [highlightedId])

	if (items.length === 0) {
		return (
			<div className="flex min-h-0 flex-1 flex-col rounded-deck-tile border border-border bg-card" data-testid="queue-cards-empty">
				<Empty variant="plain" className="min-h-60">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ListVideo aria-hidden />
						</EmptyMedia>
						<EmptyTitle>{emptyLabel}</EmptyTitle>
						<EmptyDescription>{emptyDescription}</EmptyDescription>
					</EmptyHeader>
				</Empty>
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
					const facts = [item.formatLabel, sizeBytes === null ? '' : compactSize(sizeBytes, i18n.language), fileCount === 0 ? '' : t('queue.inspector.files', {count: fileCount})].filter(Boolean)
					return (
						<div key={item.id} ref={virtualizer.measureElement} data-index={virtualRow.index} className="absolute top-0 start-0 w-full pb-2" style={{transform: `translateY(${virtualRow.start}px)`}}>
							{/* A listitem rather than an option or button: it holds checkboxes
							    and action buttons that must remain reachable to screen readers (M-115). */}
							<div
								role="listitem"
								data-selected={selectedIds.has(item.id) || undefined}
								data-highlighted={item.id === highlightedId || undefined}
								className={cn('queue-card flex w-full flex-col gap-2.5 rounded-deck-tile border bg-secondary px-3 py-2.5 text-start transition-colors sm:px-3.5 sm:py-3', selectedIds.has(item.id) ? 'border-accent-border bg-accent' : 'border-border hover:border-border-strong')}
								data-testid={`queue-card-${item.id}`}
								data-status={item.status}
							>
								<div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
									<div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center sm:gap-3">
										<div className="pt-0.5 sm:pt-0">
											<QueueRowCheckbox itemId={item.id} itemTitle={item.title} />
										</div>
										<QueueRowThumbnail item={item} />
										<div className="flex min-w-0 flex-1 flex-col gap-1.5">
											<div className="flex min-w-0 items-center justify-between gap-1.5">
												<Button type="button" variant="ghost" size="inline" onClick={() => onSelectRow(item.id)} className="min-w-0 flex-1 justify-start text-start text-sm font-semibold text-foreground hover:bg-transparent">
													<span className="outside-text truncate">{item.title}</span>
												</Button>
												<QueueRowBadge item={item} onCancelProbing={onCancelProbing} />
											</div>
											<div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-subtle-foreground">
												<span className="truncate">{facts.join(' · ')}</span>
												<span className="min-w-0 truncate font-mono">
													<PathText>{item.outputDir}</PathText>
												</span>
											</div>
											<QueueRowNotices item={item} waiting={siteWaitOf(item)} />
											<CardProgress item={item} />
										</div>
									</div>
									<div className="max-sm:flex max-sm:w-full max-sm:justify-end max-sm:border-t max-sm:border-border/60 max-sm:pt-2 sm:shrink-0">
										<QueueRowActions item={item} />
									</div>
								</div>
								<QueueRowNotes item={item} frame={cardNoteFrame} />
							</div>
						</div>
					)
				})}
			</div>
		</div>
	)
}
