import {app, dialog, type BrowserWindow} from 'electron'
import log from 'electron-log/main.js'
import type {SupportedLang} from '@shared/i18n/types.js'
import {mainT} from '@main/i18n.js'
import type {SettingsStore} from '@main/stores/SettingsStore.js'
import {decideCloseAction, normalizeCloseBehavior} from '@main/windowLifecycle.js'

export interface MainWindowCloseDeps {
	mainWindow: BrowserWindow
	isQuitApproved: () => boolean
	hasTray: () => boolean
	getRunningJobCount: () => number
	settingsStore: SettingsStore
	languageRef: {current: SupportedLang}
}

export function attachMainWindowCloseHandler({mainWindow, isQuitApproved, hasTray, getRunningJobCount, settingsStore, languageRef}: MainWindowCloseDeps): void {
	mainWindow.on('close', event => {
		// The approved quit closes the windows: let it, tray or not.
		if (isQuitApproved()) return
		const trayPresent = hasTray()

		if (process.platform === 'darwin') {
			if (getRunningJobCount() === 0) return
			event.preventDefault()
			app.quit()
			return
		}

		// On Windows/Linux, read persisted closeBehavior so Linux sessions without
		// a StatusNotifierWatcher minimize instead of hiding into an invisible tray (M-071).
		event.preventDefault()
		void settingsStore
			.get()
			.then(async settings => {
				const action = decideCloseAction({platform: process.platform, hasTray: trayPresent, closeBehavior: normalizeCloseBehavior(settings.common.closeBehavior), runningCount: getRunningJobCount()})

				if (action === 'hide') {
					mainWindow.hide()
					return
				}
				if (action === 'minimize') {
					mainWindow.minimize()
					return
				}
				if (action === 'allow' || action === 'quit-direct' || action === 'warn-and-quit') {
					app.quit()
					return
				}

				// 'ask-tray': active downloads present — offer the first-time tray dialog
				const lang = languageRef.current
				const {response, checkboxChecked} = await dialog.showMessageBox(mainWindow, {
					type: 'question',
					buttons: [mainT(lang, 'dialogs.closeToTray.hide'), mainT(lang, 'dialogs.closeToTray.quit')],
					defaultId: 0,
					cancelId: 1,
					message: mainT(lang, 'dialogs.closeToTray.message'),
					detail: mainT(lang, 'dialogs.closeToTray.detail'),
					checkboxLabel: mainT(lang, 'dialogs.closeToTray.remember'),
					checkboxChecked: false
				})
				const choice = response === 0 ? 'tray' : 'quit'
				if (checkboxChecked) {
					await settingsStore.update({common: {closeBehavior: choice}})
				}
				if (choice === 'tray') {
					mainWindow.hide()
				} else {
					app.quit()
				}
			})
			.catch((err: unknown) => {
				log.error('Close handler failed — minimizing/hiding instead', err)
				if (!mainWindow.isDestroyed()) {
					if (trayPresent) mainWindow.hide()
					else mainWindow.minimize()
				}
			})
	})
}
