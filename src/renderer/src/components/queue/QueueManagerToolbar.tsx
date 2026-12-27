import type {ReactNode} from 'react'
import type {Column} from '@tanstack/react-table'
import type {TFunction} from 'i18next'
import {cn} from '@renderer/lib/utils.js'
import {Columns3, MoreHorizontal, RotateCcw, Rows2, Rows3, Trash2, X} from 'lucide-react'
import type {QueueItem} from '@shared/types.js'
import {Button} from '../ui/button.js'
import {Label} from '../ui/label.js'
import {DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger} from '../ui/dropdown-menu.js'
import {Switch} from '../ui/switch.js'
import {COLUMN_LABEL_KEYS} from './queueManagerActions.js'
import {QUEUE_STATUS_GROUPS, queueGroupCounts, queueSites, type QueueSearchFilters, type QueueStatusGroup} from './queueFiltering.js'

const GROUP_LABEL_KEYS = {all: 'queue.statusGroup.all', active: 'queue.statusGroup.active', paused: 'queue.statusGroup.paused', done: 'queue.statusGroup.done', error: 'queue.statusGroup.error', cancelled: 'queue.item.statusCancelled'} as const satisfies Record<QueueStatusGroup, string>
import {QueueFindBar} from './QueueFindBar.js'
import type {QueueTableColumnId} from './queueTablePreferences.js'
import type {QueueTableFeatures} from './queueTableFeatures.js'
import type {QueueView} from '../../store/types.js'
import {Hint} from '../shared/Hint.js'
import {ToggleGroup, ToggleGroupItem} from '../ui/toggle-group.js'

interface QueueManagerToolbarProps {
	t: TFunction
	queue: QueueItem[]
	filters: QueueSearchFilters
	columns: Column<QueueTableFeatures, QueueItem, unknown>[]
	onFiltersChange: (filters: Partial<QueueSearchFilters>) => void
	view: QueueView
	onViewChange: (view: QueueView) => void
	sort: {id: string; desc: boolean} | null
	onSortChange: (id: QueueTableColumnId, desc: boolean) => void
	onCancelAll: () => void
	onClearCompleted: () => void
	onClearFailedAndCancelled: () => void
	autoRemoveCompleted: boolean
	onAutoRemoveCompletedChange: (enabled: boolean) => void
	onResetColumns: () => void
}

export function QueueManagerToolbar({t, queue, filters, columns, onFiltersChange, view, onViewChange, sort, onSortChange, onCancelAll, onClearCompleted, onClearFailedAndCancelled, autoRemoveCompleted, onAutoRemoveCompletedChange, onResetColumns}: QueueManagerToolbarProps): ReactNode {
	const counts = queueGroupCounts(queue)
	const sites = queueSites(queue)

	return (
		<>
			{/* The screen's name and its count belong to the top bar, where every
			    screen's do. Repeating them here, under a tile and a heading of
			    their own, is what made the queue read as two headers stacked on
			    one another. What is left is one quiet line: what is selected,
			    and what can be done to it. */}
			{/* Inset from the card's edge, as the sheet insets its queue pane. The
			    count and what is selected are said in the top bar and in the
			    selection bar; a third line here only repeated them. */}
			<div className="flex flex-wrap items-center justify-between gap-2.5">
				<ToggleGroup
					size="sm"
					variant="outline"
					spacing={1}
					value={[filters.group]}
					onValueChange={value => {
						const next = QUEUE_STATUS_GROUPS.find(group => group === value[0])
						if (next) onFiltersChange({group: next})
					}}
					className="min-w-0 max-w-full flex-wrap gap-1.5"
					aria-label={t('queue.filtersLabel')}
				>
					{/* Every pill shows, with its count, so the shape of the queue is
					    readable at a glance -- including a zero, which is itself an
					    answer when you are looking for something that failed. Cancelled is
					    the exception: it is there once something was cancelled. */}
					{QUEUE_STATUS_GROUPS.filter(group => group !== 'cancelled' || counts.cancelled > 0 || filters.group === 'cancelled').map(group => (
						<ToggleGroupItem key={group} value={group} shape="chip" className={cn('rounded-full bg-card px-2.5 text-caption font-bold', group === 'error' && counts.error > 0 && 'border-destructive/45 text-destructive')} data-testid={`queue-filter-${group}`}>
							{t(GROUP_LABEL_KEYS[group])}
							<span className="font-mono opacity-75">{counts[group]}</span>
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<div className="flex min-w-0 flex-wrap items-center gap-2">
					<QueueFindBar t={t} filters={filters} sites={sites} sort={sort} onSortChange={onSortChange} onFiltersChange={onFiltersChange} />
					<Hint label={t('queue.autoRemoveCompleted.hint')}>
						<Label htmlFor="queue-auto-remove-completed" className="cursor-pointer gap-1.5 text-caption font-normal text-muted-foreground">
							<Switch id="queue-auto-remove-completed" size="sm" checked={autoRemoveCompleted} onCheckedChange={onAutoRemoveCompletedChange} data-testid="queue-auto-remove-toggle" />
							{t('queue.autoRemoveCompleted.label')}
						</Label>
					</Hint>
					<DropdownMenu>
						<Hint label={t('queue.table.columns')}>
							<DropdownMenuTrigger
								render={
									<Button type="button" variant="outline" size="icon" className="bg-card" aria-label={t('queue.table.columns')} data-testid="queue-columns-menu">
										<Columns3 size={14} aria-hidden />
									</Button>
								}
							/>
						</Hint>
						<DropdownMenuContent className="w-48" align="end">
							{columns.map(column => (
								<DropdownMenuCheckboxItem key={column.id} checked={column.getIsVisible()} disabled={!column.getCanHide()} onCheckedChange={checked => column.toggleVisibility(checked)} className="text-xs" data-testid={`queue-column-${column.id}`}>
									{t(COLUMN_LABEL_KEYS[column.id as QueueTableColumnId])}
								</DropdownMenuCheckboxItem>
							))}
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={onResetColumns} className="text-xs" data-testid="queue-columns-reset">
								<RotateCcw aria-hidden />
								{t('queue.table.resetColumns')}
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					{/* Which shape the same downloads are read in, as the prototype's own
					    pair of buttons at the end of the row. */}
					<div className="inline-flex items-center rounded-lg border border-border bg-card p-0.5">
						<ToggleGroup
							size="icon-sm"
							variant="default"
							spacing={1}
							value={[view]}
							onValueChange={value => {
								if (value[0] === 'table' || value[0] === 'cards') onViewChange(value[0])
							}}
							aria-label={t('queue.view.label')}
						>
							<ToggleGroupItem value="table" aria-label={t('queue.view.table')} data-testid="queue-view-table">
								<Rows3 aria-hidden />
							</ToggleGroupItem>
							<ToggleGroupItem value="cards" aria-label={t('queue.view.cards')} data-testid="queue-view-cards">
								<Rows2 aria-hidden />
							</ToggleGroupItem>
						</ToggleGroup>
					</div>

					{/* Pause all, resume all and retry are in the top bar. These two empty
					    the queue of rows rather than driving what is running, and the
					    prototype gives them no place of their own, so they fold into a
					    menu instead of a labelled group beside the filters. */}
					<DropdownMenu>
						<Hint label={t('queue.globalActionsLabel')}>
							<DropdownMenuTrigger
								render={
									<Button type="button" variant="outline" size="icon" className="bg-card" aria-label={t('queue.globalActionsLabel')} data-testid="queue-queue-menu">
										<MoreHorizontal aria-hidden />
									</Button>
								}
							/>
						</Hint>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onClick={onClearCompleted} className="text-xs" data-testid="btn-clear-completed">
								<Trash2 aria-hidden />
								{t('queue.clearTitle')}
							</DropdownMenuItem>
							<DropdownMenuItem onClick={onClearFailedAndCancelled} className="text-xs" data-testid="btn-clear-failed-cancelled">
								<Trash2 aria-hidden />
								{t('queue.clearFailedAndCancelledTitle')}
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={onCancelAll} className="text-xs text-destructive focus:text-destructive" data-testid="queue-cancel-all">
								<X aria-hidden />
								{t('queue.cancelAllTitle')}
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</>
	)
}
