import fs from 'node:fs'
import fsPromises from 'node:fs/promises'
import path from 'node:path'

// Tracks detached Unix process groups (yt-dlp / FFmpeg) so a later launch can
// clean up orphaned helpers left behind by a SIGKILL or hard crash (M-189).
// To avoid ever signaling a foreign process whose PID/PGID was reused, all
// three values (pgid, execPath, startTime) must match before signaling.

export interface TrackedChildGroup {
	pgid: number
	execPath: string
	startTime: string
}

export interface ProcessIdentity {
	execPath: string
	startTime: string
}

export interface SweepOrphansDeps {
	platform?: NodeJS.Platform
	inspectProcess?: (pid: number) => Promise<ProcessIdentity | null>
	killGroup?: (pgid: number, signal: NodeJS.Signals) => void
}

const REGISTRY_FILE = 'active-child-groups.json'
let activeRegistryPath: string | null = null
const activeGroups = new Map<number, TrackedChildGroup>()

export function configureChildGroupRegistry(userDataDir: string): string {
	activeRegistryPath = path.join(userDataDir, REGISTRY_FILE)
	return activeRegistryPath
}

function parseRegistry(raw: string): TrackedChildGroup[] {
	try {
		const parsed: unknown = JSON.parse(raw)
		if (!Array.isArray(parsed)) return []
		return parsed.filter((entry): entry is TrackedChildGroup => {
			if (typeof entry !== 'object' || entry === null) return false
			const r = entry as Record<string, unknown>
			return typeof r.pgid === 'number' && Number.isInteger(r.pgid) && r.pgid > 0 && typeof r.execPath === 'string' && r.execPath.length > 0 && typeof r.startTime === 'string' && r.startTime.length > 0
		})
	} catch {
		return []
	}
}

async function readLinuxProcessIdentity(pid: number): Promise<ProcessIdentity | null> {
	try {
		const [statRaw, cmdlineRaw] = await Promise.all([fsPromises.readFile(`/proc/${pid}/stat`, 'utf8'), fsPromises.readFile(`/proc/${pid}/cmdline`, 'utf8')])
		const closeParen = statRaw.lastIndexOf(')')
		if (closeParen === -1) return null
		const fields = statRaw
			.slice(closeParen + 2)
			.trim()
			.split(/\s+/)
		const startTime = fields[19] // field 22 in /proc/<pid>/stat
		const execPath = cmdlineRaw.split('\0')[0] ?? ''
		if (!startTime || !execPath) return null
		return {execPath, startTime}
	} catch {
		return null
	}
}

function flushRegistrySync(): void {
	if (!activeRegistryPath) return
	try {
		if (activeGroups.size === 0) {
			fs.rmSync(activeRegistryPath, {force: true})
			return
		}
		fs.writeFileSync(activeRegistryPath, JSON.stringify([...activeGroups.values()]), 'utf8')
	} catch {
		// Best-effort persistence for crash cleanup.
	}
}

export async function registerActiveChildGroup(pgid: number, execPath: string, inspectProcess: (pid: number) => Promise<ProcessIdentity | null> = readLinuxProcessIdentity): Promise<void> {
	if (process.platform === 'win32' || !activeRegistryPath || !Number.isInteger(pgid) || pgid <= 0) return
	const identity = await inspectProcess(pgid)
	if (!identity) return
	activeGroups.set(pgid, {pgid, execPath: execPath || identity.execPath, startTime: identity.startTime})
	flushRegistrySync()
}

export function unregisterActiveChildGroup(pgid: number): void {
	if (!activeGroups.delete(pgid)) return
	flushRegistrySync()
}

export async function sweepOrphanedChildGroups(registryPath: string, deps: SweepOrphansDeps = {}): Promise<number[]> {
	const platform = deps.platform ?? process.platform
	if (platform === 'win32') return []

	let entries: TrackedChildGroup[]
	try {
		entries = parseRegistry(await fsPromises.readFile(registryPath, 'utf8'))
	} catch {
		return []
	}

	const inspect = deps.inspectProcess ?? (platform === 'linux' ? readLinuxProcessIdentity : () => Promise.resolve(null))
	const killGroup = deps.killGroup ?? ((pgid, signal) => process.kill(-pgid, signal))
	const signaled: number[] = []

	for (const entry of entries) {
		const live = await inspect(entry.pgid)
		if (!live) continue
		if (live.execPath !== entry.execPath || live.startTime !== entry.startTime) continue
		try {
			killGroup(entry.pgid, 'SIGTERM')
			signaled.push(entry.pgid)
		} catch {
			// Process group already exited.
		}
	}

	await fsPromises.rm(registryPath, {force: true}).catch(() => undefined)
	return signaled
}
