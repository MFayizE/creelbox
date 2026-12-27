import {useEffect, useRef} from 'react'
import {hasOpenOverlay, isTypingTarget} from './isTypingTarget.js'

// Escape for something that sits in the page rather than over it (Explore's
// cinema focus, its side panel). A dialog, a menu or a text field in front of it
// has the first claim on the key.
//
// Listens while the press travels down: a popup closes itself on the same press,
// and on the way back up it may already be gone.
export function useEscapeKey(active: boolean, onEscape: () => void): void {
	const onEscapeRef = useRef(onEscape)
	useEffect(() => {
		onEscapeRef.current = onEscape
	})

	useEffect(() => {
		if (!active) return undefined
		const onKeyDown = (event: KeyboardEvent): void => {
			if (event.key !== 'Escape' || isTypingTarget(event.target) || hasOpenOverlay()) return
			onEscapeRef.current()
		}
		window.addEventListener('keydown', onKeyDown, {capture: true})
		return () => window.removeEventListener('keydown', onKeyDown, {capture: true})
	}, [active])
}
