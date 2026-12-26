#!/usr/bin/env bun
// Single source of truth for Android versionCode derivation (M-316).
// Formula: (MAJOR * 1_000_000 + MINOR * 1_000 + PATCH) * 100 + n
// where n is 1..98 for prereleases (alpha/beta/rc) and 99 for final releases.
// Every value for >= 1.0.1 is strictly greater than 1.0.0's legacy code (1_000_000).

export function androidVersionCode(version: string): number {
	const trimmed = version.trim().replace(/^v/, '')
	const match = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)\.(\d+))?$/.exec(trimmed)
	if (!match) {
		throw new Error(`Invalid Android release version: ${version}`)
	}
	const major = Number(match[1])
	const minor = Number(match[2])
	const patch = Number(match[3])
	const preChannel = match[4]
	const preNum = match[5] !== undefined ? Number(match[5]) : undefined
	if (minor >= 1000 || patch >= 1000) {
		throw new Error(`Minor/patch out of range for versionCode: ${version}`)
	}
	let n = 99
	if (preChannel !== undefined) {
		if (preNum === undefined || !Number.isInteger(preNum) || preNum < 1 || preNum > 98) {
			throw new Error(`Prerelease number must be 1..98 for versionCode: ${version}`)
		}
		n = preNum
	}
	const core = major * 1_000_000 + minor * 1_000 + patch
	return core * 100 + n
}

if (import.meta.main) {
	const version = process.argv[2]
	if (!version) {
		console.error('Usage: bun scripts/androidVersion.ts <version>')
		process.exit(1)
	}
	console.log(androidVersionCode(version))
}
