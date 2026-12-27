import {memo, type ReactNode} from 'react'
import {AlertCircle, Ban, CheckCircle2, ChevronRight, Clock, Download, Pause, RotateCcw, SlidersHorizontal} from 'lucide-react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {statusLabel} from './queueStatus.js'

interface DownloadRowProps {
	item: QueueItem
	onSelectItem: (item: QueueItem) => void
	onPause: (itemId: string) => void
	onResume: (itemId: string) => void
	onRetry: (itemId: string) => void
}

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

/** One download. It is drawn again only when it changes itself: a report of progress must not redraw hundreds of others. */
export const DownloadRow = memo(function DownloadRow({item: it, onSelectItem, onPause, onResume, onRetry}: DownloadRowProps): ReactNode {
	const rowClass = it.status === QUEUE_STATUS.needsChoice ? 'cb-q-row needs' : it.status === QUEUE_STATUS.error ? 'cb-q-row err' : 'cb-q-row'
	return (
		<article className={rowClass}>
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
})
