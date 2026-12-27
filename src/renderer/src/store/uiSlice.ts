import {ZOOM_MIN, ZOOM_MAX, ZOOM_STEP} from '@shared/schemas.js'
import {DEFAULTS} from '@shared/constants.js'
import type {AppState, GetState, SetState, UiSlice} from './types.js'
import {recordStartupPick} from './startupPicks.js'
import {enqueueSettingsUpdate} from './systemSlice.js'

export function createUiSlice(set: SetState, get: GetState): UiSlice {
	return {
		uiZoom: DEFAULTS.uiZoom,
		uiTheme: DEFAULTS.uiTheme,
		aboutDialogOpen: false,
		feedbackDialogOpen: false,
		exploreAddressHint: null,
		exploreBrowsing: false,
		exploreFocusMode: false,
		queueInspectorOpen: typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? !window.matchMedia('(max-width: 1099px)').matches : true,
		queueView: 'table',
		explorePendingAddress: null,

		setUiZoom: zoom => {
			const stepInverse = 1 / ZOOM_STEP
			const clamped = Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom)) * stepInverse) / stepInverse
			set({uiZoom: clamped})
			void enqueueSettingsUpdate(set, 'uiZoom', {common: {uiZoom: clamped}})
		},

		// The zoom keys; twice the step of the buttons in Settings, so a few presses are enough.
		changeInterfaceSize: change => {
			const {uiZoom, setUiZoom} = get()
			setUiZoom(change === 'reset' ? DEFAULTS.uiZoom : uiZoom + (change === 'larger' ? 2 : -2) * ZOOM_STEP)
		},

		setUiTheme: theme => {
			recordStartupPick({uiTheme: theme})
			set({uiTheme: theme})
			void enqueueSettingsUpdate(set, 'uiTheme', {common: {uiTheme: theme}})
		},

		setAboutDialogOpen: open => set({aboutDialogOpen: open}),
		setFeedbackDialogOpen: open => set({feedbackDialogOpen: open}),

		setExploreAddressHint: hint => set({exploreAddressHint: hint}),

		setExploreBrowsing: browsing => set({exploreBrowsing: browsing, ...(browsing ? {} : {exploreFocusMode: false})}),
		// Cinema focus is a this-session thing, never a setting: it hides the rail
		// while you watch, and leaving Explore puts the chrome back.
		setExploreFocusMode: focus => set({exploreFocusMode: focus}),
		setQueueInspectorOpen: open => set({queueInspectorOpen: open}),
		setQueueView: view => set({queueView: view}),

		takeExplorePendingAddress: () => {
			const address = get().explorePendingAddress
			if (address !== null) set({explorePendingAddress: null})
			return address
		}
	}
}

// The app chrome goes compact only while the Explore browser is on screen, so
// the other tabs always keep their full tab bar and footer.
export function selectCompactChrome(state: AppState): boolean {
	return state.exploreBrowsing && state.settings?.common?.exploreCompactChrome === true
}
