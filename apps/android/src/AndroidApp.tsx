import {useCallback, useEffect, useMemo, useRef, useState, type ReactNode} from 'react'
import {App as CapacitorApp} from '@capacitor/app'
import {AlertCircle, Check, Compass, FolderOpen, Inbox, Link2, ListVideo, Loader2, Moon, Play, Plus, RotateCcw, Search, Settings, Sun, Users, Zap} from 'lucide-react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {SourceItem} from '@shared/sourceItem.js'
import type {ExploreTabsState, ExploreViewState, LocalizedError, ProbeResult, QueueItem} from '@shared/types.js'
import {registerAndroidBackHandler, runBackChain} from './bridge/androidBackButton.js'
import {CreelboxEngine, readAndroidClipboard} from './bridge/androidEnginePlugin.js'
import {CreelboxExplore, shouldAcceptDetectedLinks, type DetectedExploreLink} from './bridge/androidExplorePlugin.js'
import {triggerLightHaptic} from './bridge/capacitorRuntime.js'
import {deleteCookieFile} from './bridge/downloadRequest.js'
import {findEngineUpdateDaily} from './bridge/engineUpdate.js'
import {classifyEngineError, messageOf} from './bridge/errorClassification.js'
import {withWaitingLink} from './bridge/incomingLinks.js'
import {folderLabel, setWifiOnly} from './bridge/savePreferences.js'
import {buildQueueItemForUrl, createUuid} from './ui/androidQueueBuilders.js'
import {ACTIVE_PROFILE_KEY, applyThemeToDocument, LAST_CLIPBOARD_KEY, ONBOARDED_KEY, PINNED_PROFILES_KEY, PREFS_STORAGE_KEY, PROFILES_STORAGE_KEY, readStoredPrefs, readStoredProfiles, readStoredText, readStoredTheme, RES_TO_TIER, storeText, THEME_STORAGE_KEY, type ThemeMode} from './ui/androidStorage.js'
import {BottomSheet} from './ui/BottomSheet.js'
import {CreelboxMark} from './ui/CreelboxMark.js'
import {DownloadsScreen} from './ui/DownloadsScreen.js'
import {probeFailure} from './ui/errorGuidance.js'
import {ErrorNotice} from './ui/ErrorNotice.js'
import {ExploreScreen} from './ui/ExploreScreen.js'
import {ExploreTabsSheet} from './ui/ExploreTabsSheet.js'
import {codecName} from './ui/formatName.js'
import {InteractiveSheet, type InteractiveQueueSelection} from './ui/InteractiveSheet.js'
import {formatPlaylistTruncationNotice, isLikelyPlaylistUrl, isMixedVideoAndPlaylistUrl, isPurePlaylistUrl, remainingUrlText, stripPlaylistParam} from './ui/playlistUtils.js'
import {ProfilesScreen} from './ui/ProfilesScreen.js'
import {newestFirst, withAddedRows} from './ui/queueRows.js'
import {statusLabel} from './ui/queueStatus.js'
import {ProfileIcon, PullScreen, type AndroidProfileSummary} from './ui/PullScreen.js'
import {SettingsScreen, type AndroidPrefsState, type SettingsSection} from './ui/SettingsScreen.js'

type AndroidTab = 'pull' | 'explore' | 'downloads' | 'profiles'

interface ConfirmDialogState {
	title: string
	message: string
	cancelLabel: string
	confirmLabel: string
	onConfirm: () => void
}

interface ProfileDraft {
	id: string
	isNew: boolean
	name: string
	opt: 'best' | 'tv'
	res: string
	tier: string
	icon: AndroidProfileSummary['icon']
}

export function AndroidApp(): ReactNode {
	const [tab, setTab] = useState<AndroidTab>('pull')
	const [themeMode, setThemeMode] = useState<ThemeMode>(readStoredTheme)
	const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() => applyThemeToDocument(readStoredTheme()))
	const [settingsOpen, setSettingsOpen] = useState(false)
	const [settingsInitialSection, setSettingsInitialSection] = useState<SettingsSection>(null)
	const [searchOpen, setSearchOpen] = useState(false)
	const [urlText, setUrlText] = useState('')
	const urlTextRef = useRef(urlText)
	urlTextRef.current = urlText
	const lastAutoClipboardRef = useRef<string>(readStoredText(LAST_CLIPBOARD_KEY))
	const [queueItems, setQueueItems] = useState<QueueItem[]>([])
	const [saveFolderLabel, setSaveFolderLabel] = useState('Downloads/Creelbox')
	const [cookiesFilePath, setCookiesFilePath] = useState<string | null>(null)
	const [ytDlpVersion, setYtDlpVersion] = useState('loading…')
	const [isOffline, setIsOffline] = useState(() => document.documentElement.dataset.networkOffline === 'true')
	const [prefs, setPrefs] = useState<AndroidPrefsState>(readStoredPrefs)
	const [profiles, setProfiles] = useState<AndroidProfileSummary[]>(readStoredProfiles)
	const [splashPhase, setSplashPhase] = useState<'boot' | 'engine' | 'done' | 'hidden'>('boot')
	const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
		try {
			return window.localStorage.getItem(ONBOARDED_KEY) !== 'true'
		} catch {
			return false
		}
	})
	const [notifGranted, setNotifGranted] = useState(false)

	const [activeProfileId, setActiveProfileId] = useState<string>(() => {
		try {
			return window.localStorage.getItem(ACTIVE_PROFILE_KEY) ?? '1080p'
		} catch {
			return '1080p'
		}
	})
	const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
		try {
			const raw = window.localStorage.getItem(PINNED_PROFILES_KEY)
			if (raw) {
				const parsed: unknown = JSON.parse(raw)
				if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string')
			}
		} catch {
			// ignore
		}
		return ['1080p', 'best', '720p', 'audio']
	})

	// Explore native state + live DOM sniffer
	const [exploreState, setExploreState] = useState<ExploreViewState>({url: '', title: '', canGoBack: false, canGoForward: false, loading: false, signedIn: false, error: null, adBlock: 'on', adBlockCount: 0})
	const [exploreTabs, setExploreTabs] = useState<ExploreTabsState>({tabs: [{id: 'tab-1', title: 'New page', url: '', atHome: true, muted: false}], activeTabId: 'tab-1'})
	const activeTabIdRef = useRef(exploreTabs.activeTabId)
	activeTabIdRef.current = exploreTabs.activeTabId
	const [detectedLinks, setDetectedLinks] = useState<DetectedExploreLink[]>([])

	// Bottom sheets & modals
	const [profilePickerOpen, setProfilePickerOpen] = useState(false)
	const [profileDraft, setProfileDraft] = useState<ProfileDraft | null>(null)
	const [profileDraftErr, setProfileDraftErr] = useState('')
	const [exploreTabsOpen, setExploreTabsOpen] = useState(false)
	const [sniffSheetOpen, setSniffSheetOpen] = useState(false)
	const [selectedQueueItemId, setSelectedQueueItemId] = useState<string | null>(null)
	const [queueDetailTab, setQueueDetailTab] = useState<'overview' | 'files' | 'logs'>('overview')
	const [jobLogs, setJobLogs] = useState<string[]>([])
	const [interactiveUrl, setInteractiveUrl] = useState<string | null>(null)
	const [interactiveInitialProbe, setInteractiveInitialProbe] = useState<ProbeResult | null>(null)
	const [sharedProbe, setSharedProbe] = useState<ProbeResult | null>(null)
	const [sharedProbeLoading, setSharedProbeLoading] = useState(false)
	const [sharedProbeError, setSharedProbeError] = useState<LocalizedError | null>(null)
	const [sharedProbeTick, setSharedProbeTick] = useState(0)
	// A Quick Pull that stopped at a playlist it could not read.
	const [pullFailure, setPullFailure] = useState<{url: string; error: LocalizedError; retry: () => void} | null>(null)
	// The playlist that Quick Pull is reading, one at a time: a second press would queue everything twice.
	const [readingPlaylist, setReadingPlaylist] = useState(false)
	const playlistReadRef = useRef<string | null>(null)
	// Links from other apps. Each is asked about, one after the other, and not over something the user is still busy with.
	const [sharedLinks, setSharedLinks] = useState<readonly string[]>([])
	const sharedUrlSheet = interactiveUrl === null && pullFailure === null && !readingPlaylist ? (sharedLinks[0] ?? null) : null
	const askAboutLink = useCallback((url: string) => setSharedLinks(waiting => withWaitingLink(waiting, url)), [])
	const answerSharedLink = useCallback(() => setSharedLinks(waiting => waiting.slice(1)), [])
	const [sharedScope, setSharedScope] = useState<'playlist' | 'video'>('playlist')
	const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
	const [toastState, setToastState] = useState<{msg: string; undo?: () => void; persistent?: boolean} | null>(null)
	const toastTimerRef = useRef<number | null>(null)
	const warningUntilRef = useRef(0)

	const showToast = useCallback((msg: string, undo?: () => void) => {
		// A warning keeps its place: only an Undo, which has no second chance, takes it.
		if (!undo && Date.now() < warningUntilRef.current) return
		setToastState({msg, undo, persistent: false})
		if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
		toastTimerRef.current = window.setTimeout(() => setToastState(null), undo ? 5000 : 2600)
	}, [])
	const showWarning = useCallback((msg: string) => {
		warningUntilRef.current = Date.now() + 8000
		if (toastTimerRef.current !== null) {
			window.clearTimeout(toastTimerRef.current)
			toastTimerRef.current = null
		}
		setToastState({msg, persistent: true})
	}, [])

	const handleToggleAdBlock = useCallback(
		(enabled: boolean) => {
			void CreelboxExplore.setAdBlock({enabled}).then(() => showToast(enabled ? 'Ad blocker on' : 'Ad blocker paused'))
		},
		[showToast]
	)

	const persistProfiles = useCallback((next: AndroidProfileSummary[]) => {
		setProfiles(next)
		try {
			window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(next))
		} catch {
			// ignore
		}
	}, [])

	const updatePrefs = useCallback((patch: Partial<AndroidPrefsState>) => {
		setPrefs(prev => {
			const next = {...prev, ...patch}
			try {
				const {wifiOnly, ...stored} = next
				window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(stored))
				setWifiOnly(wifiOnly)
			} catch {
				// ignore
			}
			return next
		})
	}, [])

	const activeProfile = useMemo(() => profiles.find(p => p.id === activeProfileId) ?? profiles[0], [profiles, activeProfileId])
	const quickProfiles = useMemo(() => pinnedIds.map(id => profiles.find(p => p.id === id && !p.hidden)).filter((p): p is AndroidProfileSummary => p !== undefined), [profiles, pinnedIds])
	const selectedQueueItem = useMemo(() => (selectedQueueItemId ? (queueItems.find(q => q.id === selectedQueueItemId) ?? null) : null), [queueItems, selectedQueueItemId])

	const handleThemeChange = useCallback((mode: ThemeMode) => {
		setThemeMode(mode)
		try {
			window.localStorage.setItem(THEME_STORAGE_KEY, mode)
		} catch {
			// ignore
		}
		setResolvedTheme(applyThemeToDocument(mode))
	}, [])

	const handleSelectProfile = useCallback((id: string) => {
		setActiveProfileId(id)
		try {
			window.localStorage.setItem(ACTIVE_PROFILE_KEY, id)
		} catch {
			// ignore
		}
		void triggerLightHaptic()
	}, [])

	const handleTogglePin = useCallback(
		(id: string) => {
			setPinnedIds(prev => {
				const removing = prev.includes(id)
				const next = removing ? prev.filter(x => x !== id) : prev.length < 5 ? [...prev, id] : [...prev.slice(0, 4), id]
				try {
					window.localStorage.setItem(PINNED_PROFILES_KEY, JSON.stringify(next))
				} catch {
					// ignore
				}
				if (removing) {
					showToast('Unpinned from Pull', () => {
						setPinnedIds(prev)
						try {
							window.localStorage.setItem(PINNED_PROFILES_KEY, JSON.stringify(prev))
						} catch {
							// ignore
						}
					})
				}
				return next
			})
		},
		[showToast]
	)

	const handleToggleHidden = useCallback(
		(id: string) => {
			const next = profiles.map(p => (p.id === id ? {...p, hidden: !p.hidden} : p))
			persistProfiles(next)
			if (next.find(p => p.id === id)?.hidden) {
				setPinnedIds(prev => prev.filter(x => x !== id))
			}
		},
		[profiles, persistProfiles]
	)

	const openNewProfileSheet = useCallback(() => {
		setProfileDraftErr('')
		setProfileDraft({id: `custom-${Date.now()}`, isNew: true, name: 'Mobile 1080p', opt: 'tv', res: 'Up to 1080p', tier: '1080', icon: 'sliders'})
	}, [])

	const openEditProfileSheet = useCallback((p: AndroidProfileSummary) => {
		setProfileDraftErr('')
		setProfileDraft({id: p.id, isNew: false, name: p.name, opt: p.opt, res: p.res, tier: p.tier, icon: p.icon})
	}, [])

	const saveProfileDraft = useCallback(() => {
		if (!profileDraft) return
		const cleanName = profileDraft.name.trim()
		if (!cleanName) {
			setProfileDraftErr('Give this profile a name before saving.')
			return
		}
		const tier = RES_TO_TIER[profileDraft.res] ?? profileDraft.tier
		const isAudio = tier === 'audio'
		const updated: AndroidProfileSummary = {id: profileDraft.id, name: cleanName, opt: profileDraft.opt, res: profileDraft.res, tier, codec: isAudio ? 'M4A · Opus' : codecName(profileDraft.opt), subfolder: cleanName, icon: isAudio ? 'audio' : profileDraft.icon}
		const exists = profiles.some(p => p.id === updated.id)
		const next = exists ? profiles.map(p => (p.id === updated.id ? {...p, ...updated} : p)) : [updated, ...profiles]
		persistProfiles(next)
		setProfileDraft(null)
		showToast(`Saved "${cleanName}"`)
	}, [profileDraft, profiles, persistProfiles, showToast])

	const stopReadingPlaylist = useCallback(() => {
		const ownerKey = playlistReadRef.current
		if (ownerKey === null) return
		playlistReadRef.current = null
		setReadingPlaylist(false)
		void window.appApi.downloads.probeCancelOwned(ownerKey)
	}, [])

	const enqueueUrls = useCallback(
		async (
			urls: string[],
			override?: {
				tier?: string
				audioOnly?: boolean
				opt?: 'best' | 'tv'
				subtitleLangs?: string[]
				title?: string
				switchToDownloads?: boolean
				singleVideoOnly?: boolean
				entries?: Array<{url: string; title: string; thumbnail: string; playlistTitle?: string; playlistIndex?: number; playlistCount?: number; sourceItem?: SourceItem}>
			}
		) => {
			if (urls.length === 0 && (!override?.entries || override.entries.length === 0)) return
			// One time for all rows of a pull: the list is ordered by it.
			const timeOfPull = (): string => new Date().toISOString()

			// Pre-resolved entries (from Interactive playlist picker or Share Sheet)
			if (override?.entries && override.entries.length > 0) {
				const addedAt = timeOfPull()
				const items = override.entries.map(e =>
					buildQueueItemForUrl(e.url, activeProfile, saveFolderLabel, {
						addedAt,
						tier: override.tier,
						audioOnly: override.audioOnly,
						opt: override.opt,
						subtitleLangs: override.subtitleLangs,
						title: e.title,
						thumbnail: e.thumbnail,
						playlistTitle: e.playlistTitle,
						playlistIndex: e.playlistIndex,
						playlistCount: e.playlistCount,
						sourceItem: e.sourceItem
					})
				)
				const res = await window.appApi.queue.cmd.add(items)
				if (res.ok) {
					showToast(items.length > 1 ? `Queued ${items.length} videos` : `Pulling with ${activeProfile.name}`)
					setUrlText(remainingUrlText(urlTextRef.current, urls))
					if (override.switchToDownloads !== false) setTab('downloads')
					void triggerLightHaptic()
				} else {
					showToast(res.error.message)
				}
				return
			}

			// Single mixed video+playlist URL (e.g. watch?v=...&list=PL...) on Quick Pull: ask user via Share/Choice sheet
			if (!override?.singleVideoOnly && urls.length === 1 && isMixedVideoAndPlaylistUrl(urls[0])) {
				askAboutLink(urls[0])
				return
			}

			const isPlaylistToRead = (url: string): boolean => !override?.singleVideoOnly && isPurePlaylistUrl(url)
			const ownerKey = `pull-${createUuid()}`
			if (urls.some(isPlaylistToRead)) {
				if (playlistReadRef.current !== null) {
					showToast('Creelbox is still reading another playlist')
					return
				}
				playlistReadRef.current = ownerKey
				setReadingPlaylist(true)
				if (override?.switchToDownloads === false) showToast('Reading the playlist…')
			}

			// Auto-expand pure playlist URLs into individual video queue items
			const addedAt = timeOfPull()
			const items: QueueItem[] = []
			const failedUrls: string[] = []
			let firstFailure: {url: string; error: LocalizedError} | null = null
			for (const rawUrl of urls) {
				if (isPlaylistToRead(rawUrl)) {
					const probeRes = await window.appApi.downloads.probe({url: rawUrl, playlistMode: 'playlist', ownerKey})
					// Stopped by the user: nothing is queued, and the links stay in the field.
					if (playlistReadRef.current !== ownerKey) return
					if (probeRes.ok && probeRes.data.kind === 'playlist' && probeRes.data.entries.length > 0) {
						const pl = probeRes.data
						for (let i = 0; i < pl.entries.length; i += 1) {
							const entry = pl.entries[i]
							items.push(
								buildQueueItemForUrl(entry.url, activeProfile, saveFolderLabel, {
									addedAt,
									tier: override?.tier,
									audioOnly: override?.audioOnly,
									opt: override?.opt,
									subtitleLangs: override?.subtitleLangs,
									title: entry.title,
									thumbnail: entry.thumbnail,
									playlistTitle: pl.playlistTitle,
									playlistIndex: entry.playlistIndex ?? i + 1,
									playlistCount: pl.entries.length,
									sourceItem: entry.sourceItem
								})
							)
						}
						continue
					}
					if (!probeRes.ok) {
						const error = probeFailure(probeRes.error)
						if (error) {
							failedUrls.push(rawUrl)
							firstFailure ??= {url: rawUrl, error}
						}
						continue
					}
				}
				const effectiveUrl = override?.singleVideoOnly && isMixedVideoAndPlaylistUrl(rawUrl) ? stripPlaylistParam(rawUrl) : rawUrl
				items.push(buildQueueItemForUrl(effectiveUrl, activeProfile, saveFolderLabel, {...override, addedAt}))
			}
			if (playlistReadRef.current === ownerKey) {
				playlistReadRef.current = null
				setReadingPlaylist(false)
			}

			if (items.length === 0) {
				if (firstFailure) {
					setToastState(null)
					setPullFailure({url: firstFailure.url, error: firstFailure.error, retry: () => void enqueueUrls(failedUrls, override)})
				}
				return
			}
			const res = await window.appApi.queue.cmd.add(items)
			if (res.ok) {
				const consumed = urls.filter(u => !failedUrls.includes(u))
				showToast(failedUrls.length > 0 ? `Queued ${items.length}; ${failedUrls.length} failed` : items.length > 1 ? `Queued ${items.length} downloads` : `Pulling with ${activeProfile.name}`)
				setUrlText(failedUrls.length > 0 ? failedUrls.join('\n') : remainingUrlText(urlTextRef.current, consumed))
				if (firstFailure) setPullFailure({url: firstFailure.url, error: firstFailure.error, retry: () => void enqueueUrls(failedUrls, override)})
				else if (override?.switchToDownloads !== false) setTab('downloads')
				void triggerLightHaptic()
			} else {
				showToast(res.error.message)
			}
		},
		[activeProfile, saveFolderLabel, showToast, askAboutLink]
	)
	// For what listens from the start of the app to its end: another profile must not start all of it again.
	const enqueueUrlsRef = useRef(enqueueUrls)
	enqueueUrlsRef.current = enqueueUrls

	// Background probe whenever Share Sheet opens for a playlist or mixed link
	useEffect(() => {
		setSharedProbeError(null)
		if (!sharedUrlSheet) {
			setSharedProbe(null)
			setSharedProbeLoading(false)
			return
		}
		const likelyPl = isLikelyPlaylistUrl(sharedUrlSheet)
		setSharedScope(likelyPl ? 'playlist' : 'video')
		if (!likelyPl) {
			setSharedProbe(null)
			setSharedProbeLoading(false)
			return
		}
		let cancelled = false
		const ownerKey = `share-${Date.now()}`
		setSharedProbeLoading(true)
		setSharedProbe(null)
		void window.appApi.downloads
			.probe({url: sharedUrlSheet, playlistMode: 'playlist', ownerKey})
			.then(res => {
				if (cancelled) return
				setSharedProbeLoading(false)
				if (res.ok) setSharedProbe(res.data)
				else setSharedProbeError(probeFailure(res.error))
			})
			.catch((error: unknown) => {
				if (cancelled) return
				setSharedProbeLoading(false)
				setSharedProbeError(classifyEngineError(messageOf(error)))
			})
		return () => {
			cancelled = true
			void window.appApi.downloads.probeCancelOwned(ownerKey)
		}
	}, [sharedUrlSheet, sharedProbeTick])

	// Load logs whenever Logs tab is opened in Queue Detail sheet
	useEffect(() => {
		if (selectedQueueItemId && queueDetailTab === 'logs') {
			void window.appApi.queue.cmd.getLog({itemId: selectedQueueItemId}).then(res => {
				if (res.ok) setJobLogs(res.data)
			})
		}
	}, [selectedQueueItemId, queueDetailTab, queueItems])

	// Hydrate settings, queue, warmup, Explore, live sniffer, and Share Sheet / deep links
	useEffect(() => {
		void window.appApi.settings.get().then(res => {
			if (res.ok) {
				if (res.data.common.defaultOutputDir) setSaveFolderLabel(res.data.common.defaultOutputDir)
				if (res.data.common.cookiesMode === 'file' && res.data.common.cookiesPath) setCookiesFilePath(res.data.common.cookiesPath)
			}
		})

		void window.appApi.queue.cmd.getSnapshot().then(res => {
			if (res.ok) {
				setQueueItems(newestFirst(res.data.items))
				const activeJobIds = res.data.items.filter(item => item.status !== QUEUE_STATUS.done && item.status !== QUEUE_STATUS.cancelled).map(item => item.id)
				void CreelboxEngine.pruneOrphanStaging?.({activeJobIds}).catch(() => undefined)
			}
		})

		const splashEngineTimer = window.setTimeout(() => {
			setSplashPhase(p => (p === 'boot' ? 'engine' : p))
		}, 260)

		void window.appApi.app.warmUp().then(res => {
			if (res.ok) {
				const ver = res.data.dependencies['yt-dlp'].versionOutput
				if (ver) setYtDlpVersion(ver)
			}
			setSplashPhase('done')
			window.setTimeout(() => setSplashPhase('hidden'), 380)
			void findEngineUpdateDaily().then(version => {
				if (version) showToast(`yt-dlp ${version} is available in Settings`)
			})
		})

		const splashSafetyTimer = window.setTimeout(() => {
			setSplashPhase('done')
			window.setTimeout(() => setSplashPhase('hidden'), 380)
		}, 2400)

		void window.appApi.explore.getState().then(res => {
			if (res.ok) setExploreState(res.data)
		})
		void window.appApi.explore.getTabs().then(res => {
			if (res.ok) setExploreTabs(res.data)
		})

		const unsubAdded = window.appApi.queue.events.onAdded(({items}) => {
			setQueueItems(prev => withAddedRows(prev, items))
		})
		const unsubUpdated = window.appApi.queue.events.onUpdated(({item}) => {
			setQueueItems(prev => prev.map(row => (row.id === item.id ? {...item, title: item.title || row.title, thumbnail: item.thumbnail || row.thumbnail} : row)))
		})
		const unsubRemoved = window.appApi.queue.events.onRemoved(({itemId}) => {
			setQueueItems(prev => prev.filter(row => row.id !== itemId))
		})
		const unsubSaveFailed = window.appApi.queue.events.onSaveFailed?.(() => showWarning("Couldn't save your download list. New downloads may be missing after a restart. Clear finished ones to make room."))
		const unsubExploreState = window.appApi.explore.onStateChanged(next => setExploreState(next))
		const unsubExploreTabs = window.appApi.explore.onTabsChanged(next => setExploreTabs(next))
		const unsubExploreLink = window.appApi.explore.onLinkAction(action => {
			if (action.kind === 'download' || action.kind === 'download-video') {
				void enqueueUrlsRef.current([action.url], {switchToDownloads: false})
			} else if (action.kind === 'interactive') {
				setInteractiveInitialProbe(null)
				setInteractiveUrl(action.url)
			}
		})
		const detectedHandlePromise = CreelboxExplore.addListener('detectedLinks', payload => {
			if (!shouldAcceptDetectedLinks(payload.tabId, activeTabIdRef.current)) return
			setDetectedLinks(payload.items ?? [])
		})
		const unsubOpenedLink = window.appApi.events.onOpenedLink(url => {
			askAboutLink(url)
			setTab('pull')
		})
		void window.appApi.links.rendererReady()

		const netObserver = new MutationObserver(() => {
			setIsOffline(document.documentElement.dataset.networkOffline === 'true')
		})
		netObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['data-network-offline']})

		return () => {
			unsubAdded()
			unsubUpdated()
			unsubRemoved()
			unsubSaveFailed?.()
			unsubExploreState()
			unsubExploreTabs()
			unsubExploreLink()
			unsubOpenedLink()
			void detectedHandlePromise.then(h => h.remove()).catch(() => undefined)
			netObserver.disconnect()
			window.clearTimeout(splashEngineTimer)
			window.clearTimeout(splashSafetyTimer)
		}
	}, [askAboutLink, showToast, showWarning])

	// Auto-fill copied URLs from Android native ClipboardManager on launch & app resume
	useEffect(() => {
		// The welcome page comes first: nobody has asked for a link yet.
		if (showOnboarding) return
		let clipboardTimer: number | null = null
		const scheduleClipboardCheck = (): void => {
			if (clipboardTimer !== null) window.clearTimeout(clipboardTimer)
			// Wait briefly so Android 10+ window focus is granted before reading ClipboardManager
			clipboardTimer = window.setTimeout(() => {
				void readAndroidClipboard()
					.then(raw => {
						const trimmed = raw.trim()
						if (!trimmed) return
						const match = trimmed.match(/https?:\/\/[^\s"'<>]+/i)
						const foundUrl = match?.[0]?.trim() ?? ''
						if (!foundUrl || foundUrl === lastAutoClipboardRef.current) return
						if (urlTextRef.current.trim().length > 0) return
						lastAutoClipboardRef.current = foundUrl
						storeText(LAST_CLIPBOARD_KEY, foundUrl)
						setUrlText(foundUrl)
						showToast('Pasted link from clipboard')
					})
					.catch(() => undefined)
			}, 220)
		}
		scheduleClipboardCheck()
		window.addEventListener('focus', scheduleClipboardCheck)
		const appStateHandlePromise = CapacitorApp.addListener('appStateChange', ({isActive}) => {
			if (isActive) scheduleClipboardCheck()
		})
		return () => {
			if (clipboardTimer !== null) window.clearTimeout(clipboardTimer)
			window.removeEventListener('focus', scheduleClipboardCheck)
			void appStateHandlePromise.then(h => h.remove()).catch(() => undefined)
		}
	}, [showOnboarding, showToast])

	// Hardware Back button coordination via synthetic Escape
	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent): void => {
			if (e.key !== 'Escape') return
			if (confirmDialog) setConfirmDialog(null)
			else if (pullFailure) setPullFailure(null)
			else if (sharedUrlSheet) answerSharedLink()
			else if (profileDraft) setProfileDraft(null)
			else if (interactiveUrl) setInteractiveUrl(null)
			else if (selectedQueueItemId) setSelectedQueueItemId(null)
			else if (sniffSheetOpen) setSniffSheetOpen(false)
			else if (profilePickerOpen) setProfilePickerOpen(false)
			else if (exploreTabsOpen) setExploreTabsOpen(false)
			else if (settingsOpen) setSettingsOpen(false)
			else if (tab !== 'pull') setTab('pull')
		}
		const unregisterBack = registerAndroidBackHandler(() =>
			runBackChain([
				() => {
					if (!settingsOpen) return false
					setSettingsOpen(false)
					return true
				},
				() => {
					if (tab !== 'explore' || !exploreState.canGoBack) return false
					void window.appApi.explore.navigate({kind: 'back'})
					return true
				},
				() => {
					if (tab === 'pull') return false
					setTab('pull')
					return true
				}
			])
		)
		document.addEventListener('keydown', onKeyDown)
		return () => {
			unregisterBack()
			document.removeEventListener('keydown', onKeyDown)
		}
	}, [confirmDialog, pullFailure, sharedUrlSheet, answerSharedLink, profileDraft, interactiveUrl, selectedQueueItemId, sniffSheetOpen, profilePickerOpen, exploreTabsOpen, settingsOpen, tab, exploreState.canGoBack])

	const badgeCount = queueItems.filter(q => q.status === QUEUE_STATUS.running || q.status === QUEUE_STATUS.probing || q.status === QUEUE_STATUS.needsChoice || q.status === QUEUE_STATUS.error).length
	const activeJob = queueItems.find(q => q.status === QUEUE_STATUS.running) ?? null
	const toastNode = toastState ? (
		<div className={tab === 'explore' ? 'cb-toast in-explore' : 'cb-toast'} role="status" aria-live="polite">
			<span>{toastState.msg}</span>
			{toastState.undo ? (
				<button
					type="button"
					className="cb-snack-undo"
					onClick={() => {
						const fn = toastState.undo
						setToastState(null)
						fn?.()
					}}
				>
					Undo
				</button>
			) : toastState.persistent ? (
				<button
					type="button"
					className="cb-snack-undo"
					onClick={() => {
						warningUntilRef.current = 0
						setToastState(null)
					}}
				>
					Dismiss
				</button>
			) : null}
		</div>
	) : null

	const anyOverlayOpen = showOnboarding || settingsOpen || profilePickerOpen || profileDraft !== null || exploreTabsOpen || sniffSheetOpen || selectedQueueItemId !== null || interactiveUrl !== null || pullFailure !== null || sharedUrlSheet !== null || confirmDialog !== null

	const renderError = (error: LocalizedError, url: string | null, close: () => void, options: {title?: string; onRetry?: () => void} = {}): ReactNode => (
		<ErrorNotice
			error={error}
			url={url}
			means={{explore: prefs.showExplore, cookiesFile: cookiesFilePath !== null}}
			{...options}
			onSignIn={address => {
				close()
				setTab('explore')
				void window.appApi.explore.tabCommand({kind: 'open', url: address})
			}}
			onCookies={() => {
				close()
				setSettingsInitialSection('cookies')
				setSettingsOpen(true)
			}}
		/>
	)

	const navTabs = [['pull', 'Pull', Link2, 0] as const, ...(prefs.showExplore ? [['explore', 'Explore', Compass, 0] as const] : []), ['downloads', 'Downloads', Inbox, badgeCount] as const, ['profiles', 'Profiles', Users, 0] as const]

	return (
		<div className="cb-shell" data-testid="android-prototype-shell">
			<div className="cb-main" inert={anyOverlayOpen || undefined}>
				{tab !== 'explore' ? (
					<header className="cb-topbar">
						<div className="cb-tb-left">
							{tab === 'pull' ? (
								<>
									<CreelboxMark dark={resolvedTheme === 'dark'} />
									<h1 className="cb-tb-title" style={{margin: 0}}>
										Creelbox
									</h1>
								</>
							) : (
								<h1 className="cb-tb-title" style={{margin: 0}}>
									{tab === 'downloads' ? 'Downloads' : 'Profiles'}
								</h1>
							)}
						</div>
						<div className="cb-tb-right">
							{tab === 'downloads' ? (
								<button type="button" className={`cb-ic-btn${searchOpen ? ' on' : ''}`} aria-label={searchOpen ? 'Close search' : 'Search downloads'} onClick={() => setSearchOpen(v => !v)}>
									<Search size={20} aria-hidden />
								</button>
							) : null}
							{tab === 'profiles' ? (
								<button type="button" className="cb-btn-cta cb-btn-sm" onClick={openNewProfileSheet}>
									<Plus size={16} aria-hidden />
									<span>New</span>
								</button>
							) : null}
							<button type="button" className="cb-ic-btn" aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => handleThemeChange(resolvedTheme === 'dark' ? 'light' : 'dark')}>
								{resolvedTheme === 'dark' ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
							</button>
							<button
								type="button"
								className="cb-ic-btn"
								aria-label="Open Settings"
								onClick={() => {
									setSettingsInitialSection(null)
									setSettingsOpen(true)
								}}
							>
								<Settings size={20} aria-hidden />
							</button>
						</div>
					</header>
				) : null}

				<main className={`cb-body${tab === 'explore' ? ' locked' : ''}`}>
					{tab === 'pull' ? (
						<PullScreen
							urlText={urlText}
							onUrlTextChange={setUrlText}
							activeProfile={activeProfile}
							quickProfiles={quickProfiles}
							saveFolderLabel={saveFolderLabel}
							activeJob={activeJob}
							isOffline={isOffline}
							readingPlaylist={readingPlaylist}
							onStopReading={stopReadingPlaylist}
							onSelectProfile={handleSelectProfile}
							onOpenProfilePicker={() => setProfilePickerOpen(true)}
							onManageProfiles={() => setTab('profiles')}
							onQuickPull={urls => void enqueueUrls(urls)}
							onInteractive={u => {
								setInteractiveInitialProbe(null)
								setInteractiveUrl(u)
							}}
							onOpenQueueItem={item => {
								setSelectedQueueItemId(item.id)
								setQueueDetailTab('overview')
							}}
						/>
					) : null}

					{tab === 'explore' ? (
						<ExploreScreen
							overlayOpen={anyOverlayOpen}
							toast={tab === 'explore' ? toastNode : undefined}
							viewState={exploreState}
							tabsState={exploreTabs}
							detectedLinks={detectedLinks}
							hasCookies={cookiesFilePath !== null}
							searchEngine={prefs.searchEngine}
							onQuickPullUrl={u => void enqueueUrls([u], {switchToDownloads: false})}
							onOpenSniffSheet={() => setSniffSheetOpen(true)}
							onOpenTabsSheet={() => setExploreTabsOpen(true)}
							onToggleAdBlock={handleToggleAdBlock}
							onOpenCookiesSettings={() => {
								setSettingsInitialSection('cookies')
								setSettingsOpen(true)
							}}
							onOpenSettings={() => {
								setSettingsInitialSection(null)
								setSettingsOpen(true)
							}}
						/>
					) : null}

					{tab === 'downloads' ? (
						<DownloadsScreen
							items={queueItems}
							searchOpen={searchOpen}
							isOffline={isOffline}
							onSelectItem={item => {
								setSelectedQueueItemId(item.id)
								setQueueDetailTab('overview')
							}}
							onPause={id => void window.appApi.queue.cmd.pause({itemId: id})}
							onResume={id => void window.appApi.queue.cmd.resume({itemId: id})}
							onRetry={id => void window.appApi.queue.cmd.retry({itemId: id})}
							onClearFinished={() => {
								const removed = queueItems.filter(item => item.status === QUEUE_STATUS.done)
								void window.appApi.queue.cmd.clearCompleted()
								showToast(`Removed ${removed.length} finished download${removed.length === 1 ? '' : 's'} from the list`, () => {
									void window.appApi.queue.cmd.add(removed)
								})
							}}
							onGoToPull={() => setTab('pull')}
						/>
					) : null}

					{tab === 'profiles' ? <ProfilesScreen profiles={profiles} activeProfileId={activeProfileId} pinnedIds={pinnedIds} onActivate={handleSelectProfile} onTogglePin={handleTogglePin} onEdit={openEditProfileSheet} onToggleHidden={handleToggleHidden} /> : null}
				</main>
			</div>

			{/* 4-Destination Bottom Navigation Bar */}
			<nav className="cb-nav" inert={anyOverlayOpen || undefined} style={{gridTemplateColumns: `repeat(${navTabs.length}, 1fr)`}} aria-label="Primary navigation">
				{navTabs.map(([id, label, Icon, badge]) => {
					const active = tab === id && !settingsOpen
					return (
						<button
							key={id}
							type="button"
							className={`cb-nav-item${active ? ' active' : ''}`}
							aria-current={active ? 'page' : undefined}
							onClick={() => {
								setSettingsOpen(false)
								setTab(id)
								void triggerLightHaptic()
							}}
						>
							<span className="cb-nav-pill">
								<Icon size={20} aria-hidden />
								{badge > 0 ? <span className="cb-nav-badge cb-num">{badge}</span> : null}
							</span>
							<span className="cb-nav-lbl">{label}</span>
						</button>
					)
				})}
			</nav>

			{/* Animated Dark Ink Splash Screen (matches android-prototype.html) */}
			{splashPhase !== 'hidden' ? (
				<div className={`cb-splash${splashPhase === 'done' ? ' hide' : ''}`} aria-hidden={splashPhase === 'done'}>
					<div className="cb-splash-icon">
						<CreelboxMark dark size={58} />
					</div>
					<div style={{fontSize: '26px', fontWeight: 800, letterSpacing: '-0.03em'}}>Creelbox</div>
					<div className="cb-splash-track">
						<span style={{width: splashPhase === 'boot' ? '28%' : splashPhase === 'engine' ? '68%' : '100%'}} />
					</div>
					<div className="cb-mono" style={{fontSize: '12.5px', color: '#9AB7AD'}}>
						{splashPhase === 'boot' ? 'Starting Creelbox…' : splashPhase === 'engine' ? 'Preparing download engine…' : 'Ready'}
					</div>
				</div>
			) : null}

			{/* First-Run Onboarding */}
			{showOnboarding ? (
				<div className="cb-onboard" role="dialog" aria-modal="true" aria-label="Welcome to Creelbox">
					<div className="cb-onboard-scroll">
						<CreelboxMark dark={resolvedTheme === 'dark'} size={44} />
						<h1 style={{fontSize: '26px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, margin: 0}}>Save videos straight to your phone.</h1>
						<p style={{fontSize: '14px', color: 'var(--fg-2)', lineHeight: 1.5, margin: 0}}>Pick where Creelbox saves finished downloads. You can change this anytime in Settings.</p>

						<div className="cb-card">
							<strong style={{fontSize: '14.5px'}}>Save folder</strong>
							<div className="cb-mono" style={{fontSize: '12px', color: 'var(--acc-fg)'}}>
								{saveFolderLabel}
							</div>
							<button
								type="button"
								className="cb-btn-tonal cb-btn-sm"
								style={{alignSelf: 'flex-start'}}
								onClick={() => {
									void window.appApi.dialog.chooseFolder().then(res => {
										if (res.ok && res.data.path) {
											setSaveFolderLabel(res.data.path)
											void window.appApi.settings.update({common: {defaultOutputDir: res.data.path}})
										}
									})
								}}
							>
								Choose save folder
							</button>
						</div>

						<div className="cb-card">
							<strong style={{fontSize: '14.5px'}}>Download notifications</strong>
							<div style={{fontSize: '13px', color: 'var(--fg-2)', lineHeight: 1.45}}>See live download progress and finished alerts while using other apps.</div>
							<button
								type="button"
								className={`cb-btn-tonal cb-btn-sm${notifGranted ? ' on' : ''}`}
								style={{alignSelf: 'flex-start'}}
								onClick={() => {
									void CreelboxEngine.requestNotificationPermission().then(res => setNotifGranted(res.granted))
								}}
							>
								{notifGranted ? <Check size={16} aria-hidden /> : null}
								<span>{notifGranted ? 'Notifications enabled' : 'Allow notifications'}</span>
							</button>
						</div>

						<div className="cb-card">
							<strong style={{fontSize: '14.5px'}}>Share from any app</strong>
							<div style={{fontSize: '13px', color: 'var(--fg-2)', lineHeight: 1.45}}>
								Tap <strong>Share</strong>, then <strong>Creelbox</strong> in YouTube, Chrome, or any app to queue a link right away.
							</div>
						</div>
					</div>
					<div style={{display: 'flex', gap: '10px', flexShrink: 0}}>
						<button
							type="button"
							className="cb-btn-tonal"
							style={{flex: 1}}
							onClick={() => {
								try {
									window.localStorage.setItem(ONBOARDED_KEY, 'true')
								} catch {
									// ignore
								}
								setShowOnboarding(false)
							}}
						>
							Skip
						</button>
						<button
							type="button"
							className="cb-btn-cta"
							style={{flex: 1.3}}
							onClick={() => {
								try {
									window.localStorage.setItem(ONBOARDED_KEY, 'true')
								} catch {
									// ignore
								}
								setShowOnboarding(false)
							}}
						>
							Continue
						</button>
					</div>
				</div>
			) : null}

			{/* Hierarchical 7-Category Searchable Settings Overlay */}
			{settingsOpen ? (
				<SettingsScreen
					initialSection={settingsInitialSection}
					themeMode={themeMode}
					onThemeModeChange={handleThemeChange}
					prefs={prefs}
					onUpdatePrefs={patch => {
						updatePrefs(patch)
						if (patch.showExplore === false && tab === 'explore') setTab('pull')
					}}
					saveFolderLabel={saveFolderLabel}
					onChooseSaveFolder={async () => {
						const res = await window.appApi.dialog.chooseFolder()
						if (res.ok && res.data.path) {
							setSaveFolderLabel(res.data.path)
							await window.appApi.settings.update({common: {defaultOutputDir: res.data.path}})
							showToast(`Save folder set to ${res.data.path}`)
						}
					}}
					cookiesFilePath={cookiesFilePath}
					onChooseCookieFile={async () => {
						const res = await window.appApi.dialog.chooseFile()
						if (res.ok && res.data.path) {
							setCookiesFilePath(res.data.path)
							await window.appApi.settings.update({common: {cookiesMode: 'file', cookiesPath: res.data.path}})
							showToast('Cookies file imported')
						}
					}}
					onClearCookieFile={async () => {
						setConfirmDialog({
							title: 'Remove cookies file?',
							message: 'Creelbox will delete the imported cookies file from this device and turn off cookie sign-in.',
							cancelLabel: 'Cancel',
							confirmLabel: 'Remove',
							onConfirm: () => {
								void (async () => {
									if (cookiesFilePath && !(await deleteCookieFile(cookiesFilePath))) {
										showWarning('Could not delete the cookies file')
										return
									}
									setCookiesFilePath(null)
									await window.appApi.settings.update({common: {cookiesMode: 'off', cookiesPath: ''}})
									showToast('Cookies cleared')
								})()
							}
						})
					}}
					onRequestSignOutExplore={() => {
						setConfirmDialog({
							title: 'Clear Explore browsing data?',
							message: 'This signs you out of sites opened in Explore and clears cached pages. Imported Desktop cookies are kept.',
							cancelLabel: 'Cancel',
							confirmLabel: 'Clear data',
							onConfirm: () => {
								void window.appApi.explore.signOut().then(() => showToast('Explore browsing data cleared'))
							}
						})
					}}
					ytDlpVersion={ytDlpVersion}
					onToast={showToast}
					onClose={() => setSettingsOpen(false)}
				/>
			) : null}

			{/* Profile Picker Bottom Sheet */}
			<BottomSheet open={profilePickerOpen} title="Choose Active Profile" onClose={() => setProfilePickerOpen(false)}>
				{profiles
					.filter(p => !p.hidden)
					.map(p => (
						<button
							key={p.id}
							type="button"
							className={`cb-btn-tonal${p.id === activeProfile.id ? ' on' : ''}`}
							style={{justifyContent: 'space-between', width: '100%'}}
							onClick={() => {
								handleSelectProfile(p.id)
								setProfilePickerOpen(false)
							}}
						>
							<span style={{display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left', minWidth: 0}}>
								<ProfileIcon icon={p.icon} size={18} />
								<span>{p.name}</span>
							</span>
							<span style={{fontSize: '12px', opacity: 0.82, whiteSpace: 'nowrap'}}>{p.codec}</span>
						</button>
					))}
			</BottomSheet>

			{/* Profile Editor (+ New / Edit) Bottom Sheet */}
			<BottomSheet
				open={profileDraft !== null}
				title={profileDraft?.isNew ? 'New Profile' : `Edit ${profileDraft?.name ?? 'Profile'}`}
				onClose={() => setProfileDraft(null)}
				footer={
					<>
						<button type="button" className="cb-btn-tonal" style={{flex: 1}} onClick={() => setProfileDraft(null)}>
							Cancel
						</button>
						<button type="button" className="cb-btn-cta" style={{flex: 1.4}} onClick={saveProfileDraft}>
							Save Profile
						</button>
					</>
				}
			>
				{profileDraft ? (
					<>
						<div>
							<label htmlFor="cb-pe-name" style={{fontSize: '12.5px', fontWeight: 700, color: 'var(--fg-2)', display: 'block', marginBottom: '6px'}}>
								Profile name
							</label>
							<input
								id="cb-pe-name"
								type="text"
								value={profileDraft.name}
								onChange={e => {
									setProfileDraftErr('')
									setProfileDraft(prev => (prev ? {...prev, name: e.target.value} : null))
								}}
								style={{width: '100%', minHeight: '48px', borderRadius: '13px', border: `1px solid ${profileDraftErr ? 'var(--err)' : 'var(--border-med)'}`, background: 'var(--input)', color: 'var(--fg)', padding: '0 14px', fontFamily: 'inherit', fontSize: '15px', fontWeight: 700}}
							/>
							{profileDraftErr ? (
								<div style={{fontSize: '12.5px', fontWeight: 600, color: 'var(--err)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px'}}>
									<AlertCircle size={14} aria-hidden />
									<span>{profileDraftErr}</span>
								</div>
							) : null}
						</div>

						{profileDraft.tier === 'audio' ? null : (
							<>
								<div className="cb-sec-row">
									<span>Codec</span>
								</div>
								<div role="group" aria-label="Codec" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
									<button type="button" className={`cb-btn-tonal cb-btn-sm${profileDraft.opt === 'best' ? ' on' : ''}`} onClick={() => setProfileDraft(p => (p ? {...p, opt: 'best'} : null))}>
										Best quality
									</button>
									<button type="button" className={`cb-btn-tonal cb-btn-sm${profileDraft.opt === 'tv' ? ' on' : ''}`} onClick={() => setProfileDraft(p => (p ? {...p, opt: 'tv'} : null))}>
										Smart TV H.264
									</button>
								</div>
							</>
						)}

						<div className="cb-sec-row">
							<span>Resolution</span>
						</div>
						<div role="group" aria-label="Resolution" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
							{Object.keys(RES_TO_TIER).map(resLabel => (
								<button key={resLabel} type="button" className={`cb-btn-tonal cb-btn-sm${profileDraft.res === resLabel ? ' on' : ''}`} onClick={() => setProfileDraft(p => (p ? {...p, res: resLabel, tier: RES_TO_TIER[resLabel]} : null))}>
									{resLabel}
								</button>
							))}
						</div>

						<div className="cb-card" style={{background: 'var(--surf-2)', gap: '4px'}}>
							<span style={{fontSize: '12px', color: 'var(--fg-2)'}}>Save folder</span>
							<span className="cb-mono" style={{fontSize: '12px', color: 'var(--acc-fg)'}}>
								{folderLabel(saveFolderLabel, profileDraft.name.trim())}
							</span>
						</div>
					</>
				) : null}
			</BottomSheet>

			{/* Explore Detected Links ("N found") Bottom Sheet */}
			<BottomSheet open={sniffSheetOpen} title={`Detected on Page (${detectedLinks.length})`} onClose={() => setSniffSheetOpen(false)}>
				{detectedLinks.length > 0 ? (
					detectedLinks.map(item => (
						<div key={item.url} className="cb-card" style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '12px 14px'}}>
							<div style={{minWidth: 0, flex: 1}}>
								<div style={{fontSize: '13.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{item.title}</div>
								<div style={{fontSize: '12px', color: 'var(--fg-2)', marginTop: '2px'}}>{item.site}</div>
							</div>
							<button
								type="button"
								className="cb-btn-cta cb-btn-sm"
								onClick={() => {
									setSniffSheetOpen(false)
									void enqueueUrls([item.url], {title: item.title, switchToDownloads: false})
								}}
							>
								Pull
							</button>
						</div>
					))
				) : (
					<div className="cb-empty">
						<strong style={{fontSize: '15px'}}>No video links detected yet</strong>
						<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>Scroll or open a video page in Explore and Creelbox will detect playable links automatically.</span>
					</div>
				)}
			</BottomSheet>

			<ExploreTabsSheet
				open={exploreTabsOpen}
				tabsState={exploreTabs}
				adBlockOn={exploreState.adBlock !== 'off'}
				onClose={() => setExploreTabsOpen(false)}
				onToggleAdBlock={handleToggleAdBlock}
				onOpenSettings={() => {
					setExploreTabsOpen(false)
					setSettingsInitialSection(null)
					setSettingsOpen(true)
				}}
			/>

			{/* Share Sheet / Deep Link / Mixed Playlist Intake Bottom Sheet */}
			<BottomSheet
				open={sharedUrlSheet !== null}
				title={sharedUrlSheet && isLikelyPlaylistUrl(sharedUrlSheet) ? 'Playlist Link' : 'Shared to Creelbox'}
				onClose={answerSharedLink}
				footer={
					<>
						<button
							type="button"
							className="cb-btn-tonal"
							style={{flex: 1}}
							onClick={() => {
								const u = sharedUrlSheet
								const cached = sharedProbe
								answerSharedLink()
								if (u) {
									setInteractiveInitialProbe(cached)
									setInteractiveUrl(u)
								}
							}}
						>
							{sharedUrlSheet && isLikelyPlaylistUrl(sharedUrlSheet) ? 'Pick videos' : 'Customize'}
						</button>
						<button
							type="button"
							className="cb-btn-cta"
							style={{flex: 1.3}}
							disabled={sharedProbeLoading && sharedScope === 'playlist'}
							onClick={() => {
								const u = sharedUrlSheet
								const cached = sharedProbe
								const scope = sharedScope
								answerSharedLink()
								if (!u) return
								if (scope === 'video') {
									void enqueueUrls([u], {singleVideoOnly: true})
									return
								}
								if (cached?.kind === 'playlist' && cached.entries.length > 0) {
									void enqueueUrls([u], {entries: cached.entries.map((e, i) => ({url: e.url, title: e.title, thumbnail: e.thumbnail, playlistTitle: cached.playlistTitle, playlistIndex: e.playlistIndex ?? i + 1, playlistCount: cached.entries.length, sourceItem: e.sourceItem}))})
								} else {
									void enqueueUrls([u])
								}
							}}
						>
							{sharedProbeLoading && sharedScope === 'playlist' ? 'Loading…' : sharedScope === 'playlist' && sharedProbe?.kind === 'playlist' ? `Pull all ${sharedProbe.entries.length}` : `Pull (${activeProfile.name})`}
						</button>
					</>
				}
			>
				{sharedLinks.length > 1 ? <div style={{fontSize: '12.5px', fontWeight: 600, color: 'var(--fg-2)'}}>{sharedLinks.length === 2 ? '1 more link is waiting' : `${sharedLinks.length - 1} more links are waiting`}</div> : null}
				{sharedUrlSheet && isMixedVideoAndPlaylistUrl(sharedUrlSheet) ? (
					<div className="cb-chips">
						<button type="button" className={`cb-chip${sharedScope === 'playlist' ? ' active' : ''}`} onClick={() => setSharedScope('playlist')}>
							<ListVideo size={14} aria-hidden />
							<span>{sharedProbe?.kind === 'playlist' ? `Entire playlist (${sharedProbe.entries.length})` : 'Entire playlist'}</span>
						</button>
						<button type="button" className={`cb-chip${sharedScope === 'video' ? ' active' : ''}`} onClick={() => setSharedScope('video')}>
							<span>This video only</span>
						</button>
					</div>
				) : null}

				{sharedProbeError && sharedScope === 'playlist' ? renderError(sharedProbeError, sharedUrlSheet, answerSharedLink, {title: 'Could not read this playlist', onRetry: () => setSharedProbeTick(t => t + 1)}) : null}

				{sharedProbe?.kind === 'playlist' && 'truncated' in sharedProbe && sharedProbe.truncated === true ? (
					<div role="status" style={{fontSize: '12px', color: 'var(--acc-fg)', fontWeight: 600}}>
						{formatPlaylistTruncationNotice(sharedProbe.entries.length, 'totalCount' in sharedProbe && typeof sharedProbe.totalCount === 'number' ? sharedProbe.totalCount : undefined)}
					</div>
				) : null}

				<div className="cb-card" style={{background: 'var(--surf-2)', gap: '6px'}}>
					{sharedProbeLoading ? (
						<div style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: 'var(--acc-fg)'}}>
							<Loader2 size={15} style={{animation: 'cb-spin 1s linear infinite'}} aria-hidden />
							<span>Inspecting playlist…</span>
						</div>
					) : sharedProbe?.kind === 'playlist' ? (
						<div>
							<div style={{fontSize: '14.5px', fontWeight: 700}}>{sharedProbe.playlistTitle}</div>
							<div style={{fontSize: '12.5px', color: 'var(--acc-fg)', fontWeight: 600}}>{sharedProbe.entries.length} videos found · Tap &ldquo;Pick videos&rdquo; to select individual items</div>
						</div>
					) : null}
					<div className="cb-mono" style={{fontSize: '12px', color: 'var(--fg-2)', wordBreak: 'break-all'}}>
						{sharedUrlSheet}
					</div>
				</div>
				<div className="cb-sec-row">
					<span>Profile</span>
				</div>
				<div className="cb-chips">
					{quickProfiles.map(p => (
						<button key={p.id} type="button" className={`cb-chip${p.id === activeProfile.id ? ' active' : ''}`} onClick={() => handleSelectProfile(p.id)}>
							{p.name}
						</button>
					))}
				</div>
			</BottomSheet>

			{/* Quick Pull could not read a playlist */}
			<BottomSheet open={pullFailure !== null} title="Playlist not queued" onClose={() => setPullFailure(null)}>
				{pullFailure
					? renderError(pullFailure.error, pullFailure.url, () => setPullFailure(null), {
							onRetry: () => {
								setPullFailure(null)
								pullFailure.retry()
							}
						})
					: null}
			</BottomSheet>

			{/* Interactive Download & Playlist Picker Sheet */}
			<InteractiveSheet
				url={interactiveUrl}
				initialProbe={interactiveInitialProbe}
				saveFolderLabel={saveFolderLabel}
				defaultOpt={activeProfile.opt}
				defaultTier={activeProfile.tier === 'audio' ? '1080' : activeProfile.tier}
				defaultAudioOnly={activeProfile.tier === 'audio'}
				renderError={(error, onRetry) => renderError(error, interactiveUrl, () => setInteractiveUrl(null), {title: 'Could not inspect link', onRetry})}
				onClose={() => {
					setInteractiveUrl(null)
					setInteractiveInitialProbe(null)
				}}
				onQueue={(selection: InteractiveQueueSelection) => {
					setInteractiveUrl(null)
					setInteractiveInitialProbe(null)
					void enqueueUrls([selection.url], {entries: selection.entries, tier: selection.tier, audioOnly: selection.audioOnly, opt: selection.opt, subtitleLangs: selection.subtitleLangs, singleVideoOnly: !selection.entries || selection.entries.length <= 1})
				}}
			/>

			{/* Queue Detail Bottom Sheet (Overview / Files / Logs + Prioritize + Confirm Cancel + Undo Remove) */}
			<BottomSheet
				open={selectedQueueItem !== null}
				title={selectedQueueItem?.title ?? 'Download Details'}
				onClose={() => setSelectedQueueItemId(null)}
				footer={
					selectedQueueItem ? (
						<>
							{selectedQueueItem.status === QUEUE_STATUS.running || selectedQueueItem.status === QUEUE_STATUS.pending || selectedQueueItem.status === QUEUE_STATUS.pausedActive || selectedQueueItem.status === QUEUE_STATUS.pausedHeld ? (
								<button
									type="button"
									className="cb-btn-tonal danger"
									style={{flex: 0.85}}
									onClick={() => {
										const target = selectedQueueItem
										setConfirmDialog({
											title: 'Cancel this download?',
											message: `"${target.title}" will stop and its temporary file will be removed.`,
											cancelLabel: 'Keep',
											confirmLabel: 'Cancel download',
											onConfirm: () => {
												void window.appApi.queue.cmd.cancel({itemId: target.id})
												setSelectedQueueItemId(null)
												showToast('Download cancelled')
											}
										})
									}}
								>
									Cancel
								</button>
							) : (
								<button
									type="button"
									className="cb-btn-tonal danger"
									style={{flex: 0.85}}
									onClick={() => {
										const removed = selectedQueueItem
										void window.appApi.queue.cmd.remove({itemId: removed.id})
										setSelectedQueueItemId(null)
										showToast('Removed from queue', () => {
											void window.appApi.queue.cmd.add([removed])
										})
									}}
								>
									Remove
								</button>
							)}
							{selectedQueueItem.status === QUEUE_STATUS.done ? (
								<button
									type="button"
									className="cb-btn-cta"
									style={{flex: 1.35}}
									onClick={() => {
										const target = selectedQueueItem.artifacts[0]?.path
										void window.appApi.shell.openFolder(target)
									}}
								>
									<Play size={16} aria-hidden />
									<span>Open File</span>
								</button>
							) : selectedQueueItem.status === QUEUE_STATUS.error || selectedQueueItem.status === QUEUE_STATUS.cancelled ? (
								<button
									type="button"
									className="cb-btn-cta"
									style={{flex: 1.35}}
									onClick={() => {
										void window.appApi.queue.cmd.retry({itemId: selectedQueueItem.id})
										setSelectedQueueItemId(null)
									}}
								>
									<RotateCcw size={16} aria-hidden />
									<span>Retry</span>
								</button>
							) : (
								<button
									type="button"
									className="cb-btn-cta"
									style={{flex: 1.35}}
									onClick={() => {
										if (selectedQueueItem.status === QUEUE_STATUS.running || selectedQueueItem.status === QUEUE_STATUS.pending) {
											void window.appApi.queue.cmd.pause({itemId: selectedQueueItem.id})
										} else {
											void window.appApi.queue.cmd.resume({itemId: selectedQueueItem.id})
										}
									}}
								>
									{selectedQueueItem.status === QUEUE_STATUS.running || selectedQueueItem.status === QUEUE_STATUS.pending ? 'Pause' : 'Resume'}
								</button>
							)}
						</>
					) : undefined
				}
			>
				{selectedQueueItem ? (
					<>
						<div className="cb-chips">
							<button type="button" className={`cb-chip${queueDetailTab === 'overview' ? ' active' : ''}`} onClick={() => setQueueDetailTab('overview')}>
								Overview
							</button>
							<button type="button" className={`cb-chip${queueDetailTab === 'files' ? ' active' : ''}`} onClick={() => setQueueDetailTab('files')}>
								Files ({selectedQueueItem.artifacts.length})
							</button>
							<button type="button" className={`cb-chip${queueDetailTab === 'logs' ? ' active' : ''}`} onClick={() => setQueueDetailTab('logs')}>
								Logs
							</button>
						</div>

						{queueDetailTab === 'overview' ? (
							<>
								{selectedQueueItem.error ? renderError(selectedQueueItem.error, selectedQueueItem.url, () => setSelectedQueueItemId(null)) : null}
								<div className="cb-card" style={{gap: 0, padding: '4px 16px'}}>
									<div className="cb-set-item">
										<span className="cb-set-key">Status</span>
										<span className={`cb-badge ${selectedQueueItem.status}`}>{statusLabel(selectedQueueItem)}</span>
									</div>
									<div className="cb-set-item">
										<span className="cb-set-key">Priority</span>
										<strong className="cb-set-val">{selectedQueueItem.lane === 'priority' ? 'High priority' : 'Normal'}</strong>
									</div>
									<div className="cb-set-item">
										<span className="cb-set-key">Format</span>
										<strong className="cb-set-val">{selectedQueueItem.formatLabel}</strong>
									</div>
									<div className="cb-set-item">
										<span className="cb-set-key">Save folder</span>
										<strong className="cb-mono cb-set-val" style={{fontSize: '12px'}}>
											{selectedQueueItem.outputDir}
										</strong>
									</div>
								</div>
								<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px'}}>
									<button
										type="button"
										className={`cb-btn-tonal cb-btn-sm${selectedQueueItem.lane === 'priority' ? ' on' : ''}`}
										onClick={() => {
											const nextLane = selectedQueueItem.lane === 'priority' ? 'normal' : 'priority'
											void window.appApi.queue.cmd.setLane({itemId: selectedQueueItem.id, lane: nextLane})
											showToast(nextLane === 'priority' ? 'Moved to high priority' : 'Set to normal priority')
										}}
									>
										<Zap size={16} aria-hidden />
										<span>{selectedQueueItem.lane === 'priority' ? 'Normal priority' : 'Prioritize'}</span>
									</button>
									<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => void window.appApi.shell.openFolder()}>
										<FolderOpen size={16} aria-hidden />
										<span>Open folder</span>
									</button>
								</div>
							</>
						) : queueDetailTab === 'files' ? (
							selectedQueueItem.artifacts.length > 0 ? (
								selectedQueueItem.artifacts.map(art => (
									<div key={art.id} className="cb-card" style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '10px'}}>
										<span className="cb-mono" style={{fontSize: '12px', wordBreak: 'break-all'}}>
											{art.fileName}
										</span>
										<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => void window.appApi.shell.openFolder(art.path)}>
											<FolderOpen size={15} aria-hidden />
											<span>Open</span>
										</button>
									</div>
								))
							) : (
								<div className="cb-empty">
									<strong style={{fontSize: '15px'}}>No saved files yet</strong>
									<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>Finished files appear here once saved to your folder.</span>
								</div>
							)
						) : (
							<pre className="cb-mono" style={{background: 'var(--input)', border: '1px solid var(--border)', borderRadius: '14px', padding: '14px', fontSize: '12px', color: 'var(--fg-2)', whiteSpace: 'pre-wrap', lineHeight: 1.55, margin: 0}}>
								{jobLogs.join('\n') || 'No live logs for this job yet.'}
							</pre>
						)}
					</>
				) : null}
			</BottomSheet>

			{/* Destructive Confirmation Dialog */}
			{confirmDialog ? (
				<div
					className="cb-dialog-bg"
					role="presentation"
					onClick={e => {
						if (e.target === e.currentTarget) setConfirmDialog(null)
					}}
				>
					<div className="cb-dialog" role="alertdialog" aria-modal="true" aria-label={confirmDialog.title}>
						<strong style={{fontSize: '17px', fontWeight: 800}}>{confirmDialog.title}</strong>
						<p style={{fontSize: '13.5px', color: 'var(--fg-2)', lineHeight: 1.5, margin: 0}}>{confirmDialog.message}</p>
						<div style={{display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px'}}>
							<button type="button" className="cb-btn-tonal" onClick={() => setConfirmDialog(null)}>
								{confirmDialog.cancelLabel}
							</button>
							<button
								type="button"
								className="cb-btn-danger"
								onClick={() => {
									const fn = confirmDialog.onConfirm
									setConfirmDialog(null)
									fn()
								}}
							>
								{confirmDialog.confirmLabel}
							</button>
						</div>
					</div>
				</div>
			) : null}

			{/* Snackbar Toast with optional 5s Undo (rendered inside ExploreScreen on Explore tab so native WebView shrinks above it) */}
			{tab !== 'explore' ? toastNode : null}
		</div>
	)
}
