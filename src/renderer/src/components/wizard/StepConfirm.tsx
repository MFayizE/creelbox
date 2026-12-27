import type {ReactNode} from 'react'
import {AlertTriangle, Download} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {approximateSize, humanSize} from '@shared/format.js'
import {validateFilenameTemplate} from '@shared/filenameTemplate.js'
import {formatPartTime} from '@shared/videoPart.js'
import {useAppStore} from '../../store/useAppStore.js'
import {buildDownloadReview, conflictLabelKey, multiProfileBreakdown} from '../../store/wizard/downloadReviewProjection.js'
import {selectWizardReviewState} from '../../store/wizard/wizardReviewState.js'
import {estimateBatchSizeBytes} from '../../store/wizard/batchEstimate.js'
import {mp4CaveatCodec} from '../../store/wizard/resolveContainer.js'
import {useQuickTimeHost} from '../../lib/quickTimeHost.js'
import {wizardVideoPart} from '../../store/wizard/videoPart.js'
import {blockerHintKey, singleDownloadBlocker} from '../../store/wizard/singleDownloadReadiness.js'
import {useFormatSelectionView} from '../../store/formatSelectionView.js'
import {createTranslationPort} from '../../lib/translation.js'
import {Alert, AlertDescription} from '../ui/alert.js'
import {Button} from '../ui/button.js'
import {Card} from '../ui/card.js'
import {Separator} from '../ui/separator.js'
import {Table, TableBody, TableCell, TableRow} from '../ui/table.js'
import {Tooltip, TooltipTrigger, TooltipContent} from '../ui/tooltip.js'
import {Hint} from '../shared/Hint.js'
import {SectionLabel} from '../shared/SectionLabel.js'
import {FilenameTemplateField} from '../shared/FilenameTemplateField.js'
import {FolderFields} from './StepFolderConfirm.js'
import {SelectionInfo} from './format/SelectionInfo.js'
import {PROFILE_ICONS} from './downloadProfileVisuals.js'
import {ProfileEditLine} from './ProfileEditLine.js'
import {SingleDownloadActions} from './SingleDownloadActions.js'
import {WizardFooter} from './WizardFooter.js'
import {buildWizardStepGraph, visibleWizardSteps} from '../../store/wizard/wizardStepGraph.js'
import {PathText} from '../shared/PathText.js'

function ReviewFormatStrip({review, onChangeFormat}: {review: ReturnType<typeof buildDownloadReview>; onChangeFormat: () => void}): ReactNode {
	const {t} = useTranslation()
	const {wizardTitle, wizardThumbnail, wizardMediaKind, wizardPart, wizardDuration} = useAppStore(useShallow(s => ({wizardTitle: s.wizardTitle, wizardThumbnail: s.wizardThumbnail, wizardMediaKind: s.wizardMediaKind, wizardPart: s.wizardPart, wizardDuration: s.wizardDuration})))
	const part = wizardVideoPart({wizardMediaKind, wizardPart, wizardDuration})
	const partLabel = part ? t('wizard.part.summary', {start: formatPartTime(part.startSeconds), end: formatPartTime(part.endSeconds)}) : null
	const formatLine = wizardMediaKind === 'subtitles' ? t('wizard.formats.kind.subtitles') : [partLabel, review.videoSummary, review.summaryRows.find(row => row.key === 'audio')?.value].filter(Boolean).join(' · ')

	return (
		<Card className="flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-none ring-0" data-testid="review-format-strip">
			{wizardThumbnail ? (
				<div className="h-9 w-16 shrink-0 overflow-hidden rounded-md border border-border">
					<img src={wizardThumbnail} alt="" aria-hidden referrerPolicy="no-referrer" className="size-full object-cover" />
				</div>
			) : null}
			<div className="min-w-0 flex-1">
				<p className="outside-text truncate text-sm font-bold text-foreground">{wizardTitle}</p>
				<p className="truncate text-caption text-subtle-foreground">{formatLine}</p>
			</div>
			<Button type="button" variant="link" size="inline" className="shrink-0" onClick={onChangeFormat} data-testid="review-change-format">
				{t('wizard.review.changeFormat')}
			</Button>
		</Card>
	)
}

function FileNameTemplateSection(): ReactNode {
	const {t} = useTranslation()
	const template = useAppStore(state => state.wizardFilenameTemplate)
	const setTemplate = useAppStore(state => state.setWizardFilenameTemplate)
	const validation = validateFilenameTemplate(template)
	return <FilenameTemplateField value={template} onChange={setTemplate} error={validation.ok ? null : validation} label={t('wizard.review.rows.fileName')} description={t('filenameTemplate.description')} testId="review-filename-input" singleVideo />
}

export function StepConfirm(): ReactNode {
	const {t, i18n} = useTranslation()
	const state = useAppStore(useShallow(selectWizardReviewState))
	const {wizardStep, wizardExtractor, playlistSelection, multiProfileMode, wizardMediaKind, addToQueue, addAndDownloadImmediately, back, goToStep, isSubmittingToQueue} = useAppStore(
		useShallow(s => ({
			wizardStep: s.wizardStep,
			wizardExtractor: s.wizardExtractor,
			playlistSelection: s.playlistSelection,
			multiProfileMode: s.multiProfileMode,
			wizardMediaKind: s.wizardMediaKind,
			addToQueue: s.addToQueue,
			addAndDownloadImmediately: s.addAndDownloadImmediately,
			back: s.back,
			goToStep: s.goToStep,
			isSubmittingToQueue: s.isSubmittingToQueue
		}))
	)
	const quickTimeHost = useQuickTimeHost()
	const formatView = useFormatSelectionView()
	const review = buildDownloadReview(state, {t: createTranslationPort(t), language: i18n.language, commonPaths: state.commonPaths})
	const profileBreakdown = review.inMultiProfile ? multiProfileBreakdown(state) : []

	const mp4Caveat = !review.inBatch && state.wizardMediaKind === 'video' ? mp4CaveatCodec(state, quickTimeHost) : null

	const graph = buildWizardStepGraph({wizardStep, wizardMode: state.wizardMode, playlistSelection, wizardExtractor, multiProfileMode, wizardMediaKind})
	const postUrlSteps = visibleWizardSteps(graph).filter(step => step !== 'url')
	const postIndex = postUrlSteps.findIndex(step => step === wizardStep)
	const stepHint = postIndex >= 0 ? t('wizard.footer.stepProgress', {current: postIndex + 1, total: postUrlSteps.length}) : undefined

	const batchEstimate = review.inBatch ? estimateBatchSizeBytes(state) : null
	const sizeSummary = review.inBatch ? (batchEstimate !== null ? approximateSize(batchEstimate, i18n.language) : t('wizard.summary.unknownSize')) : formatView.selectedFilesize !== undefined ? humanSize(formatView.selectedFilesize, i18n.language) : t('wizard.summary.unknownSize')

	const singleBlocker = !review.inBatch ? singleDownloadBlocker(state) : null
	const singleBlockerHint = blockerHintKey(singleBlocker)
	const batchCount = state.selectedPlaylistItemIds.length
	const bannerCountText = review.inBatch ? t('wizard.playlist.itemCount', {count: batchCount}) : t('wizard.blueprint.singleItem')
	const bannerFormatText = review.inBatch ? (review.inMultiProfile ? t('wizard.blueprint.mixedProfiles', {count: Math.max(1, profileBreakdown.length)}) : review.playlistPresetLabel) : formatView.currentResolutionLabel

	return (
		<div className="wizard-step wizard-step-column flex flex-col gap-4" data-testid="step-confirm">
			<div className="flex flex-col gap-4 pb-4">
				{!review.inBatch ? (
					<>
						<ReviewFormatStrip review={review} onChangeFormat={() => goToStep('formats')} />
						<ProfileEditLine />
					</>
				) : null}

				{!review.inMultiProfile ? (
					<Card className="gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-none ring-0 sm:p-5" data-testid="confirm-destination-card">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h2 className="m-0 text-title font-extrabold tracking-tight">{t('wizard.folder.heading')}</h2>
							<span className="max-w-full truncate font-mono text-xs font-semibold text-selected-foreground" data-testid="confirm-saveTo">
								<PathText>{review.shortPath}</PathText>
							</span>
						</div>
						<FolderFields persist={review.inBatch} />
						{!review.inBatch ? (
							<>
								<Separator className="my-0.5" />
								<FileNameTemplateSection />
							</>
						) : null}
					</Card>
				) : null}

				{profileBreakdown.length > 0 ? (
					<Card className="gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0" data-testid="confirm-profile-breakdown">
						<div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
							<SectionLabel>{t('wizard.confirm.profileBreakdownHeading')}</SectionLabel>
							<span className="text-xs font-semibold text-muted-foreground tabular-nums">{t('wizard.confirm.landInMultiProfile', {count: profileBreakdown.length})}</span>
						</div>
						<Table>
							<TableBody>
								{profileBreakdown.map(row => {
									const Icon = PROFILE_ICONS[row.icon]
									return (
										<TableRow key={row.profileId} className="hover:bg-transparent" data-testid={`confirm-profile-row-${row.profileId}`}>
											<TableCell className="w-8 px-4 py-2.5 sm:px-5">
												<Icon size={14} className="text-muted-foreground" aria-hidden />
											</TableCell>
											<TableCell className="px-0 py-2.5 text-sm font-semibold text-foreground">{row.name}</TableCell>
											<TableCell className="px-2 py-2.5 text-xs text-muted-foreground tabular-nums">{t('wizard.confirm.profileBreakdownCount', {count: row.count})}</TableCell>
											<TableCell className="max-w-xs px-4 py-2.5 font-mono text-xs text-muted-foreground sm:px-5">
												<span className="block truncate">
													<PathText>{row.outputDir}</PathText>
												</span>
											</TableCell>
										</TableRow>
									)
								})}
							</TableBody>
						</Table>
					</Card>
				) : null}

				{(mp4Caveat !== null || review.conflictWarnings.length > 0) && (
					<Alert variant="warning" data-testid="confirm-conflicts">
						<AlertTriangle aria-hidden />
						<AlertDescription>
							<ul className="flex flex-col gap-1">
								{mp4Caveat ? <li data-testid="review-mp4-caveat">{t(mp4Caveat === 'VP9' ? 'fileType.mp4CaveatVp9' : 'fileType.mp4CaveatAv1')}</li> : null}
								{review.conflictWarnings.map(c => (
									<li key={c.code} data-testid={`review-conflict-${c.code}`}>
										{t(conflictLabelKey(c.code))}
									</li>
								))}
							</ul>
						</AlertDescription>
					</Alert>
				)}

				{review.hasNothingSelected ? (
					<Alert variant="info" data-testid="nothing-to-download-note">
						<AlertDescription>{t('wizard.confirm.nothingToDownload')}</AlertDescription>
					</Alert>
				) : null}

				{/* Launch Banner */}
				<div data-testid="confirm-launch-banner" className="wizard-launch-banner flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent-border p-4 sm:p-5">
					<div className="min-w-0 flex-1">
						<p className="m-0 text-base font-extrabold tracking-tight text-foreground">{t('wizard.confirm.readyHeadline')}</p>
						<p className="m-0 mt-1 text-xs text-muted-foreground">
							<strong className="font-bold text-foreground">{bannerCountText}</strong> · {bannerFormatText} · <strong className="font-bold text-foreground tabular-nums">{sizeSummary}</strong>
						</p>
						<p className="m-0 mt-1 truncate font-mono text-deck-micro font-semibold text-selected-foreground" data-testid="confirm-banner-path">
							{review.inMultiProfile ? t('wizard.blueprint.perProfileFolders') : <PathText>{review.shortPath}</PathText>}
						</p>
					</div>

					{review.inBatch ? (
						<Button type="button" variant="outline" size="lg" disabled={!review.allowedActions.addToQueue || isSubmittingToQueue} onClick={() => void addToQueue()} data-testid="confirm-banner-launch" className="shrink-0 font-extrabold">
							<Download className="size-4" aria-hidden />
							<span>{t('wizard.confirm.queueCountButton', {count: batchCount})}</span>
						</Button>
					) : (
						<Hint label={singleBlockerHint ? t(singleBlockerHint) : undefined}>
							<Button type="button" variant="outline" size="lg" disabled={singleBlocker !== null || isSubmittingToQueue} focusableWhenDisabled onClick={() => void addAndDownloadImmediately()} data-testid="confirm-banner-launch" className="shrink-0 font-extrabold">
								<Download className="size-4" aria-hidden />
								<span>{t('wizard.formats.footer.download')}</span>
							</Button>
						</Hint>
					)}
				</div>
			</div>

			<WizardFooter stepHint={stepHint} info={!review.inBatch ? <SelectionInfo view={formatView} /> : undefined}>
				<Button variant="outline" type="button" onClick={back} data-testid="btn-back" disabled={isSubmittingToQueue}>
					{t('common.back')}
				</Button>
				{review.inBatch ? (
					<Tooltip>
						<TooltipTrigger
							render={props => (
								<Button variant="glow" {...props} type="button" onClick={() => void addToQueue()} data-testid="btn-add-to-queue" disabled={!review.allowedActions.addToQueue || isSubmittingToQueue} className="min-w-28 font-extrabold">
									<Download className="size-4" aria-hidden />
									<span>{t('wizard.confirm.addToQueue')}</span>
								</Button>
							)}
						/>
						<TooltipContent>{t('wizard.confirm.addToQueueTooltip')}</TooltipContent>
					</Tooltip>
				) : (
					<SingleDownloadActions variant="glow" />
				)}
			</WizardFooter>
		</div>
	)
}
