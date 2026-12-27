import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {ListVideo, Loader2} from 'lucide-react'
import {compactSize} from '@shared/format.js'
import type {AudioSelection, DownloadProfile, NativeAudioPreference} from '@shared/types.js'
import {profileFormatLabel} from '@shared/profileFormatLabel.js'
import {formatDuration} from '@renderer/lib/formatDuration.js'
import {DEFAULTS} from '@shared/constants.js'
import {resolveProfileSelection} from '@shared/profileSelection.js'
import {templateSite} from '@shared/filenameTemplate.js'
import {Button} from '../ui/button.js'
import {resolveAppHdr} from '@renderer/lib/displayHdr.js'
import type {ResolvedHdr} from '@shared/hdrSetting.js'
import type {UrlPeek} from '../../store/types.js'
import {useAppStore} from '../../store/useAppStore.js'

// What this profile would actually take off the page, added up. Only the
// streams the pick names count, and only while every one of them reports a
// size: a part-known total would read as the whole download.
// The stream an audio pick reads from, when it names one: a conversion knows
// its source, an extraction may name the combined file it pulls from.
function audioFormatId(selection: AudioSelection): string | null {
	if (selection.kind === 'native') return selection.formatId
	if (selection.kind === 'extract') return selection.formatId ?? null
	if (selection.kind === 'convert-lossless' || selection.kind === 'convert-lossy') return selection.sourceFormatId ?? null
	return null
}

function pickedSize(peek: UrlPeek, profile: DownloadProfile, nativeAudioPreference: NativeAudioPreference, hdrPreference: ResolvedHdr): number | null {
	const probe = peek.video
	if (!probe?.formatSelection) return null
	const {media} = resolveProfileSelection({profile, formats: probe.formats, selection: probe.formatSelection, subtitles: probe.subtitles, automaticCaptions: probe.automaticCaptions, isAudioOnlySource: probe.isAudioOnlySource, nativeAudioPreference, hdrPreference})
	const wanted = [media.videoFormatId, audioFormatId(media.audioSelection)].filter((id): id is string => Boolean(id))
	if (wanted.length === 0) return null
	let total = 0
	for (const id of wanted) {
		const size = probe.formats.find(format => format.formatId === id)?.filesize
		if (typeof size !== 'number') return null
		total += size
	}
	return total > 0 ? total : null
}

// What the link turned out to be, under the field it was pasted into: the
// picture, the name, who made it, and what this profile will take from it.
// The buttons below never wait on this -- it says what the link is, it does
// not decide what happens to it.
export function UrlPeekCard({peek, profile, onPickTracks}: {peek: UrlPeek; profile: DownloadProfile; onPickTracks: () => void}): ReactNode {
	const {i18n, t} = useTranslation()
	const nativeAudioPreference = useAppStore(state => state.settings?.common?.nativeAudioPreference ?? DEFAULTS.nativeAudioPreference)
	// Selected raw and resolved here: a selector that builds a value returns a
	// fresh one every read, which zustand sees as a change on every render.
	const hdrSetting = useAppStore(state => state.settings?.common?.hdrPreference)
	const hdrPreference = resolveAppHdr(hdrSetting)
	if (peek.status === 'idle') return null

	if (peek.status !== 'ready') {
		return (
			<div role="status" className="flex items-center gap-2.5 border-t border-border px-[18px] py-3 text-deck-meta text-muted-foreground" data-testid="deck-peek">
				{peek.status === 'loading' ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
				{t(peek.status === 'loading' ? 'wizard.url.deck.peekLooking' : 'wizard.url.deck.peekFailed')}
			</div>
		)
	}

	const willPull = profileFormatLabel(profile, t, i18n.language)
	const sizeBytes = pickedSize(peek, profile, nativeAudioPreference, hdrPreference)
	const site = templateSite(peek.url)
	return (
		<div className="border-t border-border px-3.5 py-3 sm:px-[18px]" data-testid="deck-peek">
			<div className="flex flex-wrap items-center gap-3 rounded-deck-panel border border-border bg-secondary p-2.5 sm:flex-nowrap">
				<span className="relative grid h-[52px] w-[92px] shrink-0 place-items-center overflow-hidden rounded-deck-chip bg-popover">
					{peek.thumbnail ? <img src={peek.thumbnail} alt="" referrerPolicy="no-referrer" className="size-full object-cover" data-testid="deck-peek-thumb" /> : <ListVideo aria-hidden className="size-5 text-subtle-foreground" />}
					{site ? (
						<span className="thumb-chip absolute start-1 top-1 rounded px-1 text-deck-micro font-bold uppercase tracking-wide" data-testid="deck-peek-site">
							{site}
						</span>
					) : null}
					{peek.durationSeconds === null ? null : <span className="thumb-chip absolute bottom-1 end-1 rounded px-1 font-mono text-deck-micro font-semibold">{formatDuration(peek.durationSeconds)}</span>}
				</span>
				<span className="flex min-w-44 flex-1 flex-col gap-1">
					<span className="outside-text truncate text-deck-body font-bold leading-tight" data-testid="deck-peek-title">
						{peek.title}
					</span>
					<span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-deck-micro text-muted-foreground">
						{peek.uploader ? <span className="outside-text truncate">{peek.uploader}</span> : null}
						{peek.entryCount === null ? null : <span>{t('wizard.url.deck.peekEntries', {count: peek.entryCount})}</span>}
						<span className="rounded-md bg-accent px-2 py-0.5 font-semibold text-selected" data-testid="deck-peek-will-pull">
							{t('wizard.url.deck.peekWillPull', {what: willPull})}
						</span>
						{sizeBytes === null ? null : <span data-testid="deck-peek-size">{t('wizard.url.deck.peekSizeApprox', {size: compactSize(sizeBytes, i18n.language)})}</span>}
					</span>
				</span>
				<Button type="button" variant="ghost" onClick={onPickTracks} className="ms-auto shrink-0 rounded-deck-control border border-border-strong bg-card px-3.5 py-2 text-deck-meta font-semibold transition-colors hover:border-primary" data-testid="deck-peek-pick">
					{t('wizard.url.deck.peekPickTracks')}
				</Button>
			</div>
		</div>
	)
}
