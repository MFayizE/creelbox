import type {MenuItemConstructorOptions} from 'electron'
import {FEEDBACK_CONFIGURED} from '@shared/constants.js'
import {LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGS} from '@shared/i18n/types.js'
import {formatLimitRateLabel, isLimitRatePreset, LIMIT_RATE_PRESETS} from '@shared/limitRate.js'
import {type SupportedLang, type UiTheme} from '@shared/schemas.js'
import type {InterfaceSizeChange, MenuAction} from '@shared/menuSchemas.js'

export interface AppMenuDeps {
	appName: string
	t: (dottedKey: string) => string
	language: SupportedLang
	theme: UiTheme
	// The saved speed limit (`500K`, `1.5M`); blank or absent means no limit.
	limitRate: string | undefined
	send: (action: MenuAction) => void
	onZoom: (change: InterfaceSizeChange) => void
}

const THEME_LABEL_KEYS = {light: 'theme.light', system: 'theme.system', dark: 'theme.dark'} as const satisfies Record<UiTheme, string>
// Footer order, not the schema's.
const THEME_ORDER = ['light', 'system', 'dark'] as const satisfies readonly UiTheme[]

// The macOS application menu: the standard Edit and Window menus around the
// app's own commands. The footer stays the source of truth on every platform;
// this is the same set of controls where a Mac user looks first.
export function buildAppMenuTemplate({appName, t, language, theme, limitRate, send, onZoom}: AppMenuDeps): MenuItemConstructorOptions[] {
	const trimmedLimit = limitRate?.trim()
	const activeLimit = trimmedLimit === undefined || trimmedLimit === '' ? undefined : trimmedLimit
	// A limit typed in Settings that is not a preset still shows, checked, so the
	// menu never claims "no limit" while one is active.
	const limitOptions: MenuItemConstructorOptions[] = [
		{label: t('wizard.url.limitRate.off'), type: 'radio', checked: activeLimit === undefined, click: () => send({kind: 'speedLimit'})},
		...LIMIT_RATE_PRESETS.map((preset): MenuItemConstructorOptions => ({label: formatLimitRateLabel(preset), type: 'radio', checked: preset === activeLimit, click: () => send({kind: 'speedLimit', limitRate: preset})})),
		...(activeLimit !== undefined && !isLimitRatePreset(activeLimit) ? [{label: formatLimitRateLabel(activeLimit), type: 'radio' as const, checked: true, enabled: false}] : [])
	]
	return [
		{
			label: appName,
			submenu: [
				{label: t('about.openTitle'), click: () => send({kind: 'about'})},
				{type: 'separator'},
				{label: `${t('wizard.url.tabs.settings')}…`, accelerator: 'CommandOrControl+,', click: () => send({kind: 'settings'})},
				{label: t('wizard.url.limitRate.label'), submenu: limitOptions},
				{type: 'separator'},
				{role: 'services'},
				{type: 'separator'},
				{role: 'hide'},
				{role: 'hideOthers'},
				{role: 'unhide'},
				{type: 'separator'},
				{role: 'quit'}
			]
		},
		// Close Window (Cmd+W) lives here; Electron's default menu has it.
		{role: 'fileMenu'},
		{role: 'editMenu'},
		{
			label: 'View',
			submenu: [
				{label: t('app.theme'), submenu: THEME_ORDER.map(option => ({label: t(THEME_LABEL_KEYS[option]), type: 'radio', checked: option === theme, click: () => send({kind: 'theme', theme: option})}))},
				// Native names, like the footer picker, so a user stuck in a language they can't read still finds their own.
				{label: t('language.label'), submenu: SUPPORTED_LANGS.map(code => ({label: LANGUAGE_NATIVE_NAMES[code], type: 'radio', checked: code === language, click: () => send({kind: 'language', language: code})}))},
				{type: 'separator'},
				{role: 'reload'},
				{role: 'forceReload'},
				{role: 'toggleDevTools'},
				{type: 'separator'},
				...zoomItems(onZoom),
				{type: 'separator'},
				{role: 'togglefullscreen'}
			]
		},
		{role: 'windowMenu'},
		{
			label: 'Help',
			role: 'help',
			submenu: [
				...(FEEDBACK_CONFIGURED ? [{label: t('app.feedback'), click: () => send({kind: 'feedback'})}] : []),
				{label: t('share.footerTooltip'), click: () => send({kind: 'share'})},
				{type: 'separator'},
				{label: t('app.logs'), click: () => send({kind: 'logs'})},
				{label: t('app.saveDiagnostics'), click: () => send({kind: 'diagnostics'})}
			]
		}
	]
}

// Own items instead of Electron's zoom roles: those change the window behind the
// back of the interface size in Settings, which would then show a wrong value.
// The hidden one is Ctrl+= without Shift, which the "Plus" key name misses.
function zoomItems(onZoom: (change: InterfaceSizeChange) => void): MenuItemConstructorOptions[] {
	return [
		{label: 'Actual Size', accelerator: 'CommandOrControl+0', click: () => onZoom('reset')},
		{label: 'Zoom In', accelerator: 'CommandOrControl+Plus', click: () => onZoom('larger')},
		{label: 'Zoom In', accelerator: 'CommandOrControl+=', visible: false, acceleratorWorksWhenHidden: true, click: () => onZoom('larger')},
		{label: 'Zoom Out', accelerator: 'CommandOrControl+-', click: () => onZoom('smaller')}
	]
}

// Minimal Windows/Linux application menu (M-241): keeps standard Edit and Zoom
// accelerators while removing Electron's default Ctrl+R reload and replacing
// Ctrl+W window-close with an Explore-tab-only handler.
export function buildWinLinuxMenuTemplate({onCloseTab, onZoom}: {onCloseTab: () => void; onZoom: (change: InterfaceSizeChange) => void}): MenuItemConstructorOptions[] {
	return [
		{label: 'Edit', submenu: [{role: 'undo'}, {role: 'redo'}, {type: 'separator'}, {role: 'cut'}, {role: 'copy'}, {role: 'paste'}, {role: 'selectAll'}]},
		{label: 'View', submenu: [{label: 'Close Explore Tab', accelerator: 'CommandOrControl+W', click: onCloseTab}, {type: 'separator'}, ...zoomItems(onZoom), {type: 'separator'}, {role: 'togglefullscreen'}]}
	]
}
