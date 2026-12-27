import {useMemo, type ReactNode} from 'react'
import {createColumnHelper, type ColumnDef} from '@tanstack/react-table'
import type {TFunction} from 'i18next'
import {AlertTriangle, Captions, ChevronDown} from 'lucide-react'
import type {QueueItem} from '@shared/types.js'
import {visibleQueueArtifacts} from '@shared/queueArtifacts.js'
import {compactSize} from '@shared/format.js'
import {i18next} from '@shared/i18n/index.js'
import {cn} from '@renderer/lib/utils.js'
import {QueueRowActions, QueueRowCheckbox, QueueSelectAllCheckbox} from './queueSelectionContext.js'
import {Button} from '../ui/button.js'
import type {QueueTableFeatures} from './queueTableFeatures.js'
import {queueItemFilesMissing, queueItemSizeBytes} from './queueFileSize.js'
import {QueueDateCell} from './QueueDateCell.js'
import {QueueProgressCell} from './QueueProgressCell.js'
import {QueueRowThumbnail} from './QueueRowThumbnail.js'
import {QueueMetadataCell} from './QueueMetadataCell.js'
import {QueueRowBadge, QueueRowNotices} from './QueueRowStatus.js'
import {useSiteWaits} from './useSiteWaits.js'

const columnHelper = createColumnHelper<QueueTableFeatures, QueueItem>()

function sortableHeader(label: string, column: {getIsSorted: () => false | 'asc' | 'desc'; toggleSorting: (desc?: boolean) => void}, t: TFunction): ReactNode {
	const sorted = column.getIsSorted()
	return (
		<button type="button" aria-label={t('queue.table.sortBy', {label})} className="inline-flex max-w-full items-center gap-1 rounded-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => column.toggleSorting(sorted === 'asc')}>
			<span className="min-w-0 truncate">{label}</span>
			<ChevronDown size={11} className={cn('shrink-0 transition-transform', sorted ? 'text-selected' : 'opacity-70', sorted === 'asc' && 'rotate-180')} aria-hidden />
		</button>
	)
}

// `onCancelProbing`: a probing row's own Cancel, which aborts its probe and drops the row.
export function useQueueManagerColumns({expandedIds, onToggleExpanded, onCancelProbing, t}: {expandedIds: ReadonlySet<string>; onToggleExpanded: (itemId: string) => void; onCancelProbing: (itemId: string) => void; t: TFunction}): ColumnDef<QueueTableFeatures, QueueItem>[] {
	const siteWaitOf = useSiteWaits()
	return useMemo(
		() =>
			columnHelper.columns([
				columnHelper.accessor('title', {
					header: ({column}) => (
						<span className="flex items-center gap-2">
							<QueueSelectAllCheckbox />
							{sortableHeader(t('queue.table.title'), column, t)}
						</span>
					),
					enableHiding: false,
					cell: info => {
						const item = info.row.original
						return (
							<div className="flex min-w-0 items-center gap-2">
								{/* The tick leads the row, as the prototype's own column does. It
								    is not a column of its own: the table's columns can be hidden,
								    moved and resized, and this one must do none of those. */}
								<QueueRowCheckbox itemId={item.id} itemTitle={item.title} />
								<QueueRowThumbnail item={item} />
								<div className="min-w-0">
									<p className="outside-text truncate text-sm font-semibold text-foreground" data-testid="queue-title">
										{item.title}
									</p>
									<p className="outside-text truncate text-caption text-subtle-foreground" data-testid="queue-url">
										{item.url}
									</p>
								</div>
							</div>
						)
					}
				}),
				columnHelper.accessor('status', {
					header: ({column}) => sortableHeader(t('queue.table.status'), column, t),
					enableHiding: false,
					cell: info => {
						const item = info.row.original
						return (
							<div className="flex min-w-0 flex-col gap-1">
								<QueueRowBadge item={item} onCancelProbing={onCancelProbing} />
								<QueueRowNotices item={item} waiting={siteWaitOf(item)} />
							</div>
						)
					}
				}),
				columnHelper.accessor('progressPercent', {header: ({column}) => sortableHeader(t('queue.table.progress'), column, t), cell: info => <QueueProgressCell value={info.getValue()} status={info.row.original.status} itemId={info.row.original.id} videoTitle={info.row.original.title} />}),
				columnHelper.accessor('formatLabel', {header: ({column}) => sortableHeader(t('queue.table.format'), column, t), cell: info => <QueueMetadataCell value={info.getValue()} className="outside-text block truncate text-xs text-muted-foreground" />}),
				columnHelper.accessor('outputDir', {header: ({column}) => sortableHeader(t('queue.table.outputTarget'), column, t), cell: info => <QueueMetadataCell value={info.getValue()} path className="block max-w-56 truncate font-mono text-caption text-muted-foreground" />}),
				columnHelper.accessor('artifacts', {
					header: ({column}) => sortableHeader(t('queue.table.artifacts'), column, t),
					sortFn: (rowA, rowB) => visibleQueueArtifacts(rowA.original.artifacts).length - visibleQueueArtifacts(rowB.original.artifacts).length,
					cell: info => {
						const item = info.row.original
						const count = visibleQueueArtifacts(item.artifacts).length
						const expanded = expandedIds.has(item.id)
						return (
							<Button
								type="button"
								variant="ghost"
								size="xs"
								disabled={count === 0}
								aria-expanded={expanded}
								aria-label={`${t(expanded ? 'queue.table.hideArtifactsFor' : 'queue.table.showArtifactsFor', {title: item.title})}: ${count}`}
								onClick={event => {
									event.stopPropagation()
									onToggleExpanded(item.id)
								}}
								className="h-7 gap-1 px-1.5 text-caption"
							>
								<Captions size={12} aria-hidden />
								{count}
								<ChevronDown size={12} className={cn('transition-transform', expanded && 'rotate-180')} aria-hidden />
							</Button>
						)
					}
				}),
				columnHelper.accessor(row => queueItemSizeBytes(row.artifacts), {
					id: 'fileSize',
					header: ({column}) => sortableHeader(t('queue.table.size'), column, t),
					// Rows without a known size sort below the smallest file.
					sortFn: (rowA, rowB) => (rowA.getValue<number | null>('fileSize') ?? -1) - (rowB.getValue<number | null>('fileSize') ?? -1),
					cell: info => {
						const sizeBytes = info.getValue()
						if (sizeBytes === null && queueItemFilesMissing(info.row.original.artifacts)) {
							return (
								<span className="flex min-w-0 items-center gap-1 text-caption text-destructive">
									<AlertTriangle size={11} className="shrink-0" aria-hidden />
									<span className="truncate">{t('queue.artifact.missing')}</span>
								</span>
							)
						}
						return <span className="block truncate whitespace-nowrap font-mono text-caption text-muted-foreground">{sizeBytes === null ? t('queue.table.notAvailable') : compactSize(sizeBytes, i18next.language)}</span>
					}
				}),
				columnHelper.accessor('addedAt', {header: ({column}) => sortableHeader(t('queue.table.added'), column, t), cell: info => <QueueDateCell value={info.getValue()} t={t} />}),
				columnHelper.accessor('finishedAt', {header: ({column}) => sortableHeader(t('queue.table.finished'), column, t), cell: info => <QueueDateCell value={info.getValue()} t={t} />}),
				// What a single row is usually for, without ticking it first. Last, as
				// the prototype has it, and a column like any other: it can be hidden,
				// moved and resized.
				columnHelper.display({
					id: 'actions',
					// normal-case: the head cell uppercases, and the other headers escape
					// it only because a button does not inherit text-transform.
					header: () => <span className="block text-end normal-case">{t('queue.table.actions')}</span>,
					cell: info => <QueueRowActions item={info.row.original} />
				})
			]),
		[expandedIds, onCancelProbing, onToggleExpanded, siteWaitOf, t]
	)
}
