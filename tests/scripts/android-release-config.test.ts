// The release job builds the APK from the configuration that `cap sync` writes.
// Two settings in it must never be on in a release: a debugger for the page, and
// keyboard text that Capacitor runs as script.

import {spawnSync} from 'node:child_process'
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import yaml from 'js-yaml'
import {afterEach, beforeEach, describe, expect, it} from 'vite-plus/test'

const SCRIPT = 'scripts/check-android-release-config.ts'
const GENERATED = 'apps/android/android/app/src/main/assets/capacitor.config.json'
const SAFE = {appId: 'com.creelbox.app', android: {backgroundColor: '#071b18', allowMixedContent: false}}

let dir = ''
beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), 'android-release-config-'))))
afterEach(() => rmSync(dir, {recursive: true, force: true}))

function check(...args: string[]): {status: number | null; output: string} {
	const {status, stdout, stderr} = spawnSync('bun', [SCRIPT, ...args], {encoding: 'utf8'})
	return {status, output: stdout + stderr}
}

function checkContent(content: string): {status: number | null; output: string} {
	const file = join(dir, 'capacitor.config.json')
	writeFileSync(file, content)
	return check(file)
}

const checkAndroid = (android: unknown): {status: number | null; output: string} => checkContent(JSON.stringify({...SAFE, android}))

describe('the check of the generated Android configuration', () => {
	it('passes when neither setting is there, and when both are off', () => {
		expect(checkContent(JSON.stringify(SAFE)).status).toBe(0)
		expect(checkAndroid({...SAFE.android, captureInput: false, webContentsDebuggingEnabled: false}).status).toBe(0)
	})

	it.each(['webContentsDebuggingEnabled', 'captureInput'])('fails when %s is on, and names it', setting => {
		const {status, output} = checkAndroid({...SAFE.android, [setting]: true})
		expect(status).toBe(1)
		expect(output).toContain(`android.${setting}`)
	})

	// Android's JSON reader takes the text "true" for true.
	it.each(['true', 'TRUE', 1, null])('fails when a setting is %j, which is not plainly off', value => {
		const {status, output} = checkAndroid({...SAFE.android, webContentsDebuggingEnabled: value})
		expect(status).toBe(1)
		expect(output).toContain('android.webContentsDebuggingEnabled')
	})

	it.each([
		['is empty', ''],
		['is cut off', '{"android": {'],
		['is not an object', '[]'],
		['is null', 'null'],
		['has no Android part', '{"appId": "com.creelbox.app"}'],
		['has an Android part of another kind', '{"android": []}']
	])('fails when the file %s', (_name, content) => {
		const {status, output} = checkContent(content)
		expect(status).toBe(1)
		expect(output).toContain('::error::')
	})

	it('fails when the file is missing, or not named', () => {
		expect(check(join(dir, 'missing.json'))).toMatchObject({status: 1, output: expect.stringContaining('::error::') as string})
		expect(check()).toMatchObject({status: 1, output: expect.stringContaining('::error::') as string})
	})
})

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function androidJobSteps(): Record<string, unknown>[] {
	const doc: unknown = yaml.load(readFileSync('.github/workflows/release.yml', 'utf8'))
	const jobs = isRecord(doc) && isRecord(doc.jobs) ? doc.jobs : {}
	const job = jobs['build-android']
	return isRecord(job) && Array.isArray(job.steps) ? job.steps.filter(isRecord) : []
}

describe('the Android release job', () => {
	const runs = androidJobSteps().map(step => (typeof step.run === 'string' ? step.run.trim() : ''))

	it('checks the generated file right after it is written, and before it builds', () => {
		const written = runs.findIndex(run => run.endsWith('bunx cap sync android'))
		expect(written).toBeGreaterThan(-1)
		expect(runs[written + 1]).toBe(`bun ${SCRIPT} ${GENERATED}`)
		expect(runs.findIndex(run => run.includes('assembleRelease'))).toBeGreaterThan(written + 1)
		expect(runs.slice(written + 1).some(run => /\bcap (sync|copy)\b/.test(run))).toBe(false)
	})

	it('stops when the check fails', () => {
		const step = androidJobSteps().find(({run}) => typeof run === 'string' && run.includes(SCRIPT))
		expect(Object.keys(step ?? {}).sort()).toEqual(['name', 'run'])
	})
})
