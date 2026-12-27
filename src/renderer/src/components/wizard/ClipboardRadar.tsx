import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {X} from 'lucide-react'
import {Button} from '../ui/button.js'

// A link copied elsewhere, offered rather than taken: the deck says what it
// found and waits. Nothing is pasted until the offer is accepted.
export function ClipboardRadar({url, onUse, onDismiss}: {url: string; onUse: () => void; onDismiss: () => void}): ReactNode {
	const {t} = useTranslation()

	return (
		<div className="flex flex-wrap items-center gap-3 rounded-deck-panel border border-primary bg-accent px-3.5 py-2.5" data-testid="deck-clipboard-radar">
			<span className="flex min-w-0 flex-1 items-center gap-2.5">
				<span className="size-1.5 shrink-0 animate-pulse rounded-full bg-primary" aria-hidden />
				<strong className="shrink-0 text-deck-action font-bold">{t('wizard.url.deck.clipboardTitle')}</strong>
				<span className="outside-text truncate font-mono text-deck-micro text-muted-foreground" data-testid="deck-clipboard-url">
					{url}
				</span>
			</span>
			<span className="flex shrink-0 items-center gap-1.5">
				<Button type="button" variant="glow" size="sm" onClick={onUse} data-testid="deck-clipboard-use">
					{t('wizard.url.deck.clipboardUse')}
				</Button>
				<Button type="button" variant="ghost" size="icon-sm" onClick={onDismiss} aria-label={t('wizard.url.deck.clipboardDismiss')} data-testid="deck-clipboard-dismiss">
					<X aria-hidden />
				</Button>
			</span>
		</div>
	)
}
