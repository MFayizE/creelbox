import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const read = (rel: string): string => readFileSync(path.resolve(rel), 'utf8')

describe('IMP-063 cross-platform E2E and testing coverage', () => {
	it('M-017 (OD-034 default (a)): runs @core E2E on Windows PRs and macOS nightly', () => {
		const e2e = read('.github/workflows/e2e-fixtures.yml')
		const nightly = read('.github/workflows/startup-nightly.yml')
		const workflowsSpec = read('tests/e2e/fixture-workflows.spec.ts')
		expect(e2e).toContain('windows-core:')
		expect(e2e).toContain('--grep "@core"')
		expect(nightly).toContain('macos-e2e-core:')
		expect(nightly).toContain('--grep "@core"')
		expect(workflowsSpec).toContain('@core')
	})

	it('M-148: adds segmentedIds and sponsorblockIds hooks to FixtureServerBehavior', () => {
		const harness = read('tests/e2e/fixtureHarness.ts')
		expect(harness).toContain('segmentedIds')
		expect(harness).toContain('sponsorblockIds')
	})

	it('M-149: fixtureHarness downloads yt-dlp from shared YtDlpPin instead of latest', () => {
		const harness = read('tests/e2e/fixtureHarness.ts')
		expect(harness).toContain('YtDlpPin')
		expect(harness).not.toContain('releases/latest/download')
	})

	it('M-150: Windows CI runs workspace package tests', () => {
		const ci = read('.github/workflows/ci.yml')
		const winSection = ci.slice(ci.indexOf('test-windows:'))
		expect(winSection).toContain('bun run --filter yt-dlp-bridge test')
		expect(winSection).toContain('bun run --filter ytdlp-errors test')
	})

	it('M-303: runs unit tests on macOS in nightly workflow', () => {
		const nightly = read('.github/workflows/startup-nightly.yml')
		expect(nightly).toContain('macos-unit-tests:')
		expect(nightly).toContain('bun run test')
	})

	it('M-304: fixtureProductE2E saves diagnostic artifacts on failure without cookies', () => {
		const product = read('tests/e2e/fixtureProductE2E.ts')
		expect(product).toContain('fixture-diagnostics-')
		expect(product).toContain('queue.json')
		expect(product).toContain('requests.json')
		expect(product).toContain('failure.png')
	})
})
