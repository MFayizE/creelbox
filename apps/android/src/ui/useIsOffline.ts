import {useEffect, useState} from 'react'

const isOfflineNow = (): boolean => document.documentElement.dataset.networkOffline === 'true'

/** Follows what the runtime writes on the page about the connection. */
export function useIsOffline(): boolean {
	const [isOffline, setIsOffline] = useState(isOfflineNow)
	useEffect(() => {
		const observer = new MutationObserver(() => setIsOffline(isOfflineNow()))
		observer.observe(document.documentElement, {attributes: true, attributeFilter: ['data-network-offline']})
		return () => observer.disconnect()
	}, [])
	return isOffline
}
