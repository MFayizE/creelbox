// @vitest-environment node
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

// How many reads of a guarded file answer "in use" before one succeeds.
let lockedReads = 0
vi.mock('node:fs', async importOriginal => {
	const actual = await importOriginal<typeof import('node:fs')>()
	const readFileSync = (...args: Parameters<typeof actual.readFileSync>): ReturnType<typeof actual.readFileSync> => {
		if (lockedReads > 0 && String(args[0]).endsWith('.json')) {
			lockedReads--
			throw Object.assign(new Error('resource busy or locked'), {code: 'EBUSY'})
		}
		return actual.readFileSync(...args)
	}
	return {...actual, readFileSync, default: {...actual, readFileSync}}
})

import {QueueStore} from '@main/stores/QueueStore.js'
import {SettingsStore} from '@main/stores/SettingsStore.js'
import {defaultAppSettings} from '@shared/constants.js'
import type {AppSettings, QueueItem} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

const DAMAGE: ReadonlyArray<[string, (good: string) => string]> = [
	['cut off in the middle', good => good.slice(0, Math.floor(good.length / 2))],
	['full of zero bytes', good => '\0'.repeat(good.length)],
	['empty', () => '']
]

let dir: string

beforeEach(() => {
	dir = fs.mkdtempSync(path.join(os.tmpdir(), 'creelbox-damaged-'))
})

afterEach(() => {
	lockedReads = 0
	vi.useRealTimers()
	fs.rmSync(dir, {recursive: true, force: true})
})

function row(id: string): QueueItem {
	return makeItem({id, status: 'pending'})
}

function file(name: string): string {
	return path.join(dir, name)
}

function setAsideFiles(name: 'queue' | 'settings'): string[] {
	return fs.readdirSync(dir).filter(entry => entry.startsWith(`${name}.corrupt-`))
}

describe('a damaged queue file', () => {
	async function loadedIds(store = new QueueStore(dir)): Promise<string[]> {
		const result = await store.load()
		if (!result.ok) throw new Error(result.error.message)
		return result.data.items.map(item => item.id)
	}

	// Two sessions: the second one's first save copies the file the first one left.
	async function savedTwice(): Promise<void> {
		await new QueueStore(dir).save([row('a')])
		await new QueueStore(dir).save([row('a'), row('b')])
	}

	it.each(DAMAGE)('that is %s is kept, and the last good copy loads', async (_name, damage) => {
		await savedTwice()
		const damaged = damage(fs.readFileSync(file('queue.json'), 'utf8'))
		fs.writeFileSync(file('queue.json'), damaged)

		expect(await loadedIds()).toEqual(['a'])

		const kept = setAsideFiles('queue')
		expect(kept).toHaveLength(1)
		expect(fs.readFileSync(file(kept[0]), 'utf8')).toBe(damaged)
		// The restored file is the queue again, for the next start too.
		expect(await loadedIds()).toEqual(['a'])
	})

	it.each(DAMAGE)('that is %s, with no good copy, is kept and reported', async (_name, damage) => {
		const damaged = damage(JSON.stringify({items: [row('a')]}))
		fs.writeFileSync(file('queue.json'), damaged)

		const store = new QueueStore(dir)
		expect(await store.load()).toMatchObject({ok: false, error: {code: 'validation'}})

		await store.save([row('new')])
		expect(await loadedIds()).toEqual(['new'])
		expect(fs.readFileSync(file(setAsideFiles('queue')[0]), 'utf8')).toBe(damaged)
	})

	it('falls back on a copy in an older shape', async () => {
		const {resumeContext: _none, ...saved} = row('old')
		fs.writeFileSync(file('queue.json.bak'), JSON.stringify({items: [{...saved, status: 'paused', downloadJobId: 'gone'}]}))
		fs.writeFileSync(file('queue.json'), '{"items": [')

		const result = await new QueueStore(dir).load()

		expect(result.ok && result.data.items.map(item => [item.id, item.status])).toEqual([['old', 'paused-held']])
	})

	it('is never replaced by an empty one: a damaged copy is no fallback either', async () => {
		fs.writeFileSync(file('queue.json'), '{"items": [')
		fs.writeFileSync(file('queue.json.bak'), '\0\0\0')

		expect(await new QueueStore(dir).load()).toMatchObject({ok: false, error: {code: 'validation'}})
		expect(setAsideFiles('queue')).toHaveLength(1)
	})

	it('refreshes the good copy while the queue keeps changing, once a minute at most', async () => {
		vi.useFakeTimers({toFake: ['Date']})
		const store = new QueueStore(dir)
		const copiedIds = (): string[] => (JSON.parse(fs.readFileSync(file('queue.json.bak'), 'utf8')) as {items: {id: string}[]}).items.map(item => item.id)
		await store.save([row('a')])
		vi.setSystemTime(Date.now() + 61_000)
		await store.save([row('b')])
		expect(copiedIds()).toEqual(['a'])
		await store.save([row('c')])
		expect(copiedIds()).toEqual(['a'])
		vi.setSystemTime(Date.now() + 61_000)
		await store.save([row('d')])
		expect(copiedIds()).toEqual(['c'])
	})
})

describe('a queue file that is in use', () => {
	it('is read once it is free, not taken for an empty queue', async () => {
		await new QueueStore(dir).save([row('a')])
		lockedReads = 3

		const result = await new QueueStore(dir).load()

		expect(result.ok && result.data.items.map(item => item.id)).toEqual(['a'])
	})

	// A folder of that name cannot be read, however often it is tried.
	it('that stays unreadable is moved aside by the next save, never written over', async () => {
		fs.mkdirSync(file('queue.json'))
		fs.writeFileSync(path.join(file('queue.json'), 'rows'), 'precious')

		const store = new QueueStore(dir)
		expect(await store.load()).toMatchObject({ok: false, error: {code: 'unknown'}})
		expect(await store.save([row('new')])).toEqual({ok: true, data: undefined})

		expect(fs.readFileSync(path.join(file(setAsideFiles('queue')[0]), 'rows'), 'utf8')).toBe('precious')
		const reloaded = await new QueueStore(dir).load()
		expect(reloaded.ok && reloaded.data.items.map(item => item.id)).toEqual(['new'])
	})
})

describe('a damaged settings file', () => {
	const defaults: AppSettings = defaultAppSettings('/tmp')

	async function sessionWithFrench(): Promise<void> {
		const store = new SettingsStore(dir, defaults)
		await store.update({common: {language: 'fr'}})
		// The next start proves the file good and copies it.
		await new SettingsStore(dir, defaults).keepGoodCopy()
	}

	it.each(DAMAGE)('that is %s is kept, and the last good copy loads', async (_name, damage) => {
		await sessionWithFrench()
		const damaged = damage(fs.readFileSync(file('settings.json'), 'utf8'))
		fs.writeFileSync(file('settings.json'), damaged)

		expect(new SettingsStore(dir, defaults).getSync().common.language).toBe('fr')

		expect(fs.readFileSync(file(setAsideFiles('settings')[0]), 'utf8')).toBe(damaged)
		expect(new SettingsStore(dir, defaults).getSync().common.language).toBe('fr')
	})

	it('with no good copy is kept, and the app starts with the defaults', () => {
		fs.writeFileSync(file('settings.json'), '{"common": {"language": "fr"')

		const store = new SettingsStore(dir, defaults)

		expect(store.getSync().common.defaultOutputDir).toBe('/tmp')
		expect(fs.readFileSync(file(setAsideFiles('settings')[0]), 'utf8')).toBe('{"common": {"language": "fr"')
	})

	it('falls back on a copy in the old flat shape, and converts it', () => {
		fs.writeFileSync(file('settings.json.bak'), JSON.stringify({defaultOutputDir: '/old/downloads', cookiesEnabled: true, cookiesPath: '/c.txt'}))
		fs.writeFileSync(file('settings.json'), '\0\0\0\0')

		const {common} = new SettingsStore(dir, defaults).getSync()

		expect(common.defaultOutputDir).toBe('/old/downloads')
		expect(common.cookiesMode).toBe('file')
	})

	it('never becomes the good copy', async () => {
		await sessionWithFrench()
		const store = new SettingsStore(dir, defaults)
		fs.writeFileSync(file('settings.json'), '\0\0\0\0')

		await store.keepGoodCopy()

		expect(JSON.parse(fs.readFileSync(file('settings.json.bak'), 'utf8'))).toMatchObject({common: {language: 'fr'}})
	})

	it('is not confused with one that is only in use for a moment', () => {
		fs.writeFileSync(file('settings.json'), JSON.stringify({common: {language: 'fr'}}))
		lockedReads = 3

		expect(new SettingsStore(dir, defaults).getSync().common.language).toBe('fr')
		expect(setAsideFiles('settings')).toEqual([])
	})
})
