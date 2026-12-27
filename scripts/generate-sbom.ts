#!/usr/bin/env bun
// Generates a deterministic CycloneDX 1.5 JSON SBOM (parts list) from
// package.json with zero external dependencies (M-324): publish-release runs it
// without `bun install`, so import only node: built-ins.
//
// Usage:
//   bun scripts/generate-sbom.ts [--package-json package.json] [--output creelbox.cdx.json]

import {readFileSync, writeFileSync} from 'node:fs'
import {parseArgs} from 'node:util'

export interface CycloneDxComponent {
	type: 'library'
	name: string
	version: string
	purl: string
}

export interface CycloneDxBom {
	bomFormat: 'CycloneDX'
	specVersion: '1.5'
	version: 1
	metadata: {component: {type: 'application'; name: string; version: string}}
	components: CycloneDxComponent[]
}

export interface SbomInput {
	name: string
	version: string
	dependencies?: Record<string, string>
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringRecord(value: unknown): value is Record<string, string> {
	return isRecord(value) && Object.values(value).every(entry => typeof entry === 'string')
}

export function parsePackageJson(value: unknown): SbomInput {
	if (!isRecord(value)) throw new Error('package.json is not an object')
	const {name, version, dependencies} = value
	if (typeof name !== 'string' || typeof version !== 'string') throw new Error('package.json has no name or version')
	if (dependencies === undefined) return {name, version}
	if (!isStringRecord(dependencies)) throw new Error('package.json dependencies are not a map of version strings')
	return {name, version, dependencies}
}

function normalizeSpec(spec: string): string {
	return spec.replace(/^[~^]/, '')
}

function buildPurl(name: string, version: string): string {
	if (name.startsWith('@')) {
		const [scope, pkg] = name.split('/')
		return `pkg:npm/${encodeURIComponent(scope ?? '')}/${encodeURIComponent(pkg ?? '')}@${encodeURIComponent(version)}`
	}
	return `pkg:npm/${encodeURIComponent(name)}@${encodeURIComponent(version)}`
}

export function buildCycloneDxSbom(input: SbomInput): CycloneDxBom {
	const entries = Object.entries(input.dependencies ?? {}).toSorted(([a], [b]) => a.localeCompare(b))
	const components: CycloneDxComponent[] = entries.map(([name, rawVersion]) => {
		const version = normalizeSpec(rawVersion)
		return {type: 'library', name, version, purl: buildPurl(name, version)}
	})
	return {bomFormat: 'CycloneDX', specVersion: '1.5', version: 1, metadata: {component: {type: 'application', name: input.name, version: input.version}}, components}
}

function main(argv: string[]): number {
	const {values} = parseArgs({args: argv, options: {'package-json': {type: 'string', default: 'package.json'}, output: {type: 'string', default: 'creelbox.cdx.json'}}})
	const pkg = parsePackageJson(JSON.parse(readFileSync(values['package-json'], 'utf8')))
	const bom = buildCycloneDxSbom(pkg)
	writeFileSync(values.output, `${JSON.stringify(bom, null, 2)}\n`)
	console.error(`Wrote ${values.output} (${bom.components.length} runtime dependencies)`)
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
