import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import type {QueueItem} from '@shared/types.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import {formatLocalizedError, useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'
import {Progress} from '../ui/progress.js'
import {QueueStatusBadge} from '../queue/QueueStatusBadge.js'

// What is being pulled right now, on the screen the pull was asked for: the
// deck would otherwise go quiet the moment it did its job. Only the few most
// recent rows; the queue screen holds the rest.
const TRAY_ROWS = 4

export function DeckPullsTray({items: itemsOverride, onClearCompleted, onOpenQueue}: {items?: readonly QueueItem[]; onClearCompleted: () => void; onOpenQueue: () => void}): ReactNode {
	const {t} = useTranslation()
	const storeQueue = useAppStore(state => (itemsOverride ? null : state.queue))
	const items = itemsOverride ?? storeQueue ?? []
	if (items.length === 0) return null
	const shown = items.slice(0, TRAY_ROWS)
	const done = items.filter(item => item.status === 'done').length

	return (
		<section className="flex flex-col gap-2.5 rounded-deck-panel border border-border bg-card p-3.5" data-testid="deck-pulls-tray">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="text-label uppercase text-muted-foreground">{t('wizard.url.deck.pullsTitle')}</span>
				<span className="flex items-center gap-2">
					{done > 0 ? (
						<Button type="button" variant="ghost" size="sm" onClick={onClearCompleted} className="text-deck-micro" data-testid="deck-pulls-clear">
							{t('wizard.url.deck.pullsClear')}
						</Button>
					) : null}
					<Button type="button" variant="ghost" size="sm" onClick={onOpenQueue} className="text-deck-micro" data-testid="deck-pulls-more">
						{items.length > shown.length ? t('wizard.url.deck.pullsMore', {count: items.length - shown.length}) : t('wizard.url.deck.pullsOpen')}
					</Button>
				</span>
			</div>
			<ul className="flex flex-col gap-2">
				{shown.map(item => (
					<li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-deck-chip border border-border bg-secondary px-3 py-2 sm:flex-nowrap" data-testid={`deck-pull-${item.id}`}>
						<span className="min-w-36 flex-1">
							<span className="outside-text block truncate text-deck-action font-semibold">{item.title}</span>
							<span className="block truncate text-deck-micro text-subtle-foreground">{item.status === QUEUE_STATUS.error ? formatLocalizedError(item.error) || t('queue.item.defaultError') : (item.progressDetail ?? item.formatLabel)}</span>
						</span>
						<span className="flex shrink-0 items-center gap-2">
							{/* Only a row on the move has a bar worth reading: on any other the
							    percent says nothing about what became of it. */}
							{item.status === QUEUE_STATUS.running ? (
								<>
									<Progress value={item.progressPercent} aria-label={item.title} className="h-1.5 w-20 sm:w-28" />
									<span className="w-10 text-end font-mono text-deck-micro text-muted-foreground">{Math.round(item.progressPercent)}%</span>
								</>
							) : (
								<QueueStatusBadge item={item} />
							)}
						</span>
					</li>
				))}
			</ul>
		</section>
	)
}
