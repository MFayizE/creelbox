import {useEffect, useRef} from 'react'
import {registerAndroidBackHandler, runBackChain, runInnerBackStep, type BackStep} from '../bridge/androidBackButton.js'

/** Something that lies over the screen of the app. */
export interface Layer {
	open: boolean
	close: () => void
	/** It has pages of its own, and Back goes through them first. */
	hasPages?: boolean
}

interface BackSteps {
	/** The top one first. */
	layers: readonly Layer[]
	pageBack: BackStep
	leaveTab: BackStep
}

/** Android's Back, and Escape, which it sends to an open dialog. */
export function useBackSteps(steps: BackSteps): void {
	const latest = useRef(steps)
	useEffect(() => {
		latest.current = steps
	})
	useEffect(() => {
		const closeTop = (): boolean => {
			const top = latest.current.layers.find(layer => layer.open)
			if (!top) return false
			if (!top.hasPages || !runInnerBackStep()) top.close()
			return true
		}
		// The Back button asks whether something took the key.
		const onKeyDown = (e: KeyboardEvent): void => {
			if (e.key === 'Escape' && runBackChain([closeTop, latest.current.leaveTab])) e.preventDefault()
		}
		const unregister = registerAndroidBackHandler(() => runBackChain([closeTop, latest.current.pageBack, latest.current.leaveTab]))
		document.addEventListener('keydown', onKeyDown)
		return () => {
			unregister()
			document.removeEventListener('keydown', onKeyDown)
		}
	}, [])
}
