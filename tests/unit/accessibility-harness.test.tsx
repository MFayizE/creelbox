import fs from 'node:fs'
import path from 'node:path'
import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vite-plus/test'
import {knownAccessibilityFaultsFileSchema, runAxeAudit, unexpectedAxeViolations} from '../helpers/axe.js'
import {setupUser} from '../helpers/userEvent.js'

const KNOWN_FAULTS_PATH = path.resolve(import.meta.dirname, '../browser/accessibility-known-faults.json')

describe('accessibility harness (M-140, OD-032, OD-033)', () => {
	it('fails when an icon button is missing its accessible name', async () => {
		const {container} = render(
			<main>
				<button type="button">
					<svg aria-hidden="true" width="16" height="16" />
				</button>
			</main>
		)
		const results = await runAxeAudit(container)
		expect(results.violations.map(v => v.id)).toContain('button-name')
	})

	it('passes when an icon button provides an aria-label', async () => {
		const {container} = render(
			<main>
				<button type="button" aria-label="Close panel">
					<svg aria-hidden="true" width="16" height="16" />
				</button>
			</main>
		)
		const results = await runAxeAudit(container)
		expect(results.violations).toEqual([])
	})

	it('requires every known accessibility fault entry to cite an M-NNN finding', () => {
		const parsed = knownAccessibilityFaultsFileSchema.parse(JSON.parse(fs.readFileSync(KNOWN_FAULTS_PATH, 'utf8')))
		expect(parsed.entries.length).toBeGreaterThan(0)
		for (const entry of parsed.entries) {
			expect(entry.finding).toMatch(/^M-\d+$/)
		}
		// Rejects an entry missing M-NNN id.
		expect(knownAccessibilityFaultsFileSchema.safeParse({entries: [{rule: 'button-name', finding: 'TODO', reason: 'missing'}]}).success).toBe(false)
		// Filters only matching known violations.
		expect(unexpectedAxeViolations([{id: 'button-name', nodes: []} as never], parsed.entries, {theme: 'light'}).map(v => v.id)).toEqual(['button-name'])
	})
})

describe('user-event keyboard helper (M-139)', () => {
	it('delivers real typing and Tab focus movement', async () => {
		const user = setupUser()
		render(
			<div>
				<input aria-label="First field" />
				<button type="button">Submit</button>
			</div>
		)
		const input = screen.getByLabelText('First field')
		await user.click(input)
		await user.type(input, 'https://example.com')
		expect(input).toHaveValue('https://example.com')
		await user.tab()
		expect(screen.getByRole('button', {name: 'Submit'})).toHaveFocus()
	})
})
