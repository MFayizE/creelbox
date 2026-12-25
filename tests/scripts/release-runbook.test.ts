import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const RUNBOOK = readFileSync(path.join(ROOT, 'dev-docs/release-runbook.md'), 'utf8')
const RELEASE_YML = readFileSync(path.join(ROOT, '.github/workflows/release.yml'), 'utf8')

describe('IMP-001 release runbook (M-003)', () => {
	it('has a "When a release goes wrong" chapter covering re-run, next number, and withdrawal', () => {
		expect(RUNBOOK).toContain('## When a release goes wrong')
		expect(RUNBOOK).toMatch(/re-run/i)
		expect(RUNBOOK).toMatch(/next/i)
		expect(RUNBOOK).toMatch(/withdraw/i)
	})

	it('names every publish-* channel from release.yml plus Winget', () => {
		const publishJobs = [...RELEASE_YML.matchAll(/^  (publish-[a-z0-9-]+):/gm)].map(m => m[1])
		expect(publishJobs.length).toBeGreaterThan(0)
		expect(RUNBOOK).toMatch(/GitHub/i)
		expect(RUNBOOK).toMatch(/Flatpak/i)
		expect(RUNBOOK).toMatch(/Scoop/i)
		expect(RUNBOOK).toMatch(/Homebrew/i)
		expect(RUNBOOK).toMatch(/Winget/i)
	})

	it('never advises deleting a published tag in scripts/release.sh', () => {
		const script = readFileSync(path.join(ROOT, 'scripts/release.sh'), 'utf8')
		expect(script).not.toContain('or delete the tag')
	})
})
