import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {buildMainWindowOptions} from '@main/windowPresentation.js'
import {journeysForTier} from '../../scripts/startup/journeys.js'
import {inspectStartupLog} from '../../scripts/startup/logOracle.js'
import {readStartupLogAfterClose} from '../../scripts/startup/runJourney.js'

describe('IMP-064 startup and upgrade test hardening', () => {
	it('M-143: release-runbook documents per-release profile sample files', () => {
		const runbook = readFileSync(path.resolve('dev-docs/release-runbook.md'), 'utf8')
		expect(runbook).toContain('sample profile files')
	})

	it('M-144: buildMainWindowOptions returns immediate-show options with theme-aware background', () => {
		const dark = buildMainWindowOptions('dark', false)
		expect(dark.show).toBe(true)
		expect(dark.paintWhenInitiallyHidden).toBe(false)
		expect(dark.backgroundColor).toBe('#071b18')
		const light = buildMainWindowOptions('light', true)
		expect(light.backgroundColor).toBe('#f8faf8')
	})

	it('M-145: journeysForTier disables fork waivers once releases and signed index exist', () => {
		const journeys = journeysForTier('release', {hasPublishedRelease: true, hasSignedIndex: true})
		const fresh = journeys.find(j => j.id === 'fresh-cold')
		expect(fresh).toBeDefined()
		const log = '[2026-12-10 15:33:21.456] [error] (updater) No published versions on GitHub\n[2026-12-10 15:33:21.456] [warn] Remote runtime binary index unavailable'
		const violations = inspectStartupLog(log, fresh!.logPolicy)
		expect(violations.some(v => v.kind === 'error-line')).toBe(true)
		expect(violations.some(v => v.kind === 'disallowed-warning')).toBe(true)
	})

	it('M-146: readStartupLogAfterClose closes the app before reading main.log', async () => {
		const order: string[] = []
		const text = await readStartupLogAfterClose(
			async () => {
				order.push('close')
			},
			() => {
				order.push('read')
				return 'flushed log line'
			}
		)
		expect(order).toEqual(['close', 'read'])
		expect(text).toBe('flushed log line')
	})

	it('M-147: every shell test in startup-resilience.spec.ts awaits waitForStartupSplashToLeave', () => {
		const spec = readFileSync(path.resolve('tests/e2e/startup-resilience.spec.ts'), 'utf8')
		const occurrences = spec.match(/waitForStartupSplashToLeave\(/g) ?? []
		expect(occurrences.length).toBeGreaterThanOrEqual(3)
	})
})
