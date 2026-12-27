import {useEffect, useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {useAppStore} from '../../store/useAppStore.js'
import {useFormatSelectionView} from '../../store/formatSelectionView.js'
import {formatMode} from '../../store/wizard/formatMode.js'
import {VideoSummaryCard} from '../shared/VideoSummaryCard.js'
import {Spinner} from '../ui/spinner.js'
import {Button} from '../ui/button.js'
import {Card} from '../ui/card.js'
import {VideoColumn} from './format/VideoColumn.js'
import {BotWallNotice} from './format/BotWallNotice.js'
import {RateLimitNotice} from './format/RateLimitNotice.js'
import {AudioColumn} from './format/AudioColumn.js'
import {FormatFooter} from './format/FormatFooter.js'
import {WizardProfileLine} from './format/WizardProfileLine.js'
import {FitNotices} from './format/FitNotices.js'
import {FormatProfileCallout} from './format/FormatProfileCallout.js'
import {UrlStartOffer, VideoPartCallout, VideoPartPanel, VideoPartSwitch} from './format/VideoPartControls.js'
import {SubtitleFields} from './SubtitleFields.js'
import {SpeechBubble} from '../shared/SpeechBubble.js'

const CANCEL_DELAY_MS = 120_000

function useShownAfter(delayMs: number): boolean {
	const [shown, setShown] = useState(delayMs === 0)
	useEffect(() => {
		if (delayMs === 0) return
		const timer = window.setTimeout(() => setShown(true), delayMs)
		return () => window.clearTimeout(timer)
	}, [delayMs])
	return shown
}

function FormatsLoading({onCancel}: {onCancel: () => void}): ReactNode {
	const {t} = useTranslation()
	const cancelShown = useShownAfter(import.meta.env.DEV ? 0 : CANCEL_DELAY_MS)
	return (
		<div className="wizard-step flex flex-col items-center gap-4 py-8">
			<SpeechBubble tail="top" className="max-w-64 text-center text-sm text-muted-foreground">
				{t('wizard.formats.sniffing')}
			</SpeechBubble>
			<div className="flex items-center gap-2 text-xs text-subtle-foreground">
				<Spinner aria-label={t('wizard.formats.loadingAria')} />
				<span>{t('wizard.formats.loadingHint')}</span>
			</div>
			{cancelShown ? (
				<Button type="button" variant="outline" onClick={onCancel} data-testid="btn-cancel-probe">
					{t('common.cancel')}
				</Button>
			) : null}
		</div>
	)
}

// Single video, step 1: what to download. Every stream comes from the probe;
// the download profile only decides what starts selected.
export function StepFormatSelect(): ReactNode {
	const {formatsLoading, wizardTitle, wizardThumbnail, wizardDuration, wizardWebpageUrl, wizardMediaKind, chapterCount, selectedVideoFormatId, audioSelection, setSelectedVideoFormatId, setVideoCodecFilter, setAudioSelection, back, advance, exitWizard, silent} = useAppStore(
		useShallow(state => ({
			formatsLoading: state.formatsLoading,
			wizardTitle: state.wizardTitle,
			wizardThumbnail: state.wizardThumbnail,
			wizardDuration: state.wizardDuration,
			wizardWebpageUrl: state.wizardWebpageUrl,
			wizardMediaKind: state.wizardMediaKind,
			chapterCount: state.wizardChapters.length,
			selectedVideoFormatId: state.selectedVideoFormatId,
			audioSelection: state.audioSelection,
			setSelectedVideoFormatId: state.setSelectedVideoFormatId,
			setVideoCodecFilter: state.setVideoCodecFilter,
			setAudioSelection: state.setAudioSelection,
			back: state.back,
			advance: state.advance,
			exitWizard: state.exitWizard,
			silent: formatMode(state) === 'video-only'
		}))
	)
	const view = useFormatSelectionView()

	if (formatsLoading) return <FormatsLoading onCancel={exitWizard} />

	return (
		<div className="wizard-step wizard-step-column flex flex-col gap-3" data-testid="step-formats">
			<div className="@container flex flex-col gap-3 pb-4">
				<VideoSummaryCard thumbnail={wizardThumbnail} title={wizardTitle} duration={wizardDuration} resolution={view.currentResolutionLabel} webpageUrl={wizardWebpageUrl} chapterCount={chapterCount} action={<VideoPartSwitch />} />

				<VideoPartCallout />
				<UrlStartOffer />
				<VideoPartPanel />
				<FormatProfileCallout />

				<Card className="gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-none ring-0 sm:p-5">
					<WizardProfileLine />
					<FitNotices />
					<BotWallNotice />
					<RateLimitNotice />

					{wizardMediaKind === 'subtitles' ? (
						<SubtitleFields />
					) : wizardMediaKind === 'audio' ? (
						<AudioColumn view={view.audio} mode={view.mode} audioSelection={audioSelection} onSelect={setAudioSelection} />
					) : (
						<div className="flex min-w-0 flex-col gap-6">
							<VideoColumn view={view.video} selectedVideoFormatId={selectedVideoFormatId} onSelect={setSelectedVideoFormatId} onFilter={filter => void setVideoCodecFilter(filter)} />
							{silent ? null : <AudioColumn view={view.audio} mode={view.mode} audioSelection={audioSelection} onSelect={setAudioSelection} />}
						</div>
					)}
				</Card>
			</div>

			<FormatFooter view={view} onBack={back} onContinue={advance} />
		</div>
	)
}
