#!/usr/bin/env bun
// Summarizes and checks native binary/runtime versions pinned in the repo
// (Electron, Node, yt-dlp desktop & Android, QuickJS-ng, Chaquopy) (M-174).

import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {z} from 'zod'
import {YT_DLP_PIN} from '../src/main/services/binary/YtDlpPin.js'

export interface NativePin {
	name: string
	version: string
}

export interface NativePinInput {
	electron: string
	node: string
	ytDlpDesktop: string
	ytDlpAndroid: string | null
	quickJs: string | null
	chaquopy: string | null
}

export function parsePythonRequirement(gradleText: string, packageName: string): string | null {
	for (const match of gradleText.matchAll(/install\("([^"=]+)==([^"]+)"\)/g)) {
		if (match[1] === packageName) return match[2] ?? null
	}
	return null
}

export function parseGradleProperty(gradleText: string, propertyName: string): string | null {
	for (const match of gradleText.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*=\s*['"]([^'"]+)['"]/g)) {
		if (match[1] === propertyName) return match[2] ?? null
	}
	return null
}

export function parseChaquopyVersion(gradleText: string): string | null {
	const match = /classpath\s+['"]com\.chaquo\.python:gradle:([^'"]+)['"]/.exec(gradleText)
	return match?.[1] ?? null
}

export function parseQuickJsVersion(scriptText: string): string | null {
	const match = /const\s+QUICKJS_VERSION\s*=\s*['"]([^'"]+)['"]/.exec(scriptText)
	return match?.[1] ?? null
}

export function summarizeNativePins(input: NativePinInput): NativePin[] {
	return [
		{name: 'electron', version: input.electron},
		{name: 'node', version: input.node},
		{name: 'yt-dlp (desktop)', version: input.ytDlpDesktop},
		{name: 'yt-dlp (android)', version: input.ytDlpAndroid ?? 'missing'},
		{name: 'quickjs-ng', version: input.quickJs ?? 'missing'},
		{name: 'chaquopy', version: input.chaquopy ?? 'missing'}
	]
}

const pkgSchema = z.object({devDependencies: z.object({electron: z.string()})})

function main(): number {
	const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
	const pkg = pkgSchema.parse(JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')))
	const nodeVersion = readFileSync(path.join(root, '.node-version'), 'utf8').trim()
	const androidGradle = readFileSync(path.join(root, 'apps/android/android/app/build.gradle'), 'utf8')
	const rootGradle = readFileSync(path.join(root, 'apps/android/android/build.gradle'), 'utf8')
	const fetchQuickJs = readFileSync(path.join(root, 'apps/android/scripts/fetch-quickjs.ts'), 'utf8')
	const pins = summarizeNativePins({electron: pkg.devDependencies.electron, node: nodeVersion, ytDlpDesktop: YT_DLP_PIN.version, ytDlpAndroid: parsePythonRequirement(androidGradle, 'yt-dlp'), quickJs: parseQuickJsVersion(fetchQuickJs), chaquopy: parseChaquopyVersion(rootGradle)})
	for (const pin of pins) console.log(`${pin.name}: ${pin.version}`)
	return 0
}

if (import.meta.main) {
	process.exitCode = main()
}
