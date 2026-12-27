import {useEffect, useRef, type ReactNode} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {useTranslation} from 'react-i18next'
import {Captions, Film, Headphones, type LucideIcon} from 'lucide-react'
import {type PlaylistAudioFormat, type PlaylistVideoTier, type PlaylistSelection, type PlaylistSubtitleSelection, AUDIO_BITRATES, DEFAULT_PLAYLIST_SELECTION, DEFAULT_PLAYLIST_SUBTITLE_SELECTION, PLAYLIST_VIDEO_TIERS} from '@shared/schemas.js'
import {SMART_TV_MP4_BLOCKED_TIERS, SMART_TV_MP4_MAX_TIER} from '../../store/wizard/downloadProfileDraft.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Badge} from '../ui/badge.js'
import {Card} from '../ui/card.js'
import {ToggleGroup, ToggleGroupItem} from '../ui/toggle-group.js'
import {PlaylistSubtitlesPanel} from './PlaylistSubtitlesPanel.js'
import {WizardStepFooterActions} from './WizardStepFooterActions.js'
import {normalizeSubtitleLanguageCode} from '@renderer/lib/subtitleLanguageCatalog.js'
import {SectionLabel} from '../shared/SectionLabel.js'
import {OptionCard} from '../shared/OptionCard.js'

type PlaylistSelectionKind = PlaylistSelection['kind']
const SELECTION_KINDS: readonly PlaylistSelectionKind[] = ['video', 'audio', 'subtitles']
const KIND_ICONS: Record<PlaylistSelectionKind, LucideIcon> = {video: Film, audio: Headphones, subtitles: Captions}

function seededSubtitleSelection(uiLanguage: string): PlaylistSubtitleSelection {
	const code = normalizeSubtitleLanguageCode(uiLanguage)
	return {...DEFAULT_PLAYLIST_SUBTITLE_SELECTION, languages: code ? [code] : []}
}

function startingSelection(kind: PlaylistSelectionKind, uiLanguage: string): PlaylistSelection {
	if (kind === 'video') return {kind: 'video', tier: 'best', codec: 'best'}
	if (kind === 'audio') return {kind: 'audio', format: 'best'}
	return seededSubtitleSelection(uiLanguage)
}

const VIDEO_TIERS = PLAYLIST_VIDEO_TIERS
const AUDIO_FORMATS: PlaylistAudioFormat[] = ['best', 'mp3', 'm4a', 'opus']
const LOSSY_AUDIO = new Set<PlaylistAudioFormat>(['mp3', 'm4a', 'opus'])

type PlaylistVideoSelection = Extract<PlaylistSelection, {kind: 'video'}>
type PlaylistAudioSelection = Extract<PlaylistSelection, {kind: 'audio'}>

interface PresetFieldsProps<Selection> {
	selection: Selection
	onChange: (selection: PlaylistSelection) => void
}

function VideoPresetFields({selection, onChange}: PresetFieldsProps<PlaylistVideoSelection>): ReactNode {
	const {t} = useTranslation()

	function setVideoCodec(codec: 'best' | 'mp4'): void {
		if (codec === 'mp4') {
			const tier = SMART_TV_MP4_BLOCKED_TIERS.has(selection.tier) ? SMART_TV_MP4_MAX_TIER : selection.tier
			onChange({kind: 'video', tier, codec: 'mp4'})
		} else {
			onChange({kind: 'video', tier: selection.tier, codec: 'best'})
		}
	}

	function setTier(tier: PlaylistVideoTier): void {
		const blocked = selection.codec === 'mp4' && SMART_TV_MP4_BLOCKED_TIERS.has(tier)
		if (blocked) return
		onChange({kind: 'video', tier, codec: selection.codec})
	}

	const currentCodec = selection.codec
	const currentTier = selection.tier
	const showMp4Cap = selection.codec === 'mp4'

	return (
		<>
			<div>
				<SectionLabel className="mb-1.5">{t('playlistPresets.type.video')}</SectionLabel>
				<ToggleGroup
					value={[currentCodec]}
					onValueChange={arr => {
						const next = (['best', 'mp4'] as const).find(codec => codec === arr[0])
						if (next) setVideoCodec(next)
					}}
					spacing={2}
					className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
				>
					{(['best', 'mp4'] as const).map(codec => (
						<OptionCard key={codec} value={codec} title={t(`playlistPresets.videoFormat.${codec}`)} description={t(`playlistPresets.videoFormatDesc.${codec}`)} />
					))}
				</ToggleGroup>
			</div>

			<div>
				<SectionLabel className="mb-1.5">{t('wizard.profileEditor.field.quality')}</SectionLabel>
				<ToggleGroup
					value={[currentTier]}
					onValueChange={arr => {
						const next = VIDEO_TIERS.find(tier => tier === arr[0])
						if (next) setTier(next)
					}}
					spacing={2}
					className="grid w-full grid-cols-1 gap-2 min-[480px]:grid-cols-2 min-[1020px]:grid-cols-3"
					data-testid="tier-list"
				>
					{VIDEO_TIERS.map(tier => (
						<OptionCard key={tier} value={tier} disabled={currentCodec === 'mp4' && SMART_TV_MP4_BLOCKED_TIERS.has(tier)} title={t(`playlistPresets.tier.${tier}`)} description={t(`playlistPresets.tierDesc.${tier}`)} />
					))}
				</ToggleGroup>
				{showMp4Cap && <p className="mt-2 text-caption text-muted-foreground">{t('playlistPresets.mp4Cap')}</p>}
			</div>
		</>
	)
}

function AudioPresetFields({selection, onChange}: PresetFieldsProps<PlaylistAudioSelection>): ReactNode {
	const {t} = useTranslation()

	function setAudioFormat(format: PlaylistAudioFormat): void {
		if (format === 'best') {
			onChange({kind: 'audio', format: 'best'})
		} else {
			const bitrate: (typeof AUDIO_BITRATES)[number] = selection.format !== 'best' ? (selection.bitrateKbps ?? 192) : 192
			onChange({kind: 'audio', format, bitrateKbps: bitrate})
		}
	}

	function setBitrate(kbps: (typeof AUDIO_BITRATES)[number]): void {
		if (selection.format === 'best') return
		onChange({kind: 'audio', format: selection.format, bitrateKbps: kbps})
	}

	const currentAudioFormat = selection.format
	const currentBitrate = selection.format !== 'best' ? (selection.bitrateKbps ?? 192) : 192
	const showBitrate = LOSSY_AUDIO.has(selection.format)

	return (
		<>
			<div>
				<SectionLabel className="mb-1.5">{t('playlistPresets.type.audio')}</SectionLabel>
				<ToggleGroup
					value={[currentAudioFormat]}
					onValueChange={arr => {
						const next = AUDIO_FORMATS.find(fmt => fmt === arr[0])
						if (next) setAudioFormat(next)
					}}
					spacing={2}
					className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
				>
					{AUDIO_FORMATS.map(fmt => (
						<OptionCard key={fmt} value={fmt} title={t(`playlistPresets.audioFormat.${fmt}`)} description={t(`playlistPresets.audioFormatDesc.${fmt}`)} />
					))}
				</ToggleGroup>
			</div>

			{showBitrate && (
				<div>
					<SectionLabel className="mb-1.5">{t('wizard.formats.convert.bitrate')}</SectionLabel>
					<ToggleGroup
						size="sm"
						variant="outline"
						spacing={1}
						value={[String(currentBitrate)]}
						onValueChange={arr => {
							const next = AUDIO_BITRATES.find(kbps => String(kbps) === arr[0])
							if (next) setBitrate(next)
						}}
						className="flex-wrap gap-1.5"
					>
						{AUDIO_BITRATES.map(kbps => (
							<ToggleGroupItem key={kbps} value={String(kbps)} shape="chip">
								{kbps}K
							</ToggleGroupItem>
						))}
					</ToggleGroup>
					<p className="mt-1.5 text-caption text-subtle-foreground">{t('wizard.formats.convert.bitrateCopyHint', {target: currentAudioFormat.toUpperCase()})}</p>
				</div>
			)}
		</>
	)
}

export function StepPlaylistPresets(): ReactNode {
	const {t, i18n} = useTranslation()
	const {playlistSelection, setPlaylistSelection, advance, back, selectedPlaylistItemIds} = useAppStore(useShallow(state => ({playlistSelection: state.playlistSelection, setPlaylistSelection: state.setPlaylistSelection, advance: state.advance, back: state.back, selectedPlaylistItemIds: state.selectedPlaylistItemIds})))

	const sel: PlaylistSelection = playlistSelection ?? DEFAULT_PLAYLIST_SELECTION
	// What was last chosen under each tab, so looking at another one loses nothing.
	const lastSelections = useRef(new Map<PlaylistSelectionKind, PlaylistSelection>())
	useEffect(() => {
		lastSelections.current.set(sel.kind, sel)
	}, [sel])

	useEffect(() => {
		if (playlistSelection === null) setPlaylistSelection(DEFAULT_PLAYLIST_SELECTION)
	}, [playlistSelection, setPlaylistSelection])

	function setKind(kind: PlaylistSelectionKind): void {
		if (sel.kind === kind) return
		setPlaylistSelection(lastSelections.current.get(kind) ?? startingSelection(kind, i18n.language))
	}

	const currentKind = sel.kind
	const subtitlesIncomplete = sel.kind === 'subtitles' && sel.languages.length === 0

	return (
		<div className="wizard-step wizard-step-column flex flex-col gap-4" data-testid="step-playlist-presets">
			<div className="pb-4">
				<Card className="gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-none ring-0 sm:p-5">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h2 className="m-0 text-title font-extrabold tracking-tight">{t('wizard.playlistPresets.heading')}</h2>
						<Badge variant="outline" className="rounded-full border-accent-border bg-accent px-2.5 py-0.5 text-caption font-bold text-selected-foreground tabular-nums">
							{t('wizard.playlistPresets.itemCount', {count: selectedPlaylistItemIds.length})}
						</Badge>
					</div>
					<p className="m-0 text-xs text-muted-foreground">{t('wizard.playlistPresets.subhead')}</p>

					<ToggleGroup
						value={[currentKind]}
						onValueChange={arr => {
							const next = SELECTION_KINDS.find(kind => kind === arr[0])
							if (next) setKind(next)
						}}
						spacing={1}
						className="grid w-full grid-cols-3 gap-1.5 rounded-xl border border-border bg-secondary p-1"
					>
						{SELECTION_KINDS.map(kind => {
							const Icon = KIND_ICONS[kind]
							return (
								<ToggleGroupItem
									key={kind}
									value={kind}
									data-testid={`playlist-type-${kind}`}
									className="h-9 flex-1 gap-2 rounded-lg border border-transparent font-bold text-muted-foreground hover:text-foreground data-pressed:border-accent-border data-pressed:bg-card data-pressed:text-selected-foreground data-pressed:shadow-xs"
								>
									<Icon className="size-4" aria-hidden />
									<span>{t(`playlistPresets.type.${kind}`)}</span>
								</ToggleGroupItem>
							)
						})}
					</ToggleGroup>

					{sel.kind === 'video' && <VideoPresetFields selection={sel} onChange={setPlaylistSelection} />}
					{sel.kind === 'audio' && <AudioPresetFields selection={sel} onChange={setPlaylistSelection} />}
					{sel.kind === 'subtitles' && <PlaylistSubtitlesPanel selection={sel} onChange={setPlaylistSelection} />}
				</Card>
			</div>

			<WizardStepFooterActions onBack={back} onContinue={advance} continueDisabled={subtitlesIncomplete} showSkipToSave skipToSaveDisabled={subtitlesIncomplete} />
		</div>
	)
}
