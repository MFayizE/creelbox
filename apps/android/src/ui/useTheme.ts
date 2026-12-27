import {useCallback, useEffect, useState} from 'react'
import {applyThemeToDocument, readStoredTheme, storeText, THEME_STORAGE_KEY, type ThemeMode} from './androidStorage.js'

export function useTheme(): {themeMode: ThemeMode; resolvedTheme: 'light' | 'dark'; changeTheme: (mode: ThemeMode) => void} {
	const [themeMode, setThemeMode] = useState<ThemeMode>(readStoredTheme)
	const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() => applyThemeToDocument(readStoredTheme()))

	const changeTheme = useCallback((mode: ThemeMode) => {
		setThemeMode(mode)
		storeText(THEME_STORAGE_KEY, mode)
		setResolvedTheme(applyThemeToDocument(mode))
	}, [])

	useEffect(() => {
		if (themeMode !== 'system') return
		const phone = window.matchMedia('(prefers-color-scheme: dark)')
		const follow = (): void => setResolvedTheme(applyThemeToDocument('system'))
		phone.addEventListener('change', follow)
		return () => phone.removeEventListener('change', follow)
	}, [themeMode])

	return {themeMode, resolvedTheme, changeTheme}
}
