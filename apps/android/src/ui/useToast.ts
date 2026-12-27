import {useCallback, useEffect, useRef, useState} from 'react'

export interface ToastMessage {
	msg: string
	undo?: () => void
	persistent?: boolean
}

export interface Toasts {
	toast: ToastMessage | null
	showToast: (msg: string, undo?: () => void) => void
	/** Stays until the user closes it. */
	showWarning: (msg: string) => void
	hideToast: () => void
	dismissWarning: () => void
}

/** One short message at a time. All functions stay the same ones. */
export function useToast(): Toasts {
	const [toast, setToast] = useState<ToastMessage | null>(null)
	const timerRef = useRef<number | null>(null)
	const warningUntilRef = useRef(0)

	// A pull or a check can end after the app has closed. It must not start a timer then: nothing would stop that one.
	const closedRef = useRef(false)
	useEffect(() => {
		closedRef.current = false
		return () => {
			closedRef.current = true
			if (timerRef.current !== null) window.clearTimeout(timerRef.current)
		}
	}, [])

	const showToast = useCallback((msg: string, undo?: () => void) => {
		if (closedRef.current) return
		// A warning keeps its place: only an Undo, which has no second chance, takes it.
		if (!undo && Date.now() < warningUntilRef.current) return
		setToast({msg, undo, persistent: false})
		if (timerRef.current !== null) window.clearTimeout(timerRef.current)
		timerRef.current = window.setTimeout(() => setToast(null), undo ? 5000 : 2600)
	}, [])
	const showWarning = useCallback((msg: string) => {
		warningUntilRef.current = Date.now() + 8000
		if (timerRef.current !== null) {
			window.clearTimeout(timerRef.current)
			timerRef.current = null
		}
		setToast({msg, persistent: true})
	}, [])
	const hideToast = useCallback(() => setToast(null), [])
	const dismissWarning = useCallback(() => {
		warningUntilRef.current = 0
		setToast(null)
	}, [])

	return {toast, showToast, showWarning, hideToast, dismissWarning}
}
