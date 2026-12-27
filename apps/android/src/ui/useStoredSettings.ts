import {useCallback, useEffect, useState} from 'react'
import {deleteCookieFile} from '../bridge/downloadRequest.js'
import {setWifiOnly} from '../bridge/savePreferences.js'
import {PREFS_STORAGE_KEY, readStoredPrefs} from './androidStorage.js'
import type {ConfirmRequest} from './ConfirmDialog.js'
import type {AndroidPrefsState} from './SettingsScreen.js'

interface StoredSettingsInput {
	showToast: (msg: string) => void
	showWarning: (msg: string) => void
	askFirst: (request: ConfirmRequest) => void
}

export interface StoredSettings {
	prefs: AndroidPrefsState
	updatePrefs: (patch: Partial<AndroidPrefsState>) => void
	saveFolderLabel: string
	chooseSaveFolder: () => Promise<void>
	/** Null without a cookies file. */
	cookiesFilePath: string | null
	chooseCookieFile: () => Promise<void>
	clearCookieFile: () => Promise<void>
}

/** What the user has set, except for the profiles and the theme. */
export function useStoredSettings({showToast, showWarning, askFirst}: StoredSettingsInput): StoredSettings {
	const [prefs, setPrefs] = useState<AndroidPrefsState>(readStoredPrefs)
	const [saveFolderLabel, setSaveFolderLabel] = useState('Downloads/Creelbox')
	const [cookiesFilePath, setCookiesFilePath] = useState<string | null>(null)

	useEffect(() => {
		let closed = false
		void window.appApi.settings.get().then(res => {
			if (!res.ok || closed) return
			const {defaultOutputDir, cookiesMode, cookiesPath} = res.data.common
			if (defaultOutputDir) setSaveFolderLabel(defaultOutputDir)
			if (cookiesMode === 'file' && cookiesPath) setCookiesFilePath(cookiesPath)
		})
		return () => {
			closed = true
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

	const chooseSaveFolder = useCallback(async (): Promise<void> => {
		const res = await window.appApi.dialog.chooseFolder()
		if (!res.ok) {
			showWarning(res.error.message)
		} else if (res.data.path) {
			setSaveFolderLabel(res.data.path)
			await window.appApi.settings.update({common: {defaultOutputDir: res.data.path}})
			showToast(`Save folder set to ${res.data.path}`)
		}
	}, [showToast, showWarning])

	const chooseCookieFile = useCallback(async (): Promise<void> => {
		const res = await window.appApi.dialog.chooseFile()
		if (!res.ok) {
			showWarning(res.error.message)
		} else if (res.data.path) {
			setCookiesFilePath(res.data.path)
			await window.appApi.settings.update({common: {cookiesMode: 'file', cookiesPath: res.data.path}})
			showToast('Cookies file imported')
		}
	}, [showToast, showWarning])

	const clearCookieFile = useCallback(async (): Promise<void> => {
		const deleteFile = async (): Promise<void> => {
			if (cookiesFilePath && !(await deleteCookieFile(cookiesFilePath))) {
				showWarning('Could not delete the cookies file')
				return
			}
			setCookiesFilePath(null)
			await window.appApi.settings.update({common: {cookiesMode: 'off', cookiesPath: ''}})
			showToast('Cookies cleared')
		}
		askFirst({title: 'Remove cookies file?', message: 'Creelbox will delete the imported cookies file from this device and turn off cookie sign-in.', cancelLabel: 'Cancel', confirmLabel: 'Remove', onConfirm: () => void deleteFile()})
	}, [cookiesFilePath, showToast, showWarning, askFirst])

	return {prefs, updatePrefs, saveFolderLabel, chooseSaveFolder, cookiesFilePath, chooseCookieFile, clearCookieFile}
}
