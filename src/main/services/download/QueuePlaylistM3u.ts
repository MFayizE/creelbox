// Serialized `.m3u` writes for playlist groups.
//
// Extracted from QueueService because writing a playlist artifact is a
// side-effect of items completing, not part of being the queue-of-record.
// Owns only the per-group promise chain that keeps concurrent writes to one
// path from racing.

import log from 'electron-log/main.js'
import type {PlaylistManifest} from '@shared/playlistManifest.js'
import type {QueueItem} from '@shared/types.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {PlaylistManifestStore} from '@main/stores/PlaylistManifestStore.js'
import type {QueueItem} from '@shared/types.js'

const logger = log.scope('queue')

export interface PlaylistM3uDeps {
	manifestStore: PlaylistManifestStore
	writeM3u: (manifest: PlaylistManifest) => Promise<void>
}

export class QueuePlaylistM3u {
	private readonly chains = new Map<string, Promise<void>>()

	constructor(private readonly deps: PlaylistM3uDeps | undefined) {}

	// The playlist file grows with each completed item of the group.
	writeAfter(item: QueueItem): void {
		const playlistGroupId = item.playlistGroupId
		if (item.status !== QUEUE_STATUS.done || !playlistGroupId || item.writeM3u === false) return
		void this.write(playlistGroupId, item.outputDir).catch(err => {
			logger.error('Failed to write playlist M3U', {playlistGroupId, error: err instanceof Error ? err.message : String(err)})
		})
	}

	// `outputDir` is the folder the finished item was saved in: the list names the
	// files beside it, and the rest of a playlist can be sent to another folder.
	private write(playlistGroupId: string, outputDir: string): Promise<void> {
		// Serialize per group: two items in the same playlist can complete in the
		// same tick, so overlapping writeFile() calls would race on one .m3u path.
		// Chaining keeps them sequential (writes are idempotent — file rebuilt from disk).
		const prev = this.chains.get(playlistGroupId) ?? Promise.resolve()
		const next = prev.then(() => this.writeOnce(playlistGroupId, outputDir))
		const stored = next.catch(() => {})
		this.chains.set(playlistGroupId, stored)
		// Drop the entry once it settles, unless a newer write already replaced it
		// — otherwise the map retains one promise per group for the app's lifetime.
		void stored.finally(() => {
			if (this.chains.get(playlistGroupId) === stored) this.chains.delete(playlistGroupId)
		})
		return next
	}

	private async writeOnce(playlistGroupId: string, outputDir: string): Promise<void> {
		if (!this.deps) return
		const manifest = this.deps.manifestStore.get(playlistGroupId)
		if (!manifest) return
		await this.deps.writeM3u({...manifest, outputDir})
	}

	// Forgets the playlist of an item that left the queue, once no other row of it
	// is left. `remaining` holds the queue's rows and those an undo can bring back.
	async release(item: QueueItem, remaining: readonly QueueItem[]): Promise<void> {
		const groupId = item.playlistGroupId
		if (!this.deps || !groupId || remaining.some(row => row.playlistGroupId === groupId)) return
		// Its last write may still be reading the list.
		await this.chains.get(groupId)
		await this.deps.manifestStore.remove(groupId)
	}
}
