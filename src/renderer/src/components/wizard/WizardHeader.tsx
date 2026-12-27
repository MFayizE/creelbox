import {type KeyboardEvent, type ReactNode, useCallback} from 'react'
import {useTranslation} from 'react-i18next'
import {ArrowLeft, Check, PanelRight} from 'lucide-react'
import {cn} from '@renderer/lib/utils.js'
import type {VisibleWizardStep} from '../../store/wizard/wizardStepGraph.js'
import type {WizardOrigin} from '../../store/types.js'
import {Button} from '../ui/button.js'

export interface WizardHeaderStepItem {
	value: VisibleWizardStep
	label: string
	done: boolean
	disabled: boolean
}

interface WizardHeaderProps {
	origin: WizardOrigin
	onExitWizard: () => void
	steps: readonly WizardHeaderStepItem[]
	currentStep: VisibleWizardStep | undefined
	onSelectStep: (step: VisibleWizardStep) => void
	onOpenBlueprint: () => void
	blueprintPillLabel: string
}

// Compact horizontal stepper header replacing the old 208px vertical Steps column.
// Left: back-to-origin link + title. Center/right: connected numbered step pills
// plus a mobile/tablet trigger for the responsive Live Blueprint sheet.
export function WizardHeader({origin, onExitWizard, steps, currentStep, onSelectStep, onOpenBlueprint, blueprintPillLabel}: WizardHeaderProps): ReactNode {
	const {t} = useTranslation()

	const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
		const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
		if (!keys.includes(event.key)) return
		const nav = event.currentTarget.closest('[data-wizard-stepper]')
		if (!nav) return
		const buttons = [...nav.querySelectorAll<HTMLElement>('[data-section-nav-item]:not([disabled])')]
		const index = buttons.indexOf(event.currentTarget)
		if (index === -1) return
		event.preventDefault()
		const isRtl = document.documentElement.dir === 'rtl'
		const forward = event.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')
		const to = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : forward ? (index + 1) % buttons.length : (index + buttons.length - 1) % buttons.length
		buttons[to]?.focus()
	}, [])

	return (
		<header className="wizard-header flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-card px-3 py-2 sm:px-5" data-testid="console-top-bar">
			<div className="flex min-w-0 flex-1 items-center gap-2.5 min-[1020px]:flex-none">
				<Button type="button" variant="outline" size="sm" onClick={onExitWizard} data-testid="wizard-header-back" className="shrink-0 bg-secondary font-semibold text-muted-foreground hover:text-foreground">
					<ArrowLeft className="size-3.5 rtl:rotate-180" aria-hidden />
					<span>{origin === 'explore' ? t('wizard.header.backToExplore') : t('wizard.header.backToUrlDeck')}</span>
				</Button>
				<h1 className="truncate text-title font-extrabold tracking-tight" data-testid="console-top-title">
					{t('wizard.title')}
				</h1>
			</div>

			<Button type="button" variant="outline" size="sm" onClick={onOpenBlueprint} data-testid="wizard-blueprint-trigger" className="shrink-0 gap-1.5 bg-secondary font-semibold min-[1020px]:hidden">
				<PanelRight className="size-3.5" aria-hidden />
				<span>{blueprintPillLabel}</span>
			</Button>

			{/* Beside the title only where the Blueprint column is shown too; below that the steps take the line under it. */}
			<nav aria-label={t('wizard.stepsNav')} data-wizard-stepper="" data-testid="wizard-steps" className="flex w-full min-w-0 max-w-full flex-wrap items-center gap-1 min-[1020px]:ms-auto min-[1020px]:w-auto">
				{steps.map((step, index) => {
					const isCurrent = step.value === currentStep
					return (
						<div key={step.value} className="flex min-w-0 items-center gap-1">
							{index > 0 ? <span aria-hidden className="hidden h-px w-3.5 shrink-0 bg-border-strong sm:block" /> : null}
							<Button
								type="button"
								variant="ghost"
								size="sm"
								data-section-nav-item=""
								data-done={step.done ? '' : undefined}
								aria-current={isCurrent ? 'step' : undefined}
								disabled={step.disabled}
								onKeyDown={onKeyDown}
								onClick={() => onSelectStep(step.value)}
								data-testid={`wizard-steps-${step.value}`}
								className={cn(
									'h-8 max-w-full gap-2 rounded-lg border border-transparent px-2.5 text-deck-meta font-bold transition-colors',
									isCurrent ? 'border-accent-border bg-accent text-selected-foreground hover:bg-accent' : step.done ? 'text-foreground hover:bg-muted/60' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
								)}
							>
								<span aria-hidden className={cn('grid size-5 shrink-0 place-items-center rounded-full text-caption font-extrabold', isCurrent ? 'bg-primary text-primary-foreground' : step.done ? 'bg-success text-success-foreground' : 'bg-secondary text-muted-foreground')}>
									{step.done ? <Check className="size-3 stroke-[2.5]" /> : index + 1}
								</span>
								<span className="truncate">{step.label}</span>
							</Button>
						</div>
					)
				})}
			</nav>
		</header>
	)
}
