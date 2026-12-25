import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const ANDROID_CI = readFileSync(path.join(ROOT, '.github/workflows/android-ci.yml'), 'utf8')
const CHECK_PINS = readFileSync(path.join(ROOT, 'scripts/check-dependency-pins.mjs'), 'utf8')

describe('IMP-038 Android quality & merge gates', () => {
	it('M-179: android-ci.yml triggers on scripts/check-android-release-config.ts and check:pins covers apps/android/package.json', () => {
		expect(ANDROID_CI).toContain("'scripts/check-android-release-config.ts'")
		expect(CHECK_PINS).toContain('apps/android/package.json')
	})

	it('M-005b: android-ci.yml exposes an always-run "Android gate" job depending on both smoke jobs', () => {
		expect(ANDROID_CI).toContain('name: Android gate')
		expect(ANDROID_CI).toContain('needs: [android-web-smoke, android-apk-smoke]')
	})

	it('M-180: android-ci.yml runs :app:lintDebug and verifies both arm64-v8a and x86_64 libqjs.so', () => {
		expect(ANDROID_CI).toContain(':app:lintDebug')
		expect(ANDROID_CI).toContain('lib/arm64-v8a/libqjs.so')
		expect(ANDROID_CI).toContain('lib/x86_64/libqjs.so')
	})

	it('M-342: Capacitor template example tests and google-services plugin leftovers are removed', () => {
		expect(existsSync(path.join(ROOT, 'apps/android/android/app/src/test/java/com/getcapacitor/myapp/ExampleUnitTest.java'))).toBe(false)
		expect(existsSync(path.join(ROOT, 'apps/android/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java'))).toBe(false)
		expect(readFileSync(path.join(ROOT, 'apps/android/android/build.gradle'), 'utf8')).not.toContain('google-services')
		expect(readFileSync(path.join(ROOT, 'apps/android/android/app/build.gradle'), 'utf8')).not.toContain('google-services')
	})
})
