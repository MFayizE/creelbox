import {describe, expect, it, vi} from 'vite-plus/test'

import {retrying} from '../../scripts/retrying.js'

describe('retrying', () => {
	it('stops at the first success', async () => {
		const action = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new Error('fetch failed')).mockResolvedValue(undefined)

		await retrying('Download', action, [0, 0])

		expect(action).toHaveBeenCalledTimes(2)
	})

	it('throws the last failure once every try is used', async () => {
		let calls = 0
		const action = async (): Promise<void> => {
			calls += 1
			throw new Error(`failure ${calls}`)
		}

		await expect(retrying('Download', action, [0, 0])).rejects.toThrow('failure 3')
	})
})
