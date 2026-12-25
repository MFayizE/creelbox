// @vitest-environment node
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {afterEach, describe, expect, it} from 'vite-plus/test'
import {sweepOrphanedChildGroups} from '@main/utils/processRegistry.js'

const tempDirs: string[] = []

afterEach(async () => {
	while (tempDirs.length > 0) {
		await rm(tempDirs.pop()!, {recursive: true, force: true})
	}
})

describe('sweepOrphanedChildGroups (M-189)', () => {
	it('signals only groups whose pgid, execPath, and startTime all match', async () => {
		const dir = await mkdtemp(path.join(os.tmpdir(), 'creelbox-proc-reg-'))
		tempDirs.push(dir)
		const registryPath = path.join(dir, 'active-child-groups.json')
		await writeFile(
			registryPath,
			JSON.stringify([
				{pgid: 1001, execPath: '/usr/bin/ffmpeg', startTime: '111'},
				{pgid: 1002, execPath: '/usr/bin/ffmpeg', startTime: '222'},
				{pgid: 1003, execPath: '/usr/bin/ffmpeg', startTime: '333'}
			]),
			'utf8'
		)

		const killed: Array<[number, string]> = []
		const signaled = await sweepOrphanedChildGroups(registryPath, {
			platform: 'linux',
			inspectProcess: async pid => {
				if (pid === 1001) return {execPath: '/usr/bin/ffmpeg', startTime: '111'} // exact match -> kill
				if (pid === 1002) return {execPath: '/usr/bin/python3', startTime: '222'} // wrong exe -> skip
				if (pid === 1003) return {execPath: '/usr/bin/ffmpeg', startTime: '999'} // reused pid -> skip
				return null
			},
			killGroup: (pgid, signal) => {
				killed.push([pgid, signal])
			}
		})

		expect(signaled).toEqual([1001])
		expect(killed).toEqual([[1001, 'SIGTERM']])
		await expect(readFile(registryPath, 'utf8')).rejects.toThrow()
	})
})
