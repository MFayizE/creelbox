import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'

let networkListener: ((status: {connected: boolean; connectionType: string}) => void) | null = null
const getNetworkInfo = vi.fn().mockResolvedValue({connected: true, metered: false})

vi.mock('@capacitor/network', () => ({
	Network: {
		addListener: vi.fn((_event: string, cb: (status: {connected: boolean; connectionType: string}) => void) => {
			networkListener = cb
			return Promise.resolve({remove: vi.fn()})
		})
	}
}))

vi.mock('../src/bridge/androidEnginePlugin.js', () => ({CreelboxEngine: {getNetworkInfo: () => getNetworkInfo()}}))

import {watchNetwork} from '../src/bridge/networkWatch.js'

describe('IMP-043-CLOSURE networkWatch single source of truth (M-257)', () => {
	beforeEach(() => {
		networkListener = null
		getNetworkInfo.mockReset()
		getNetworkInfo.mockResolvedValue({connected: true, metered: false})
		localStorage.clear()
	})

	it('treats networkStatusChange offline event as a signal and still asks CreelboxEngine.getNetworkInfo()', async () => {
		const changed = vi.fn()
		watchNetwork(changed)
		expect(networkListener).not.toBeNull()

		networkListener?.({connected: false, connectionType: 'none'})
		await new Promise(resolve => setTimeout(resolve, 10))

		expect(getNetworkInfo).toHaveBeenCalledTimes(1)
		expect(changed).toHaveBeenCalledWith(null)
	})
})
