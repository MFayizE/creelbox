#!/usr/bin/env bun
// Idempotent version guard for downstream release channels (Scoop, Homebrew,
// Flatpak repo). Reads the channel's current published version and decides
// whether publishing the target version should proceed, skip cleanly (equal),
// or fail closed (refuse downgrade).
//
// Usage:
//   bun scripts/publish-channel.ts check --channel scoop|homebrew|flatpak \
//     --target <version> (--current <version> | --file <path>)

import {readFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {z} from 'zod'

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/

interface ParsedVersion {
	major: number
	minor: number
	patch: number
	prerelease: string[]
}

function parseVersion(raw: string): ParsedVersion {
	const match = SEMVER_RE.exec(raw.trim())
	if (!match) throw new Error(`Invalid semver version: "${raw}"`)
	return {major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), prerelease: match[4] ? match[4].split('.') : []}
}

export function compareVersions(a: string, b: string): number {
	const va = parseVersion(a)
	const vb = parseVersion(b)
	if (va.major !== vb.major) return va.major > vb.major ? 1 : -1
	if (va.minor !== vb.minor) return va.minor > vb.minor ? 1 : -1
	if (va.patch !== vb.patch) return va.patch > vb.patch ? 1 : -1
	if (va.prerelease.length === 0 && vb.prerelease.length === 0) return 0
	if (va.prerelease.length === 0) return 1
	if (vb.prerelease.length === 0) return -1
	const len = Math.max(va.prerelease.length, vb.prerelease.length)
	for (let i = 0; i < len; i++) {
		const pa = va.prerelease[i]
		const pb = vb.prerelease[i]
		if (pa === undefined) return -1
		if (pb === undefined) return 1
		if (pa === pb) continue
		const na = /^\d+$/.test(pa)
		const nb = /^\d+$/.test(pb)
		if (na && nb) return Number(pa) > Number(pb) ? 1 : -1
		if (na !== nb) return na ? -1 : 1
		return pa > pb ? 1 : -1
	}
	return 0
}

export type ChannelAction = 'publish' | 'skip-equal' | 'refuse-downgrade'

export function decideChannelAction(currentVersion: string | null, targetVersion: string): ChannelAction {
	if (currentVersion === null || currentVersion.trim() === '') return 'publish'
	const cmp = compareVersions(targetVersion, currentVersion)
	if (cmp > 0) return 'publish'
	if (cmp === 0) return 'skip-equal'
	return 'refuse-downgrade'
}

const scoopManifestSchema = z.object({version: z.string().optional()})

export function extractScoopVersion(jsonText: string): string | null {
	const parsed = scoopManifestSchema.parse(JSON.parse(jsonText))
	const trimmed = parsed.version?.trim() ?? ''
	return trimmed.length > 0 ? trimmed : null
}

export function extractHomebrewVersion(rbText: string): string | null {
	const match = /^\s*version\s+"([^"]+)"/m.exec(rbText)
	const trimmed = match?.[1]?.trim() ?? ''
	return trimmed.length > 0 ? trimmed : null
}

export function extractChannelVersion(channel: 'scoop' | 'homebrew' | 'flatpak', text: string): string | null {
	if (channel === 'scoop') return extractScoopVersion(text)
	if (channel === 'homebrew') return extractHomebrewVersion(text)
	const trimmed = text.trim()
	return trimmed || null
}

const channelSchema = z.enum(['scoop', 'homebrew', 'flatpak'])

function main(argv: string[]): number {
	const [command, ...rest] = argv
	if (command !== 'check') {
		console.error('usage: publish-channel.ts check --channel scoop|homebrew|flatpak --target <version> (--current <version> | --file <path>)')
		return 2
	}
	const {values} = parseArgs({args: rest, options: {channel: {type: 'string'}, target: {type: 'string'}, current: {type: 'string'}, file: {type: 'string'}}})
	const channel = channelSchema.parse(values.channel)
	if (!values.target) {
		console.error('--target is required')
		return 2
	}
	let currentVersion: string | null = null
	if (values.current !== undefined) {
		currentVersion = values.current.trim() || null
	} else if (values.file) {
		try {
			const content = readFileSync(values.file, 'utf8')
			currentVersion = extractChannelVersion(channel, content)
		} catch (error) {
			if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
				currentVersion = null
			} else {
				throw error
			}
		}
	}
	const action = decideChannelAction(currentVersion, values.target)
	console.log(action)
	if (action === 'refuse-downgrade') {
		console.error(`ERR: refusing to downgrade ${channel} from ${currentVersion} to ${values.target}`)
		return 1
	}
	if (action === 'skip-equal') {
		console.error(`Note: ${channel} is already at ${values.target}; skipping update.`)
	}
	return 0
}

if (import.meta.main) {
	try {
		process.exitCode = main(process.argv.slice(2))
	} catch (error) {
		console.error(`ERR: ${error instanceof Error ? error.message : String(error)}`)
		process.exitCode = 1
	}
}
