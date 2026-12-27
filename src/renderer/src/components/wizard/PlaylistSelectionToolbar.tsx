import {useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Search, X} from 'lucide-react'
import {useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'
import {Input} from '../ui/input.js'
import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from '../ui/input-group.js'

function RemovedPlaylistItemsRestore({removedCount, onRestore}: {removedCount: number; onRestore: () => void}): ReactNode {
	const {t} = useTranslation()
	if (removedCount === 0) return null
	return (
		<div className="flex items-center gap-2">
			<span className="text-xs text-muted-foreground" data-testid="removed-playlist-items-count">
				{t('wizard.playlist.removedCount', {count: removedCount})}
			</span>
			<Button type="button" variant="outline" size="sm" onClick={onRestore} data-testid="restore-removed-playlist-items">
				{t('wizard.playlist.restore')}
			</Button>
		</div>
	)
}

// A place in the list as typed: a whole number from 1 up, or null.
function listPosition(text: string): number | null {
	return /^\s*\d+\s*$/.test(text) && Number(text) > 0 ? Number(text) : null
}

function PlaylistRangeSelect({disabled, onSelectRange}: {disabled: boolean; onSelectRange: (from: number, to: number) => void}): ReactNode {
	const {t} = useTranslation()
	const [rangeFrom, setRangeFrom] = useState('1')
	const [rangeTo, setRangeTo] = useState('10')
	const from = listPosition(rangeFrom)
	const to = listPosition(rangeTo)
	// A range past the end of the list would only clear the selection.
	const holdsItems = useAppStore(s => from !== null && to !== null && s.playlistItems.some(item => item.playlistIndex >= Math.min(from, to) && item.playlistIndex <= Math.max(from, to)))

	function applyRange(): void {
		if (from !== null && to !== null) onSelectRange(from, to)
	}

	return (
		<div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 py-1 text-xs text-muted-foreground tabular-nums">
			<span>{t('wizard.playlist.rangeFrom')}</span>
			<Input className="h-6.5 w-12 px-1.5 text-center font-mono text-xs" inputMode="numeric" value={rangeFrom} onChange={e => setRangeFrom(e.target.value)} placeholder="1" disabled={disabled} aria-invalid={from === null || !holdsItems} aria-label={t('wizard.playlist.rangeFrom')} />
			<span>{t('wizard.playlist.rangeTo')}</span>
			<Input className="h-6.5 w-12 px-1.5 text-center font-mono text-xs" inputMode="numeric" value={rangeTo} onChange={e => setRangeTo(e.target.value)} placeholder="10" disabled={disabled} aria-invalid={to === null || !holdsItems} aria-label={t('wizard.playlist.rangeTo')} />
			<Button type="button" variant="outline" size="xs" onClick={applyRange} disabled={disabled || !holdsItems} className="h-6.5 px-2 text-xs font-semibold" aria-label={t('wizard.playlist.rangeApply')} data-testid="playlist-range-apply">
				{t('wizard.playlist.rangeApplyShort')}
			</Button>
		</div>
	)
}

interface PlaylistSelectionToolbarProps {
	busy: boolean
	searchQuery: string
	/** The rows a search shows; undefined without one. */
	shownIds: string[] | undefined
	onSearchChange: (query: string) => void
}

export function PlaylistSelectionToolbar({busy, searchQuery, shownIds, onSearchChange}: PlaylistSelectionToolbarProps): ReactNode {
	const {t} = useTranslation()
	const removedCount = useAppStore(s => s.removedPlaylistItemIds.length)
	const selectAllPlaylistItems = useAppStore(s => s.selectAllPlaylistItems)
	const selectNonePlaylistItems = useAppStore(s => s.selectNonePlaylistItems)
	const selectPlaylistRange = useAppStore(s => s.selectPlaylistRange)
	const restoreRemovedPlaylistItems = useAppStore(s => s.restoreRemovedPlaylistItems)

	return (
		<div className="flex flex-wrap items-center justify-between gap-2.5">
			<InputGroup className="min-w-48 flex-1">
				<InputGroupAddon align="inline-start">
					<Search className="size-3.5 text-subtle-foreground" aria-hidden />
				</InputGroupAddon>
				<InputGroupInput type="search" value={searchQuery} onChange={e => onSearchChange(e.target.value)} placeholder={t('wizard.playlist.searchPlaceholder')} aria-label={t('wizard.playlist.searchPlaceholder')} disabled={busy} data-testid="playlist-search-input" />
				{searchQuery ? (
					<InputGroupAddon align="inline-end">
						<InputGroupButton size="icon-xs" onClick={() => onSearchChange('')} aria-label={t('wizard.playlist.searchClear')}>
							<X className="size-3.5" aria-hidden />
						</InputGroupButton>
					</InputGroupAddon>
				) : null}
			</InputGroup>

			<div className="flex flex-wrap items-center gap-1.5">
				<Button type="button" variant="outline" size="sm" onClick={() => selectAllPlaylistItems(shownIds)} disabled={busy}>
					{t('wizard.playlist.selectAll')}
				</Button>
				<Button type="button" variant="outline" size="sm" onClick={() => selectNonePlaylistItems(shownIds)} disabled={busy}>
					{t('wizard.playlist.selectNone')}
				</Button>
				<RemovedPlaylistItemsRestore removedCount={removedCount} onRestore={restoreRemovedPlaylistItems} />
				<PlaylistRangeSelect disabled={busy} onSelectRange={selectPlaylistRange} />
			</div>
		</div>
	)
}
