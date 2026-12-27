import {useEffect, useRef} from 'react'
import {registerInnerBackStep, type BackStep} from '../bridge/androidBackButton.js'

/** Lets a screen that is `open` go back inside itself. `step` returns false when it is at its start. */
export function useInnerBackStep(open: boolean, step: BackStep): void {
	const latest = useRef(step)
	useEffect(() => {
		latest.current = step
	})
	useEffect(() => (open ? registerInnerBackStep(() => latest.current()) : undefined), [open])
}
