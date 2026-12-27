import {useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {PanelRight, Pause, Play, Plus, RotateCcw} from 'lucide-react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import {cn} from '@renderer/lib/utils.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'
import {Hint} from '../shared/Hint.js'
import {QueueQuickAddDialog} from './QueueQuickAddDialog.js'

/**
 * What the Downloads screen offers from the top bar: the state of the whole
 * queue, and the few things that act on all of it.
 *
 * These lived in the queue's own toolbar, under a heading of their own. The
 * screen's name and count are already in this bar, so its actions belong
 * beside them; the toolbar keeps what acts on the rows it shows.
 *
 * Retry only appears when something has failed -- it is an answer to a
 * problem, not a standing button.
 */
export function QueueTopActions(): ReactNode {
	const {t} = useTranslation()
	const failedIds = useAppStore(useShallow(state => state.queue.flatMap(item => (item.status === QUEUE_STATUS.error ? [item.id] : []))))
	const schedulerPaused = useAppStore(state => state.schedulerPaused)
	const anyPaused = useAppStore(state => state.schedulerPaused || state.queue.some(item => item.status === QUEUE_STATUS.pausedActive || item.status === QUEUE_STATUS.pausedHeld))
	const pauseAll = useAppStore(state => state.pauseAll)
	const resumeAll = useAppStore(state => state.resumeAll)
	const retryRow = useAppStore(state => state.retryRow)
	const inspectorOpen = useAppStore(state => state.queueInspectorOpen)
	const setInspectorOpen = useAppStore(state => state.setQueueInspectorOpen)
	const [quickAddOpen, setQuickAddOpen] = useState(false)

	// The top bar is one fixed row and cannot grow, so below a wide window the
	// labels go and the icons carry the meaning. They stay in the accessible
	// name rather than disappearing, so nothing is lost to a screen reader.
	return (
		<span className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2" data-testid="queue-top-actions">
			{failedIds.length === 0 ? null : (
				<Hint label={t('queue.retryFailed', {count: failedIds.length})}>
					<Button
						type="button"
						variant="outline"
						size="default"
						className="border-destructive/45 bg-destructive/12 font-semibold text-destructive hover:bg-destructive/20"
						onClick={() => {
							for (const id of failedIds) void retryRow(id)
						}}
						data-testid="queue-retry-failed"
					>
						<RotateCcw data-icon="inline-start" aria-hidden />
						<span className="max-lg:sr-only">{t('queue.retryFailed', {count: failedIds.length})}</span>
					</Button>
				</Hint>
			)}
			{/* The long sentences in the catalogue were written as tooltips for icon
			    buttons; they are the hint here, not the label. Still reachable while
			    the queue is paused, so the tooltip can say why it is off. */}
			<Hint label={t('queue.pauseAllTitle')}>
				<Button type="button" variant="outline" size="default" className="bg-card font-semibold" disabled={schedulerPaused} focusableWhenDisabled onClick={() => void pauseAll()} data-testid="queue-pause-all">
					<Pause data-icon="inline-start" aria-hidden />
					<span className="max-lg:sr-only">{t('queue.pauseAll')}</span>
				</Button>
			</Hint>
			<Hint label={t('queue.resumeAllTitle')}>
				<Button type="button" variant="outline" size="default" className="bg-card font-semibold" disabled={!anyPaused} focusableWhenDisabled onClick={() => void resumeAll()} data-testid="queue-resume-all">
					<Play data-icon="inline-start" aria-hidden />
					<span className="max-lg:sr-only">{t('queue.resumeAll')}</span>
				</Button>
			</Hint>
			<Hint label={t('queue.addUrl')}>
				<Button type="button" variant="glow" size="default" className="px-3 font-extrabold" onClick={() => setQuickAddOpen(true)} data-testid="queue-add-url">
					<Plus data-icon="inline-start" aria-hidden />
					<span className="max-lg:sr-only">{t('queue.addUrl')}</span>
				</Button>
			</Hint>
			<Hint label={t('queue.inspectorToggle')}>
				<Button type="button" variant="outline" size="icon" aria-label={t('queue.inspectorToggle')} aria-pressed={inspectorOpen} className={cn('bg-card', inspectorOpen && 'border-accent-border bg-accent text-selected-foreground')} onClick={() => setInspectorOpen(!inspectorOpen)} data-testid="queue-inspector-toggle">
					<PanelRight aria-hidden />
				</Button>
			</Hint>
			<QueueQuickAddDialog open={quickAddOpen} onOpenChange={setQuickAddOpen} />
		</span>
	)
}
