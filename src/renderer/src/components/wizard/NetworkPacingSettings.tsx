import {useState, type ReactNode} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {useTranslation} from 'react-i18next'
import {NETWORK_PACING_PRESET_VALUES} from '@shared/constants.js'
import {resolveNetworkPacing} from '@shared/networkPacing.js'
import {pacingSleepSecondsSchema} from '@shared/settingLimits.js'
import type {CommonSettings, NetworkPacingPreset} from '@shared/types.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldTitle} from '../ui/field.js'
import {InputGroup, InputGroupAddon, InputGroupInput, InputGroupText} from '../ui/input-group.js'
import {ToggleGroup} from '../ui/toggle-group.js'
import {OptionCard} from '../shared/OptionCard.js'
import {SectionLabel} from '../shared/SectionLabel.js'
import {HelpTip} from '../shared/HelpTip.js'

const CUSTOM_FIELDS = [
	{key: 'pacingSleepRequests', labelKey: 'sleepRequests', unitKey: 'seconds', testId: 'pacing-sleep-requests'},
	{key: 'pacingSleepInterval', labelKey: 'sleepInterval', unitKey: 'seconds', testId: 'pacing-sleep-interval'},
	{key: 'pacingMaxSleepInterval', labelKey: 'maxSleepInterval', unitKey: 'seconds', testId: 'pacing-max-sleep-interval'},
	{key: 'pacingSleepSubtitles', labelKey: 'sleepSubtitles', unitKey: 'seconds', testId: 'pacing-sleep-subtitles'}
] as const

// yt-dlp-bridge's own subtitle pause, which it adds when a preset names none (Off).
const DEFAULT_SUBTITLE_SLEEP_SECONDS = 3

function toDraft(value: number | undefined): string {
	return value === undefined ? '' : String(value)
}

function formatSeconds(value: number | undefined): string {
	if (value === undefined || value === 0) return '0s'
	return `${value}s`
}

function formatRange(min = 0, max = 0): string {
	return min === max ? formatSeconds(min) : `${min}-${max}s`
}

function pacingSummaryValues(common: CommonSettings | undefined): {requests: string; downloads: string; subtitles: string} {
	const {sleepRequests, sleepInterval, maxSleepInterval, sleepSubtitles = DEFAULT_SUBTITLE_SLEEP_SECONDS} = resolveNetworkPacing(common)
	return {requests: formatSeconds(sleepRequests), downloads: formatRange(sleepInterval, maxSleepInterval), subtitles: formatSeconds(sleepSubtitles)}
}

export function NetworkPacingSettings(): ReactNode {
	const {t} = useTranslation()
	const {settings, setNetworkPacingPreset, setPacingSleepRequests, setPacingSleepInterval, setPacingMaxSleepInterval, setPacingSleepSubtitles} = useAppStore(
		useShallow(state => ({
			settings: state.settings,
			setNetworkPacingPreset: state.setNetworkPacingPreset,
			setPacingSleepRequests: state.setPacingSleepRequests,
			setPacingSleepInterval: state.setPacingSleepInterval,
			setPacingMaxSleepInterval: state.setPacingMaxSleepInterval,
			setPacingSleepSubtitles: state.setPacingSleepSubtitles
		}))
	)
	const common = settings?.common
	const pacingPreset: NetworkPacingPreset = common?.networkPacingPreset ?? 'balanced'
	const [fieldDrafts, setFieldDrafts] = useState<Partial<Record<(typeof CUSTOM_FIELDS)[number]['key'], string>>>({})
	const [fieldErrors, setFieldErrors] = useState<Partial<Record<(typeof CUSTOM_FIELDS)[number]['key'], boolean>>>({})

	const FIELD_SETTERS = {pacingSleepRequests: setPacingSleepRequests, pacingSleepInterval: setPacingSleepInterval, pacingMaxSleepInterval: setPacingMaxSleepInterval, pacingSleepSubtitles: setPacingSleepSubtitles} as const

	function onFieldChange(key: (typeof CUSTOM_FIELDS)[number]['key'], value: string): void {
		setFieldDrafts(prev => ({...prev, [key]: value}))
		setFieldErrors(prev => ({...prev, [key]: false}))
	}

	function onFieldBlur(key: (typeof CUSTOM_FIELDS)[number]['key']): void {
		const draft = fieldDrafts[key]
		if (draft === undefined) return
		const parsed = draft === '' ? 0 : Number(draft)
		if (!pacingSleepSecondsSchema.safeParse(parsed).success) {
			setFieldErrors(prev => ({...prev, [key]: true}))
			return
		}
		setFieldErrors(prev => ({...prev, [key]: false}))
		setFieldDrafts(prev => {
			const next = {...prev}
			delete next[key]
			return next
		})
		void FIELD_SETTERS[key](parsed)
	}

	return (
		<Field className="gap-3" data-testid="network-pacing-section">
			<FieldContent className="gap-0.5">
				<FieldTitle id="network-pacing-heading">{t('wizard.url.networkPacing.heading')}</FieldTitle>
				<FieldDescription>{t('wizard.url.networkPacing.description')}</FieldDescription>
			</FieldContent>

			<div className="flex flex-col gap-2">
				<div className="flex items-center gap-1">
					<SectionLabel render={<span id="network-pacing-preset-label" />}>{t('wizard.url.networkPacing.presetLabel')}</SectionLabel>
					<HelpTip testId="network-pacing-tooltip" label={t('wizard.url.networkPacing.presetLabel')}>
						{t('wizard.url.networkPacing.tooltip')}
					</HelpTip>
				</div>
				<ToggleGroup
					variant="outline"
					value={[pacingPreset]}
					onValueChange={value => {
						if (value[0]) void setNetworkPacingPreset(value[0] as NetworkPacingPreset)
					}}
					spacing={2}
					className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
					aria-labelledby="network-pacing-preset-label"
				>
					{(['off', 'balanced', 'careful', 'custom'] as const).map(preset => (
						<OptionCard key={preset} value={preset} title={t(`wizard.url.networkPacing.presets.${preset}`)} meta={t(`wizard.url.networkPacing.tooltips.${preset}`)} />
					))}
				</ToggleGroup>
			</div>

			{pacingPreset === 'custom' && (
				<FieldGroup className="grid grid-cols-1 gap-2.5 rounded-xl border border-border bg-secondary/50 p-3 sm:grid-cols-2" data-testid="network-pacing-custom">
					{CUSTOM_FIELDS.map(field => (
						<Field key={field.key} className="gap-1">
							<FieldLabel htmlFor={field.testId} size="sm">
								{t(`wizard.url.networkPacing.fields.${field.labelKey}`)}
							</FieldLabel>
							<InputGroup>
								<InputGroupInput
									id={field.testId}
									type="number"
									min={0}
									max={120}
									value={fieldDrafts[field.key] ?? toDraft(common?.[field.key])}
									aria-invalid={fieldErrors[field.key] ? true : undefined}
									aria-describedby={fieldErrors[field.key] ? `${field.testId}-error` : undefined}
									onChange={e => onFieldChange(field.key, e.target.value)}
									onBlur={() => onFieldBlur(field.key)}
									placeholder={String(NETWORK_PACING_PRESET_VALUES.balanced[field.labelKey] ?? '')}
									className="font-mono text-xs"
									data-testid={field.testId}
								/>
								<InputGroupAddon align="inline-end">
									<InputGroupText className="text-caption">{t(`wizard.url.networkPacing.units.${field.unitKey}`)}</InputGroupText>
								</InputGroupAddon>
							</InputGroup>
							{fieldErrors[field.key] ? (
								<FieldError id={`${field.testId}-error`} data-testid={`${field.testId}-error`}>
									{t('wizard.url.networkPacing.rangeError', {min: 0, max: 120})}
								</FieldError>
							) : null}
						</Field>
					))}
				</FieldGroup>
			)}

			<p className="font-mono text-deck-micro font-medium text-selected-foreground" data-testid="network-pacing-summary">
				{t('wizard.url.networkPacing.summary', pacingSummaryValues(common))}
			</p>
		</Field>
	)
}
