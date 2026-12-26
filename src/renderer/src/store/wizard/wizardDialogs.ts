// WizardDialogs slice — transient UI flags that gate the wizard's modal
// interruptions (mixed-URL prompt, advanced auto-open, cookies-config dialog).
// All of these are session-only (not persisted) and reset to defaults when
// the wizard reset fires.

import type {GetState, SetState, WizardDialogsSlice} from '../types.js'
import {replaceHash} from '@renderer/lib/navigation.js'
import {endActiveWizardProbe} from './probeOrchestrator.js'

// Every home destination -- Settings included -- exists only on the home
// screen, so reaching one from a wizard step first leaves that step and drops
// any prompt that was waiting on it. 'url' is the home step, and leaving this
// way keeps what the wizard has already fetched rather than discarding it.
const LEAVE_WIZARD_FOR_HOME = {wizardStep: 'url', wizardOrigin: 'download', wizardError: null, wizardErrorOrigin: null, mixedUrlPromptOpen: false, mixedUrlPending: null, mixedUrlPromptSource: null, cookiesConfigDialogIssue: null} as const

export function createWizardDialogsSlice(set: SetState, _get: GetState): WizardDialogsSlice {
	return {
		mixedUrlPromptOpen: false,
		mixedUrlPending: null,
		mixedUrlPromptSource: null,
		advancedAutoOpen: false,
		advancedAutoTarget: 'cookies',
		cookiesConfigDialogIssue: null,
		settingsSection: 'appearance',

		setSettingsSection: section => set({settingsSection: section}),

		setAdvancedAutoOpen: (open, target = 'cookies') => set({advancedAutoOpen: open, advancedAutoTarget: target}),

		cancelMixedPrompt: () => {
			set({mixedUrlPromptOpen: false, mixedUrlPending: null, mixedUrlPromptSource: null})
		},

		// What the navigation rail calls. The rail is on screen on every step, so
		// a destination has to work from inside the wizard too, not only from home.
		openHomeTab: tab => {
			endActiveWizardProbe()
			replaceHash(tab)
			set({...LEAVE_WIZARD_FOR_HOME, advancedAutoOpen: false})
		},

		openSettings: () => {
			endActiveWizardProbe()
			replaceHash('settings')
			set({...LEAVE_WIZARD_FOR_HOME, advancedAutoOpen: false})
		},

		openAdvancedSettings: target => {
			endActiveWizardProbe()
			replaceHash('settings')
			set({...LEAVE_WIZARD_FOR_HOME, advancedAutoOpen: true, advancedAutoTarget: target})
		},

		dismissCookiesConfigDialog: () => {
			set({cookiesConfigDialogIssue: null})
		}
	}
}
