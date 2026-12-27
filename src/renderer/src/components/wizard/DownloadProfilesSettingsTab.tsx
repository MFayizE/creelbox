import {useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {useTranslation} from 'react-i18next'
import {Search, X} from 'lucide-react'
import {DEFAULTS} from '@shared/constants.js'
import {readProxyAddress} from '@shared/proxyAddress.js'
import {useAppStore} from '../../store/useAppStore.js'
import {subscribeSettingsSaved} from '../../store/settingsSavePulse.js'
import type {AdvancedSettingsTarget} from '../../store/types.js'
import {Button} from '../ui/button.js'
import {Input} from '../ui/input.js'
import {SettingsGroup, SettingsRow} from '../settings/SettingsGroup.js'
import {SETTINGS_NAV_GROUPS, SETTINGS_SECTIONS, settingsSectionPill, type SettingsSection} from '../settings/settingsSectionsMeta.js'
import {Field, FieldContent, FieldDescription, FieldError, FieldLabel} from '../ui/field.js'
import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from '../ui/input-group.js'
import {SettingSwitch} from '../shared/SettingSwitch.js'
import {useFieldDraft} from '../shared/useFieldDraft.js'
import {HotkeySettingsSection} from './HotkeySettingsSection.js'
import {PlaylistProbeLimitSelector} from './PlaylistProbeLimitSelector.js'
import {ExploreSettingsFields} from '../explore/ExploreSettingsPanel.js'
import {NetworkPacingSettings} from './NetworkPacingSettings.js'
import {AppBehaviorFields, ConcurrencyFields, FailureFields, FilenameTemplateSetting, HdrPreferenceField, LimitRateField, NativeAudioPreferenceField} from '../settings/DownloadSettingsFields.js'
import {CookiesSettingsFields} from './CookiesSettingsFields.js'
import {AboutActionsFields, AppearanceFields} from '../system/AppPreferencesPanel.js'

const ADVANCED_SETTINGS_TARGET_SECTION: Record<AdvancedSettingsTarget, SettingsSection> = {cookies: 'cookies', network: 'network', hotkey: 'behavior'}
const ADVANCED_SETTINGS_TARGET_TEST_IDS: Record<AdvancedSettingsTarget, string> = {cookies: 'cookies-source', network: 'network-pacing-section', hotkey: 'hotkey-section'}

export function DownloadProfilesSettingsTab({query: externalQuery, onQueryChange}: {query?: string; onQueryChange?: (value: string) => void}): ReactNode {
	const {t} = useTranslation()
	const scrollportRef = useRef<HTMLDivElement>(null)
	const searchInputRef = useRef<HTMLInputElement>(null)
	const {current, setCurrent} = useCurrentSection()
	useAdvancedSettingsAutoScroll()
	const [internalQuery, setInternalQuery] = useState('')
	const query = externalQuery ?? internalQuery
	const setQuery = useCallback(
		(next: string) => {
			if (externalQuery === undefined) setInternalQuery(next)
			onQueryChange?.(next)
		},
		[externalQuery, onQueryChange]
	)
	const searching = query.trim().length > 0
	const {matches, matchedSections} = useRowFilter(scrollportRef, query, current)

	// In a narrow window the sections are one scrolling row: bring the open one into view.
	const navRef = useRef<HTMLElement>(null)
	useEffect(() => {
		navRef.current?.querySelector('[aria-current]')?.scrollIntoView?.({block: 'nearest', inline: 'nearest'})
	}, [current])

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent): void {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
				if (!searchInputRef.current) return
				event.preventDefault()
				searchInputRef.current.focus()
			}
		}
		window.addEventListener('keydown', onKeyDown)
		return () => window.removeEventListener('keydown', onKeyDown)
	}, [])

	const goTo = useCallback(
		(value: SettingsSection) => {
			setCurrent(value)
			setQuery('')
		},
		[setCurrent, setQuery]
	)

	const {settings, uiTheme} = useAppStore(useShallow(state => ({settings: state.settings, uiTheme: state.uiTheme})))
	const appVersion = window.appVersion || '1.0.0'

	const onNavKeyDown = useCallback((event: ReactKeyboardEvent<HTMLElement>) => {
		const keys = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End']
		if (!keys.includes(event.key)) return
		const container = event.currentTarget.closest('[data-section-nav]')
		if (!container) return
		const buttons = [...container.querySelectorAll<HTMLElement>('[data-section-nav-item]:not([disabled])')]
		const at = buttons.indexOf(event.currentTarget)
		if (at === -1) return
		event.preventDefault()
		const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight'
		const to = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (at + (forward ? 1 : buttons.length - 1)) % buttons.length
		buttons[to]?.focus()
	}, [])

	return (
		<section className="console-two grid min-h-0 w-full flex-1" data-testid="profiles-settings-tab">
			<nav ref={navRef} aria-label={t('settings.nav.label')} data-section-nav="" className="console-nav flex min-h-0 flex-col gap-3.5 overflow-y-auto px-3 py-4" data-testid="settings-sections">
				<div className="flex h-[34px] items-center gap-1.5 rounded-deck-control border border-border-strong bg-background px-2.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
					<Search aria-hidden className="size-3.5 shrink-0 text-subtle-foreground" />
					<Input ref={searchInputRef} variant="bare" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('settings.search.placeholder')} aria-label={t('settings.search.placeholder')} className="text-deck-meta" data-testid="settings-search" />
					{query ? (
						<Button type="button" variant="ghost" size="icon-xs" aria-label={t('settings.search.clear')} onClick={() => setQuery('')} className="size-5 shrink-0 text-subtle-foreground" data-testid="settings-search-clear">
							<X aria-hidden className="size-3" />
						</Button>
					) : null}
				</div>

				<div className="console-nav-items flex flex-col gap-3" data-testid="settings-sections-list">
					{SETTINGS_NAV_GROUPS.map(group => (
						<div key={group.id} className="contents min-[900px]:flex min-[900px]:flex-col min-[900px]:gap-0.5">
							<span className="console-nav-group-label px-2.5 pb-0.5 pt-1 text-label font-extrabold tracking-wider text-subtle-foreground uppercase">{t(group.labelKey)}</span>
							{group.items.map(section => {
								const Icon = section.icon
								const isCurrent = !searching && section.value === current
								const pill = settingsSectionPill(section.value, {uiTheme, settings, appVersion, t})
								return (
									<Button
										key={section.value}
										type="button"
										variant="ghost"
										data-section-nav-item=""
										aria-current={isCurrent ? 'page' : undefined}
										onKeyDown={onNavKeyDown}
										onClick={() => goTo(section.value)}
										className="console-nav-item h-auto w-full justify-start gap-2 rounded-deck-control px-2.5 py-2 text-deck-action font-semibold text-muted-foreground"
										data-testid={`settings-sections-${section.value}`}
									>
										<Icon aria-hidden className="size-4 shrink-0" />
										<span data-section-label="" className="min-w-0 flex-1 truncate text-start">
											{t(section.labelKey)}
										</span>
										{pill ? <span className="settings-nav-pill ms-auto hidden max-w-28 truncate rounded-md px-1.5 py-0.5 text-label font-bold min-[900px]:inline">{pill}</span> : null}
									</Button>
								)
							})}
						</div>
					))}
				</div>
			</nav>

			<div className="flex min-h-0 flex-col">
				<div ref={scrollportRef} className="@container/settings min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-7" data-testid="settings-scrollport">
					<div className="mx-auto flex w-full max-w-[780px] flex-col gap-[18px]">
						{searching ? matches > 0 ? <SettingsHeading title={t('settings.search.resultsHeading', {query: query.trim()})} lede={t('settings.search.resultsCount', {count: matchedSections})} testId="settings-search-results-heading" /> : null : <SettingsSectionHeading section={current} />}
						{SETTINGS_SECTIONS.map(section => (
							<div key={section.value} hidden={!searching && section.value !== current} className="flex flex-col gap-4" data-settings-section={section.value}>
								{searching ? <SearchSectionLabel label={t(section.labelKey)} /> : null}
								<SettingsSectionBody section={section.value} />
							</div>
						))}
						{searching && matches === 0 ? (
							<div className="rounded-2xl border border-border bg-card px-6 py-10 text-center" data-testid="settings-search-empty">
								<p className="text-sm text-muted-foreground">{t('settings.search.empty', {query: query.trim()})}</p>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</section>
	)
}

// Track brief "Saved ✓" confirmation only after a confirmed save succeeds (M-283).
function useSavedPulse(): boolean {
	const [pulsing, setPulsing] = useState(false)
	useEffect(() => {
		let timer: number | undefined
		const unsubscribe = subscribeSettingsSaved(() => {
			setPulsing(true)
			if (timer !== undefined) window.clearTimeout(timer)
			timer = window.setTimeout(() => setPulsing(false), 1400)
		})
		return () => {
			unsubscribe()
			if (timer !== undefined) window.clearTimeout(timer)
		}
	}, [])
	return pulsing
}

function SearchSectionLabel({label}: {label: string}): ReactNode {
	return <h2 className="text-caption font-bold tracking-wider text-subtle-foreground uppercase">{label}</h2>
}

function SettingsHeading({title, lede, testId}: {title: string; lede: string; testId: string}): ReactNode {
	const {t} = useTranslation()
	const savedRecently = useSavedPulse()
	return (
		<header className="flex items-start justify-between gap-4" data-testid={testId}>
			<div className="flex min-w-0 flex-col gap-1">
				<h2 className="text-2xl font-extrabold tracking-tight wrap-anywhere">{title}</h2>
				<p className="text-deck-body text-muted-foreground">{lede}</p>
			</div>
			<span role="status" className="settings-saved-pill mt-1.5 shrink-0 rounded-full px-2 py-0.5 text-label font-bold" data-testid="settings-saved-badge">
				{t(savedRecently ? 'settings.savedFlash' : 'settings.autoSaved')}
			</span>
		</header>
	)
}

function SettingsSectionHeading({section}: {section: SettingsSection}): ReactNode {
	const {t} = useTranslation()
	return <SettingsHeading title={t(`settings.sections.${section}.title`)} lede={t(`settings.sections.${section}.lede`)} testId={`settings-heading-${section}`} />
}

function SettingsSectionBody({section}: {section: SettingsSection}): ReactNode {
	const {t} = useTranslation()
	const {settings, setFilenameTemplate} = useAppStore(useShallow(state => ({settings: state.settings, setFilenameTemplate: state.setFilenameTemplate})))
	const currentTemplate = settings?.common?.filenameTemplate ?? DEFAULTS.filenameTemplate

	switch (section) {
		case 'appearance':
			return (
				<SettingsGroup heading={t('settings.groups.appearance')} subtitle={t('settings.appearance.themeCycleSub')} testId="app-preferences-section">
					<AppearanceFields />
				</SettingsGroup>
			)
		case 'downloads':
			return (
				<>
					<SettingsGroup heading={t('settings.groups.atOnce')} testId="downloads-concurrency-group">
						<ConcurrencyFields />
					</SettingsGroup>
					<SettingsGroup heading={t('settings.groups.speed')} testId="downloads-speed-group">
						<LimitRateField />
					</SettingsGroup>
					<SettingsGroup heading={t('settings.groups.failures')} testId="downloads-failures-group">
						<FailureFields />
					</SettingsGroup>
				</>
			)
		case 'network':
			return (
				<>
					<SettingsGroup heading={t('settings.groups.connection')} testId="network-connection-group">
						<ProxyUrlField />
					</SettingsGroup>
					<SettingsGroup heading={t('settings.groups.pacing')} testId="network-pacing-group">
						<NetworkPacingSettings />
					</SettingsGroup>
				</>
			)
		case 'playlists':
			return (
				<SettingsGroup heading={t('settings.groups.playlists')} testId="playlists-group">
					<PlaylistProbeLimitRow />
				</SettingsGroup>
			)
		case 'cookies':
			return (
				<SettingsGroup heading={t('settings.groups.cookies')} testId="cookies-group">
					<CookiesSettingsFields />
				</SettingsGroup>
			)
		case 'profiles':
			return (
				<SettingsGroup heading={t('settings.groups.media')} testId="profiles-media-group">
					<NativeAudioPreferenceField />
					<HdrPreferenceField />
				</SettingsGroup>
			)
		case 'files':
			return (
				<SettingsGroup
					heading={t('settings.groups.files')}
					action={
						<Button type="button" variant="outline" size="xs" disabled={currentTemplate === DEFAULTS.filenameTemplate} onClick={() => void setFilenameTemplate(DEFAULTS.filenameTemplate)} data-testid="settings-files-reset-default">
							{t('settings.files.resetDefault')}
						</Button>
					}
					testId="files-group"
				>
					<FilenameTemplateSetting />
				</SettingsGroup>
			)
		case 'explore':
			return (
				<SettingsGroup heading={t('settings.groups.explore')} testId="explore-settings">
					<ExploreSettingsFields />
				</SettingsGroup>
			)
		case 'behavior':
			return (
				<>
					<SettingsGroup heading={t('settings.groups.whileRunning')} testId="behavior-settings-section">
						<ClipboardWatchRow />
						<AppBehaviorFields />
					</SettingsGroup>
					<SettingsGroup heading={t('settings.groups.shortcut')} testId="hotkey-section">
						<HotkeySettingsSection />
					</SettingsGroup>
				</>
			)
		case 'about':
			return <AboutActionsFields />
	}
}

// Search hides rows rather than re-listing them. Reading what is already on screen keeps copy in sync.
function useRowFilter(scrollportRef: {current: HTMLDivElement | null}, query: string, current: string): {matches: number; matchedSections: number} {
	const needle = useMemo(() => query.trim().toLowerCase(), [query])
	const [result, setResult] = useState({matches: 0, matchedSections: 0})

	useEffect(() => {
		const scrollport = scrollportRef.current
		if (!scrollport) return
		const rows = [...scrollport.querySelectorAll<HTMLElement>('.settings-group-rows > *')]
		const groups = [...scrollport.querySelectorAll<HTMLElement>('.settings-group')]
		const sections = [...scrollport.querySelectorAll<HTMLElement>('[data-settings-section]')]
		if (!needle) {
			for (const node of [...rows, ...groups, ...sections]) node.removeAttribute('data-filtered-out')
			setResult({matches: rows.length, matchedSections: sections.length})
			return
		}
		let found = 0
		for (const row of rows) {
			const hit = (row.textContent ?? '').toLowerCase().includes(needle)
			if (hit) found += 1
			row.toggleAttribute('data-filtered-out', !hit)
		}
		for (const group of groups) {
			const heading = (group.querySelector('h3')?.textContent ?? '').toLowerCase()
			const anyRow = group.querySelector('.settings-group-rows > *:not([data-filtered-out])')
			group.toggleAttribute('data-filtered-out', !anyRow && !heading.includes(needle))
		}
		let secCount = 0
		for (const sec of sections) {
			const visibleGroup = sec.querySelector('.settings-group:not([data-filtered-out])')
			const match = Boolean(visibleGroup)
			sec.toggleAttribute('data-filtered-out', !match)
			if (match) secCount += 1
		}
		setResult({matches: found, matchedSections: secCount})
	}, [needle, current, scrollportRef])

	return result
}

function useAdvancedSettingsAutoScroll(): void {
	const {advancedAutoOpen, advancedAutoTarget, setAdvancedAutoOpen, setSettingsSection} = useAppStore(useShallow(state => ({advancedAutoOpen: state.advancedAutoOpen, advancedAutoTarget: state.advancedAutoTarget, setAdvancedAutoOpen: state.setAdvancedAutoOpen, setSettingsSection: state.setSettingsSection})))
	const settled = useRef<AdvancedSettingsTarget | null>(null)

	useEffect(() => {
		if (advancedAutoOpen) {
			settled.current = advancedAutoTarget
			setSettingsSection(ADVANCED_SETTINGS_TARGET_SECTION[advancedAutoTarget])
			setAdvancedAutoOpen(false, advancedAutoTarget)
			return
		}
		const target = settled.current
		if (!target) return
		settled.current = null
		const element = document.querySelector(`[data-testid="${ADVANCED_SETTINGS_TARGET_TEST_IDS[target]}"]`)
		const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
		if (element instanceof HTMLElement) element.scrollIntoView?.({block: 'center', behavior: reduced ? 'auto' : 'smooth'})
	}, [advancedAutoOpen, advancedAutoTarget, setAdvancedAutoOpen, setSettingsSection])
}

function useCurrentSection(): {current: SettingsSection; setCurrent: (value: SettingsSection) => void} {
	const {section, setSettingsSection} = useAppStore(useShallow(state => ({section: state.settingsSection, setSettingsSection: state.setSettingsSection})))
	const current = SETTINGS_SECTIONS.some(candidate => candidate.value === section) ? (section as SettingsSection) : SETTINGS_SECTIONS[0].value
	return {current, setCurrent: setSettingsSection}
}

function ClipboardWatchRow(): ReactNode {
	const {t} = useTranslation()
	const {settings, setClipboardWatchEnabled} = useAppStore(useShallow(state => ({settings: state.settings, setClipboardWatchEnabled: state.setClipboardWatchEnabled})))
	return <SettingSwitch id="profiles-settings-clipboard" label={t('wizard.url.clipboard.toggle')} description={t('wizard.url.clipboard.toggleDescription')} checked={settings?.common?.clipboardWatchEnabled ?? false} onCheckedChange={checked => void setClipboardWatchEnabled(checked)} />
}

function PlaylistProbeLimitRow(): ReactNode {
	const {t} = useTranslation()
	return (
		<SettingsRow
			label={t('wizard.url.playlistProbeLimit.label')}
			description={t('wizard.url.playlistProbeLimit.description')}
			labelId="profiles-settings-playlist-probe-limit"
			testId="playlist-probe-limit-section"
			control={<PlaylistProbeLimitSelector testId="profiles-settings-playlist-probe-limit" className="w-40" showCurrent={false} />}
		/>
	)
}

function isUsableProxy(value: string): boolean {
	const address = value.trim()
	return !address || readProxyAddress(address) !== null
}

function ProxyUrlField(): ReactNode {
	const {t} = useTranslation()
	const {settings, setProxyUrl} = useAppStore(useShallow(state => ({settings: state.settings, setProxyUrl: state.setProxyUrl})))
	const stored = settings?.common?.proxyUrl ?? ''
	const field = useFieldDraft({stored, save: next => void setProxyUrl(next.trim()), accepts: isUsableProxy})
	const unusable = field.rejected || (field.value === stored && !isUsableProxy(stored))
	const errorId = 'profiles-settings-proxy-url-error'

	function clear(): void {
		field.discard()
		void setProxyUrl('')
	}

	return (
		<Field className="gap-1.5">
			<FieldContent className="gap-0.5">
				<FieldLabel htmlFor="profiles-settings-proxy-url">{t('wizard.url.proxy.label')}</FieldLabel>
				<FieldDescription>{t('wizard.url.proxy.description')}</FieldDescription>
			</FieldContent>
			<InputGroup className="h-9.5">
				<InputGroupInput
					id="profiles-settings-proxy-url"
					type="url"
					value={field.value}
					aria-invalid={unusable ? true : undefined}
					aria-describedby={unusable ? errorId : undefined}
					onChange={event => field.change(event.target.value)}
					onBlur={field.commit}
					onKeyDown={field.onKeyDown}
					placeholder={t('wizard.url.proxy.placeholder')}
					spellCheck={false}
					autoComplete="off"
					className="font-mono text-xs"
					data-testid="profiles-settings-proxy-url"
				/>
				<InputGroupAddon align="inline-end">
					{/* The field keeps the focus, so the text being cleared is not saved first. */}
					<InputGroupButton type="button" onMouseDown={event => event.preventDefault()} onClick={clear} disabled={!field.value} data-testid="profiles-settings-proxy-url-clear">
						{t('wizard.url.proxy.clear')}
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
			{unusable ? (
				<FieldError id={errorId} data-testid={errorId}>
					{t('wizard.url.proxy.invalid')}
				</FieldError>
			) : null}
		</Field>
	)
}
