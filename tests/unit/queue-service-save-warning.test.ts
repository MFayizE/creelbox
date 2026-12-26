// @vitest-environment node
//
// What the user hears when the queue file does not take the queue. On the real
// store, with a folder that cannot be written or a row the schema refuses.

import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {QueueService} from '@main/services/QueueService.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import {QueueStore} from '@main/stores/QueueStore.js'
import type {QueueItem} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

let userData: string

beforeEach(async () => {
	userData = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-save-warning-'))
	vi.useFakeTimers({toFake: ['Date'], now: new Date('2026-01-01T12:00:00.000Z')})
})

afterEach(async () => {
	vi.useRealTimers()
	await fs.rm(userData, {recursive: true, force: true})
})

// A file where the folder belongs: no write in it can succeed.
async function blockFolder(): Promise<void> {
	await fs.rm(userData, {recursive: true, force: true})
	await fs.writeFile(userData, '')
}

async function unblockFolder(): Promise<void> {
	await fs.rm(userData)
}

function makeService() {
	const service = new QueueService(new QueueStore(userData), new EventEmitter() as unknown as DownloadService)
	const warned = vi.fn()
	return {service, warned, listen: () => service.on('save-failed', warned)}
}

let rowCount = 0
async function change(service: QueueService, overrides: Partial<QueueItem> = {}): Promise<void> {
	service.add([{...makeItem({id: `row-${++rowCount}`, status: 'paused-held'}), ...overrides}])
	await service.flushSaves()
}

describe('QueueService — the queue could not be saved', () => {
	it('warns once, however many changes fail to save, and carries nothing about the row or the file', async () => {
		const {service, warned, listen} = makeService()
		listen()
		await blockFolder()
		await change(service)
		await change(service)
		await change(service)

		expect(warned.mock.calls).toEqual([[]])
	})

	it('warns again when saving still fails minutes later', async () => {
		const {service, warned, listen} = makeService()
		listen()
		await blockFolder()
		await change(service)
		vi.setSystemTime(new Date('2026-01-01T12:04:59.000Z'))
		await change(service)
		expect(warned).toHaveBeenCalledTimes(1)
		vi.setSystemTime(new Date('2026-01-01T12:05:00.000Z'))
		await change(service)
		expect(warned).toHaveBeenCalledTimes(2)
	})

	it('warns when one row is refused, and still saves the others', async () => {
		const {service, warned, listen} = makeService()
		listen()
		await change(service, {id: 'good'})
		await change(service, {id: 'refused', progressPercent: Number.NaN})
		await change(service, {id: 'good-too'})

		expect(warned).toHaveBeenCalledOnce()
		const loaded = await new QueueStore(userData).load()
		expect(loaded.ok && loaded.data.items.map(row => row.id)).toEqual(['good', 'good-too'])
	})

	it('stays quiet while saving works', async () => {
		const {service, warned, listen} = makeService()
		listen()
		await change(service)
		expect(warned).not.toHaveBeenCalled()
	})

	it('does not count a warning raised before a window listens', async () => {
		const {service, warned, listen} = makeService()
		await blockFolder()
		await change(service)
		listen()
		await change(service)
		expect(warned).toHaveBeenCalledOnce()
	})

	it('tells the quit gate that the last save failed, without the path', async () => {
		const {service} = makeService()
		await blockFolder()
		const failure = await service.suspendForExit().then(
			() => 'saved',
			(error: unknown) => String(error)
		)
		expect(failure).toMatch(/could not be written \([A-Z]+\)/)
		expect(failure).not.toContain(path.basename(userData))

		await unblockFolder()
		await expect(service.suspendForExit()).resolves.toBeUndefined()
	})
})
