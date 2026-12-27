import {useEffect, useState, type ReactNode} from 'react'
import {FolderOpen, Play, RotateCcw, Zap} from 'lucide-react'
import {isLiveQueueItem} from '@shared/queueActions.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {BottomSheet} from './BottomSheet.js'
import type {ConfirmRequest} from './ConfirmDialog.js'
import type {RenderError} from './ErrorNotice.js'
import {statusLabel} from './queueStatus.js'
import type {DownloadActions} from './useDownloadActions.js'

interface QueueDetailSheetProps {
	item: QueueItem | null
	actions: DownloadActions
	renderError: RenderError
	showToast: (msg: string, undo?: () => void) => void
	askFirst: (request: ConfirmRequest) => void
	onClose: () => void
}

const TABS = ['overview', 'files', 'logs'] as const
type DetailTab = (typeof TABS)[number]

export function QueueDetailSheet({item, actions, renderError, showToast, askFirst, onClose}: QueueDetailSheetProps): ReactNode {
	return (
		<BottomSheet open={item !== null} title={item?.title ?? 'Download Details'} onClose={onClose} footer={item ? <DetailActions item={item} actions={actions} showToast={showToast} askFirst={askFirst} onClose={onClose} /> : undefined}>
			{item ? <Details key={item.id} item={item} actions={actions} renderError={renderError} showToast={showToast} onClose={onClose} /> : null}
		</BottomSheet>
	)
}

function DetailActions({item, actions, showToast, askFirst, onClose}: {item: QueueItem} & Omit<QueueDetailSheetProps, 'item' | 'renderError'>): ReactNode {
	const {status} = item
	const works = status === QUEUE_STATUS.running || status === QUEUE_STATUS.pending
	const canCancel = works || status === QUEUE_STATUS.pausedActive || status === QUEUE_STATUS.pausedHeld
	const cancel = (): void =>
		askFirst({
			title: 'Cancel this download?',
			message: `"${item.title}" will stop and its temporary file will be removed.`,
			cancelLabel: 'Keep',
			confirmLabel: 'Cancel download',
			onConfirm: () => {
				void window.appApi.queue.cmd.cancel({itemId: item.id})
				onClose()
				showToast('Download cancelled')
			}
		})
	const remove = (): void => {
		void window.appApi.queue.cmd.remove({itemId: item.id})
		onClose()
		showToast('Removed from queue', () => void window.appApi.queue.cmd.add([item]))
	}
	const retry = (): void => {
		actions.retry(item.id)
		onClose()
	}
	return (
		<>
			<button type="button" className="cb-btn-tonal danger" style={{flex: 0.85}} onClick={canCancel ? cancel : remove}>
				{canCancel ? 'Cancel' : 'Remove'}
			</button>
			{status === QUEUE_STATUS.done ? (
				<button type="button" className="cb-btn-cta" style={{flex: 1.35}} onClick={() => actions.open(item.artifacts[0]?.path)}>
					<Play size={16} aria-hidden />
					<span>Open File</span>
				</button>
			) : status === QUEUE_STATUS.error || status === QUEUE_STATUS.cancelled ? (
				<button type="button" className="cb-btn-cta" style={{flex: 1.35}} onClick={retry}>
					<RotateCcw size={16} aria-hidden />
					<span>Retry</span>
				</button>
			) : (
				<button type="button" className="cb-btn-cta" style={{flex: 1.35}} onClick={() => (works ? actions.pause(item.id) : actions.resume(item.id))}>
					{works ? 'Pause' : 'Resume'}
				</button>
			)}
		</>
	)
}

function Details({item, actions, renderError, showToast, onClose}: {item: QueueItem} & Omit<QueueDetailSheetProps, 'item' | 'askFirst'>): ReactNode {
	const [tab, setTab] = useState<DetailTab>('overview')
	const names: Record<DetailTab, string> = {overview: 'Overview', files: `Files (${item.artifacts.length})`, logs: 'Logs'}
	return (
		<>
			<div className="cb-chips">
				{TABS.map(id => (
					<button key={id} type="button" aria-pressed={tab === id} className={`cb-chip${tab === id ? ' active' : ''}`} onClick={() => setTab(id)}>
						{names[id]}
					</button>
				))}
			</div>
			{tab === 'overview' ? (
				<>
					{item.error ? renderError(item.error, item.url, onClose) : null}
					<Overview item={item} actions={actions} showToast={showToast} />
				</>
			) : tab === 'files' ? (
				<Files item={item} actions={actions} />
			) : (
				<Logs item={item} />
			)}
		</>
	)
}

function Overview({item, actions, showToast}: Pick<QueueDetailSheetProps, 'actions' | 'showToast'> & {item: QueueItem}): ReactNode {
	const first = item.lane === 'priority'
	const toggleLane = (): void => {
		void window.appApi.queue.cmd.setLane({itemId: item.id, lane: first ? 'normal' : 'priority'})
		showToast(first ? 'Set to normal priority' : 'Moved to high priority')
	}
	return (
		<>
			<div className="cb-card" style={{gap: 0, padding: '4px 16px'}}>
				<div className="cb-set-item">
					<span className="cb-set-key">Status</span>
					<span className={`cb-badge ${item.status}`}>{statusLabel(item)}</span>
				</div>
				<div className="cb-set-item">
					<span className="cb-set-key">Priority</span>
					<strong className="cb-set-val">{first ? 'High priority' : 'Normal'}</strong>
				</div>
				<div className="cb-set-item">
					<span className="cb-set-key">Format</span>
					<strong className="cb-set-val">{item.formatLabel}</strong>
				</div>
				<div className="cb-set-item">
					<span className="cb-set-key">Save folder</span>
					<strong className="cb-mono cb-set-val" style={{fontSize: '12px'}}>
						{item.outputDir}
					</strong>
				</div>
			</div>
			<div style={{display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '1fr', gap: '10px'}}>
				{isLiveQueueItem(item) ? (
					<button type="button" className={`cb-btn-tonal cb-btn-sm${first ? ' on' : ''}`} onClick={toggleLane}>
						<Zap size={16} aria-hidden />
						<span>{first ? 'Normal priority' : 'Prioritize'}</span>
					</button>
				) : null}
				<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => actions.open()}>
					<FolderOpen size={16} aria-hidden />
					<span>Open folder</span>
				</button>
			</div>
		</>
	)
}

function Files({item, actions}: Pick<QueueDetailSheetProps, 'actions'> & {item: QueueItem}): ReactNode {
	if (item.artifacts.length === 0) {
		return (
			<div className="cb-empty">
				<strong style={{fontSize: '15px'}}>No saved files yet</strong>
				<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>Finished files appear here once saved to your folder.</span>
			</div>
		)
	}
	return item.artifacts.map(file => (
		<div key={file.id} className="cb-card" style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '10px'}}>
			<span className="cb-mono" style={{fontSize: '12px', wordBreak: 'break-all'}}>
				{file.fileName}
			</span>
			<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => actions.open(file.path)}>
				<FolderOpen size={15} aria-hidden />
				<span>Open</span>
			</button>
		</div>
	))
}

function Logs({item}: {item: QueueItem}): ReactNode {
	const [lines, setLines] = useState<readonly string[]>([])

	// The queue writes a line before it reports what changed on the row, so each new row brings the new lines.
	useEffect(() => {
		let closed = false
		void window.appApi.queue.cmd.getLog({itemId: item.id}).then(res => {
			if (res.ok && !closed) setLines(res.data)
		})
		return () => {
			closed = true
		}
	}, [item])

	return (
		<pre className="cb-mono" style={{background: 'var(--input)', border: '1px solid var(--border)', borderRadius: '14px', padding: '14px', fontSize: '12px', color: 'var(--fg-2)', whiteSpace: 'pre-wrap', lineHeight: 1.55, margin: 0}}>
			{lines.join('\n') || 'No live logs for this job yet.'}
		</pre>
	)
}
