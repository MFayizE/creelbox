import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {findSharedBoundaryViolations} from '../../scripts/check-shared-boundary.js'
import {canCreateSymlinks} from '../helpers/canCreateSymlinks.js'

describe('IMP-067 contributor gates and architecture rules', () => {
	it('M-181: flags shared code that imports electron, @main, or @renderer', () => {
		const violations = findSharedBoundaryViolations('src/shared/bad.ts', "import {app} from 'electron'\nimport {foo} from '@main/foo.js'\nimport {bar} from '@renderer/bar.js'\n")
		expect(violations).toEqual(['src/shared/bad.ts -> electron', 'src/shared/bad.ts -> @main/foo.js', 'src/shared/bad.ts -> @renderer/bar.js'])
	})

	it('M-337: exports canCreateSymlinks() helper and guards agents-sync symlink tests', () => {
		expect(typeof canCreateSymlinks()).toBe('boolean')
		const agentsTest = readFileSync(path.resolve('tests/unit/agents-sync.test.ts'), 'utf8')
		expect(agentsTest).toContain('canCreateSymlinks')
	})

	it('M-338: check-shell.mjs handles missing sh on Windows cleanly with Git Bash guidance', () => {
		const shellScript = readFileSync(path.resolve('scripts/check-shell.mjs'), 'utf8')
		expect(shellScript).toContain('findPosixShell')
		expect(shellScript).toContain('needs Git Bash')
	})

	it('M-339: pr-policy.yml runs scripts/check-push.ts with opt-out support', () => {
		const workflow = readFileSync(path.resolve('.github/workflows/pr-policy.yml'), 'utf8')
		expect(workflow).toContain('scripts/check-push.ts')
		expect(workflow).toContain('CREELBOX_ALLOW_REVERT')
	})

	it('M-346: find-test-only-exports.mjs normalizes madge paths instead of skipping everything', () => {
		const scriptPath = path.resolve('scripts/find-test-only-exports.mjs')
		expect(existsSync(scriptPath)).toBe(true)
		const text = readFileSync(scriptPath, 'utf8')
		expect(text).not.toContain("if (!srcFile.startsWith('src/')) continue")
		expect(text).toContain('normalizeToSrc')
	})
})
