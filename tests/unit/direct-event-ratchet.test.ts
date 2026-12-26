import {existsSync, readdirSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

// Shrink-only ratchet on direct `fireEvent.change(...)` calls in renderer tests
// (M-139). New tests that type into fields or transfer focus should use
// `setupUser()` from `tests/helpers/userEvent.ts` (`@testing-library/user-event`).
// Lower the baseline after converting a file with:
//   UPDATE_DIRECT_EVENT_RATCHET=1 bunx vp test run --project node tests/unit/direct-event-ratchet.test.ts

const RENDERER_TESTS = path.resolve('tests/renderer')
const BASELINE_FILE = path.resolve('tests/unit/direct-event-baseline.json')

function measure(): Record<string, number> {
	const counts: Record<string, number> = {}
	for (const entry of readdirSync(RENDERER_TESTS, {recursive: true, encoding: 'utf8'}).sort()) {
		if (!entry.endsWith('.test.tsx')) continue
		const full = path.join(RENDERER_TESTS, entry)
		const hits = readFileSync(full, 'utf8').match(/fireEvent\.change\(/g)?.length ?? 0
		if (hits > 0) counts[entry.split(path.sep).join('/')] = hits
	}
	return counts
}

function readBaseline(): Record<string, number> {
	if (!existsSync(BASELINE_FILE)) return {}
	return JSON.parse(readFileSync(BASELINE_FILE, 'utf8')) as Record<string, number>
}

describe('direct fireEvent.change ratchet (M-139)', () => {
	const current = measure()

	it('never adds a new direct fireEvent.change call in tests/renderer', () => {
		const baseline = readBaseline()
		const regressions: string[] = []
		for (const [file, count] of Object.entries(current)) {
			const limit = baseline[file] ?? 0
			if (count > limit) regressions.push(`${file}: ${count} > baseline ${limit}`)
		}
		if (process.env.UPDATE_DIRECT_EVENT_RATCHET === '1' && regressions.length === 0) {
			const next: Record<string, number> = {}
			for (const [file, limit] of Object.entries(baseline)) {
				const count = Math.min(limit, current[file] ?? 0)
				if (count > 0) next[file] = count
			}
			writeFileSync(BASELINE_FILE, `${JSON.stringify(next, null, '\t')}\n`, 'utf8')
		}
		expect(regressions).toEqual([])
	})
})
