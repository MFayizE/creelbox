#!/usr/bin/env bun
// Checks package licences against the permitted SPDX allowlist (OD-046 default (a))
// and generates a deterministic sorted package notices section (M-165 step b).

export interface PackageLicenceEntry {
	name: string
	version: string
	license: string
}

export const PERMITTED_LICENCES = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', 'MPL-2.0', '0BSD', 'CC0-1.0', 'Unlicense', 'Python-2.0', 'PSF-2.0', 'BlueOak-1.0.0', 'MIT-0'])

export interface LicenceCheckResult {
	permitted: PackageLicenceEntry[]
	disallowed: PackageLicenceEntry[]
}

export function checkPackageLicences(entries: readonly PackageLicenceEntry[], allowlist: ReadonlySet<string>): LicenceCheckResult {
	const permitted: PackageLicenceEntry[] = []
	const disallowed: PackageLicenceEntry[] = []
	for (const entry of entries) {
		if (allowlist.has(entry.license)) permitted.push(entry)
		else disallowed.push(entry)
	}
	return {permitted, disallowed}
}

export function generateNpmNoticesBlock(entries: readonly PackageLicenceEntry[]): string {
	const sorted = [...entries].toSorted((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version))
	const lines = ['Npm runtime packages (generated):', '']
	for (const entry of sorted) {
		lines.push(`- ${entry.name}@${entry.version} (${entry.license})`)
	}
	return `${lines.join('\n')}\n`
}
