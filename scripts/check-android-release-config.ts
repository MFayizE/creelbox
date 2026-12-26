// Checks the configuration an Android release is built from. Runs in the release
// workflow, on the file that `cap sync android` has just written:
//
//   bun scripts/check-android-release-config.ts <capacitor.config.json>
//
// Fails unless the file is there, can be read, and leaves out both settings or
// says `false`. Any other value fails too: Android also reads the text "true" as
// true. Left out, Capacitor allows a debugger in debug builds only and keeps the
// keyboard's own connection.

import {readFileSync} from 'node:fs'

const FORBIDDEN = {webContentsDebuggingEnabled: 'a release would accept a remote debugger', captureInput: 'keyboard text would run as script in the page'} as const

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

function problems(path: string | undefined): string[] {
	if (path === undefined) return ['No file was named.']
	let config: unknown
	try {
		config = JSON.parse(readFileSync(path, 'utf8'))
	} catch (error) {
		return [`${path} cannot be read: ${error instanceof Error ? error.message : String(error)}`]
	}
	if (!isRecord(config) || !isRecord(config.android)) return [`${path} is not a Capacitor configuration with an "android" part.`]
	const {android} = config
	return Object.entries(FORBIDDEN).flatMap(([name, risk]) => (android[name] === undefined || android[name] === false ? [] : [`android.${name} is ${JSON.stringify(android[name])}: ${risk}. Remove it from apps/android/capacitor.config.ts.`]))
}

const found = problems(process.argv[2])
for (const problem of found) console.error(`::error::${problem}`)
if (found.length > 0) process.exit(1)
console.log('[android-release-config] OK — no debugger and no captured keyboard input')
