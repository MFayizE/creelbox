import {createContext, memo, useContext, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Copy, FolderOpen, Pause, Play, RotateCcw, Trash2} from 'lucide-react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {Button} from '../ui/button.js'
import {Hint} from '../shared/Hint.js'
import {Checkbox} from '../ui/checkbox.js'
import type {QueueSelectedAction} from './queueManagerActions.js'

/** What the ticks need to know, kept out of the column definitions. */
export interface QueueSelectionColumn {
	isChecked: (itemId: string) => boolean
	onToggle: (itemId: string) => void
	onToggleAll: () => void
	allChecked: boolean
	someChecked: boolean
	onRowAction: (action: QueueSelectedAction, itemId: string) => void
}

const EMPTY: QueueSelectionColumn = {isChecked: () => false, onToggle: () => {}, onToggleAll: () => {}, allChecked: false, someChecked: false, onRowAction: () => {}}

const QueueSelectionContext = createContext<QueueSelectionColumn>(EMPTY)

/**
 * The ticks read the selection from here rather than from a prop threaded
 * through the column definitions.
 *
 * Those definitions are built once and memoised; giving them the selection
 * would rebuild them whenever it changed, and with them every cell in the
 * table -- including the progress cells, which are memoised precisely so a
 * row that did not move is not recalculated.
 */
export function QueueSelectionProvider({selection, children}: {selection: QueueSelectionColumn; children: ReactNode}): ReactNode {
	return <QueueSelectionContext value={selection}>{children}</QueueSelectionContext>
}

// `itemTitle`, not `title`: the repo bans the native title attribute in favour
// of Hint, and the guard that enforces it reads prop names.
export const QueueRowCheckbox = memo(function QueueRowCheckbox({itemId, itemTitle}: {itemId: string; itemTitle: string}): ReactNode {
	const {t} = useTranslation()
	const selection = useContext(QueueSelectionContext)
	return <Checkbox checked={selection.isChecked(itemId)} onCheckedChange={() => selection.onToggle(itemId)} onClick={event => event.stopPropagation()} aria-label={t('queue.select.row', {title: itemTitle})} data-testid={`queue-select-${itemId}`} />
})

export function QueueSelectAllCheckbox(): ReactNode {
	const {t} = useTranslation()
	const selection = useContext(QueueSelectionContext)
	return <Checkbox checked={selection.allChecked} indeterminate={selection.someChecked && !selection.allChecked} onCheckedChange={() => selection.onToggleAll()} aria-label={t('queue.select.all')} data-testid="queue-select-all" />
}

/**
 * The handful of things a single row is usually for, without having to tick it
 * first: the one its state calls for, then copy and remove.
 *
 * A failed row leads with Retry, and says so in words -- it is the row that
 * most needs an answer. A finished one offers its folder. Anything still going
 * offers the pause or the resume, whichever applies.
 */
export const QueueRowActions = memo(function QueueRowActions({item}: {item: QueueItem}): ReactNode {
	const {t} = useTranslation()
	const {onRowAction} = useContext(QueueSelectionContext)
	const stop = (action: QueueSelectedAction) => (event: {stopPropagation: () => void}) => {
		event.stopPropagation()
		onRowAction(action, item.id)
	}

	return (
		<div className="flex items-center justify-end gap-0.5" data-testid={`queue-row-actions-${item.id}`}>
			{item.status === QUEUE_STATUS.error ? (
				// The word is long in some languages: it gives way before the button leaves its cell, and the hint has it whole.
				<Hint label={t('queue.item.retry')}>
					<Button type="button" variant="outline" size="xs" className="h-6 min-w-0 shrink gap-1 border-destructive/45 bg-destructive/12 px-1.5 text-caption text-destructive" onClick={stop('retry')} data-testid={`queue-row-retry-${item.id}`}>
						<RotateCcw aria-hidden />
						<span className="min-w-0 truncate">{t('queue.item.retry')}</span>
					</Button>
				</Hint>
			) : item.status === QUEUE_STATUS.done ? (
				<RowAction label={t('queue.item.openDestinationFolder')} testId={`queue-row-folder-${item.id}`} onClick={stop('open-destination-folder')}>
					<FolderOpen aria-hidden />
				</RowAction>
			) : item.status === QUEUE_STATUS.running ? (
				<RowAction label={t('queue.item.pause')} testId={`queue-row-pause-${item.id}`} onClick={stop('pause')}>
					<Pause aria-hidden />
				</RowAction>
			) : item.status === QUEUE_STATUS.pausedActive || item.status === QUEUE_STATUS.pausedHeld ? (
				<RowAction label={t('queue.item.resume')} testId={`queue-row-resume-${item.id}`} onClick={stop('resume')}>
					<Play aria-hidden />
				</RowAction>
			) : null}
			<RowAction label={t('share.copyLink')} testId={`queue-row-copy-${item.id}`} onClick={stop('copy-link')}>
				<Copy aria-hidden />
			</RowAction>
			<RowAction label={t('queue.item.remove')} testId={`queue-row-remove-${item.id}`} onClick={stop('remove')}>
				<Trash2 aria-hidden />
			</RowAction>
		</div>
	)
})

function RowAction({label, testId, onClick, children}: {label: string; testId: string; onClick: (event: {stopPropagation: () => void}) => void; children: ReactNode}): ReactNode {
	return (
		<Hint label={label}>
			<Button type="button" variant="ghost" size="icon-xs" aria-label={label} onClick={onClick} data-testid={testId}>
				{children}
			</Button>
		</Hint>
	)
}
