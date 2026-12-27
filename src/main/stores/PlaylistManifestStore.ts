import Store from 'electron-store'
import type {PlaylistManifest} from '@shared/playlistManifest.js'
import type {QueueItem} from '@shared/types.js'
import {playlistManifestSchema} from '@shared/schemas.js'

interface ManifestData {
	byGroup: Record<string, PlaylistManifest>
}

export class PlaylistManifestStore {
	private readonly store: Store<ManifestData>

	constructor(userDataPath: string) {
		this.store = new Store<ManifestData>({name: 'playlist-manifests', cwd: userDataPath, defaults: {byGroup: {}}, clearInvalidConfig: true})
	}

	async save(manifest: PlaylistManifest): Promise<void> {
		const parsed = playlistManifestSchema.safeParse(manifest)
		if (!parsed.success) {
			throw new Error(`PlaylistManifestStore.save: invalid manifest — ${parsed.error.issues[0]?.message ?? 'schema mismatch'}`)
		}
		const byGroup = {...this.store.get('byGroup'), [parsed.data.playlistGroupId]: parsed.data}
		this.store.set('byGroup', byGroup)
		await Promise.resolve()
	}

	get(playlistGroupId: string): PlaylistManifest | null {
		const byGroup = this.store.get('byGroup')
		if (typeof byGroup !== 'object' || byGroup === null || Array.isArray(byGroup)) {
			return null
		}
		const raw = byGroup[playlistGroupId]
		if (!raw) return null
		const parsed = playlistManifestSchema.safeParse(raw)
		return parsed.success ? parsed.data : null
	}

	async remove(playlistGroupId: string): Promise<void> {
		const byGroup = {...this.store.get('byGroup')}
		if (!(playlistGroupId in byGroup)) return
		delete byGroup[playlistGroupId]
		this.store.set('byGroup', byGroup)
		await Promise.resolve()
	}

	// At start: drops the playlists no queued item belongs to, which a crash or an
	// older version left. An empty queue drops nothing, since it can also be one
	// that could not be read this time.
	keepOnlyFor(items: readonly QueueItem[]): void {
		if (items.length === 0) return
		const used = new Set(items.map(item => item.playlistGroupId))
		const byGroup = this.store.get('byGroup') ?? {}
		const kept = Object.entries(byGroup).filter(([playlistGroupId]) => used.has(playlistGroupId))
		if (kept.length < Object.keys(byGroup).length) this.store.set('byGroup', Object.fromEntries(kept))
	}
}
