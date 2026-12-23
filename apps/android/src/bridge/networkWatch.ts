import {Network} from '@capacitor/network'
import {CreelboxEngine} from './androidEnginePlugin.js'
import {networkBlock} from './queueHolds.js'
import {isWifiOnlyEnabled, onWifiOnlyChange} from './savePreferences.js'

/** Why downloads have to wait for another connection, or null. Also null when Android cannot say. */
export async function currentNetworkBlock(): Promise<string | null> {
	try {
		return networkBlock(await CreelboxEngine.getNetworkInfo(), isWifiOnlyEnabled())
	} catch {
		return null
	}
}

/**
 * Says whether downloads may use the connection, each time it or the Wi-Fi only
 * setting changes. Returns a function that says so now.
 */
export function watchNetwork(changed: (block: string | null) => void): () => Promise<void> {
	let asked = 0
	const check = async (): Promise<void> => {
		const turn = ++asked
		const block = await currentNetworkBlock()
		// Another change came in the meantime, and this answer may be from before it.
		if (turn === asked) changed(block)
	}
	void Network.addListener('networkStatusChange', status => {
		if (status.connected) {
			void check()
			return
		}
		asked += 1
		changed(networkBlock({connected: false, metered: false}, false))
	})
	onWifiOnlyChange(() => void check())
	return check
}
