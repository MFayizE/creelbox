import {memo, useEffect, useRef, useState, type ReactNode} from 'react'
import {AlertCircle, Ban, CheckCircle2, ChevronRight, Clock, Download, Inbox, Pause, RotateCcw, Search, SlidersHorizontal, X} from 'lucide-react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'

type QueueFilter = 'all' | 'active' | 'needs' | 'paused' | 'done' | 'failed'

interface DownloadsScreenProps {
	items: readonly QueueItem[]
	searchOpen: boolean
	isOffline: boolean
	onSelectItem: (item: QueueItem) => void
	onPause: (itemId: string) => void
	onResume: (itemId: string) => void
	onRetry: (itemId: string) => void
	onClearFinished: () => void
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

function statusIcon(status: QueueItem['status']): ReactNode {
	switch (status) {
		case QUEUE_STATUS.running:
			return <Download size={14} aria-hidden />
		case QUEUE_STATUS.probing:
		case QUEUE_STATUS.pending:
			return <Clock size={14} aria-hidden />
		case QUEUE_STATUS.needsChoice:
			return <SlidersHorizontal size={14} aria-hidden />
		case QUEUE_STATUS.pausedActive:
		case QUEUE_STATUS.pausedHeld:
			return <Pause size={14} aria-hidden />
		case QUEUE_STATUS.done:
			return <CheckCircle2 size={14} aria-hidden />
		case QUEUE_STATUS.error:
			return <AlertCircle size={14} aria-hidden />
		case QUEUE_STATUS.cancelled:
			return <Ban size={14} aria-hidden />
	}
}

function statusLabel(item: QueueItem): string {
	switch (item.status) {
		case QUEUE_STATUS.running:
			return item.progressPercent <= 0 ? 'Fetching…' : `${Math.round(item.progressPercent)}%`
		case QUEUE_STATUS.probing:
			return 'Checking…'
		case QUEUE_STATUS.pending:
			return 'Queued'
		case QUEUE_STATUS.needsChoice:
			return 'Choose format'
		case QUEUE_STATUS.pausedActive:
		case QUEUE_STATUS.pausedHeld:
			return 'Paused'
		case QUEUE_STATUS.done:
			return 'Saved'
		case QUEUE_STATUS.error:
			return 'Failed'
		case QUEUE_STATUS.cancelled:
			return 'Cancelled'
	}
}

function hostShort(url: string): string {
	try {
		return new URL(url).hostname
			.replace(/^www\./, '')
			.slice(0, 2)
			.toUpperCase()
	} catch {
		return 'DL'
	}
}

export const DownloadsScreen = memo(function DownloadsScreen({items, searchOpen, isOffline, onSelectItem, onPause, onResume, onRetry, onClearFinished, onGoToPull}: DownloadsScreenProps): ReactNode {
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

			{items.some(it => it.status === QUEUE_STATUS.done) ? (
				<button type="button" className="cb-sec-link" style={{alignSelf: 'flex-end'}} onClick={onClearFinished}>
					Clear finished
				</button>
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
					{filtered.map(it => {
						const rowClass = it.status === QUEUE_STATUS.needsChoice ? 'cb-q-row needs' : it.status === QUEUE_STATUS.error ? 'cb-q-row err' : 'cb-q-row'
						return (
							<article key={it.id} className={rowClass}>
								<button type="button" className="cb-q-hit" onClick={() => onSelectItem(it)} aria-label={`Open details for ${it.title}`}>
									<div className="cb-q-thumb" aria-hidden>
										{it.thumbnail ? <img src={it.thumbnail} alt="" /> : hostShort(it.url)}
									</div>
									<div style={{flex: 1, minWidth: 0}}>
										<div style={{fontSize: '14.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{it.title}</div>
										<div style={{fontSize: '12.5px', color: 'var(--fg-2)', marginTop: '3px', overflowWrap: 'anywhere'}}>{it.progressDetail ?? it.formatLabel}</div>
									</div>
								</button>

								<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px'}}>
									<span className={`cb-badge ${it.status}`}>
										{statusIcon(it.status)}
										<span>{statusLabel(it)}</span>
									</span>

									{it.status === QUEUE_STATUS.error || it.status === QUEUE_STATUS.cancelled ? (
										<button type="button" className="cb-btn-tonal cb-btn-sm danger" onClick={() => onRetry(it.id)}>
											<RotateCcw size={15} aria-hidden />
											<span>Retry</span>
										</button>
									) : it.status === QUEUE_STATUS.running ? (
										<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onPause(it.id)}>
											Pause
										</button>
									) : it.status === QUEUE_STATUS.pausedActive || it.status === QUEUE_STATUS.pausedHeld ? (
										<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onResume(it.id)}>
											Resume
										</button>
									) : (
										<button type="button" className="cb-sec-link" onClick={() => onSelectItem(it)}>
											<span>Details</span>
											<ChevronRight size={15} aria-hidden />
										</button>
									)}
								</div>

								{it.status === QUEUE_STATUS.probing ? (
									<div className="cb-shimmer" aria-hidden />
								) : it.status === QUEUE_STATUS.running || it.status === QUEUE_STATUS.pausedActive ? (
									<div
										role="progressbar"
										aria-label={it.title}
										aria-valuemin={0}
										aria-valuemax={100}
										aria-valuenow={it.status === QUEUE_STATUS.running && it.progressPercent <= 0 ? undefined : Math.round(Math.max(0, Math.min(100, it.progressPercent)))}
										className={`cb-prog${it.status === QUEUE_STATUS.pausedActive ? ' warn' : ''}${it.status === QUEUE_STATUS.running && it.progressPercent <= 0 ? ' indeterminate' : ''}`}
									>
										<span style={it.status === QUEUE_STATUS.running && it.progressPercent <= 0 ? undefined : {width: `${Math.max(2, Math.min(100, it.progressPercent))}%`}} />
									</div>
								) : null}
							</article>
						)
					})}
				</div>
			)}
		</div>
	)
})
