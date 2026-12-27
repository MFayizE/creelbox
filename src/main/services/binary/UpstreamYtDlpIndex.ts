import path from 'node:path'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {z} from 'zod'
import {readRuntimeBinaryIndex} from '@shared/runtimeBinaryManifest.js'
import type {RuntimeBinaryIndex, RuntimeBinaryManifestEntry} from '@shared/types.js'
import {YT_DLP_SOURCES, githubYtDlpDownloadUrl, ytDlpTargets} from './YtDlpBinarySource.js'

/**
 * yt-dlp as upstream publishes it, read straight from its own latest release.
 *
 * The signed index is what Creelbox trusts first; this stands behind it for the
 * case that broke downloads once already — no index reachable, so the app sits
 * on whatever build it shipped with while YouTube moves on. Every artifact is
 * still pinned to a size and a SHA-256 taken from the release's own
 * `SHA2-256SUMS`, so an entry made here is checked exactly like a signed one.
 */

const CACHE_FILE = 'upstream-ytdlp-index.json'

// One look a day is enough to keep pace with yt-dlp's releases, and it keeps
// the app well inside GitHub's unauthenticated rate limit.
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

const releaseSchema = z.object({
	tag_name: z
		.string()
		.trim()
		.min(1)
		.refine(tag => /^[A-Za-z0-9._-]+$/.test(tag) && !tag.includes('..'), {message: 'Invalid release tag_name'}),
	assets: z.array(z.object({name: z.string(), size: z.number().int().positive(), browser_download_url: z.url()}))
})
const cacheSchema = z.object({fetchedAt: z.iso.datetime({offset: true}), index: z.unknown()})

export type FetchText = (url: string, signal?: AbortSignal) => Promise<string>

export interface UpstreamYtDlpIndexLogger {
	info: (message: string, meta?: Record<string, unknown>) => void
	warn: (message: string, meta?: Record<string, unknown>) => void
}

// `SHA2-256SUMS` is `<sha>  <asset>` a line; only the assets we ship matter.
export function parseSha256Sums(content: string): Map<string, string> {
	const sums = new Map<string, string>()
	for (const line of content.split('\n')) {
		const match = /^([a-f0-9]{64})\s+(\S+)\s*$/i.exec(line.trim())
		if (match?.[1] && match[2]) sums.set(match[2], match[1].toLowerCase())
	}
	return sums
}

// yt-dlp versions are dates (2026.12.06), so a plain string compare orders
// them. Anything that is not a date sorts below, since we cannot tell.
export function isNewerYtDlpVersion(candidate: string, current: string): boolean {
	const shape = /^\d{4}\.\d{2}\.\d{2}(\.\d+)?$/
	if (!shape.test(candidate) || !shape.test(current)) return false
	return candidate.localeCompare(current, 'en') > 0
}

export function buildUpstreamYtDlpIndex(version: string, assets: ReadonlyArray<{name: string; size: number}>, sums: ReadonlyMap<string, string>, generatedAt: string): RuntimeBinaryIndex | null {
	const entries: RuntimeBinaryManifestEntry[] = []
	for (const target of ytDlpTargets()) {
		const asset = assets.find(item => item.name === target.assetName)
		const sha256 = sums.get(target.assetName)
		// A target whose asset or checksum is missing is left out rather than
		// guessed at: the entry would be unverifiable.
		if (!asset || !sha256) continue
		entries.push({id: 'yt-dlp', channel: 'stable', provider: 'github', version, platform: target.platform, arch: target.arch, url: githubYtDlpDownloadUrl('stable', version, target.assetName), mirrors: [], size: asset.size, sha256, format: 'raw', executablePath: target.executableName})
	}
	return entries.length > 0 ? {schemaVersion: 2, generatedAt, entries} : null
}

export class UpstreamYtDlpIndexSource {
	private readonly cachePath: string

	constructor(
		manifestDir: string,
		private readonly fetchText: FetchText,
		private readonly logger: UpstreamYtDlpIndexLogger,
		private readonly now: () => number = () => Date.now()
	) {
		this.cachePath = path.join(manifestDir, CACHE_FILE)
	}

	/** The newest upstream index, from cache when it is fresh, else from GitHub. */
	async load(currentVersion: string, signal?: AbortSignal): Promise<RuntimeBinaryIndex | null> {
		const index = (await this.readCache()) ?? (await this.fetchLatest(signal))
		if (!index) return null
		// Asked of a cached answer too: the cache also holds a release that was not
		// newer, and the pinned build may have moved on since it was written.
		if (!isNewerYtDlpVersion(index.entries[0]?.version ?? '', currentVersion)) {
			this.logger.info('Upstream yt-dlp is not newer than the pinned build', {upstream: index.entries[0]?.version, pinned: currentVersion})
			return null
		}
		return index
	}

	private async fetchLatest(signal?: AbortSignal): Promise<RuntimeBinaryIndex | null> {
		try {
			const release = releaseSchema.parse(JSON.parse(await this.fetchText(`${YT_DLP_SOURCES.stableGithub.api}/releases/latest`, signal)))
			const sums = parseSha256Sums(await this.fetchText(`${YT_DLP_SOURCES.stableGithub.release}/${release.tag_name}/SHA2-256SUMS`, signal))
			const index = buildUpstreamYtDlpIndex(
				release.tag_name,
				release.assets.map(asset => ({name: asset.name, size: asset.size})),
				sums,
				new Date(this.now()).toISOString()
			)
			if (!index) return null
			await this.writeCache(index)
			this.logger.info('Upstream yt-dlp index built from the latest release', {version: release.tag_name, entryCount: index.entries.length})
			return index
		} catch (error) {
			// Offline, rate-limited or a changed payload: the caller keeps whatever
			// it already had, which is what shipped with the app at worst. Noted
			// rather than warned about -- a first launch with no network reaches
			// here every time, and the index this stands behind has already said
			// it could not be read.
			this.logger.info('Upstream yt-dlp release unavailable', {error: error instanceof Error ? error.message : String(error)})
			return null
		}
	}

	private async readCache(): Promise<RuntimeBinaryIndex | null> {
		try {
			const parsed = cacheSchema.parse(JSON.parse(await readFile(this.cachePath, 'utf8')))
			if (this.now() - Date.parse(parsed.fetchedAt) > CACHE_TTL_MS) return null
			const validated = readRuntimeBinaryIndex(parsed.index)
			if (!validated.ok) return null
			return validated.value.entries.length > 0 ? validated.value : null
		} catch {
			return null
		}
	}

	private async writeCache(index: RuntimeBinaryIndex): Promise<void> {
		try {
			await mkdir(path.dirname(this.cachePath), {recursive: true})
			await writeFile(this.cachePath, `${JSON.stringify({fetchedAt: new Date(this.now()).toISOString(), index}, null, '\t')}\n`, 'utf8')
		} catch (error) {
			this.logger.warn('Failed to cache the upstream yt-dlp index', {error: error instanceof Error ? error.message : String(error)})
		}
	}
}
