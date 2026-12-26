#!/usr/bin/env bun
// Enforces the inward dependency boundary for src/shared/ (M-181, ADR 0005):
// shared code must not import Electron, main-process, or renderer modules.

import {readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const IMPORT_RE = /\b(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g
const FORBIDDEN_RE = /^(?:electron(?:\/|$)|@main(?:\/|$)|@renderer(?:\/|$)|\.\.\/(?:main|renderer)(?:\/|$))/

export function findSharedBoundaryViolations(filePath: string, source: string): string[] {
	const violations: string[] = []
	for (const match of source.matchAll(IMPORT_RE)) {
		const spec = match[1]
		if (spec && FORBIDDEN_RE.test(spec)) {
			violations.push(`${filePath} -> ${spec}`)
		}
	}
	return violations
}

function walkTsFiles(dir: string): string[] {
	const out: string[] = []
	for (const entry of readdirSync(dir, {withFileTypes: true})) {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) out.push(...walkTsFiles(full))
		else if (/\.(?:ts|tsx)$/.test(entry.name)) out.push(full)
	}
	return out
}

function main(): number {
	const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
	const sharedDir = path.join(root, 'src', 'shared')
	const violations: string[] = []
	for (const file of walkTsFiles(sharedDir)) {
		const rel = path.relative(root, file).replaceAll('\\', '/')
		const source = readFileSync(file, 'utf8')
		violations.push(...findSharedBoundaryViolations(rel, source))
	}
	if (violations.length > 0) {
		console.error(`[shared-boundary] ${violations.length} forbidden import(s) found:`)
		for (const v of violations) console.error(`  ${v}`)
		return 1
	}
	console.log('[shared-boundary] OK — src/shared/ imports no electron, main, or renderer modules.')
	return 0
}

if (import.meta.main) {
	process.exitCode = main()
}
