import type {ReactNode} from 'react'
import type {TFunction} from 'i18next'
import {useTranslation} from 'react-i18next'
import {Download, ListVideo, Video} from 'lucide-react'
import {approximateSize, humanSize} from '@shared/format.js'
import {createTranslationPort} from '@renderer/lib/translation.js'
import {cn} from '@renderer/lib/utils.js'
import {useShallow} from 'zustand/react/shallow'
import {useAppStore} from '../../store/useAppStore.js'
import {selectWizardReviewState} from '../../store/wizard/wizardReviewState.js'
import {useFormatSelectionView} from '../../store/formatSelectionView.js'
import {buildDownloadReview, multiProfileBreakdown} from '../../store/wizard/downloadReviewProjection.js'
import {buildSingleSettingsSummary, sponsorBlockApplies} from '../../store/wizard/singleSettingsSummary.js'
import {estimateBatchSizeBytes} from '../../store/wizard/batchEstimate.js'
import {isYouTubeExtractor} from '@shared/ytdlp/extractorPredicates.js'
import {playlistSelectionProducesVideo} from '@shared/mediaIntent.js'
import {SPONSORBLOCK_MODES} from '@shared/schemas.js'
import {KeyValue, KeyValueList} from '../console/KeyValue.js'
import {Button} from '../ui/button.js'
import {ScrollArea} from '../ui/scroll-area.js'
import {Hint} from '../shared/Hint.js'
import {blockerHintKey, singleDownloadBlocker} from '../../store/wizard/singleDownloadReadiness.js'
import {PathText} from '../shared/PathText.js'

function durationLabel(seconds: number | undefined): string | null {
	if (seconds === undefined || !Number.isFinite(seconds)) return null
	const whole = Math.round(seconds)
	const hours = Math.floor(whole / 3600)
	const minutes = Math.floor((whole % 3600) / 60)
	const rest = whole % 60
	const pad = (value: number): string => String(value).padStart(2, '0')
	return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${minutes}:${pad(rest)}`
}

function sponsorBlockSummary(state: ReturnType<typeof selectWizardReviewState>, t: TFunction): string {
	if (state.wizardSponsorBlockMode === 'off') return t('wizard.blueprint.off')
	const modeLabel = state.wizardSponsorBlockMode === 'mark' ? t('wizard.blueprint.sbChapters') : t('wizard.blueprint.sbRemove')
	return t('wizard.blueprint.sbWithCount', {mode: modeLabel, count: state.wizardSponsorBlockCategories.length})
}

function extrasSummaryList(state: ReturnType<typeof selectWizardReviewState>, isBatch: boolean, writeM3u: boolean, t: TFunction, language: string): string {
	const items: string[] = []
	if (state.wizardEmbedChapters) items.push(t('wizard.output.embedChapters.short'))
	if (state.wizardEmbedMetadata) items.push(t('wizard.output.embedMetadata.short'))
	if (state.wizardEmbedThumbnail) items.push(t('wizard.output.embedThumbnail.short'))
	if (state.wizardWriteDescription) items.push(t('wizard.output.writeDescription.short'))
	if (state.wizardWriteThumbnail) items.push(t('wizard.output.writeThumbnail.short'))
	if (isBatch && state.wizardMode === 'playlist' && writeM3u) items.push('.m3u')
	if (items.length === 0) return t('wizard.blueprint.none')
	return new Intl.ListFormat(language, {style: 'short', type: 'conjunction'}).format(items)
}

function BatchBlueprintCollage({selectedCount, totalCount}: {selectedCount: number; totalCount: number}): ReactNode {
	const {t} = useTranslation()
	const playlistItems = useAppStore(s => s.playlistItems)
	const selectedIds = useAppStore(s => s.selectedPlaylistItemIds)
	const selectedSet = new Set(selectedIds)
	const candidates = playlistItems.filter(entry => selectedSet.has(entry.id) && entry.thumbnail).slice(0, 3)
	const thumbs = candidates.length > 0 ? candidates : playlistItems.filter(entry => entry.thumbnail).slice(0, 3)

	return (
		<div className="relative grid h-29 w-full grid-cols-[1.4fr_1fr] gap-0.5 overflow-hidden rounded-xl border border-border bg-secondary" data-testid="wizard-summary-thumbnail">
			<div className="relative h-full w-full overflow-hidden bg-muted">
				{thumbs[0]?.thumbnail ? (
					<img src={thumbs[0].thumbnail} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
				) : (
					<div className="grid size-full place-items-center text-subtle-foreground" aria-hidden>
						<ListVideo className="size-6" />
					</div>
				)}
			</div>
			<div className="grid grid-rows-2 gap-0.5">
				{[1, 2].map(idx => (
					<div key={idx} className="overflow-hidden bg-card">
						{thumbs[idx]?.thumbnail ? (
							<img src={thumbs[idx].thumbnail} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
						) : (
							<div className="grid size-full place-items-center bg-secondary/70 text-subtle-foreground/60" aria-hidden>
								<Video className="size-3.5" />
							</div>
						)}
					</div>
				))}
			</div>
			<span className="bp-pill-overlay absolute end-2 bottom-2 rounded-md border px-2 py-0.5 text-caption font-extrabold tabular-nums">{t('wizard.blueprint.collagePill', {selected: selectedCount, total: totalCount})}</span>
		</div>
	)
}

export function WizardSummaryContent({className}: {className?: string}): ReactNode {
	const {t, i18n} = useTranslation()
	const state = useAppStore(useShallow(selectWizardReviewState))
	const {wizardUrl, wizardUploader, wizardWriteM3u, formatsLoading, playlistProbeLoading, playlistScopeReloading, isSubmittingToQueue, addToQueue, addAndDownloadImmediately} = useAppStore(
		useShallow(store => ({
			wizardUrl: store.wizardUrl,
			wizardUploader: store.wizardUploader,
			wizardWriteM3u: store.wizardWriteM3u,
			formatsLoading: store.formatsLoading,
			playlistProbeLoading: store.playlistProbeLoading,
			playlistScopeReloading: store.playlistScopeReloading,
			isSubmittingToQueue: store.isSubmittingToQueue,
			addToQueue: store.addToQueue,
			addAndDownloadImmediately: store.addAndDownloadImmediately
		}))
	)
	const formatView = useFormatSelectionView()
	const port = createTranslationPort(t)
	const isBatch = state.wizardMode === 'playlist' || state.wizardMode === 'bulk'
	const review = buildDownloadReview(state, {t: port, language: i18n.language, commonPaths: state.commonPaths})
	const singleSummary = buildSingleSettingsSummary(state, {t: port, language: i18n.language})
	const breakdown = review.inMultiProfile ? multiProfileBreakdown(state) : []
	const singleBlocker = singleDownloadBlocker(state)
	const singleBlockerHint = blockerHintKey(singleBlocker)

	const host = (() => {
		try {
			return new URL(state.wizardWebpageUrl || wizardUrl).host.replace(/^www\./, '')
		} catch {
			return null
		}
	})()

	const removedSet = new Set(state.removedPlaylistItemIds)
	const activePlaylistItems = state.playlistItems.filter(entry => !removedSet.has(entry.id))
	const selectedCount = state.selectedPlaylistItemIds.length
	const totalCount = activePlaylistItems.length

	const batchHasSponsorBlock = isBatch && !review.inMultiProfile && isYouTubeExtractor(state.wizardExtractor) && (state.playlistSelection ? playlistSelectionProducesVideo(state.playlistSelection) : true)
	const batchEstimate = isBatch ? estimateBatchSizeBytes(state) : null

	// Until the link has been read there is no title and no format, and what the
	// format view falls back to ("Audio only") would be read as this link's.
	const readingLink = !isBatch && formatsLoading
	const heading = isBatch ? (state.wizardMode === 'bulk' ? t('wizard.playlist.bulkHeading') : state.playlistTitle || t('wizard.summary.untitled')) : readingLink ? t('wizard.url.deck.peekLooking') : state.wizardTitle || t('wizard.summary.untitled')
	const subheading = isBatch ? (playlistProbeLoading ? t('wizard.playlist.loadingItems') : [host, t('wizard.blueprint.loadedCount', {count: totalCount})].filter(Boolean).join(' · ')) : [wizardUploader, host, readingLink ? null : t('wizard.blueprint.probedReady')].filter(Boolean).join(' · ')

	const batchSubtitlesText = (() => {
		if (review.inMultiProfile) return t('wizard.blueprint.perItem')
		if (state.playlistSelection?.kind === 'subtitles') {
			return state.playlistSelection.languages.length > 0 ? state.playlistSelection.languages.map(c => c.toUpperCase()).join(', ') : t('wizard.blueprint.noneSelected')
		}
		return t('wizard.blueprint.off')
	})()

	const batchExtrasText = (() => {
		if (review.inMultiProfile) return t('wizard.blueprint.perItem')
		if (state.playlistSelection?.kind === 'subtitles') return t('wizard.blueprint.none')
		const extras: string[] = []
		if (state.wizardEmbedChapters) extras.push(t('wizard.output.embedChapters.short'))
		if (state.wizardEmbedMetadata) extras.push(t('wizard.output.embedMetadata.short'))
		if (state.wizardEmbedThumbnail) extras.push(t('wizard.output.embedThumbnail.short'))
		if (state.wizardWriteDescription) extras.push(t('wizard.output.writeDescription.short'))
		if (state.wizardWriteThumbnail) extras.push(t('wizard.output.writeThumbnail.short'))
		if (state.wizardMode === 'playlist' && wizardWriteM3u) extras.push('.m3u')
		return extras.length > 0 ? extras.join(', ') : t('wizard.blueprint.none')
	})()

	const formatValue = isBatch ? (review.inMultiProfile ? t('wizard.blueprint.mixedProfiles', {count: Math.max(1, breakdown.length)}) : review.playlistPresetLabel || t('wizard.summary.notSet')) : readingLink ? t('wizard.summary.notSet') : formatView.currentResolutionLabel

	const batchQueueDisabled = !review.allowedActions.addToQueue || playlistProbeLoading || playlistScopeReloading || isSubmittingToQueue
	const singleQueueDisabled = singleBlocker !== null || isSubmittingToQueue

	const validSb = SPONSORBLOCK_MODES.includes(state.wizardSponsorBlockMode)

	return (
		<div className={cn('flex min-h-0 flex-1 flex-col', className)}>
			<div className="shrink-0 border-b border-border p-4">
				{isBatch ? (
					<BatchBlueprintCollage selectedCount={selectedCount} totalCount={totalCount} />
				) : (
					<div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-secondary" data-testid="wizard-summary-thumbnail">
						{state.wizardThumbnail ? (
							<img src={state.wizardThumbnail} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
						) : (
							<div className="grid size-full place-items-center text-subtle-foreground" aria-hidden>
								<Video className="size-6" />
							</div>
						)}
						<span className="bp-pill-overlay absolute end-2 bottom-2 rounded-md border px-2 py-0.5 text-caption font-extrabold tabular-nums">{[durationLabel(state.wizardDuration), t('wizard.blueprint.singleTag')].filter(Boolean).join(' · ')}</span>
					</div>
				)}
				<div className="mt-3 min-w-0">
					<h3 className="outside-text m-0 line-clamp-2 text-sm leading-snug font-extrabold">{heading}</h3>
					{subheading ? <p className="m-0 mt-1 truncate text-xs text-muted-foreground">{subheading}</p> : null}
				</div>
			</div>

			{/* Holds text only: the scroll area is a tab stop while it overflows, so the arrow keys can scroll it. */}
			<ScrollArea className="min-h-0 flex-1">
				<div className="py-3 ps-4 pe-1.5">
					<KeyValueList testId="wizard-summary-rows">
						<KeyValue label={t('wizard.blueprint.items')} value={isBatch ? t('wizard.blueprint.itemsCount', {selected: selectedCount, total: totalCount}) : t('wizard.blueprint.singleItem')} testId="wizard-summary-items" />
						<KeyValue label={t('wizard.summary.format')} value={<span className="font-bold text-selected-foreground">{formatValue}</span>} testId="wizard-summary-format" />
						<KeyValue label={t('wizard.summary.subtitles')} value={isBatch ? batchSubtitlesText : singleSummary.subtitlesOn ? singleSummary.subtitles : t('wizard.blueprint.off')} testId="wizard-summary-subtitles" />
						{(isBatch ? batchHasSponsorBlock : sponsorBlockApplies(state) && validSb) ? <KeyValue label={t('wizard.summary.sponsorBlock')} value={sponsorBlockSummary(state, t)} testId="wizard-summary-sponsorblock" /> : null}
						<KeyValue label={t('wizard.summary.extras')} value={isBatch ? batchExtrasText : extrasSummaryList(state, false, wizardWriteM3u, t, i18n.language)} testId="wizard-summary-extras" />
						<KeyValue label={t('wizard.summary.savingTo')} value={<span className="font-mono text-deck-micro wrap-anywhere">{isBatch && review.inMultiProfile ? t('wizard.blueprint.perProfileFolders') : <PathText>{review.shortPath}</PathText>}</span>} testId="wizard-summary-saveto" />
						<KeyValue
							label={t('wizard.summary.estimated')}
							value={isBatch ? (batchEstimate === null ? t('wizard.summary.unknownSize') : approximateSize(batchEstimate, i18n.language)) : formatView.selectedFilesize === undefined ? null : humanSize(formatView.selectedFilesize, i18n.language)}
							placeholder={t('wizard.summary.unknownSize')}
							testId="wizard-summary-size"
						/>
					</KeyValueList>
				</div>
			</ScrollArea>

			<footer className="flex shrink-0 flex-col gap-2 border-t border-border bg-secondary/75 p-4">
				{isBatch ? (
					<Button type="button" variant="outline" className="w-full justify-center font-extrabold" disabled={batchQueueDisabled} onClick={() => void addToQueue()} data-testid="blueprint-queue-now">
						<Download className="size-4" aria-hidden />
						<span>{t('wizard.blueprint.queueNowCount', {count: selectedCount})}</span>
					</Button>
				) : (
					<Hint label={singleBlockerHint ? t(singleBlockerHint) : undefined}>
						<Button type="button" variant="outline" className="w-full justify-center font-extrabold" disabled={singleQueueDisabled} focusableWhenDisabled onClick={() => void addAndDownloadImmediately()} data-testid="blueprint-queue-now">
							<Download className="size-4" aria-hidden />
							<span>{t('wizard.blueprint.downloadNow')}</span>
						</Button>
					</Hint>
				)}
				<p className="text-center text-caption leading-tight text-subtle-foreground">{isBatch ? t('wizard.blueprint.batchFootnote') : t('wizard.blueprint.singleFootnote')}</p>
			</footer>
		</div>
	)
}

// Right-column desktop Live Blueprint sidebar. Hidden below 1020px where the header
// opens the exact same Blueprint inside a slide-over Sheet drawer instead.
export function WizardSummary(): ReactNode {
	const {t} = useTranslation()
	return (
		<aside aria-label={t('wizard.summary.label')} className="wizard-blueprint console-side hidden min-h-0 min-w-0 flex-col min-[1020px]:flex" data-testid="wizard-summary">
			<WizardSummaryContent />
		</aside>
	)
}
