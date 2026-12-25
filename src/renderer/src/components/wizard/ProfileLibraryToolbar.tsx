import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {LayoutGrid, type LucideIcon, Rows3, Search, X} from 'lucide-react'
import {cn} from '@renderer/lib/utils.js'
import {Button} from '../ui/button.js'
import {Input} from '../ui/input.js'
import {PROFILE_DENSITIES, PROFILE_DENSITY_LABEL_KEYS, PROFILE_FILTER_LABEL_KEYS, PROFILE_FILTERS, type ProfileDensity, type ProfileFilter} from './profileLibraryFilter.js'

const DENSITY_ICONS: Record<ProfileDensity, LucideIcon> = {grid: LayoutGrid, list: Rows3}

// Filters on the left, the search and the density switch on the right: the
// bar wraps rather than squeezing, so the pills keep their labels.
export function ProfileLibraryToolbar({
	filter,
	counts,
	density,
	query,
	onFilter,
	onDensity,
	onQuery
}: {
	filter: ProfileFilter
	counts: Record<ProfileFilter, number>
	density: ProfileDensity
	query: string
	onFilter: (filter: ProfileFilter) => void
	onDensity: (density: ProfileDensity) => void
	onQuery: (query: string) => void
}): ReactNode {
	const {t} = useTranslation()

	return (
		<div className="flex flex-wrap items-center justify-between gap-3" data-testid="profiles-library-toolbar">
			<div className="flex flex-wrap items-center gap-1.5">
				{PROFILE_FILTERS.map(name => {
					const active = filter === name
					return (
						<Button
							key={name}
							type="button"
							variant="outline"
							size="sm"
							aria-pressed={active}
							onClick={() => onFilter(name)}
							className={cn('gap-1.5 rounded-full px-3 py-1.5 text-deck-meta font-semibold', active ? 'border-primary bg-accent text-selected' : 'bg-card text-muted-foreground')}
							data-testid={`profiles-filter-${name}`}
						>
							{t(PROFILE_FILTER_LABEL_KEYS[name])}
							<span className="font-mono text-deck-micro opacity-80">{counts[name]}</span>
						</Button>
					)
				})}
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<span className="flex w-60 max-w-full items-center gap-2 rounded-deck-control border border-border bg-card px-2.5 py-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
					<Search aria-hidden className="size-4 shrink-0 text-subtle-foreground" />
					<Input variant="bare" type="search" value={query} onChange={event => onQuery(event.target.value)} placeholder={t('wizard.url.profile.searchPlaceholder')} aria-label={t('wizard.url.profile.searchLabel')} className="text-deck-action" data-testid="profiles-library-search" />
					{query ? (
						<Button type="button" variant="ghost" size="icon-xs" aria-label={t('settings.search.clear')} onClick={() => onQuery('')} className="size-5 shrink-0 text-subtle-foreground" data-testid="profiles-library-search-clear">
							<X aria-hidden className="size-3" />
						</Button>
					) : null}
				</span>
				<span className="inline-flex gap-0.5 rounded-deck-chip border border-border bg-card p-0.5">
					{PROFILE_DENSITIES.map(name => {
						const Icon = DENSITY_ICONS[name]
						const active = density === name
						return (
							<Button
								key={name}
								type="button"
								variant="ghost"
								size="icon-sm"
								aria-pressed={active}
								aria-label={t(PROFILE_DENSITY_LABEL_KEYS[name])}
								onClick={() => onDensity(name)}
								className={cn('h-7 w-[30px] rounded-deck-inner', active ? 'bg-popover text-selected' : 'text-muted-foreground')}
								data-testid={`profiles-density-${name}`}
							>
								<Icon aria-hidden />
							</Button>
						)
					})}
				</span>
			</div>
		</div>
	)
}
