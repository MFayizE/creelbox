import {useCallback, useMemo, useState} from 'react'
import {triggerLightHaptic} from '../bridge/capacitorRuntime.js'
import {ACTIVE_PROFILE_KEY, DEFAULT_PROFILES, PINNED_PROFILES_KEY, PROFILES_STORAGE_KEY, readStoredPins, readStoredProfiles, readStoredText, RES_TO_TIER, storeText} from './androidStorage.js'
import type {ConfirmRequest} from './ConfirmDialog.js'
import {codecName} from './formatName.js'
import type {AndroidProfileSummary} from './PullScreen.js'

export const MAX_PINS = 5

export interface ProfileDraft {
	id: string
	isNew: boolean
	name: string
	opt: 'best' | 'tv'
	res: string
	tier: string
	icon: AndroidProfileSummary['icon']
}

interface ProfilesOptions {
	showToast: (msg: string, undo?: () => void) => void
	askFirst: (request: ConfirmRequest) => void
}

/** A profile that came with the app can only be hidden: nothing would bring it back. */
export function isOwnProfile(id: string): boolean {
	return !DEFAULT_PROFILES.some(profile => profile.id === id)
}

export interface Profiles {
	profiles: readonly AndroidProfileSummary[]
	activeProfile: AndroidProfileSummary
	pinnedIds: readonly string[]
	quickProfiles: readonly AndroidProfileSummary[]
	/** The profile in the editor, null while that is closed. */
	draft: ProfileDraft | null
	draftError: string
	select: (id: string) => void
	togglePin: (id: string) => void
	toggleHidden: (id: string) => void
	openNew: () => void
	openEdit: (profile: AndroidProfileSummary) => void
	changeDraft: (patch: Partial<ProfileDraft>) => void
	closeDraft: () => void
	saveDraft: () => void
	deleteDraft: () => void
}

export function useProfiles({showToast, askFirst}: ProfilesOptions): Profiles {
	const [profiles, setProfiles] = useState<AndroidProfileSummary[]>(readStoredProfiles)
	const [activeId, setActiveId] = useState(() => readStoredText(ACTIVE_PROFILE_KEY) || '1080p')
	const [pinnedIds, setPinnedIds] = useState<string[]>(() => readStoredPins(profiles))
	const [draft, setDraft] = useState<ProfileDraft | null>(null)
	const [draftError, setDraftError] = useState('')

	const activeProfile = useMemo(() => profiles.find(p => p.id === activeId) ?? profiles[0], [profiles, activeId])
	const quickProfiles = useMemo(() => pinnedIds.map(id => profiles.find(p => p.id === id && !p.hidden)).filter((p): p is AndroidProfileSummary => p !== undefined), [profiles, pinnedIds])

	const keepProfiles = useCallback((next: AndroidProfileSummary[]) => {
		setProfiles(next)
		storeText(PROFILES_STORAGE_KEY, JSON.stringify(next))
	}, [])
	const keepPins = useCallback((next: string[]) => {
		setPinnedIds(next)
		storeText(PINNED_PROFILES_KEY, JSON.stringify(next))
	}, [])
	const keepActive = useCallback((id: string) => {
		setActiveId(id)
		storeText(ACTIVE_PROFILE_KEY, id)
	}, [])

	const select = useCallback(
		(id: string) => {
			keepActive(id)
			void triggerLightHaptic()
		},
		[keepActive]
	)

	const togglePin = useCallback(
		(id: string) => {
			if (pinnedIds.includes(id)) {
				keepPins(pinnedIds.filter(pin => pin !== id))
				showToast('Unpinned from Pull', () => keepPins(pinnedIds))
			} else if (pinnedIds.length >= MAX_PINS) {
				showToast('Five profiles are pinned already. Unpin one first.')
			} else {
				keepPins([...pinnedIds, id])
			}
		},
		[pinnedIds, keepPins, showToast]
	)

	/** Stores `next`, in which the profile `id` is hidden or gone. Neither can stay pinned or active. */
	const keepWithout = useCallback(
		(id: string, next: AndroidProfileSummary[]): boolean => {
			const first = next.find(p => !p.hidden)
			if (!first) {
				showToast('Keep at least one profile visible')
				return false
			}
			keepProfiles(next)
			if (pinnedIds.includes(id)) keepPins(pinnedIds.filter(pin => pin !== id))
			if (activeProfile.id === id) keepActive(first.id)
			return true
		},
		[activeProfile.id, pinnedIds, keepProfiles, keepPins, keepActive, showToast]
	)

	const toggleHidden = useCallback(
		(id: string) => {
			const next = profiles.map(p => (p.id === id ? {...p, hidden: !p.hidden} : p))
			if (next.find(p => p.id === id)?.hidden) keepWithout(id, next)
			else keepProfiles(next)
		},
		[profiles, keepProfiles, keepWithout]
	)

	const openNew = useCallback(() => {
		setDraftError('')
		setDraft({id: `custom-${Date.now()}`, isNew: true, name: 'Mobile 1080p', opt: 'tv', res: 'Up to 1080p', tier: '1080', icon: 'sliders'})
	}, [])

	const openEdit = useCallback((p: AndroidProfileSummary) => {
		setDraftError('')
		setDraft({id: p.id, isNew: false, name: p.name, opt: p.opt, res: p.res, tier: p.tier, icon: p.icon})
	}, [])

	const changeDraft = useCallback((patch: Partial<ProfileDraft>) => {
		if (patch.name !== undefined) setDraftError('')
		setDraft(prev => (prev ? {...prev, ...patch} : null))
	}, [])
	const closeDraft = useCallback(() => setDraft(null), [])

	const saveDraft = useCallback(() => {
		if (!draft) return
		const name = draft.name.trim()
		if (!name) {
			setDraftError('Give this profile a name before saving.')
			return
		}
		const tier = RES_TO_TIER[draft.res] ?? draft.tier
		const isAudio = tier === 'audio'
		// A profile that was for sound only has the sign of it.
		const icon = isAudio ? 'audio' : draft.icon === 'audio' ? 'film' : draft.icon
		const saved: AndroidProfileSummary = {id: draft.id, name, opt: draft.opt, res: draft.res, tier, codec: isAudio ? 'M4A · Opus' : codecName(draft.opt), subfolder: name, icon}
		keepProfiles(profiles.some(p => p.id === saved.id) ? profiles.map(p => (p.id === saved.id ? {...p, ...saved} : p)) : [saved, ...profiles])
		setDraft(null)
		showToast(`Saved "${name}"`)
	}, [draft, profiles, keepProfiles, showToast])

	const deleteDraft = useCallback(() => {
		const target = profiles.find(p => p.id === draft?.id)
		if (!target) return
		askFirst({
			title: `Delete "${target.name}"?`,
			message: 'The videos you downloaded with this profile stay on your phone.',
			cancelLabel: 'Keep',
			confirmLabel: 'Delete',
			onConfirm: () => {
				const next = profiles.filter(p => p.id !== target.id)
				if (!keepWithout(target.id, next)) return
				setDraft(null)
				showToast(`Deleted "${target.name}"`)
			}
		})
	}, [draft, profiles, keepWithout, askFirst, showToast])

	return {profiles, activeProfile, pinnedIds, quickProfiles, draft, draftError, select, togglePin, toggleHidden, openNew, openEdit, changeDraft, closeDraft, saveDraft, deleteDraft}
}
