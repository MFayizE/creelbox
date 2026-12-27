import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {X} from 'lucide-react'
import {templateSite} from '@shared/filenameTemplate.js'
import {Button} from '../ui/button.js'
import type {BulkUrlPreview} from './bulkUrlPreview.js'

// The links the field holds, one row each, so a batch can be read and pruned
// where it was pasted. Removing a row rewrites the field: the text stays the
// one record of what will be pulled, and nothing is kept beside it.
export function UrlBatchList({preview, onRemove}: {preview: BulkUrlPreview; onRemove: (url: string) => void}): ReactNode {
	const {t} = useTranslation()
	const skippedCount = preview.nonMediaCount + preview.invalidCount

	return (
		<div className="border-t border-border px-[18px] py-3" data-testid="deck-batch">
			<div role="status" className="flex flex-wrap items-center justify-between gap-2 pb-2 text-deck-meta" data-testid="deck-batch-summary">
				<span className="flex items-center gap-2">
					<strong data-testid="deck-batch-ready">{t('wizard.url.deck.batchReady', {count: preview.accepted.length})}</strong>
					{preview.rejected.length > 0 ? (
						<span className="rounded-md bg-accent px-2 py-0.5 text-deck-micro font-semibold text-selected" data-testid="deck-batch-dedupe">
							{t('wizard.url.deck.dedupe', {count: preview.rejected.length})}
						</span>
					) : null}
					{skippedCount > 0 ? (
						<span className="rounded-md bg-secondary px-2 py-0.5 text-deck-micro font-semibold text-muted-foreground" data-testid="deck-batch-skipped">
							{t('wizard.url.deck.skipped', {count: skippedCount})}
						</span>
					) : null}
				</span>
				<span className="text-subtle-foreground">{t('wizard.url.deck.batchScope')}</span>
			</div>
			{/* Four rows deep, then it scrolls: the dock below must stay in view,
			    however many links were pasted. */}
			<ul className="flex max-h-[11.5rem] flex-col gap-1.5 overflow-y-auto" data-testid="deck-batch-list">
				{preview.previewAccepted.map(item => (
					<li key={item.url} className="flex items-center gap-2 rounded-deck-chip border border-border bg-secondary px-2.5 py-2">
						<span className="shrink-0 rounded-md bg-accent px-2 py-0.5 text-deck-micro font-semibold text-selected">{templateSite(item.url)}</span>
						<span className="outside-text min-w-0 flex-1 truncate font-mono text-deck-micro text-muted-foreground">{item.url}</span>
						<Button type="button" variant="ghost" size="icon-xs" onClick={() => onRemove(item.url)} aria-label={t('wizard.url.deck.batchRemove', {url: item.url})} className="size-6 shrink-0 rounded-md text-subtle-foreground hover:bg-destructive/15 hover:text-destructive" data-testid={`deck-batch-remove-${item.url}`}>
							<X aria-hidden className="size-3.5" />
						</Button>
					</li>
				))}
			</ul>
			{preview.omittedCount > 0 ? (
				<p className="pt-2 text-deck-micro text-subtle-foreground" data-testid="deck-batch-omitted">
					+{preview.omittedCount}
				</p>
			) : null}
		</div>
	)
}
