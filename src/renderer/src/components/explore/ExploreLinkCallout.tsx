import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {MousePointerClick, X} from 'lucide-react'
import {Button} from '../ui/button.js'

// One-time dismissible micro-tip bar beneath the omnibar: explains the right-click link menu cleanly without crowding the viewport.
export function ExploreLinkCallout({onDismiss}: {onDismiss: () => void}): ReactNode {
	const {t} = useTranslation()
	return (
		<div className="explore-callout flex items-center gap-2 border-b border-border px-3.5 py-1.5 text-deck-meta text-muted-foreground" data-testid="explore-link-callout">
			<MousePointerClick aria-hidden className="size-3.5 shrink-0 text-selected" />
			<span className="min-w-0 flex-1 leading-snug">
				<strong className="font-semibold text-selected">{t('explore.linkCallout.title')}</strong> {t('explore.linkCallout.body')}
			</span>
			<Button type="button" variant="ghost" size="icon-sm" className="size-6 shrink-0" aria-label={t('titleBar.close')} onClick={onDismiss} data-testid="explore-link-callout-dismiss">
				<X className="size-3.5" aria-hidden />
			</Button>
		</div>
	)
}
