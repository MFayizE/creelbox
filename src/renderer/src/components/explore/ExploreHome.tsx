import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {EXPLORE_SPEED_DIAL, type ExploreSpeedDialEntry} from './exploreSpeedDial.js'
import {Button} from '../ui/button.js'
import {BrandMark} from '../shared/BrandMark.js'

// Where Explore opens: what it can do, and one click to the places people
// actually go. The browser underneath takes any site; this is the shelf, not
// the limit.
export function ExploreHome({onOpen}: {onOpen: (entry: ExploreSpeedDialEntry) => void}): ReactNode {
	const {t} = useTranslation()

	return (
		<div className="@container explore-home flex min-h-0 flex-1 flex-col items-center gap-6 overflow-y-auto px-4 py-6 @md:px-7 @md:py-10" data-testid="explore-home">
			<div className="flex max-w-[35rem] flex-col items-center gap-1.5 text-center">
				<BrandMark className="mb-3.5 h-9 w-[54px]" />
				<h1 className="text-deck-hero font-extrabold">
					{t('explore.home.titleLead')} <span className="text-selected">{t('explore.home.titleAccent')}</span>
				</h1>
				<p className="text-deck-body text-muted-foreground">{t('explore.home.body')}</p>
			</div>

			<div className="grid w-full max-w-[48.75rem] grid-cols-1 gap-3 @sm:grid-cols-2 @4xl:grid-cols-4" data-testid="explore-home-dial">
				{EXPLORE_SPEED_DIAL.map(entry => (
					<Button key={entry.id} type="button" variant="ghost" onClick={() => onOpen(entry)} className="explore-home-card h-auto items-center justify-start gap-2.5 rounded-deck-tile border border-border bg-card px-3.5 py-3.5 text-start whitespace-normal transition-colors" data-testid={`explore-home-dial-${entry.id}`}>
						{/* The badge wears the site's own colours, carried as data: they
						    identify that site, so neither belongs to our palette. */}
						<span className="grid size-[38px] shrink-0 place-items-center rounded-deck-control text-deck-action font-extrabold" style={{backgroundColor: entry.tone, color: entry.ink}} aria-hidden>
							{entry.badge}
						</span>
						<span className="min-w-0">
							<span className="block truncate text-deck-body font-bold">{entry.name}</span>
							<span className="block line-clamp-2 text-deck-micro leading-snug text-muted-foreground">{t(entry.blurbKey)}</span>
						</span>
					</Button>
				))}
			</div>
		</div>
	)
}
