import {useEffect, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Check, Download, X} from 'lucide-react'
import type {ExploreSniff, ExploreSniffItem} from '../../store/types.js'
import {cn} from '@renderer/lib/utils.js'
import {Button} from '../ui/button.js'
import {Sheet, SheetContent} from '../ui/sheet.js'
import {Spinner} from '../ui/spinner.js'
import {formatDuration} from '@renderer/lib/formatDuration.js'

// Slide-over / docked right panel listing detected playable streams. Docks inline at @4xl+ and overlays as a blocking Sheet dialog below 896px so the native web page steps aside (M-103).
export function ExploreSniffer({
	overlay = false,
	sniff,
	profileName,
	onClose,
	onToggle,
	onDownloadOne,
	onDownloadSelected
}: {
	overlay?: boolean
	sniff: ExploreSniff
	profileName: string
	onClose: () => void
	onToggle: (id: string) => void
	onDownloadOne: (item: ExploreSniffItem) => void
	onDownloadSelected: () => void
}): ReactNode {
	const {t} = useTranslation()
	const chosen = sniff.items.filter(item => sniff.selected.includes(item.id))

	useEffect(() => {
		if (overlay) return undefined
		const onKey = (event: KeyboardEvent): void => {
			if (event.key === 'Escape') onClose()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [onClose, overlay])

	const panel = (
		<aside className={cn('flex h-full w-88 max-w-full shrink-0 flex-col border-s border-border bg-card', overlay ? 'w-full' : 'static shadow-none')} aria-label={t('explore.sniffer.title')} data-testid="explore-sniffer">
			<div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
				<span className="min-w-0">
					<span className="block text-deck-body font-extrabold">{t('explore.sniffer.title')}</span>
					<span className="block truncate text-deck-micro text-muted-foreground" data-testid="explore-sniffer-count">
						{sniff.status === 'loading' ? t('explore.sniffer.reading') : sniff.status === 'error' ? t('explore.sniffer.failed') : t('explore.sniffer.found', {count: sniff.items.length})}
					</span>
				</span>
				<Button type="button" variant="ghost" size="icon-sm" aria-label={t('titleBar.close')} onClick={onClose} data-testid="explore-sniffer-close">
					<X aria-hidden />
				</Button>
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-2.5">
				{sniff.status === 'loading' ? (
					<span className="flex items-center gap-2 px-1 py-3 text-deck-meta text-muted-foreground">
						<Spinner aria-hidden /> {t('explore.sniffer.reading')}
					</span>
				) : null}
				{sniff.status === 'ready' && sniff.items.length === 0 ? <span className="px-1 py-3 text-deck-meta text-muted-foreground">{t('explore.sniffer.empty')}</span> : null}
				{sniff.items.map(item => {
					const taken = sniff.selected.includes(item.id)
					return (
						<div key={item.id} className={cn('flex items-center gap-2.5 rounded-deck-tile border p-2.5 transition-colors', taken ? 'explore-sniffer-checked' : 'border-border bg-secondary')} data-testid={`explore-sniffer-item-${item.id}`}>
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								role="checkbox"
								aria-checked={taken}
								aria-label={item.title}
								onClick={() => onToggle(item.id)}
								className={cn('size-4 shrink-0 rounded-deck-inner border p-0', taken ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-input')}
								data-testid={`explore-sniffer-check-${item.id}`}
							>
								{taken ? <Check aria-hidden className="size-3" /> : null}
							</Button>
							{item.thumbnail ? <img src={item.thumbnail} alt="" referrerPolicy="no-referrer" className="h-10 w-16 shrink-0 rounded-deck-inner object-cover" /> : <span className="h-10 w-16 shrink-0 rounded-deck-inner bg-muted" aria-hidden />}
							<span className="min-w-0 flex-1">
								<span className="block truncate text-deck-meta font-bold">{item.title}</span>
								{item.durationSeconds === null ? null : <span className="block font-mono text-deck-micro text-subtle-foreground">{formatDuration(item.durationSeconds)}</span>}
							</span>
							<Button type="button" variant="ghost" size="icon-sm" aria-label={t('explore.sniffer.pullOne', {title: item.title})} onClick={() => onDownloadOne(item)} data-testid={`explore-sniffer-pull-${item.id}`}>
								<Download aria-hidden />
							</Button>
						</div>
					)
				})}
			</div>

			<div className="flex flex-col gap-2.5 border-t border-border bg-secondary px-3.5 py-3">
				<span className="flex items-center justify-between gap-2 text-deck-meta">
					<span className="text-muted-foreground">{t('explore.sniffer.activeProfile')}</span>
					<strong className="truncate text-selected">{profileName}</strong>
				</span>
				<Button type="button" variant="glow" disabled={chosen.length === 0} focusableWhenDisabled onClick={onDownloadSelected} className="w-full" data-testid="explore-sniffer-pull-selected">
					{chosen.length === 0 ? t('explore.sniffer.pickSome') : t('explore.sniffer.pullSelected', {count: chosen.length})}
				</Button>
			</div>
		</aside>
	)

	if (overlay) {
		return (
			<Sheet
				open
				onOpenChange={open => {
					if (!open) onClose()
				}}
			>
				<SheetContent showCloseButton={false} overlayTestId="explore-sniffer-backdrop" className="h-full w-88 max-w-full border-0 p-0 shadow-deck">
					{panel}
				</SheetContent>
			</Sheet>
		)
	}

	return panel
}
