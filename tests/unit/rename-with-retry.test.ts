// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {renameWithRetry} from '@main/services/binary/renameWithRetry.js'

function fsErr(code: string): NodeJS.ErrnoException {
	return Object.assign(new Error(`rename failed: ${code}`), {code})
}

describe('renameWithRetry (M-229)', () => {
	it('retries transient Windows EPERM/EBUSY locks and succeeds once released', async () => {
		let attempts = 0
		let now = 0
		const sleeps: number[] = []
		await renameWithRetry('stage', 'final', {
			platform: 'win32',
			maxWaitMs: 2_000,
			nowFn: () => now,
			sleepFn: async ms => {
				sleeps.push(ms)
				now += ms
			},
			renameFn: async () => {
				attempts++
				if (attempts === 1) throw fsErr('EPERM')
				if (attempts === 2) throw fsErr('EBUSY')
			}
		})
		expect(attempts).toBe(3)
		expect(sleeps.length).toBe(2)
	})

	it('re-throws once the retry budget expires on a persistent Windows lock', async () => {
		let now = 0
		await expect(
			renameWithRetry('stage', 'final', {
				platform: 'win32',
				maxWaitMs: 300,
				nowFn: () => now,
				sleepFn: async ms => {
					now += ms
				},
				renameFn: async () => {
					throw fsErr('EACCES')
				}
			})
		).rejects.toMatchObject({code: 'EACCES'})
	})

	it('does not retry off Windows or on non-transient errors', async () => {
		let attempts = 0
		await expect(
			renameWithRetry('stage', 'final', {
				platform: 'linux',
				renameFn: async () => {
					attempts++
					throw fsErr('EPERM')
				}
			})
		).rejects.toMatchObject({code: 'EPERM'})
		expect(attempts).toBe(1)

		attempts = 0
		await expect(
			renameWithRetry('stage', 'final', {
				platform: 'win32',
				renameFn: async () => {
					attempts++
					throw fsErr('ENOENT')
				}
			})
		).rejects.toMatchObject({code: 'ENOENT'})
		expect(attempts).toBe(1)
	})
})
