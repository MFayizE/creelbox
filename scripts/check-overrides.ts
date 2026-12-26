#!/usr/bin/env bun
// Audits package.json overrides against documented reasons (M-175, M-329).
// Keeps package.json and bun.lock untouched when offline; reports undocumented
// overrides and entries flagged for removal once registry resolution is online.

import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {z} from 'zod'

export interface OverrideMeta {
	reason: string
	pendingRemoval?: boolean
}

export const OVERRIDE_REASONS: Record<string, OverrideMeta> = {
	'app-builder-lib': {reason: 'Keep electron-builder subpackages aligned to 26.18.1'},
	'builder-util': {reason: 'Keep electron-builder subpackages aligned to 26.18.1'},
	'dmg-builder': {reason: 'Keep electron-builder subpackages aligned to 26.18.1'},
	'electron-publish': {reason: 'Keep electron-builder subpackages aligned to 26.18.1'},
	'js-yaml': {reason: 'Aligned with direct devDependency pin 4.3.3 (M-168)'},
	postcss: {reason: 'Aligned with direct devDependency pin 8.5.35 (M-168)'},
	tar: {reason: 'Security pin for tar extraction'},
	tmp: {reason: 'Security pin for temp file handling'},
	vite: {reason: 'Catalog pin to @voidzero-dev/vite-plus-core'},
	vitest: {reason: 'Catalog pin to vite-plus Vitest version'}
}

export interface OverrideAuditReport {
	undocumented: string[]
	pendingRemoval: string[]
	documentedCount: number
}

export function auditOverrides(overrides: Record<string, string>, reasons: Record<string, OverrideMeta>): OverrideAuditReport {
	const undocumented: string[] = []
	const pendingRemoval: string[] = []
	let documentedCount = 0
	for (const name of Object.keys(overrides).toSorted()) {
		const meta = reasons[name]
		if (!meta) {
			undocumented.push(name)
			continue
		}
		documentedCount++
		if (meta.pendingRemoval) pendingRemoval.push(name)
	}
	return {undocumented, pendingRemoval, documentedCount}
}

const pkgSchema = z.object({overrides: z.record(z.string(), z.string()).optional()})

function main(): number {
	const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
	const pkg = pkgSchema.parse(JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')))
	const report = auditOverrides(pkg.overrides ?? {}, OVERRIDE_REASONS)
	console.log(`[check:overrides] ${report.documentedCount} documented, ${report.pendingRemoval.length} pending online removal, ${report.undocumented.length} undocumented`)
	if (report.undocumented.length > 0) {
		console.error(`ERR: undocumented overrides: ${report.undocumented.join(', ')}`)
		return 1
	}
	return 0
}

if (import.meta.main) {
	process.exitCode = main()
}
