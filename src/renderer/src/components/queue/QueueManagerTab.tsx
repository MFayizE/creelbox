import {useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode} from 'react'
import {useTable, type ColumnOrderState, type ColumnVisibilityState, type SortingState, type Updater} from '@tanstack/react-table'
import {useVirtualizer} from '@tanstack/react-virtual'
import {arrayMove} from '@dnd-kit/sortable'
import {useTranslation} from 'react-i18next'
import {CirclePause} from 'lucide-react'
import type {QueueItem, QueueSelectionAction} from '@shared/types.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Alert, AlertAction, AlertTitle} from '../ui/alert.js'
import {AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from '../ui/alert-dialog.js'
import {Button} from '../ui/button.js'
import {Sheet, SheetContent} from '../ui/sheet.js'
import type {ListSelectionAction} from '../shared/listSelection.js'
import {useRowSelectionInteractions} from '../shared/useRowSelectionInteractions.js'
import {useWidthBreakpoint} from '../shared/useWidthBreakpoint.js'
import {DEFAULT_QUEUE_TABLE_PREFERENCES, isQueueTableColumnId, saveQueueTablePreferences, sanitizeQueueTablePreferences, type QueueTableColumnId, type QueueTablePreferences} from './queueTablePreferences.js'
import type {QueueColumnWidths} from './queueColumnWidths.js'
import {createQueueManagerState, queueManagerReducer} from './queueManagerState.js'
import {filterQueue, queueFiltersAreEmpty} from './queueFiltering.js'
import {actionButtonDisabled, type QueueSelectedAction} from './queueManagerActions.js'
import {QueueBatchBar} from './QueueBatchBar.js'
import {QueueCards} from './QueueCards.js'
import {QueueManagerToolbar} from './QueueManagerToolbar.js'
import {QueueSelectionProvider, type QueueSelectionColumn} from './queueSelectionContext.js'
import {QueueManagerTable} from './QueueManagerTable.js'
import {useQueueManagerColumns} from './useQueueManagerColumns.js'
import {useQueueItemsWithIds} from './useQueueItemsWithIds.js'
import {queueTableFeatures} from './queueTableFeatures.js'
import {QueueInspector} from './QueueInspector.js'
import {copyText, pickFolder} from '@renderer/lib/hostActions.js'
import {notify} from '@renderer/lib/notify.js'

// How long a row shown by a View command stays highlighted.
const FOCUS_HIGHLIGHT_MS = 2_400

// The columns a narrow window has no room for, each with the widest window that
// still hides it. The title needs the width more, and the details panel says
// all of it.
const RESPONSIVE_COLUMN_HIDE_MAX_WIDTH: Partial<Record<QueueTableColumnId, number>> = {artifacts: 760, formatLabel: 820, fileSize: 900, addedAt: 1120, finishedAt: 1120, outputDir: 1280}
const INSPECTOR_OVERLAY_MAX_WIDTH = 1099
// What the details panel takes from the list when it stands beside it (`.console-split`).
const DOCKED_INSPECTOR_WIDTH = 332
const COLUMN_BREAKPOINTS = Object.values(RESPONSIVE_COLUMN_HIDE_MAX_WIDTH).filter(width => width !== undefined)
const DOCKED_COLUMN_BREAKPOINTS = COLUMN_BREAKPOINTS.map(width => width + DOCKED_INSPECTOR_WIDTH)
const INSPECTOR_BREAKPOINTS = [INSPECTOR_OVERLAY_MAX_WIDTH]

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
	if (typeof updater !== 'function') return updater
	const updaterFn = updater as (previous: T) => T
	return updaterFn(previous)
}

function isResponsiveRenderedColumn(columnId: QueueTableColumnId, listWidth: number): boolean {
	const hiddenMaxWidth = RESPONSIVE_COLUMN_HIDE_MAX_WIDTH[columnId]
	return hiddenMaxWidth === undefined || listWidth > hiddenMaxWidth
}

export function QueueManagerTab(): ReactNode {
	const {t} = useTranslation()
	const queue = useAppStore(state => state.queue)
	const schedulerPaused = useAppStore(state => state.schedulerPaused)
	const applyQueueSelectionAction = useAppStore(state => state.applyQueueSelectionAction)
	const changeQueueOutputTarget = useAppStore(state => state.changeQueueOutputTarget)
	const openItemFolder = useAppStore(state => state.openItemFolder)
	const resumeAll = useAppStore(state => state.resumeAll)
	const inspectorOpen = useAppStore(state => state.queueInspectorOpen)
	const setInspectorOpen = useAppStore(state => state.setQueueInspectorOpen)
	const view = useAppStore(state => state.queueView)
	const setQueueView = useAppStore(state => state.setQueueView)
	const cancelAll = useAppStore(state => state.cancelAll)
	const clearCompleted = useAppStore(state => state.clearCompleted)
	const clearFailedAndCancelled = useAppStore(state => state.clearFailedAndCancelled)
	const retryRow = useAppStore(state => state.retryRow)
	const [cancelAllOpen, setCancelAllOpen] = useState(false)
	const autoRemoveCompleted = useAppStore(state => state.settings?.common.autoRemoveCompleted ?? false)
	const setAutoRemoveCompleted = useAppStore(state => state.setAutoRemoveCompleted)
	const cancelItemDownload = useAppStore(state => state.cancelItemDownload)
	const queueFocus = useAppStore(state => state.queueFocus)
	const clearQueueFocus = useAppStore(state => state.clearQueueFocus)
	const [highlightedId, setHighlightedId] = useState<string | null>(null)
	const [state, dispatch] = useReducer(queueManagerReducer, undefined, createQueueManagerState)
	const {filters, selection, expandedIds, tablePreferences} = state
	const isOverlayInspector = useWidthBreakpoint(INSPECTOR_BREAKPOINTS) <= INSPECTOR_OVERLAY_MAX_WIDTH
	const inspectorDocked = inspectorOpen && !isOverlayInspector
	const listWidth = useWidthBreakpoint(inspectorDocked ? DOCKED_COLUMN_BREAKPOINTS : COLUMN_BREAKPOINTS) - (inspectorDocked ? DOCKED_INSPECTOR_WIDTH : 0)
	const prevOverlayInspectorRef = useRef(isOverlayInspector)
	useEffect(() => {
		const wasOverlay = prevOverlayInspectorRef.current
		prevOverlayInspectorRef.current = isOverlayInspector
		if (!wasOverlay && isOverlayInspector) setInspectorOpen(false)
	}, [isOverlayInspector, setInspectorOpen])
	const {selectedIds, contextIds} = selection
	const dispatchSelection = useCallback((action: ListSelectionAction): void => {
		dispatch({type: 'selection', action})
	}, [])
	const scrollRef = useRef<HTMLDivElement>(null)

	const filteredQueue = useMemo(() => filterQueue(queue, filters), [filters, queue])
	const queueIsFiltered = !queueFiltersAreEmpty(filters)
	// The scheduler-pause flag has no per-item symptom (pending rows simply stay
	// "Waiting"), so the banner is the only feedback surface — show it while the
	// queue is globally paused and anything is actually waiting for it.
	const hasWaitingItems = useMemo(() => queue.some(item => item.status === QUEUE_STATUS.pending), [queue])
	// A filter can hide a selected row. Actions take only what is in front of the
	// user; the row is still selected once the filter goes.
	const selectedItems = useQueueItemsWithIds(filteredQueue, selectedIds)
	const selectedIdList = useMemo(() => selectedItems.map(item => item.id), [selectedItems])
	// Set lookup instead of `.includes` — contextIds can be the whole
	// selection, and queue can be large, so this scans per rendered item
	// otherwise (same concern as the playlist-profiles table's contextIdSet).
	const contextIdSet = useMemo(() => new Set(contextIds), [contextIds])
	const contextItems = useQueueItemsWithIds(filteredQueue, contextIdSet)
	const queueIdSignature = useMemo(() => queue.map(item => item.id).join('\0'), [queue])
	const queueRef = useRef(queue)
	queueRef.current = queue
	useEffect(() => {
		dispatch({type: 'prune-ids', liveIds: new Set(queueRef.current.map(item => item.id))})
	}, [queueIdSignature])

	const runSelectionAction = useCallback(
		(action: QueueSelectionAction, ids = selectedIdList): void => {
			if (ids.length === 0) return
			void applyQueueSelectionAction(action, ids)
		},
		[applyQueueSelectionAction, selectedIdList]
	)

	const changeOutputTargetForItems = useCallback(
		async (items: QueueItem[]): Promise<void> => {
			if (items.length === 0) return
			const dir = await pickFolder(items[0]?.outputDir)
			if (!dir) return
			await changeQueueOutputTarget(
				items.map(item => item.id),
				dir
			)
		},
		[changeQueueOutputTarget]
	)

	const openDestinationFolderForItems = useCallback(
		(items: QueueItem[]): void => {
			const item = items[0]
			if (!item) return
			void openItemFolder(item.id)
		},
		[openItemFolder]
	)

	const runSelectedAction = useCallback(
		(action: QueueSelectedAction, items = selectedItems): void => {
			if (actionButtonDisabled(action, items)) return
			if (action === 'copy-link') {
				const links = items.flatMap(item => {
					const link = item.url.trim()
					return link ? [link] : []
				})
				if (links.length > 0) {
					void copyText(links.join('\n')).then(copied => {
						if (copied) notify.copied()
					})
				}
				return
			}
			if (action === 'open-destination-folder') {
				openDestinationFolderForItems(items)
				return
			}
			if (action === 'change-output-target') {
				void changeOutputTargetForItems(items)
				return
			}
			runSelectionAction(
				action,
				items.map(item => item.id)
			)
		},
		[changeOutputTargetForItems, openDestinationFolderForItems, runSelectionAction, selectedItems]
	)

	const toggleExpanded = useCallback((itemId: string): void => {
		dispatch({type: 'toggle-expanded', itemId})
	}, [])

	const updateTablePreferences = useCallback(
		(updater: (previous: QueueTablePreferences) => unknown): void => {
			const next = sanitizeQueueTablePreferences(updater(tablePreferences))
			saveQueueTablePreferences(next)
			dispatch({type: 'set-table-preferences', preferences: next})
		},
		[tablePreferences]
	)

	const setSorting = useCallback(
		(updater: Updater<SortingState>): void => {
			updateTablePreferences(previous => ({...previous, sorting: resolveUpdater(updater, previous.sorting)}))
		},
		[updateTablePreferences]
	)

	const setColumnOrder = useCallback(
		(updater: Updater<ColumnOrderState>): void => {
			updateTablePreferences(previous => ({...previous, columnOrder: resolveUpdater(updater, previous.columnOrder)}))
		},
		[updateTablePreferences]
	)

	const setColumnVisibility = useCallback(
		(updater: Updater<ColumnVisibilityState>): void => {
			updateTablePreferences(previous => ({...previous, columnVisibility: resolveUpdater(updater, previous.columnVisibility)}))
		},
		[updateTablePreferences]
	)

	const setColumnWidths = useCallback(
		(columnWidths: QueueColumnWidths): void => {
			updateTablePreferences(previous => ({...previous, columnWidths}))
		},
		[updateTablePreferences]
	)

	const moveColumn = useCallback(
		(columnId: QueueTableColumnId, targetId: QueueTableColumnId): void => {
			updateTablePreferences(previous => ({...previous, columnOrder: arrayMove(previous.columnOrder, previous.columnOrder.indexOf(columnId), previous.columnOrder.indexOf(targetId))}))
		},
		[updateTablePreferences]
	)

	// Sorting is a view choice, not layout, so a reset keeps it.
	const resetColumns = useCallback((): void => {
		updateTablePreferences(previous => ({...DEFAULT_QUEUE_TABLE_PREFERENCES, sorting: previous.sorting}))
	}, [updateTablePreferences])

	const cancelProbing = useCallback((itemId: string): void => void cancelItemDownload(itemId), [cancelItemDownload])
	// Select-all means every row the filters leave, not every row in the queue:
	// ticking the box should only ever gather what is in front of you.
	const shownIdsKey = useMemo(() => filteredQueue.map(item => item.id).join('\0'), [filteredQueue])
	const stableShownIds = useMemo(() => (shownIdsKey === '' ? [] : shownIdsKey.split('\0')), [shownIdsKey])
	const allChecked = stableShownIds.length > 0 && stableShownIds.every(id => selectedIds.has(id))
	const someChecked = useMemo(() => stableShownIds.some(id => selectedIds.has(id)), [stableShownIds, selectedIds])
	const selectionColumn = useMemo<QueueSelectionColumn>(
		() => ({
			isChecked: itemId => selectedIds.has(itemId),
			onToggle: itemId => dispatchSelection({type: 'toggle', id: itemId}),
			onToggleAll: () => dispatchSelection(allChecked ? {type: 'clear'} : {type: 'set', ids: stableShownIds}),
			allChecked,
			someChecked,
			onRowAction: (action, itemId) => {
				if (action === 'retry') {
					void retryRow(itemId)
					return
				}
				runSelectedAction(
					action,
					queueRef.current.filter(item => item.id === itemId)
				)
			}
		}),
		[allChecked, someChecked, dispatchSelection, retryRow, runSelectedAction, selectedIds, stableShownIds]
	)
	const columns = useQueueManagerColumns({expandedIds, onToggleExpanded: toggleExpanded, onCancelProbing: cancelProbing, t})

	const table = useTable({
		features: queueTableFeatures,
		data: filteredQueue,
		columns,
		getRowId: item => item.id,
		onColumnOrderChange: setColumnOrder,
		onColumnVisibilityChange: setColumnVisibility,
		onSortingChange: setSorting,
		state: {columnOrder: tablePreferences.columnOrder, columnVisibility: tablePreferences.columnVisibility, sorting: tablePreferences.sorting}
	})
	const rows = table.getRowModel().rows
	const orderedRowIds = useMemo(() => rows.map(row => row.original.id), [rows])
	const interactions = useRowSelectionInteractions({orderedIds: orderedRowIds, selection, dispatch: dispatchSelection})
	// Measured sizes follow the row, as the row groups do: keyed by position, a
	// row a sort or filter moves would take the size of the row it replaced.
	const getRowKey = useCallback((index: number) => rows[index]?.id ?? index, [rows])
	// TanStack Virtual returns function-bearing objects that React Compiler cannot safely memoize.
	// oxlint-disable-next-line react-hooks-js/incompatible-library
	const rowVirtualizer = useVirtualizer({count: rows.length, getScrollElement: () => scrollRef.current, estimateSize: () => 62, getItemKey: getRowKey, overscan: 8})
	const virtualRows = rowVirtualizer.getVirtualItems()
	const firstVirtualRow = virtualRows[0]
	const lastVirtualRow = virtualRows.at(-1)
	const topVirtualPadding = firstVirtualRow?.start ?? 0
	const bottomVirtualPadding = Math.max(0, rowVirtualizer.getTotalSize() - (lastVirtualRow?.start ?? 0) - (lastVirtualRow?.size ?? 0))
	// A View command: clear a filter that hides its row, scroll to it,
	// highlight it, and consume the command. A row gone from the queue
	// (cancelled meanwhile) spends the command instead. Cards scroll by themselves
	// to the highlighted one.
	useEffect(() => {
		if (!queueFocus) return
		const index = rows.findIndex(row => row.original.id === queueFocus.itemId)
		if (index < 0) {
			if (!queue.some(item => item.id === queueFocus.itemId)) clearQueueFocus(queueFocus.seq)
			// Any of the filters can be what hides it, so a View command clears them all.
			else if (!queueFiltersAreEmpty(filters)) dispatch({type: 'clear-filters'})
			return
		}
		rowVirtualizer.scrollToIndex(index, {align: 'center'})
		setHighlightedId(queueFocus.itemId)
		clearQueueFocus(queueFocus.seq)
	}, [clearQueueFocus, filters, queue, queueFocus, rowVirtualizer, rows])

	useEffect(() => {
		if (!highlightedId) return undefined
		const timeout = window.setTimeout(() => setHighlightedId(null), FOCUS_HIGHLIGHT_MS)
		return () => window.clearTimeout(timeout)
	}, [highlightedId])

	const visibleColumns = table.getVisibleLeafColumns()
	const renderedColumnIds = visibleColumns
		.map(column => column.id)
		.filter(isQueueTableColumnId)
		.filter(columnId => isResponsiveRenderedColumn(columnId, listWidth))
	const renderedColumnCount = Math.max(1, renderedColumnIds.length)

	// The inspector follows the focused/selected row, and when multiple rows are
	// ticked it keeps the anchor/last row rather than blanking out.
	const inspected = selectedItems.length === 1 ? (selectedItems[0] ?? null) : selectedItems.length > 1 ? (selectedItems.find(item => item.id === selection.anchorId) ?? selectedItems.at(-1) ?? null) : null

	const emptyLabel = queueIsFiltered ? t('queue.find.noMatches') : t('queue.empty')
	const emptyDescription = queueIsFiltered ? (
		<span className="flex flex-col items-center gap-2">
			{t('queue.find.noMatchesDescription')}
			<Button type="button" variant="outline" size="sm" onClick={() => dispatch({type: 'clear-filters'})} data-testid="queue-reset-filters">
				{t('queue.find.reset')}
			</Button>
		</span>
	) : (
		t('queue.emptyDescription')
	)

	const activeCancelCount = useMemo(() => queue.filter(item => item.status === QUEUE_STATUS.running || item.status === QUEUE_STATUS.pending || item.status === QUEUE_STATUS.pausedActive || item.status === QUEUE_STATUS.pausedHeld).length, [queue])

	return (
		<section className="console-split grid min-h-0 w-full flex-1" data-inspector={inspectorDocked ? 'open' : 'closed'} data-testid="queue-manager-tab">
			<div className="flex min-h-0 min-w-0 flex-col px-3 py-3 sm:px-4.5 sm:py-3.5" data-testid="queue-manager-main">
				<div className="flex min-h-0 flex-1 flex-col gap-2.5" data-testid="queue-manager-panel">
					<QueueManagerToolbar
						t={t}
						queue={queue}
						filters={filters}
						columns={table.getAllLeafColumns().filter(column => isQueueTableColumnId(column.id) && isResponsiveRenderedColumn(column.id, listWidth))}
						onFiltersChange={filters => dispatch({type: 'set-filters', filters})}
						view={view}
						onViewChange={setQueueView}
						sort={tablePreferences.sorting[0] ?? null}
						onSortChange={(id, desc) => setSorting([{id, desc}])}
						onCancelAll={() => {
							if (activeCancelCount > 0) setCancelAllOpen(true)
							else void cancelAll()
						}}
						onClearCompleted={() => void clearCompleted()}
						onClearFailedAndCancelled={() => void clearFailedAndCancelled()}
						autoRemoveCompleted={autoRemoveCompleted}
						onAutoRemoveCompletedChange={enabled => void setAutoRemoveCompleted(enabled)}
						onResetColumns={resetColumns}
					/>

					<QueueBatchBar t={t} selectedItems={selectedItems} onAction={action => runSelectedAction(action)} onClear={() => dispatchSelection({type: 'clear'})} />

					{schedulerPaused && hasWaitingItems && (
						<Alert variant="warning" className="mb-2" data-testid="queue-paused-banner">
							<CirclePause aria-hidden />
							<AlertTitle>{t('queue.pausedBanner')}</AlertTitle>
							<AlertAction>
								<Button type="button" variant="outline" size="xs" data-testid="queue-resume-from-banner" onClick={() => void resumeAll()}>
									{t('queue.resumeQueueAction')}
								</Button>
							</AlertAction>
						</Alert>
					)}

					<QueueSelectionProvider selection={selectionColumn}>
						{view === 'cards' ? (
							<QueueCards items={rows.map(row => row.original)} selectedIds={selectedIds} highlightedId={highlightedId} onSelectRow={itemId => dispatchSelection({type: 'replace', id: itemId})} onCancelProbing={cancelProbing} emptyLabel={emptyLabel} emptyDescription={emptyDescription} />
						) : (
							<QueueManagerTable
								t={t}
								emptyLabel={emptyLabel}
								emptyDescription={emptyDescription}
								table={table}
								rows={rows}
								virtualRows={virtualRows}
								scrollRef={scrollRef}
								measureElement={rowVirtualizer.measureElement}
								topVirtualPadding={topVirtualPadding}
								bottomVirtualPadding={bottomVirtualPadding}
								renderedColumnCount={renderedColumnCount}
								renderedColumnIds={renderedColumnIds}
								columnWidths={tablePreferences.columnWidths}
								onColumnWidthsChange={setColumnWidths}
								onMoveColumn={moveColumn}
								contextItems={contextItems}
								expandedIds={expandedIds}
								selectedIds={selectedIds}
								interactions={interactions}
								highlightedId={highlightedId}
								onContextAction={runSelectedAction}
							/>
						)}
					</QueueSelectionProvider>
				</div>
			</div>
			{inspectorOpen ? (
				isOverlayInspector ? (
					<Sheet open={inspectorOpen} onOpenChange={setInspectorOpen}>
						<SheetContent showCloseButton={false} overlayTestId="queue-inspector-backdrop" className="h-dvh w-84 max-w-[calc(100vw-1rem)] border-0 p-0 shadow-2xl">
							<QueueInspector item={inspected} onRemove={item => runSelectedAction('remove', [item])} onClose={() => setInspectorOpen(false)} className="h-full w-full" />
						</SheetContent>
					</Sheet>
				) : (
					<QueueInspector item={inspected} onRemove={item => runSelectedAction('remove', [item])} onClose={() => setInspectorOpen(false)} />
				)
			) : null}
			<AlertDialog open={cancelAllOpen} onOpenChange={setCancelAllOpen}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>{t('queue.cancelAllConfirmTitle')}</AlertDialogTitle>
						<AlertDialogDescription>{t('queue.cancelAllConfirmDescription', {count: activeCancelCount})}</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							onClick={() => {
								setCancelAllOpen(false)
								void cancelAll()
							}}
							data-testid="queue-cancel-all-confirm"
						>
							{t('queue.cancelAllConfirmAction')}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</section>
	)
}
