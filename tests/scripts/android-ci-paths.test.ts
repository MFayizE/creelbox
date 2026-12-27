import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import yaml from 'js-yaml'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const ANDROID_CI = readFileSync(path.join(ROOT, '.github/workflows/android-ci.yml'), 'utf8')
const CHECK_PINS = readFileSync(path.join(ROOT, 'scripts/check-dependency-pins.mjs'), 'utf8')

function asRecord(value: unknown): Record<string, unknown> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		throw new Error('Expected YAML mapping')
	}
	return value as Record<string, unknown>
}

describe('IMP-038 Android quality & merge gates', () => {
	it('M-005b: removes workflow-level paths filters and pull_request branches filter so Android gate never deadlocks', () => {
		const doc = asRecord(yaml.load(ANDROID_CI))
		const on = asRecord(doc.on)
		const push = asRecord(on.push)
		const pr = on.pull_request === null ? {} : asRecord(on.pull_request)
		expect(push.paths).toBeUndefined()
		expect(pr.paths).toBeUndefined()
		expect(pr.branches).toBeUndefined()
		expect(push.branches).toEqual(['main'])
		expect(on).toHaveProperty('workflow_dispatch')
	})

	it('M-179: job-level changes filter watches all Android inputs and check:pins covers apps/android/package.json', () => {
		const doc = asRecord(yaml.load(ANDROID_CI))
		const jobs = asRecord(doc.jobs)
		expect(jobs.changes).toBeDefined()
		for (const watched of ['apps/android/**', 'src/shared/**', 'src/renderer/**', 'package.json', 'bun.lock', 'scripts/check-android-release-config.ts', '.github/workflows/android-ci.yml']) {
			expect(ANDROID_CI).toContain(`'${watched}'`)
		}
		expect(ANDROID_CI).toContain('dorny/paths-filter@ceb8a2b8f2d89434be7ff52d3de7ec3738c5cc9d')
		expect(CHECK_PINS).toContain('apps/android/package.json')
	})

	it('M-005b: android-gate always runs via suite-gate and smoke jobs are gated on needs.changes.outputs.run', () => {
		const doc = asRecord(yaml.load(ANDROID_CI))
		const jobs = asRecord(doc.jobs)
		const web = asRecord(jobs['android-web-smoke'])
		const apk = asRecord(jobs['android-apk-smoke'])
		const gate = asRecord(jobs['android-gate'])
		expect(web.needs).toBe('changes')
		expect(apk.needs).toBe('changes')
		expect(String(web.if)).toContain("needs.changes.outputs.run == 'true'")
		expect(String(apk.if)).toContain("needs.changes.outputs.run == 'true'")
		expect(gate.name).toBe('Android gate')
		expect(gate.needs).toEqual(['changes', 'android-web-smoke', 'android-apk-smoke'])
		expect(String(gate.if)).toContain('always()')
		expect(ANDROID_CI).toContain('./.github/actions/suite-gate')
	})

	it('M-180: android-ci.yml runs :app:lintDebug and verifies both arm64-v8a and x86_64 libqjs.so', () => {
		expect(ANDROID_CI).toContain(':app:lintDebug')
		expect(ANDROID_CI).toContain('lib/arm64-v8a/libqjs.so')
		expect(ANDROID_CI).toContain('lib/x86_64/libqjs.so')
	})

	it('the on-device tests run on an emulator that Gradle starts, before the gate', () => {
		const jobs = asRecord(asRecord(yaml.load(ANDROID_CI)).jobs)
		const steps = JSON.stringify(asRecord(jobs['android-apk-smoke']).steps)
		expect(steps).toContain('99-kvm4all.rules')
		expect(steps).toContain('./gradlew :app:pixelDebugAndroidTest')
		// Gradle also succeeds when the emulator could not start a single test.
		expect(steps.indexOf("grep -rq '<testcase '")).toBeGreaterThan(steps.indexOf('./gradlew :app:pixelDebugAndroidTest'))
		expect(readFileSync(path.join(ROOT, 'apps/android/android/app/build.gradle'), 'utf8')).toMatch(/localDevices \{\s+pixel \{/)
	})

	it('M-342: Capacitor template example tests and google-services plugin leftovers are removed', () => {
		expect(existsSync(path.join(ROOT, 'apps/android/android/app/src/test/java/com/getcapacitor/myapp/ExampleUnitTest.java'))).toBe(false)
		expect(existsSync(path.join(ROOT, 'apps/android/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java'))).toBe(false)
		expect(readFileSync(path.join(ROOT, 'apps/android/android/build.gradle'), 'utf8')).not.toContain('google-services')
		expect(readFileSync(path.join(ROOT, 'apps/android/android/app/build.gradle'), 'utf8')).not.toContain('google-services')
	})
})
