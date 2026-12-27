// @vitest-environment node
// Which yt-dlp builds an update deletes. Real files in a temp folder: what must
// never happen here is deleting the wrong one.
import {createHash} from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import * as cacache from 'cacache'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const probe = vi.hoisted(() => ({failing: new Set<string>()}))
vi.mock('@main/services/binary/BinaryProbe.js', async importOriginal => ({
	...(await importOriginal<typeof import('@main/services/binary/BinaryProbe.js')>()),
	probeBinary: async (binaryPath: string) => (probe.failing.has(binaryPath) ? {ok: false, failure: {kind: 'spawn_failed', message: 'does not run here'}} : {ok: true, output: '2026.12.01'})
}))

import {BinaryManager} from '@main/services/BinaryManager.js'
import {pruneYtDlpInstalls, usableYtDlpInstalls} from '@main/services/binary/InstalledYtDlp.js'
import {RuntimeBinaryMaterializer, runtimeBinaryCacheKeyHash, runtimeBinaryManifestHash} from '@main/services/binary/RuntimeBinaryMaterializer.js'
import {runtimeBinaryArchFor, runtimeBinaryPlatformFor} from '@shared/runtimeBinaryManifest.js'
import type {RuntimeBinaryManifestEntry} from '@shared/types.js'

let userData: string
let cacheDir: string

beforeEach(async () => {
	probe.failing.clear()
	userData = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-old-yt-dlp-'))
	cacheDir = path.join(userData, 'runtime-cache', 'artifact-cache-v1')
})

afterEach(() => fs.rm(userData, {recursive: true, force: true}))

interface Build {
	entry: RuntimeBinaryManifestEntry
	dir: string
	exe: string
	key: string
}

// An installed build and its cached download, as the installer leaves them.
async function install(version: string): Promise<Build> {
	const platform = runtimeBinaryPlatformFor()
	const arch = runtimeBinaryArchFor()
	if (!platform || !arch) throw new Error('unsupported test platform')
	const body = Buffer.from(`yt-dlp ${version}`)
	const sha256 = createHash('sha256').update(body).digest('hex')
	const entry: RuntimeBinaryManifestEntry = {id: 'yt-dlp', channel: 'stable', provider: 'github', version, platform, arch, url: `https://github.com/yt-dlp/yt-dlp/releases/download/${version}/yt-dlp`, mirrors: [], size: body.length, sha256, format: 'raw', executablePath: 'yt-dlp'}
	const key = runtimeBinaryCacheKeyHash(entry)
	const dir = path.join(cacheDir, 'artifacts', key)
	const exe = path.join(dir, 'yt-dlp')
	await fs.mkdir(dir, {recursive: true})
	await fs.writeFile(exe, body, {mode: 0o755})
	await fs.writeFile(path.join(dir, 'metadata.json'), JSON.stringify({cacheKey: key, manifest: entry, manifestHash: runtimeBinaryManifestHash(entry), executablePath: 'yt-dlp', executableSize: body.length, executableSha256: sha256, installedAt: `${version}T00:00:00.000Z`}))
	await cacache.put(path.join(cacheDir, 'blobs'), key, body)
	return {entry, dir, exe, key}
}

async function installed(): Promise<string[]> {
	return (await fs.readdir(path.join(cacheDir, 'artifacts'))).sort()
}

const keysOf = (...builds: Build[]): string[] => builds.map(build => build.key).sort()
const nothingKnown = async (): Promise<boolean> => false

describe('pruneYtDlpInstalls', () => {
	it('keeps the active build and the newest other one, and deletes older ones with their downloads', async () => {
		const oldest = await install('2026-01-01')
		const older = await install('2026-02-01')
		const previous = await install('2026-03-01')
		const active = await install('2026-04-01')

		const removed = await pruneYtDlpInstalls(cacheDir, {activePath: active.exe, usedPaths: new Set(), knownToRun: nothingKnown})

		expect(removed.sort()).toEqual([oldest.dir, older.dir].sort())
		expect(await installed()).toEqual(keysOf(previous, active))
		expect(Object.keys(await cacache.ls(path.join(cacheDir, 'blobs'))).sort()).toEqual(keysOf(previous, active))
	})

	// The newest other build can be the update that did not run.
	it('keeps the newest other build known to run', async () => {
		await install('2026-01-01')
		const good = await install('2026-02-01')
		const broken = await install('2026-03-01')
		const active = await install('2026-04-01')

		await pruneYtDlpInstalls(cacheDir, {activePath: active.exe, usedPaths: new Set(), knownToRun: async exe => exe === good.exe})

		expect(await installed()).toEqual(keysOf(good, broken, active))
	})

	it('keeps every build this session used, since a download may still run it', async () => {
		const running = await install('2026-01-01')
		await install('2026-02-01')
		const previous = await install('2026-03-01')
		const active = await install('2026-04-01')

		await pruneYtDlpInstalls(cacheDir, {activePath: active.exe, usedPaths: new Set([running.exe]), knownToRun: nothingKnown})

		expect(await installed()).toEqual(keysOf(running, previous, active))
	})

	it('leaves folders alone that carry no record of an installed yt-dlp', async () => {
		const previous = await install('2026-03-01')
		const active = await install('2026-04-01')
		await fs.mkdir(path.join(cacheDir, 'artifacts', 'something-else'))
		await fs.writeFile(path.join(cacheDir, 'artifacts', 'something-else', 'notes.txt'), 'mine')
		// A record copied into another folder does not describe that folder.
		await fs.cp(previous.dir, path.join(cacheDir, 'artifacts', 'a-copy'), {recursive: true})

		await pruneYtDlpInstalls(cacheDir, {activePath: active.exe, usedPaths: new Set(), knownToRun: nothingKnown})

		expect(await installed()).toEqual([...keysOf(previous, active), 'a-copy', 'something-else'].sort())
	})

	it('deletes nothing when the active build is not one of these', async () => {
		const builds = [await install('2026-01-01'), await install('2026-02-01'), await install('2026-03-01')]

		await expect(pruneYtDlpInstalls(cacheDir, {activePath: '/usr/local/bin/yt-dlp', usedPaths: new Set(), knownToRun: nothingKnown})).resolves.toEqual([])
		expect(await installed()).toEqual(keysOf(...builds))
	})

	it('has nothing to do before the first install', async () => {
		await expect(pruneYtDlpInstalls(cacheDir, {activePath: '/x', usedPaths: new Set(), knownToRun: nothingKnown})).resolves.toEqual([])
		await expect(usableYtDlpInstalls(cacheDir)).resolves.toEqual([])
	})
})

describe('BinaryManager yt-dlp versions', () => {
	function manager(entries: RuntimeBinaryManifestEntry[]): BinaryManager {
		return new BinaryManager(userData, {runtimeBinaryIndex: {candidatesFor: async () => entries, ffmpegPackageCandidates: async () => [], invalidate: () => undefined}, runtimeBinaryMaterializer: new RuntimeBinaryMaterializer(), pathLookup: async () => []})
	}

	it('deletes old versions once an approved one runs', async () => {
		await install('2026-01-01')
		await install('2026-02-01')
		const previous = await install('2026-03-01')
		const active = await install('2026-04-01')

		await expect(manager([active.entry]).ensureYtDlp()).resolves.toBe(active.exe)

		await expect.poll(installed).toEqual(keysOf(previous, active))
	})

	// Deleting a version that was tried and did not run would download it again at
	// every start.
	it('keeps the approved versions it tried before the one that runs', async () => {
		const refusedToo = await install('2026-01-01')
		const works = await install('2026-02-01')
		const refused = await install('2026-03-01')
		probe.failing.add(refused.exe)
		probe.failing.add(refusedToo.exe)
		const old = await install('2025-12-01')

		await expect(manager([refused.entry, refusedToo.entry, works.entry]).ensureYtDlp()).resolves.toBe(works.exe)

		await expect.poll(installed).toEqual(keysOf(refusedToo, works, refused))
		await expect(fs.access(old.dir)).rejects.toThrow()
	})

	it('deletes nothing when no approved version runs', async () => {
		const builds = [await install('2026-01-01'), await install('2026-02-01'), await install('2026-03-01')]

		await expect(manager([]).ensureYtDlp()).resolves.toBe(builds[2]?.exe)

		expect(await installed()).toEqual(keysOf(...builds))
	})
})
