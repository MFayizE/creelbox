import fs from 'node:fs'
import path from 'node:path'
import {expect, test} from '@playwright/test'
import {knownAccessibilityFaultsFileSchema, unexpectedAxeViolations} from '../helpers/axe.js'

const AXE_SOURCE_PATH = path.resolve(import.meta.dirname, '../../node_modules/axe-core/axe.min.js')
const KNOWN_FAULTS_PATH = path.resolve(import.meta.dirname, 'accessibility-known-faults.json')

// Each screen by the address that opens it and the element that proves it did:
// a scenario that does not exist quietly shows the URL screen instead.
const SCREENS = [
	{name: 'url', path: '/?scenario=default', shows: 'url-stream-deck'},
	{name: 'batch', path: '/?scenario=profiles-bulk', shows: 'deck-batch'},
	{name: 'downloads', path: '/?scenario=queue-mixed-selection#queue', shows: 'queue-manager-scroll'},
	{name: 'downloads-errors', path: '/?scenario=queue-errors#queue', shows: 'queue-manager-scroll'},
	{name: 'profiles', path: '/?scenario=profiles-manage-origins', shows: 'profiles-manage-tab'},
	{name: 'profile-editor', path: '/?scenario=profiles-editor', shows: 'profiles-editor-dialog'},
	{name: 'settings', path: '/?scenario=default#settings', shows: 'settings-sections-appearance'},
	{name: 'formats', path: '/?scenario=single-normal', shows: 'step-formats'},
	{name: 'playlist', path: '/?scenario=playlist-normal', shows: 'step-playlist-items'},
	{name: 'explore', path: '/?scenario=explore-notice', shows: 'explore-notice'}
] as const
const THEMES = ['dark', 'light'] as const

// Runs axe-core over representative browser-mock scenarios in both themes
// under OD-032 (a) and OD-033 (a). Violations in accessibility-known-faults.json
// are shrink-only; any new violation fails the test immediately.
// bypassCSP lets Playwright inject axe-core without weakening the app's own
// strict `script-src 'self'` policy.
test.use({bypassCSP: true})

test.describe('rendered accessibility (axe-core, M-140)', () => {
	const known = knownAccessibilityFaultsFileSchema.parse(JSON.parse(fs.readFileSync(KNOWN_FAULTS_PATH, 'utf8'))).entries
	const axeSource = fs.readFileSync(AXE_SOURCE_PATH, 'utf8')

	for (const theme of THEMES) {
		for (const screen of SCREENS) {
			test(`${screen.name} (${theme}) has no unexpected axe violations`, async ({page}) => {
				await page.emulateMedia({colorScheme: theme})
				await page.goto(screen.path.replace('?', `?theme=${theme}&`))
				await expect(page.getByTestId(screen.shows).first()).toBeVisible({timeout: 15_000})
				// Wait for theme-switch and mount transitions (e.g. Button transition-all) to settle
				// so axe-core measures final rendered colors rather than t=0 transition frames.
				await page.evaluate(async () => {
					await Promise.all(
						document
							.getAnimations()
							.filter(animation => animation.effect?.getTiming().iterations !== Infinity)
							.map(animation => animation.finished.catch(() => undefined))
					)
				})
				await page.addScriptTag({content: axeSource})
				const results = await page.evaluate(async () => {
					const win = window as unknown as {axe: {run: (ctx: Element) => Promise<{violations: Array<{id: string; impact?: string | null; help: string; nodes: Array<{target: string[]; html: string; failureSummary?: string}>}>}>}}
					return win.axe.run(document.body)
				})
				const unexpected = unexpectedAxeViolations(results.violations as never, known, {scenario: screen.name, theme})
				expect(unexpected.map(v => `${v.id}: ${v.help} (${v.nodes.length} nodes: ${v.nodes.map(n => `${n.target.join(' ')} | ${n.failureSummary ?? ''}`).join('; ')})`)).toEqual([])
			})
		}
	}
})
