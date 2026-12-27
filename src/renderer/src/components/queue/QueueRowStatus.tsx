import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import type {TFunction} from 'i18next'
import {X} from 'lucide-react'
import {QUEUE_STATUS, STATUS_KEY, type StatusKey} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {i18next} from '@shared/i18n/index.js'
import {formatEta} from '@shared/progressFormat.js'
import {cn} from '@renderer/lib/utils.js'
import {formatLanguageList} from '@renderer/lib/subtitleLabel.js'
import {formatLocalizedError, formatStatus, useAppStore} from '../../store/useAppStore.js'
import {selectItemTransfer} from '../../store/queueTransfers.js'
import {Button} from '../ui/button.js'
import {Hint} from '../shared/Hint.js'
import {QueueStatusBadge} from './QueueStatusBadge.js'
import type {SiteWait} from './useSiteWaits.js'

// What a row says about its state, the same in the table and on a card: the
// badge, and the one or two lines under it that explain it.

interface DoneNotice {
	testId: string
	// Rows are a fixed single line, so a long notice gets a short label and
	// keeps its full explanation (the part the user can act on) in the tooltip.
	label: (item: QueueItem, t: TFunction) => string
}

const heightParam = (item: QueueItem): string | number => item.lastStatus?.params?.height ?? ''

function missingLanguagesLabel(item: QueueItem, t: TFunction): string {
	const codes = item.lastStatus?.params?.languageCodes
	return t('queue.item.subtitleLanguagesMissing', {languages: typeof codes === 'string' ? formatLanguageList(codes.split(','), i18next.language, 'disjunction') : ''})
}

// A finished row still carries a notice when something about the result needs
// the user's attention; each kind keeps its own test id.
const DONE_NOTICES: Partial<Record<StatusKey, DoneNotice>> = {
	subtitlesFailed: {testId: 'queue-subs-warning', label: item => formatStatus(item.lastStatus)},
	qualityLimited: {testId: 'queue-quality-warning', label: (item, t) => t('queue.item.qualityLimited', {height: heightParam(item)})},
	qualityLimitedSubtitlesFailed: {testId: 'queue-quality-warning', label: (item, t) => t('queue.item.qualityLimitedSubtitlesFailed', {height: heightParam(item)})},
	audioKept: {testId: 'queue-audio-warning', label: (_item, t) => t('queue.item.audioKept')},
	audioKeptSubtitlesFailed: {testId: 'queue-audio-warning', label: (_item, t) => t('queue.item.audioKeptSubtitlesFailed')},
	subtitleLanguagesMissing: {testId: 'queue-subs-warning', label: missingLanguagesLabel},
	subtitleLanguagesMissingOthersSaved: {testId: 'queue-subs-warning', label: missingLanguagesLabel}
}

function doneNotice(item: QueueItem): DoneNotice | undefined {
	if (item.status !== QUEUE_STATUS.done) return undefined
	if (item.lastStatus?.params?.alreadyDownloaded === 1) return {testId: 'queue-already-downloaded-warning', label: (_item, t) => t('queue.item.alreadyDownloaded')}
	return item.lastStatus ? DONE_NOTICES[item.lastStatus.key] : undefined
}

// A notice about the video itself (kept sound, limited quality) carries the
// subtitle languages the video lacks; they get the line they have on a row of
// their own.
function missingLanguagesBeside(item: QueueItem): string | null {
	const status = item.lastStatus
	const codes = status?.params?.languageCodes
	if (!doneNotice(item) || status?.key === STATUS_KEY.subtitleLanguagesMissing || status?.key === STATUS_KEY.subtitleLanguagesMissingOthersSaved) return null
	return typeof codes === 'string' ? codes : null
}

interface StatusLine {
	text: string
	hint: string
	// The text cut short is what the hint is for, unless the hint says more.
	hintSaysMore?: boolean
	tone: 'text-destructive' | 'text-warning' | 'text-subtle-foreground'
	testId?: string
}

function statusLine(item: QueueItem, waiting: SiteWait | null, etaSeconds: number | null, t: TFunction): StatusLine | null {
	if (waiting) return {text: t('queue.item.waitingForSite', {site: waiting.site, time: waiting.time}), hint: t(waiting.hint, {site: waiting.site, time: waiting.time}), tone: 'text-subtle-foreground', testId: 'queue-site-waiting'}
	if (item.status === QUEUE_STATUS.error) {
		const message = formatLocalizedError(item.error) || t('queue.item.defaultError')
		// A scheduled auto-retry otherwise reads as a dead failure. Say that
		// Creelbox is going to act, so the user does not retry it by hand.
		const text = item.retryAt ? `${message} — ${t('queue.item.retryingSoon', {attempt: item.retryCount})}` : message
		return {text, hint: text, tone: 'text-destructive', testId: 'queue-error-msg'}
	}
	if (item.status === QUEUE_STATUS.running) {
		// The progress beside it already says how far and how fast.
		const text = etaSeconds === null ? (item.progressDetail ?? formatStatus(item.lastStatus)) : `ETA ${formatEta(etaSeconds)}`
		return text ? {text, hint: text, tone: 'text-subtle-foreground'} : null
	}
	const notice = doneNotice(item)
	return notice ? {text: notice.label(item, t), hint: formatStatus(item.lastStatus), hintSaysMore: true, tone: 'text-warning', testId: notice.testId} : null
}

/** The badge of a row, with the Cancel of a link that is still looked up. */
export function QueueRowBadge({item, onCancelProbing}: {item: QueueItem; onCancelProbing: (itemId: string) => void}): ReactNode {
	const {t} = useTranslation()
	return (
		<div className="flex min-w-0 flex-nowrap items-center gap-1">
			<QueueStatusBadge item={item} />
			{item.status === QUEUE_STATUS.probing ? (
				<Hint label={t('queue.item.cancel')}>
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						aria-label={t('queue.item.cancel')}
						onClick={event => {
							event.stopPropagation()
							onCancelProbing(item.id)
						}}
						data-testid={`queue-cancel-probing-${item.id}`}
					>
						<X aria-hidden />
					</Button>
				</Hint>
			) : null}
		</div>
	)
}

/** Why a row waits or failed, how long it still takes, or what is missing from the result. */
export function QueueRowNotices({item, waiting}: {item: QueueItem; waiting: SiteWait | null}): ReactNode {
	const {t} = useTranslation()
	const etaSeconds = useAppStore(state => selectItemTransfer(state, item.id)?.etaSeconds ?? null)
	const line = statusLine(item, waiting, etaSeconds, t)
	const missingCodes = missingLanguagesBeside(item)
	return (
		<>
			{line ? (
				<Hint label={line.hint} reveal={line.hintSaysMore !== true}>
					<span data-testid={line.testId} className={cn('block max-w-full truncate text-caption', line.tone)}>
						{line.text}
					</span>
				</Hint>
			) : null}
			{missingCodes ? (
				<Hint label={formatStatus({key: STATUS_KEY.subtitleLanguagesMissing, params: {languageCodes: missingCodes}})}>
					<span data-testid="queue-subs-warning" className="block max-w-full truncate text-caption text-warning">
						{missingLanguagesLabel(item, t)}
					</span>
				</Hint>
			) : null}
		</>
	)
}
