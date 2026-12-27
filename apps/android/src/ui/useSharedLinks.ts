import {useCallback, useEffect, useState} from 'react'
import {withWaitingLink} from '../bridge/incomingLinks.js'

export interface SharedLinks {
	/** The first is the one to ask about. */
	links: readonly string[]
	ask: (url: string) => void
	/** The first link has its answer. */
	answer: () => void
}

/** Links from other apps, which are asked about one after the other. `onOpened` must stay the same function. */
export function useSharedLinks(onOpened: () => void): SharedLinks {
	const [links, setLinks] = useState<readonly string[]>([])
	const ask = useCallback((url: string) => setLinks(waiting => withWaitingLink(waiting, url)), [])
	const answer = useCallback(() => setLinks(waiting => waiting.slice(1)), [])

	useEffect(() => {
		const stop = window.appApi.events.onOpenedLink(url => {
			ask(url)
			onOpened()
		})
		void window.appApi.links.rendererReady()
		return stop
	}, [ask, onOpened])

	return {links, ask, answer}
}
