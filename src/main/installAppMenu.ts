import {app, Menu, type BrowserWindow} from 'electron'
import {DEFAULTS} from '@shared/constants.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import type {SupportedLang} from '@shared/i18n/types.js'
import type {MenuAction} from '@shared/menuSchemas.js'
import type {SettingsStore} from '@main/stores/SettingsStore.js'
import {mainT} from '@main/i18n.js'
import {buildAppMenuTemplate, buildWinLinuxMenuTemplate} from '@main/appMenu.js'

interface AppMenuInstallDeps {
	settingsStore: SettingsStore
	languageRef: {current: SupportedLang}
	getWindow: () => BrowserWindow
	onCloseTab?: () => void
}

// Installs the macOS application menu (and on Windows/Linux a minimal menu that
// keeps Edit/Zoom while mapping Ctrl+W to closing an Explore tab instead of the
// whole app, and dropping Ctrl+R reload).
export function installAppMenu({settingsStore, languageRef, getWindow, onCloseTab}: AppMenuInstallDeps): {refresh: () => void} {
	function send(action: MenuAction): void {
		const window = getWindow()
		if (window.isDestroyed()) return
		// A menu pick while the window is hidden in the tray must still be seen.
		if (!window.isVisible()) window.show()
		window.webContents.send(IPC_CHANNELS.eventsMenuAction, action)
	}

	function refresh(): void {
		if (process.platform !== 'darwin') {
			Menu.setApplicationMenu(Menu.buildFromTemplate(buildWinLinuxMenuTemplate({onCloseTab: onCloseTab ?? (() => undefined)})))
			return
		}
		const {common} = settingsStore.getSync()
		const template = buildAppMenuTemplate({appName: app.getName(), t: key => mainT(languageRef.current, key), language: languageRef.current, theme: common.uiTheme ?? DEFAULTS.uiTheme, limitRate: common.limitRate, send})
		Menu.setApplicationMenu(Menu.buildFromTemplate(template))
	}

	refresh()
	return {refresh}
}
