import {useEffect, useRef, type RefObject} from 'react'
import {App as CapacitorApp} from '@capacitor/app'
import {readAndroidClipboard} from '../bridge/androidEnginePlugin.js'
import {LAST_CLIPBOARD_KEY, readStoredText, storeText} from './androidStorage.js'

interface ClipboardFillInput {
	enabled: boolean
	urlTextRef: RefObject<string>
	/** Both must stay the same functions. */
	setUrlText: (text: string) => void
	showToast: (msg: string) => void
}

/** Puts a link that was copied elsewhere into the empty link field, at the start and whenever the app comes back. */
export function useClipboardFill({enabled, urlTextRef, setUrlText, showToast}: ClipboardFillInput): void {
	const lastLinkRef = useRef(readStoredText(LAST_CLIPBOARD_KEY))

	useEffect(() => {
		if (!enabled) return
		let closed = false
		let timer: number | null = null
		const fill = (raw: string): void => {
			const link = raw.match(/https?:\/\/[^\s"'<>]+/i)?.[0]
			if (closed || !link || link === lastLinkRef.current) return
			if (urlTextRef.current.trim().length > 0) return
			lastLinkRef.current = link
			storeText(LAST_CLIPBOARD_KEY, link)
			setUrlText(link)
			showToast('Pasted link from clipboard')
		}
		const look = (): void => {
			if (timer !== null) window.clearTimeout(timer)
			// Wait briefly so Android 10+ window focus is granted before reading ClipboardManager
			timer = window.setTimeout(
				() =>
					void readAndroidClipboard()
						.then(fill)
						.catch(() => undefined),
				220
			)
		}
		look()
		window.addEventListener('focus', look)
		const appState = CapacitorApp.addListener('appStateChange', ({isActive}) => {
			if (isActive) look()
		})
		return () => {
			closed = true
			if (timer !== null) window.clearTimeout(timer)
			window.removeEventListener('focus', look)
			void appState.then(handle => handle.remove()).catch(() => undefined)
		}
	}, [enabled, urlTextRef, setUrlText, showToast])
}
