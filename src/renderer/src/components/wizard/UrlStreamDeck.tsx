import {useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode} from 'react'
import type {TFunction} from 'i18next'
import {useTranslation} from 'react-i18next'
import {Check, ChevronDown, ClipboardPaste, Download, Link2, PenLine, Wand2, X} from 'lucide-react'
import {classifyPastedText} from '@shared/clipboardLinks.js'
import {classifyUrlIntent, videoListKind} from '@shared/urlIntent.js'
import type {DownloadProfile} from '@shared/types.js'
import {cn} from '@renderer/lib/utils.js'
import {cleanDeckPasteText, dropUrlFromBatchText} from '@renderer/lib/urlDeckHelpers.js'
import {notify} from '@renderer/lib/notify.js'
import {useProfileDisplayName} from '@renderer/lib/profileName.js'
import type {DownloadHomeView, DownloadInputType} from '../../store/downloadHomeView.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'
import {Textarea} from '../ui/textarea.js'
import {Popover, PopoverTrigger} from '../ui/popover.js'
import {Hint} from '../shared/Hint.js'
import {previewFilenameTemplate, renderFilenameTemplate, templateSite, type TemplateMetadata} from '@shared/filenameTemplate.js'
import {resolveFilenameTemplate} from '@shared/downloadProfiles.js'
import {buildBulkUrlPreview} from './bulkUrlPreview.js'
import {pinnedProfileOptions} from './pinnedProfiles.js'
import {profileSpecLabel} from './profileSpecLabel.js'
import {DeckAutoDownloadRow} from './DeckAutoDownloadRow.js'
import {DeckDestinationMenu} from './DeckDestinationMenu.js'
import {ClipboardRadar} from './ClipboardRadar.js'
import {DeckPullsTray} from './DeckPullsTray.js'
import {UrlBatchList} from './UrlBatchList.js'
import {UrlPeekCard} from './UrlPeekCard.js'
import {buildDownloadProfileActionModel} from './downloadProfileActions.js'
import {ProfilePickerMenu} from './ProfilePicker.js'
import {ProfileSummaryContent} from './ProfileSummaryContent.js'
import {DOWNLOAD_LIST_KEY, LIST_KIND_ICONS} from './listKindCopy.js'
import {PROFILE_ICONS} from './downloadProfileVisuals.js'
import {pickFolder} from '@renderer/lib/hostActions.js'
import {PathText} from '../shared/PathText.js'

// What the line under the heading says. With nothing pasted it is the deck's
// own subtitle; once there is a link it says what that link is and what the
// buttons below will do with it.
function deckGuidance({activeProfileName, hasInput, inputType, t}: {activeProfileName: string; hasInput: boolean; inputType: DownloadInputType | null; t: TFunction}): string {
	if (!hasInput) return t('wizard.url.deck.subtitle')
	if (inputType === 'Playlist URL' || inputType === 'Channel URL' || inputType === 'Search URL') return t('wizard.url.mascotCollection', {profileName: activeProfileName})
	if (inputType === 'Mixed URL') return t('wizard.url.mascotVideoInList')
	if (inputType === 'Single URL') return t('wizard.url.mascotSingle', {profileName: activeProfileName})
	return t('wizard.url.quickSingleOnly')
}

interface UrlStreamDeckProps {
	view: DownloadHomeView
	onEditProfile: (profile: DownloadProfile | null) => void
	onManageProfiles: () => void
	offeredLink: string | null
	onOfferedLink: (url: string | null) => void
	onOpenQueue: () => void
}

// One deck down the middle of the canvas: what you pasted, what will happen to
// it, and where it lands. A batch is the same deck with more lines in it, so
// there is no second screen and no dialog for it.
export function UrlStreamDeck({view, onEditProfile, onManageProfiles, offeredLink, onOfferedLink, onOpenQueue}: UrlStreamDeckProps): ReactNode {
	const {t} = useTranslation()
	const {activeProfile, activeProfileDestination, activeProfileDestinationDetailKey, hasInput, inputType, profilesPrefs, quickDownload, setActiveDownloadProfile, setWizardUrl, submitUrl, urlReady, wizardUrl} = view
	const bulkQuickDownload = useAppStore(state => state.bulkQuickDownload)
	const urlPeek = useAppStore(state => state.urlPeek)
	const peekUrl = useAppStore(state => state.peekUrl)
	const clearUrlPeek = useAppStore(state => state.clearUrlPeek)
	const startBulkUrls = useAppStore(state => state.startBulkUrls)
	const clearCompleted = useAppStore(state => state.clearCompleted)
	const autoDownload = useAppStore(state => state.settings?.common.clipboardAutoDownload ?? false)
	const setClipboardAutoDownload = useAppStore(state => state.setClipboardAutoDownload)
	const saveDownloadProfile = useAppStore(state => state.saveDownloadProfile)
	const nameOf = useProfileDisplayName()
	const model = buildDownloadProfileActionModel(profilesPrefs)
	const inputRef = useRef<HTMLTextAreaElement>(null)
	// Placing a batch takes a moment: a second press would submit it again.
	const [placingBatch, setPlacingBatch] = useState(false)

	const [menuOpen, setMenuOpen] = useState(false)
	const profileName = nameOf(activeProfile)

	// The deck writes to the same override the editor writes to, so a folder
	// picked here is the profile's folder everywhere, not a one-off for today.
	async function chooseDestination(): Promise<void> {
		const current = activeProfile.output.kind === 'fixed' ? activeProfile.output.dir : undefined
		const dir = await pickFolder(current)
		if (dir) await saveDownloadProfile({...activeProfile, output: {kind: 'fixed', dir}})
	}

	async function resetDestination(): Promise<void> {
		await saveDownloadProfile({...activeProfile, output: {kind: 'default'}})
	}

	// Where the deck morphs: one line is a link, more than one is a batch. The
	// text decides, so nothing has to be switched by hand.
	const deferredWizardUrl = useDeferredValue(wizardUrl)
	const preview = useMemo(() => buildBulkUrlPreview(deferredWizardUrl), [deferredWizardUrl])
	const lines = wizardUrl.split('\n').filter(line => line.trim().length > 0)
	// More than one link, however they were separated -- lines, commas, spaces.
	// The deck follows what was pasted, and the tabs can also ask for a shape:
	// Batch Paste opens the taller field before there is anything in it.
	const [batchAsked, setBatchAsked] = useState(false)
	const multiLinkDetected = lines.length > 1 || preview.accepted.length + preview.rejected.length > 1
	const batch = batchAsked || multiLinkDetected
	const listKind = batch ? null : videoListKind(wizardUrl.trim())
	const ready = batch ? preview.canConfirm && !placingBatch : urlReady

	// The field is as tall as what it holds, up to the cap its class sets: a
	// link long enough to wrap must show every line, and a batch must scroll
	// rather than push the deck's own controls off the screen. Measured after
	// each change, because a textarea does not grow on its own.
	// Cached cap per layout mode so typing never forces synchronous getComputedStyle reflows.
	const cachedMaxHeightRef = useRef<{batch: boolean; cap: number} | null>(null)
	useLayoutEffect(() => {
		const field = inputRef.current
		if (!field) return
		const frame = requestAnimationFrame(() => {
			if (!field.isConnected) return
			field.style.height = 'auto'
			if (!cachedMaxHeightRef.current || cachedMaxHeightRef.current.batch !== batch) {
				const parsedCap = Number.parseFloat(getComputedStyle(field).maxHeight)
				cachedMaxHeightRef.current = {batch, cap: Number.isFinite(parsedCap) ? parsedCap : Number.POSITIVE_INFINITY}
			}
			const cap = cachedMaxHeightRef.current.cap
			field.style.height = `${Number.isFinite(cap) ? Math.min(field.scrollHeight, cap) : field.scrollHeight}px`
		})
		return () => cancelAnimationFrame(frame)
	}, [wizardUrl, batch])

	useEffect(() => {
		// Only a link that is one video is looked at. A playlist, channel or
		// search is a question the deck answers with a badge, and probing it here
		// would enumerate a collection nobody asked for.
		if (batch || !urlReady || classifyUrlIntent(wizardUrl.trim()).kind === 'obvious-collection') {
			clearUrlPeek()
			return
		}
		peekUrl(wizardUrl.trim())
	}, [batch, clearUrlPeek, peekUrl, urlReady, wizardUrl])

	function clearUrl(): void {
		setBatchAsked(false)
		setWizardUrl('')
		inputRef.current?.focus()
	}

	async function pasteFromClipboard(): Promise<void> {
		let raw: string
		try {
			raw = await navigator.clipboard.readText()
		} catch (error) {
			console.warn('[clipboard] paste button could not read the clipboard', error)
			notify.clipboard(t('wizard.url.clipboard.readFailed'))
			return
		}
		const pasted = classifyPastedText(raw)
		if (pasted.kind === 'none') {
			notify.clipboard(t('wizard.url.clipboard.noLink'))
			return
		}
		setWizardUrl(pasted.kind === 'bulk' ? pasted.raw : pasted.url)
		inputRef.current?.focus()
	}

	function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
		// Enter sends; a batch is built with Shift+Enter, or pasted whole.
		if (event.key !== 'Enter' || event.shiftKey || !ready) return
		event.preventDefault()
		runQuick()
	}

	// Links pasted with tracking parameters (single or multi-line) are cleaned as they land.
	function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>): void {
		const pasted = event.clipboardData.getData('text')
		const cleaned = cleanDeckPasteText(pasted)
		if (cleaned === pasted) return
		event.preventDefault()
		const field = event.currentTarget
		const start = field.selectionStart ?? wizardUrl.length
		const end = field.selectionEnd ?? wizardUrl.length
		setWizardUrl(wizardUrl.slice(0, start) + cleaned + wizardUrl.slice(end))
	}

	// A link dropped from the batch leaves the field as well: the text is the
	// record of what will be pulled, so nothing lingers once it is gone.
	function removeFromBatch(url: string): void {
		setWizardUrl(dropUrlFromBatchText(wizardUrl, url))
	}

	function runQuick(): void {
		if (!ready) return
		if (urlPeek.status !== 'ready') clearUrlPeek()
		if (batch) {
			setPlacingBatch(true)
			void bulkQuickDownload(buildBulkUrlPreview(wizardUrl).acceptedUrls).finally(() => setPlacingBatch(false))
			return
		}
		void quickDownload({url: wizardUrl, entry: 'url-tab'})
	}

	// The one video out of a list it sits in, rather than the list.
	function runThisVideo(): void {
		if (!ready) return
		if (urlPeek.status !== 'ready') clearUrlPeek()
		void quickDownload({url: wizardUrl, entry: 'url-tab', playlistMode: 'video'})
	}

	function runInteractive(): void {
		if (!ready) return
		if (batch) {
			clearUrlPeek()
			startBulkUrls(buildBulkUrlPreview(wizardUrl).acceptedUrls)
			return
		}
		// A look that has not started is dropped rather than raced: once the
		// download is asked for, it owns the probe.
		if (urlPeek.status !== 'ready') clearUrlPeek()
		void submitUrl()
	}

	// The file this link would land as, once the link has been read: profile
	// override, else the global filename template setting, else the built-in default.
	const globalFilenameTemplate = useAppStore(state => state.settings?.common?.filenameTemplate)
	const activeTemplate = resolveFilenameTemplate(activeProfile, globalFilenameTemplate)
	const outputFilename = useMemo(() => {
		const probe = urlPeek.status === 'ready' ? urlPeek.video : null
		if (!probe) return null
		const meta: TemplateMetadata = {title: probe.title, id: probe.videoId ?? undefined, uploader: probe.uploader, uploadDate: probe.uploadDate, site: templateSite(probe.webpageUrl)}
		return renderFilenameTemplate(activeTemplate, meta, profileExtension(activeProfile))?.file ?? null
	}, [activeProfile, activeTemplate, urlPeek])
	const idleFilenameSample = useMemo(() => (outputFilename ? null : previewFilenameTemplate(activeTemplate, 'video')), [activeTemplate, outputFilename])

	const pinned = pinnedProfileOptions(profilesPrefs, model.options)

	const quickLabel = batch ? t('wizard.url.deck.batchPull', {count: preview.accepted.length}) : listKind ? t(DOWNLOAD_LIST_KEY[listKind]) : t('wizard.url.quickDownload')
	const QuickIcon = listKind ? LIST_KIND_ICONS[listKind] : Download

	return (
		<div className="@container flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-3.5 py-4 sm:px-7 sm:py-6" data-testid="url-stream-deck">
			<div className="my-auto flex w-full max-w-210 flex-col gap-[18px]" data-testid="deck-column">
				{/* A link copied elsewhere waits here until it is asked for. */}
				{offeredLink === null ? null : (
					<ClipboardRadar
						url={offeredLink}
						onUse={() => {
							setWizardUrl(offeredLink)
							onOfferedLink(null)
						}}
						onDismiss={() => onOfferedLink(null)}
					/>
				)}
				<header className="flex flex-col gap-4 px-1 py-0.5 @3xl:flex-row @3xl:items-end @3xl:justify-between" data-testid="profiles-heading">
					<div>
						<h1 className="text-deck-hero font-extrabold ">
							{t('wizard.url.deck.headingLead')} <span className="text-selected">{t('wizard.url.deck.headingAccent')}</span>
						</h1>
						<p className="mt-[5px] text-deck-body text-muted-foreground" data-testid="profiles-guidance">
							{deckGuidance({activeProfileName: profileName, hasInput, inputType, t})}
						</p>
					</div>
					<div className="inline-flex w-fit shrink-0 gap-[2px] rounded-deck-control border border-border bg-card p-[3px]" role="group" aria-label={t('wizard.url.deck.modeLabel')} data-testid="deck-modes">
						<Hint label={multiLinkDetected ? t('wizard.url.deck.smartDisabledHint') : undefined}>
							<ModeTab
								active={!batch}
								disabled={multiLinkDetected}
								label={t('wizard.url.deck.modeSmart')}
								onSelect={() => {
									if (!multiLinkDetected) setBatchAsked(false)
								}}
								testId="deck-mode-smart"
							/>
						</Hint>
						<ModeTab active={batch} label={t('wizard.url.deck.modeBatch')} onSelect={() => setBatchAsked(true)} testId="deck-mode-batch" />
					</div>
				</header>

				<div className="stream-deck-card overflow-hidden rounded-deck-card border border-border-strong bg-card transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50" data-testid="deck-composer">
					<div className="flex items-start gap-3 px-3.5 pb-3 pt-4 sm:px-[18px]">
						<span className="mt-px grid size-[38px] shrink-0 place-items-center rounded-deck-control bg-accent text-selected">
							<Link2 aria-hidden className="size-[18px]" />
						</span>
						<Textarea
							variant="bare"
							ref={inputRef}
							rows={batch ? 4 : 1}
							value={wizardUrl}
							onChange={event => setWizardUrl(event.target.value)}
							onKeyDown={handleKeyDown}
							onPaste={handlePaste}
							placeholder={batch ? t('wizard.url.deck.batchPlaceholder') : t('wizard.url.deck.placeholder')}
							spellCheck={false}
							aria-label={t('wizard.url.heading')}
							className="max-h-40 min-h-[38px] flex-1 py-[7px] text-deck-lead font-medium"
							data-testid="profiles-main-input"
						/>
						<span className="flex shrink-0 gap-1.5">
							{hasInput ? (
								<DeckIconButton label={t('wizard.url.clearAria')} onClick={clearUrl} testId="url-clear">
									<X aria-hidden />
								</DeckIconButton>
							) : (
								<DeckIconButton label={t('wizard.url.pasteLink')} onClick={() => void pasteFromClipboard()} testId="url-paste">
									<ClipboardPaste aria-hidden />
								</DeckIconButton>
							)}
						</span>
					</div>

					{batch ? <UrlBatchList preview={preview} onRemove={removeFromBatch} /> : <UrlPeekCard peek={urlPeek} profile={activeProfile} onPickTracks={runInteractive} />}

					<div className="flex flex-wrap items-center gap-3 border-t border-border bg-secondary px-3.5 py-3 sm:px-4 @3xl:flex-nowrap" data-testid="deck-dock">
						{/* Sized by what it holds until the row stops wrapping, so the buttons drop below it instead of over it. */}
						<div className="flex min-w-0 grow flex-wrap items-center gap-2 @3xl:flex-1 @3xl:flex-nowrap">
							<span className="flex shrink-0 items-center gap-2" data-testid="profiles-active-profile-card">
								<Popover open={menuOpen} onOpenChange={setMenuOpen}>
									<Hint
										label={
											<span className="flex flex-col gap-1.5" data-testid="profiles-active-profile-hint">
												<span className="text-label uppercase text-muted-foreground">{t('wizard.url.profile.activeLabel')}</span>
												<ProfileSummaryContent profile={activeProfile} />
											</span>
										}
										delay={600}
									>
										<PopoverTrigger
											render={
												<Button
													type="button"
													variant="ghost"
													className="inline-flex items-center gap-2 rounded-deck-control border border-border-strong bg-card px-[11px] py-[7px] text-deck-action font-bold transition-colors hover:border-primary"
													aria-label={`${t('wizard.url.profile.switchAria', {profileName})} ${profileSpecLabel(activeProfile, t)}`.trim()}
													data-testid="profiles-active-profile-trigger"
												>
													<ActiveProfileIcon profile={activeProfile} />
													<span className="max-w-44 shrink-0 truncate">{profileName}</span> <span className="hidden shrink-0 text-deck-micro font-medium text-subtle-foreground @xl:inline">{profileSpecLabel(activeProfile, t)}</span>
													<ChevronDown aria-hidden className="size-3.5 text-subtle-foreground" />
												</Button>
											}
										/>
									</Hint>
									<ProfilePickerMenu
										layout="grid"
										options={model.options}
										editProfile={activeProfile}
										onPickProfile={ref => {
											void setActiveDownloadProfile(ref)
											setMenuOpen(false)
										}}
										onEditProfile={onEditProfile}
										onNewProfile={() => onEditProfile(null)}
										onManageProfiles={onManageProfiles}
										onClose={() => setMenuOpen(false)}
										testIdPrefix="profiles"
									/>
								</Popover>
								<DeckIconButton label={t('wizard.url.profile.editActive')} onClick={() => onEditProfile(activeProfile)} testId="profiles-edit-active-profile">
									<PenLine aria-hidden />
								</DeckIconButton>
							</span>
							{activeProfileDestination.trim() ? <DeckDestinationMenu profile={activeProfile} destination={activeProfileDestination} detail={t(activeProfileDestinationDetailKey)} onPick={chooseDestination} onReset={resetDestination} /> : null}
						</div>
						<div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
							{listKind ? (
								<Hint label={t('wizard.url.thisVideoTooltip', {profileName})}>
									<Button
										type="button"
										variant="ghost"
										aria-disabled={!ready}
										onClick={runThisVideo}
										className={cn('inline-flex items-center gap-[7px] rounded-deck-control border border-border-strong bg-card px-3.5 py-[9px] text-deck-action font-semibold transition-colors', ready ? 'hover:border-primary' : 'cursor-default opacity-50')}
										data-testid="profiles-quick-download-video"
									>
										{t('wizard.url.thisVideo')}
									</Button>
								</Hint>
							) : null}
							<Hint label={t('wizard.url.fetchFormatsTooltip')}>
								<Button
									type="button"
									variant="ghost"
									aria-disabled={!ready}
									onClick={runInteractive}
									className={cn('inline-flex items-center gap-[7px] rounded-deck-control border border-border-strong bg-card px-3.5 py-[9px] text-deck-action font-semibold transition-colors', ready ? 'hover:border-primary' : 'cursor-default opacity-50')}
									data-testid="profiles-interactive-download"
								>
									<Wand2 aria-hidden className="size-4" />
									{listKind ? t('wizard.url.interactiveDownloadAsks') : t('wizard.url.interactiveDownload')}
								</Button>
							</Hint>
							<Hint label={t('wizard.url.quickDownloadTooltip', {profileName})}>
								<Button
									type="button"
									variant="ghost"
									aria-disabled={!ready}
									onClick={runQuick}
									className={cn('inline-flex items-center gap-[7px] rounded-deck-control bg-primary px-[18px] py-[9px] text-deck-action font-extrabold text-primary-foreground shadow-accent transition-transform', ready ? 'hover:-translate-y-px' : 'cursor-default opacity-50')}
									data-testid="profiles-quick-download"
									data-list-kind={listKind ?? undefined}
								>
									<QuickIcon aria-hidden className="size-4" />
									{quickLabel}
								</Button>
							</Hint>
						</div>
					</div>
				</div>

				<section className="flex flex-col gap-2.5" data-testid="deck-profile-strip-section">
					<div className="flex items-center justify-between px-1 text-deck-meta font-bold uppercase tracking-widest text-subtle-foreground">
						<span>{t('wizard.url.deck.quickProfiles')}</span>
						<Button type="button" variant="ghost" onClick={onManageProfiles} className="h-auto px-1 py-0.5 text-deck-meta font-bold uppercase tracking-widest transition-colors hover:text-foreground" data-testid="deck-all-profiles">
							{t('wizard.url.deck.allProfiles', {count: model.options.length})}
						</Button>
					</div>
					{/* Cards share out each row, so a fifth one never sits alone beside empty space. */}
					<div className="flex flex-wrap gap-2.5" data-testid="deck-profile-strip">
						{pinned.map(option => (
							<ProfileStripCard key={option.profile.id} profile={option.profile} current={option.current} name={nameOf(option.profile)} spec={profileSpecLabel(option.profile, t)} onPick={() => void setActiveDownloadProfile(option.ref)} />
						))}
					</div>
				</section>

				<DeckAutoDownloadRow enabled={autoDownload} profileName={profileName} onToggle={enabled => void setClipboardAutoDownload(enabled)} />

				<DeckPullsTray onClearCompleted={() => void clearCompleted()} onOpenQueue={onOpenQueue} />

				{/* What the next pull will produce, before it is asked for: the folder
				    the active profile resolves to, and the file that lands in it. */}
				<div className="flex flex-wrap items-center justify-between gap-3 rounded-deck-panel border border-dashed border-border-strong bg-card px-4 py-[11px] text-deck-meta" data-testid="deck-blueprint">
					<span className="flex min-w-0 flex-wrap items-center gap-2">
						<span className="text-deck-micro font-bold uppercase tracking-wider text-muted-foreground">{t('wizard.url.deck.output')}</span>
						<span className="truncate font-mono text-deck-meta text-muted-foreground">
							<PathText>{activeProfileDestination}</PathText>
						</span>
						{outputFilename ? (
							<span className="truncate rounded-md bg-accent px-2 py-0.5 font-mono text-deck-meta font-semibold text-selected" data-testid="deck-blueprint-file">
								{outputFilename}
							</span>
						) : idleFilenameSample ? (
							<span className="truncate font-mono text-deck-micro text-subtle-foreground" data-testid="deck-blueprint-sample">
								{idleFilenameSample}
							</span>
						) : null}
					</span>
				</div>
			</div>
		</div>
	)
}

function ActiveProfileIcon({profile}: {profile: DownloadProfile}): ReactNode {
	const Icon = PROFILE_ICONS[profile.icon]
	return <Icon aria-hidden className="size-4 shrink-0 text-selected" />
}

function ModeTab({active, disabled = false, label, onSelect, testId}: {active: boolean; disabled?: boolean; label: string; onSelect: () => void; testId: string}): ReactNode {
	// Both a reading and a control: it shows which shape the text already is,
	// and asks for the other one when clicked.
	return (
		<Button
			type="button"
			variant="ghost"
			size="sm"
			aria-pressed={active}
			aria-disabled={disabled || undefined}
			onClick={onSelect}
			className={cn('rounded-deck-inner px-3 py-1.5 text-deck-meta font-semibold transition-colors', active ? 'bg-popover text-selected' : 'text-muted-foreground', disabled && 'opacity-50')}
			data-testid={testId}
		>
			{label}
		</Button>
	)
}

function DeckIconButton({children, label, onClick, testId}: {children: ReactNode; label: string; onClick: () => void; testId: string}): ReactNode {
	return (
		<Hint label={label}>
			<Button type="button" variant="outline" size="icon" aria-label={label} onClick={onClick} className="size-[34px] rounded-deck-chip border-border bg-card text-muted-foreground [&_svg]:size-4" data-testid={testId}>
				{children}
			</Button>
		</Hint>
	)
}

// What a profile does, in the words the editor already uses for it: the codec
// pair for video, and for the other two what they fetch at all.
// What the file ends up as, as far as the profile fixes it: a profile that
// names a container says so, and one that leaves it to the site gets the
// site's own, which only the pull knows.
function profileExtension(profile: DownloadProfile): string | undefined {
	if (profile.media.kind === 'subtitles-only') return profile.subtitles.format
	// 'best' leaves the container to the site; m4a is what the pull lands as
	// often enough to name, and the file itself settles it either way.
	if (profile.media.kind === 'audio-only') return profile.media.audio.format === 'best' ? 'm4a' : profile.media.audio.format
	// 'auto' leaves the container to the site, so the name is shown without one.
	return profile.media.fileType === 'auto' ? undefined : profile.media.fileType
}

function ProfileStripCard({current, name, onPick, profile, spec}: {current: boolean; name: string; onPick: () => void; profile: DownloadProfile; spec: string}): ReactNode {
	const Icon = PROFILE_ICONS[profile.icon]
	return (
		<Button
			type="button"
			variant="ghost"
			size="card"
			aria-pressed={current}
			onClick={onPick}
			className={cn('relative max-w-1/2 min-w-0 grow basis-40 rounded-deck-tile border transition-all hover:-translate-y-px', current ? 'card-active-fill border-primary shadow-accent-soft' : 'border-border bg-card hover:border-border-strong')}
			data-testid={`deck-profile-${profile.id}`}
		>
			<span className="flex items-center justify-between">
				<span className={cn('grid size-[30px] place-items-center rounded-lg [&_svg]:size-4', current ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground')}>
					<Icon aria-hidden />
				</span>
				{current ? <Check aria-hidden className="size-4 text-selected" /> : null}
			</span>
			<span className="flex flex-col gap-0.5">
				<span className="truncate text-deck-action font-bold ">{name}</span>
				<span className="truncate text-deck-micro text-muted-foreground">{spec}</span>
			</span>
		</Button>
	)
}
