import {useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {Copy, FolderOpen, RotateCcw} from 'lucide-react'
import type {QueueItem} from '@shared/types.js'
import type {QueueItemStatus} from '@shared/schemas.js'
import {Button} from '../ui/button.js'
import {Empty, EmptyDescription, EmptyHeader, EmptyTitle} from '../ui/empty.js'
import {ToggleGroup, ToggleGroupItem} from '../ui/toggle-group.js'
import {Inspector} from '../console/Inspector.js'
import {KeyValue, KeyValueList} from '../console/KeyValue.js'
import type {StateTone} from '../console/StatePill.js'
import {useCopyFeedback} from '../shared/useCopyFeedback.js'
import {formatLocalizedError, useAppStore} from '../../store/useAppStore.js'
import {selectItemTransfer} from '../../store/queueTransfers.js'
import {QueueInspectorLogs} from './QueueInspectorLogs.js'
import {QueueStatusBadge} from './QueueStatusBadge.js'
import {formatTransferRate, queueItemSizeBytes} from './queueFileSize.js'
import {formatDateTime} from '@renderer/lib/dateTimeFormat.js'
import {compactSize, humanSize} from '@shared/format.js'
import {requestedSubtitles} from '@shared/subtitleTracks.js'
import {PathText} from '../shared/PathText.js'

// The nine statuses, read down to the four tones a pill can carry. The pill
// still says the status in words; the tone only sorts them apart at a glance.
const TONE: Record<QueueItemStatus, StateTone> = {probing: 'waiting', 'needs-choice': 'waiting', pending: 'waiting', running: 'running', 'paused-held': 'stopped', 'paused-active': 'stopped', done: 'done', error: 'stopped', cancelled: 'stopped'}

function hostOf(url: string): string | null {
	try {
		return new URL(url).host.replace(/^www\./, '')
	} catch {
		return null
	}
}

// The request names either language codes or picked tracks; both read out as
// a list of codes, and an empty list is honestly "off" rather than blank.
function subtitleSummary(item: QueueItem, none: string): string {
	if (item.job.kind === 'unresolved' || !('subtitles' in item.job) || !item.job.subtitles) return none
	const names = requestedSubtitles(item.job.subtitles.request)
	return names.length === 0 ? none : names.join(', ')
}

function withDisambiguatedTemplate(template: string): string {
	const match = / \((\d+)\)$/.exec(template)
	if (match) return `${template.slice(0, match.index)} (${Number(match[1]) + 1})`
	return `${template} (2)`
}

function copyWithNewName(item: QueueItem): QueueItem | null {
	if (item.job.kind === 'unresolved' || !('filenameTemplate' in item.job) || typeof item.job.filenameTemplate !== 'string') return null
	const filenameTemplate = withDisambiguatedTemplate(item.job.filenameTemplate)
	return {
		...item,
		id: crypto.randomUUID(),
		status: 'pending',
		progressPercent: 0,
		progressDetail: null,
		lastStatus: null,
		error: null,
		addedAt: new Date().toISOString(),
		finishedAt: null,
		tempDir: undefined,
		lastJobId: undefined,
		resumeContext: undefined,
		retryCount: 0,
		retryAt: undefined,
		artifacts: [],
		job: {...item.job, filenameTemplate}
	}
}

function sponsorBlockSummary(item: QueueItem, off: string): string | null {
	if (item.job.kind === 'unresolved' || !('sponsorBlock' in item.job) || !item.job.sponsorBlock) return null
	const block = item.job.sponsorBlock
	return block.mode === 'off' ? off : `${block.mode} · ${block.categories.length}`
}

// What the selected row actually is. Everything here comes from the queue
// snapshot the renderer already holds — nothing is invented, and a fact the
// snapshot does not carry says so rather than showing a plausible blank.
export type QueueInspectorTab = 'details' | 'files' | 'logs'

export function QueueInspector({item, onRemove, onClose, tab: controlledTab, onTabChange, className}: {item: QueueItem | null; onRemove?: (item: QueueItem) => void; onClose?: () => void; tab?: QueueInspectorTab; onTabChange?: (tab: QueueInspectorTab) => void; className?: string}): ReactNode {
	const {t, i18n} = useTranslation()
	const [uncontrolledTab, setUncontrolledTab] = useState<QueueInspectorTab>('details')
	const tab = controlledTab ?? uncontrolledTab
	const setTab = (next: QueueInspectorTab): void => {
		setUncontrolledTab(next)
		onTabChange?.(next)
	}
	const openItemFolder = useAppStore(state => state.openItemFolder)
	const queueCopy = useAppStore(state => state.queueCopy)
	const retryRow = useAppStore(state => state.retryRow)
	const speedBps = useAppStore(useShallow(state => (item ? (selectItemTransfer(state, item.id)?.speedBps ?? 0) : 0)))
	const {copied, copy} = useCopyFeedback()

	if (!item) {
		return (
			<Inspector label={t('queue.inspector.label')} heading={t('queue.inspector.label')} onClose={onClose} closeLabel={t('common.close')} testId="queue-inspector" className={className}>
				<Empty data-testid="queue-inspector-empty">
					<EmptyHeader>
						<EmptyTitle>{t('queue.inspector.emptyTitle')}</EmptyTitle>
						<EmptyDescription>{t('queue.inspector.emptyDescription')}</EmptyDescription>
					</EmptyHeader>
				</Empty>
			</Inspector>
		)
	}

	const host = hostOf(item.url)
	const files = item.artifacts.filter(artifact => !artifact.internal)
	const sizeBytes = queueItemSizeBytes(item.artifacts)
	const sponsorBlock = sponsorBlockSummary(item, t('queue.inspector.off'))
	const progressText = item.status === 'running' ? `${Math.round(item.progressPercent)}%${speedBps > 0 ? ` • ${formatTransferRate(speedBps)}` : ''}` : item.progressDetail

	return (
		<Inspector
			label={t('queue.inspector.label')}
			heading={item.title}
			subheading={[host, item.formatLabel].filter(Boolean).join(' · ') || undefined}
			onClose={onClose}
			closeLabel={t('common.close')}
			testId="queue-inspector"
			className={className}
			footer={
				<>
					{/* A failed download leads with the answer to it; anything else
					    leads with where it was saved. */}
					{item.status === 'error' ? (
						<Button type="button" variant="outline" size="default" className="flex-1 bg-card font-semibold" onClick={() => void retryRow(item.id)} data-testid="queue-inspector-retry">
							<RotateCcw aria-hidden />
							{t('queue.item.retry')}
						</Button>
					) : (
						<Button type="button" variant="outline" size="default" className="flex-1 bg-card font-semibold" onClick={() => void openItemFolder(item.id)} data-testid="queue-inspector-open">
							<FolderOpen aria-hidden />
							{t('queue.inspector.openFolder')}
						</Button>
					)}
					<Button type="button" variant="outline" size="default" className="flex-1 bg-card font-semibold" onClick={() => void copy(item.url)} data-testid="queue-inspector-copy">
						<Copy aria-hidden />
						{copied ? t('queue.inspector.copied') : t('queue.inspector.copyLink')}
					</Button>
					{onRemove ? (
						<Button type="button" variant="outline" size="default" className="bg-card font-semibold text-destructive hover:border-destructive/45 hover:bg-destructive/12" onClick={() => onRemove(item)} data-testid="queue-inspector-remove">
							{t('queue.inspector.remove')}
						</Button>
					) : null}
				</>
			}
		>
			<ToggleGroup
				size="sm"
				spacing={1}
				value={[tab]}
				onValueChange={next => {
					const picked = next[0]
					if (picked === 'details' || picked === 'files' || picked === 'logs') setTab(picked)
				}}
				className="mb-3.5 grid w-full grid-cols-3 border-b border-border pb-2.5"
				data-testid="queue-inspector-tabs"
			>
				<ToggleGroupItem value="details" className="w-full" data-testid="queue-inspector-tab-details">
					{t('queue.inspector.details')}
				</ToggleGroupItem>
				<ToggleGroupItem value="files" className="w-full" data-testid="queue-inspector-tab-files">
					{t('queue.inspector.files', {count: files.length})}
				</ToggleGroupItem>
				<ToggleGroupItem value="logs" className="w-full" data-testid="queue-inspector-tab-logs">
					{t('queue.inspector.logs')}
				</ToggleGroupItem>
			</ToggleGroup>

			{/* What went wrong, said once and at the top, where it is read before
			    the ten rows of detail under it. The row already carries the same
			    message in one line; this is the room to say it whole. */}
			{tab === 'logs' ? <QueueInspectorLogs key={item.id} item={item} /> : null}

			{tab === 'details' && item.status === 'error' ? (
				<div className="mb-3.5 flex flex-col gap-2 rounded-deck-control border border-destructive/35 bg-destructive/12 p-3" data-testid="queue-inspector-error">
					<p className="m-0 text-caption font-bold text-destructive uppercase">{t('queue.inspector.errorTitle')}</p>
					<p className="m-0 text-sm leading-snug text-foreground">{formatLocalizedError(item.error) || t('queue.item.defaultError')}</p>
					<span className="flex flex-wrap items-center gap-2">
						<Button type="button" variant="outline" size="sm" onClick={() => void retryRow(item.id)} data-testid="queue-inspector-error-retry">
							<RotateCcw aria-hidden />
							{t('queue.inspector.retryNow')}
						</Button>
						<Button type="button" variant="outline" size="sm" onClick={() => setTab('logs')} data-testid="queue-inspector-inspect-logs">
							{t('queue.inspector.inspectLogs')}
						</Button>
					</span>
				</div>
			) : null}

			{tab === 'details' && item.status === 'done' && item.lastStatus?.params?.alreadyDownloaded === 1 ? (
				<div className="mb-3.5 flex flex-col gap-2 rounded-deck-control border border-warning/35 bg-warning/10 p-3" data-testid="queue-inspector-already-downloaded">
					<p className="m-0 text-caption font-bold text-warning uppercase">{t('queue.inspector.alreadyDownloaded')}</p>
					<p className="m-0 text-sm leading-snug text-foreground">{t('queue.inspector.alreadyDownloadedDescription')}</p>
					<span className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => {
								const next = copyWithNewName(item)
								if (next) void queueCopy(next)
							}}
							data-testid="queue-save-under-another-name"
						>
							{t('queue.inspector.saveUnderAnotherName')}
						</Button>
					</span>
				</div>
			) : null}

			{tab === 'details' ? (
				<KeyValueList testId="queue-inspector-details">
					<KeyValue label={t('queue.inspector.state')} value={<QueueStatusBadge item={item} testId="queue-inspector-state" stateTone={TONE[item.status]} />} />
					<KeyValue label={t('queue.inspector.source')} value={host} placeholder={t('queue.inspector.unknown')} testId="queue-inspector-source" />
					<KeyValue label={t('queue.inspector.format')} value={item.formatLabel} placeholder={t('queue.inspector.notSet')} />
					<KeyValue label={t('queue.inspector.progress')} value={progressText} placeholder="—" />
					<KeyValue label={t('queue.table.size')} value={sizeBytes === null ? null : compactSize(sizeBytes, i18n.language)} placeholder="—" />
					<KeyValue label={t('queue.inspector.subtitles')} value={subtitleSummary(item, t('queue.inspector.off'))} />
					<KeyValue label={t('queue.inspector.sponsorBlock')} value={sponsorBlock} placeholder={t('queue.inspector.notSet')} />
					<KeyValue
						label={t('queue.inspector.savingTo')}
						value={
							<span className="wrap-anywhere">
								<PathText>{item.outputDir}</PathText>
							</span>
						}
					/>
					<KeyValue label={t('queue.inspector.added')} value={formatDateTime(item.addedAt, i18n.language)} placeholder="—" />
					<KeyValue label={t('queue.inspector.finished')} value={formatDateTime(item.finishedAt, i18n.language)} placeholder="—" />
				</KeyValueList>
			) : tab === 'files' ? (
				<KeyValueList testId="queue-inspector-files">
					{files.length === 0 ? (
						<p className="m-0 text-sm text-subtle-foreground" data-testid="queue-inspector-no-files">
							{t('queue.inspector.noFiles')}
						</p>
					) : (
						files.map(artifact => <KeyValue key={artifact.id} label={<span className="break-all">{artifact.fileName}</span>} value={artifact.missing ? t('queue.inspector.missing') : artifact.sizeBytes === undefined ? null : humanSize(artifact.sizeBytes)} placeholder="—" />)
					)}
				</KeyValueList>
			) : null}
		</Inspector>
	)
}
