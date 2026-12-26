import {readFileSync, readdirSync, statSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it, vi} from 'vite-plus/test'

let mockNativePlatform = true
let mockPluginAvailable = false

vi.mock('@capacitor/core', () => ({Capacitor: {isNativePlatform: () => mockNativePlatform, getPlatform: () => 'android', isPluginAvailable: () => mockPluginAvailable}, registerPlugin: () => ({})}))

import {parseNativeProbeJson} from '../src/bridge/androidEnginePlugin.js'
import {parseFinishedDownload} from '../src/bridge/downloadResults.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'
import {createFakeEngine} from './fakeEngine.js'

const androidSrcDir = path.resolve(import.meta.dirname, '../src')
const fixturesDir = path.resolve(import.meta.dirname, 'fixtures/contract')

function collectSourceFiles(dir: string): string[] {
	const files: string[] = []
	for (const entry of readdirSync(dir)) {
		const full = path.join(dir, entry)
		if (statSync(full).isDirectory()) {
			files.push(...collectSourceFiles(full))
		} else if (/\.(ts|tsx)$/.test(entry)) {
			files.push(full)
		}
	}
	return files
}

describe('IMP-040 Android narrow contract & mock removal', () => {
	it('forbids importing browserMock or src/renderer/src/dev from apps/android/src (M-083)', () => {
		const offenders: string[] = []
		for (const file of collectSourceFiles(androidSrcDir)) {
			const content = readFileSync(file, 'utf8')
			if (/browserMock|@renderer\/dev|src\/renderer\/src\/dev/.test(content)) {
				offenders.push(path.relative(androidSrcDir, file))
			}
		}
		expect(offenders).toEqual([])
	})

	it('throws a clear error when CreelboxEngine is missing on a native phone (M-083)', () => {
		mockNativePlatform = true
		mockPluginAvailable = false
		delete (window as {appApi?: unknown}).appApi

		expect(() => installAndroidBridge()).toThrow(/CreelboxEngine|native.*engine/i)
	})

	it('createFakeEngine throws for unconfigured plugin methods (M-136)', async () => {
		const engine = createFakeEngine()
		expect(() => engine.getDeviceAbi()).toThrow(/getDeviceAbi.*not configured/i)
		const configured = createFakeEngine({getDeviceAbi: () => Promise.resolve({abi: 'arm64-v8a'})})
		await expect(configured.getDeviceAbi()).resolves.toEqual({abi: 'arm64-v8a'})
	})

	it('parses shared contract JSON fixtures and rejects missing required fields (M-136)', () => {
		const probeRaw = readFileSync(path.join(fixturesDir, 'probe-video.json'), 'utf8')
		const probeObj = JSON.parse(probeRaw) as Record<string, unknown>
		expect(parseNativeProbeJson(probeRaw, String(probeObj.webpageUrl)).ok).toBe(true)

		const brokenProbe = {...probeObj}
		delete brokenProbe.kind
		expect(parseNativeProbeJson(JSON.stringify(brokenProbe), String(probeObj.webpageUrl)).ok).toBe(false)

		const resultRaw = readFileSync(path.join(fixturesDir, 'download-result.json'), 'utf8')
		const resultObj = JSON.parse(resultRaw) as Record<string, unknown>
		expect(parseFinishedDownload(resultObj)).not.toBeNull()

		const brokenResult = {...resultObj}
		delete brokenResult.jobId
		expect(parseFinishedDownload(brokenResult)).toBeNull()
	})
})
