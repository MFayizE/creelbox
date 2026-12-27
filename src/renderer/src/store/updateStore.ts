import {create} from 'zustand'
import type {UpdateAvailablePayload} from '@shared/types.js'
import type {UpdateCheckStatus, UpdateProgressPayload} from '@shared/updaterTypes.js'
import {resolveDownloadUrl} from '../components/system/updateBannerAction.js'
import {openLink} from '@renderer/lib/hostActions.js'

interface UpdateStoreState {
	bannerInfo: UpdateAvailablePayload | null
	status: UpdateCheckStatus
	progress: UpdateProgressPayload | null
	installing: boolean
	error: string | null
	announce: (info: UpdateAvailablePayload) => void
	setStatus: (status: UpdateCheckStatus) => void
	setProgress: (progress: UpdateProgressPayload | null) => void
	install: () => void
	download: () => void
	dismiss: () => void
	reopen: () => void
	check: () => Promise<void>
	reset: () => void
}

const INITIAL_STATE = {bannerInfo: null as UpdateAvailablePayload | null, status: {kind: 'idle'} as UpdateCheckStatus, progress: null as UpdateProgressPayload | null, installing: false, error: null as string | null}

export const useUpdateStore = create<UpdateStoreState>()((set, get) => ({
	...INITIAL_STATE,
	announce: info => set({bannerInfo: info, status: {kind: 'available', info}}),
	setStatus: status => set(state => ({status, bannerInfo: status.kind === 'available' ? (state.bannerInfo ?? status.info) : state.bannerInfo})),
	setProgress: progress => set({progress}),
	install: () => {
		set({installing: true, error: null, progress: null})
		void window.appApi.updater.install().then(
			result => set(result.ok ? {installing: false} : {installing: false, progress: null, error: result.error}),
			(err: unknown) => set({installing: false, progress: null, error: err instanceof Error ? err.message : String(err)})
		)
	},
	download: () => {
		const {bannerInfo, status} = get()
		const target = bannerInfo ?? (status.kind === 'available' ? status.info : null)
		if (target) void openLink(resolveDownloadUrl(target))
		set({bannerInfo: null})
	},
	dismiss: () => set({bannerInfo: null, error: null}),
	reopen: () => {
		const {status} = get()
		if (status.kind === 'available') {
			set({bannerInfo: status.info, error: null})
		}
	},
	check: async () => {
		set({status: {kind: 'checking'}, error: null})
		try {
			const next = await window.appApi.updater.check?.()
			if (next) {
				set({status: next, bannerInfo: next.kind === 'available' ? next.info : get().bannerInfo})
			}
		} catch (err) {
			set({status: {kind: 'error', message: err instanceof Error ? err.message : String(err)}})
		}
	},
	reset: () => set(INITIAL_STATE)
}))
