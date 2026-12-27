import {memo, useEffect, useRef, useState, type ReactNode} from 'react'
import {Download, Ellipsis, Inbox, Search, X} from 'lucide-react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {DownloadRow} from './DownloadRow.js'
import {bulkLabel, bulkOffer, type BulkAction} from './queueRows.js'

type QueueFilter = 'all' | 'active' | 'needs' | 'paused' | 'done' | 'failed'

interface DownloadsScreenProps {
	items: readonly QueueItem[]
	searchOpen: boolean
	isOffline: boolean
	onSelectItem: (item: QueueItem) => void
	onPause: (itemId: string) => void
	onResume: (itemId: string) => void
	onRetry: (itemId: string) => void
	onBulk: (action: BulkAction) => void
	onOpenBulk: () => void
	onGoToPull: () => void
}

const FILTERS: readonly [QueueFilter, string][] = [
	['all', 'All'],
	['active', 'Active'],
	['needs', 'Choose format'],
	['paused', 'Paused'],
	['done', 'Saved'],
	['failed', 'Failed']
]

export const DownloadsScreen = memo(function DownloadsScreen({items, searchOpen, isOffline, onSelectItem, onPause, onResume, onRetry, onBulk, onOpenBulk, onGoToPull}: DownloadsScreenProps): ReactNode {
	const [filter, setFilter] = useState<QueueFilter>('all')
	const [query, setQuery] = useState('')
	const searchInputRef = useRef<HTMLInputElement>(null)

	useEffect(() => {
		if (searchOpen) {
			searchInputRef.current?.focus()
		} else {
			setQuery('')
		}
	}, [searchOpen])

	const trimmed = query.trim().toLowerCase()
	const filtered = items.filter(it => {
		if (filter === 'active' && it.status !== QUEUE_STATUS.running && it.status !== QUEUE_STATUS.probing && it.status !== QUEUE_STATUS.pending) return false
		if (filter === 'needs' && it.status !== QUEUE_STATUS.needsChoice) return false
		if (filter === 'paused' && it.status !== QUEUE_STATUS.pausedActive && it.status !== QUEUE_STATUS.pausedHeld) return false
		if (filter === 'done' && it.status !== QUEUE_STATUS.done) return false
		if (filter === 'failed' && it.status !== QUEUE_STATUS.error && it.status !== QUEUE_STATUS.cancelled) return false
		if (trimmed && !`${it.title} ${it.url} ${it.formatLabel}`.toLowerCase().includes(trimmed)) return false
		return true
	})

	const offer = bulkOffer(items)

	return (
		<div className="cb-inner">
			{searchOpen ? (
				<div className="cb-search-wrap">
					<span className="cb-search-ic" aria-hidden>
						<Search size={18} />
					</span>
					<input ref={searchInputRef} className="cb-search-inp" type="search" enterKeyHint="search" aria-label="Search downloads" placeholder="Search downloads, sites, formats…" value={query} onChange={e => setQuery(e.target.value)} />
					{query ? (
						<button type="button" className="cb-ic-btn" style={{position: 'absolute', right: '2px'}} aria-label="Clear search" onClick={() => setQuery('')}>
							<X size={18} aria-hidden />
						</button>
					) : null}
				</div>
			) : null}

			{isOffline ? (
				<div className="cb-banner" role="status">
					<strong>You are offline</strong>
					<span>Downloads will resume automatically when you reconnect.</span>
				</div>
			) : null}

			<div className="cb-chips">
				{FILTERS.map(([key, label]) => (
					<button key={key} type="button" aria-pressed={filter === key} className={`cb-chip${filter === key ? ' active' : ''}`} onClick={() => setFilter(key)}>
						{label}
					</button>
				))}
			</div>

			{items.length > 0 ? (
				<div className="cb-sec-row cb-q-head">
					<span className="cb-num">{filtered.length === 1 ? '1 download' : `${filtered.length} downloads`}</span>
					<span className="cb-q-bulk">
						{offer.first ? (
							<button type="button" className="cb-sec-link" onClick={() => offer.first && onBulk(offer.first)}>
								{bulkLabel(offer.first, items)}
							</button>
						) : null}
						{offer.more.length > 0 ? (
							<button type="button" className="cb-ic-btn" aria-label="More actions" onClick={onOpenBulk}>
								<Ellipsis size={20} aria-hidden />
							</button>
						) : null}
					</span>
				</div>
			) : null}

			{filtered.length === 0 ? (
				<div className="cb-empty">
					<div className="cb-empty-ic">{trimmed ? <Search size={24} /> : items.length > 0 ? <Inbox size={24} /> : <Download size={24} />}</div>
					<strong style={{fontSize: '15.5px'}}>{trimmed ? 'No matching downloads' : items.length > 0 ? 'No downloads in this filter' : 'No downloads yet'}</strong>
					<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>{trimmed ? `Nothing matched "${query.trim()}".` : items.length > 0 ? 'Nothing matches this status right now.' : 'Paste a video link or share from YouTube to start pulling.'}</span>
					{trimmed ? (
						<button type="button" className="cb-btn-tonal" onClick={() => setQuery('')}>
							Clear search
						</button>
					) : items.length > 0 ? (
						<button type="button" className="cb-btn-tonal" onClick={() => setFilter('all')}>
							Show all downloads
						</button>
					) : (
						<button type="button" className="cb-btn-cta" onClick={onGoToPull}>
							Paste a link
						</button>
					)}
				</div>
			) : (
				<div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
					{filtered.map(it => (
						<DownloadRow key={it.id} item={it} onSelectItem={onSelectItem} onPause={onPause} onResume={onResume} onRetry={onRetry} />
					))}
				</div>
			)}
		</div>
	)
})
