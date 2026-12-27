import {useCallback, useEffect, useRef, useState} from 'react'
import {copyText} from '../../lib/hostActions.js'

const COPIED_MS = 1_600

export interface CopyFeedback {
	// True from a copy that worked until the feedback delay passes.
	copied: boolean
	copy: (text: string) => Promise<void>
	reset: () => void
}

// A copy button and its brief "Copied" state. A refused copy shows a toast and
// never says "Copied". Another copy restarts the delay, and the pending timer is
// cleared on reset and on unmount, so closing a dialog mid-delay never updates
// an unmounted view.
export function useCopyFeedback(): CopyFeedback {
	const [copied, setCopied] = useState(false)
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
	// Counts copies and resets: an answer that arrives after either is out of date.
	const turn = useRef(0)

	const clearTimer = useCallback((): void => {
		turn.current += 1
		if (timer.current !== null) clearTimeout(timer.current)
		timer.current = null
	}, [])

	useEffect(() => clearTimer, [clearTimer])

	const copy = useCallback(
		async (text: string): Promise<void> => {
			clearTimer()
			const mine = turn.current
			const worked = await copyText(text)
			if (mine !== turn.current) return
			setCopied(worked)
			if (!worked) return
			timer.current = setTimeout(() => {
				timer.current = null
				setCopied(false)
			}, COPIED_MS)
		},
		[clearTimer]
	)

	const reset = useCallback((): void => {
		clearTimer()
		setCopied(false)
	}, [clearTimer])

	return {copied, copy, reset}
}
