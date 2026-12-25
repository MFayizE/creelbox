import {Suspense, useEffect, useMemo, useRef, useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {humanSize} from '@shared/format.js'
import {useAppStore} from '../../store/useAppStore.js'
import {STEP_REGISTRY} from '../wizard/stepRegistry.js'
import {buildWizardStepGraph, visibleWizardSteps, type VisibleWizardStep} from '../../store/wizard/wizardStepGraph.js'
import {estimateBatchSizeBytes} from '../../store/wizard/batchEstimate.js'
import {selectWizardReviewState} from '../../store/wizard/wizardReviewState.js'
import {useFormatSelectionView} from '../../store/formatSelectionView.js'
import {singleDownloadBlocker} from '../../store/wizard/singleDownloadReadiness.js'
import {StepError} from '../wizard/StepError.js'
import {MixedUrlPromptDialog} from '../wizard/MixedUrlPromptDialog.js'
import {cn} from '@renderer/lib/utils.js'
import {collectionKindForWizardUrls} from '../../store/wizard/collectionKind.js'
import {WizardHeader} from '../wizard/WizardHeader.js'
import {WizardSummary, WizardSummaryContent} from '../wizard/WizardSummary.js'
import {Sheet, SheetContent, SheetHeader, SheetTitle} from '../ui/sheet.js'

// Stage sits directly on the canvas wash; each step supplies rounded cards and
// the sticky footer rests flush on the bottom of the scrollport.
function WizardStage({enabled, children}: {enabled: boolean; children: ReactNode}): ReactNode {
	if (!enabled) return children
	return (
		<div data-wizard-stage="" className="flex flex-1 flex-col overflow-visible px-4 pt-4 pb-0 sm:px-6 sm:pt-5">
			{children}
		</div>
	)
}

function WizardStepFallback(): ReactNode {
	return <div className="wizard-step min-h-32" data-testid="wizard-step-loading" aria-busy="true" />
}

export function WizardPanel(): ReactNode {
	const {t, i18n} = useTranslation()
	const {wizardStep, wizardOrigin, wizardMode, wizardUrl, wizardWebpageUrl, playlistSelection, wizardExtractor, multiProfileMode, wizardMediaKind, selectedPlaylistItemIds, playlistProbeLoading, playlistScopeReloading, goToStep, cancelWizardProbe, formatsLoading} = useAppStore(
		useShallow(state => ({
			wizardStep: state.wizardStep,
			wizardOrigin: state.wizardOrigin,
			wizardMode: state.wizardMode,
			wizardUrl: state.wizardUrl,
			wizardWebpageUrl: state.wizardWebpageUrl,
			playlistSelection: state.playlistSelection,
			wizardExtractor: state.wizardExtractor,
			multiProfileMode: state.multiProfileMode,
			wizardMediaKind: state.wizardMediaKind,
			selectedPlaylistItemIds: state.selectedPlaylistItemIds,
			playlistProbeLoading: state.playlistProbeLoading,
			playlistScopeReloading: state.playlistScopeReloading,
			goToStep: state.goToStep,
			cancelWizardProbe: state.cancelWizardProbe,
			formatsLoading: state.formatsLoading
		}))
	)

	const reviewState = useAppStore(useShallow(selectWizardReviewState))
	const formatView = useFormatSelectionView()
	const [blueprintSheetOpen, setBlueprintSheetOpen] = useState(false)

	const graph = useMemo(() => buildWizardStepGraph({wizardStep, wizardMode, playlistSelection, wizardExtractor, multiProfileMode, wizardMediaKind}), [wizardStep, wizardMode, playlistSelection, wizardExtractor, multiProfileMode, wizardMediaKind])

	const visibleSteps = visibleWizardSteps(graph)
	const postUrlSteps = useMemo(() => visibleSteps.filter((step): step is Exclude<VisibleWizardStep, 'url'> => step !== 'url'), [visibleSteps])
	const activePostIndex = wizardStep === 'error' ? -1 : postUrlSteps.indexOf(wizardStep as Exclude<VisibleWizardStep, 'url'>)
	const activeDescriptor = STEP_REGISTRY.find(d => d.id === wizardStep)
	const isDownloadHome = graph.isDownloadHome
	const collectionKind = wizardMode === 'playlist' ? collectionKindForWizardUrls(wizardUrl, wizardWebpageUrl) : null
	const playlistItemsStepLabelKey = collectionKind === 'channel' || collectionKind === 'search' ? 'wizard.steps.playlistItemsGeneric' : 'wizard.steps.playlistItems'

	const stepLabel = (stepKey: Exclude<VisibleWizardStep, 'url'>): string => {
		if (stepKey === 'playlistItems') return t(playlistItemsStepLabelKey)
		if (stepKey === 'playlistPresets' || stepKey === 'formats') return t('wizard.steps.formatAndQuality')
		if (stepKey === 'options') return t('wizard.steps.options')
		if (stepKey === 'confirm') return t('wizard.steps.saveAndQueue')
		return t(`wizard.steps.${stepKey}`)
	}

	const isBatch = wizardMode === 'playlist' || wizardMode === 'bulk'
	const batchBlocked = selectedPlaylistItemIds.length === 0 || playlistProbeLoading || playlistScopeReloading
	const singleConfirmBlocked = !isBatch && singleDownloadBlocker(reviewState) !== null
	const canJumpForwardFrom = (stepKey: Exclude<VisibleWizardStep, 'url'>, idx: number): boolean => {
		if (idx <= activePostIndex) return true
		if (isBatch) return !batchBlocked
		if (stepKey === 'confirm') return !singleConfirmBlocked
		return true
	}

	const batchEstimate = isBatch ? estimateBatchSizeBytes(reviewState) : null
	const sizeText = isBatch ? (batchEstimate !== null ? `~${humanSize(batchEstimate, i18n.language)}` : null) : formatView.selectedFilesize !== undefined ? humanSize(formatView.selectedFilesize, i18n.language) : null
	const blueprintPillLabel = sizeText ? t('wizard.blueprint.pillWithSize', {size: sizeText}) : t('wizard.blueprint.trigger')

	const prevIndexRef = useRef(activePostIndex)
	const [isBackward, setIsBackward] = useState(false)

	const prevStepRef = useRef(wizardStep)
	useEffect(() => {
		setIsBackward(activePostIndex >= 0 && prevIndexRef.current >= 0 && activePostIndex < prevIndexRef.current)
		prevIndexRef.current = activePostIndex
	}, [activePostIndex])

	// Move focus to the new step heading when advancing or stepping back in the
	// wizard so keyboard and screen-reader users never land on <body> (M-102).
	useEffect(() => {
		if (prevStepRef.current === wizardStep) return
		prevStepRef.current = wizardStep
		if (isDownloadHome) return
		const frame = requestAnimationFrame(() => {
			const heading = document.querySelector<HTMLElement>('[data-wizard-step-heading]')
			heading?.focus({preventScroll: true})
		})
		return () => cancelAnimationFrame(frame)
	}, [wizardStep, isDownloadHome])

	// Back from the wizard preserves the loaded playlist and choices, matching
	// the navigation rail (M-106, OD-016 default (a)). Explicit "Start over" resets.
	function handleExitWizard(): void {
		if (formatsLoading || (isBatch && playlistProbeLoading)) {
			cancelWizardProbe()
			return
		}
		goToStep('url')
	}

	return (
		<section className={cn('wizard-shell flex min-h-0 min-w-0 flex-1 flex-col', isBackward ? 'wizard-backward' : 'wizard-forward')} data-testid="wizard-panel">
			{isDownloadHome ? null : (
				<WizardHeader
					origin={wizardOrigin}
					onExitWizard={handleExitWizard}
					currentStep={wizardStep === 'error' ? undefined : postUrlSteps[activePostIndex]}
					onSelectStep={step => goToStep(step)}
					onOpenBlueprint={() => setBlueprintSheetOpen(true)}
					blueprintPillLabel={blueprintPillLabel}
					steps={postUrlSteps.map((stepKey, index) => ({value: stepKey, label: stepLabel(stepKey), done: activePostIndex >= 0 && index < activePostIndex, disabled: !canJumpForwardFrom(stepKey, index)}))}
				/>
			)}

			{isDownloadHome ? (
				<div className="flex min-h-0 min-w-0 flex-1 flex-col">
					<WizardStage enabled={false}>{wizardStep === 'error' ? <StepError /> : activeDescriptor ? <Suspense fallback={<WizardStepFallback />}>{activeDescriptor.render()}</Suspense> : null}</WizardStage>
					<MixedUrlPromptDialog />
				</div>
			) : (
				<div className="wizard-body grid min-h-0 min-w-0 flex-1 grid-cols-1 min-[1020px]:grid-cols-[minmax(0,1fr)_320px]">
					<div className="flex min-h-0 min-w-0 flex-col overflow-y-auto scroll-pb-40" data-testid="wizard-scrollport">
						{wizardStep !== 'error' && postUrlSteps[activePostIndex] ? (
							<h2 tabIndex={-1} data-wizard-step-heading="" className="sr-only outline-none">
								{stepLabel(postUrlSteps[activePostIndex])}
							</h2>
						) : null}
						<WizardStage enabled>{wizardStep === 'error' ? <StepError /> : activeDescriptor ? <Suspense fallback={<WizardStepFallback />}>{activeDescriptor.render()}</Suspense> : null}</WizardStage>
						<MixedUrlPromptDialog />
					</div>

					{wizardStep === 'error' ? null : <WizardSummary />}

					<Sheet open={blueprintSheetOpen} onOpenChange={setBlueprintSheetOpen}>
						<SheetContent className="max-w-[min(22rem,calc(100%-2.5rem))] p-0" data-testid="wizard-blueprint-sheet">
							<SheetHeader className="px-4 py-3 pe-10">
								<SheetTitle>{t('wizard.blueprint.trigger')}</SheetTitle>
							</SheetHeader>
							<WizardSummaryContent className="min-h-0 flex-1" />
						</SheetContent>
					</Sheet>
				</div>
			)}
		</section>
	)
}
