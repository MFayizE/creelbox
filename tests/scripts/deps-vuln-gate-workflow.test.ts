import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

async function readWorkflow(): Promise<string> {
	return readFile(join(process.cwd(), '.github/workflows/deps-vuln-gate.yml'), 'utf8')
}

describe('dependency vulnerability gate workflow', () => {
	it('audits only when the dependency graph changed', async () => {
		const workflow = await readWorkflow()

		expect(workflow).toContain('fetch-depth: 0')
		expect(workflow).toContain('id: audit-scope')
		expect(workflow).toContain('bun scripts/dependencyAuditScope.ts "${BASE_REF}"')
		expect(workflow).toContain("if: github.event_name != 'pull_request' || steps.audit-scope.outputs.audit_required == 'true'")
	})

	it('pins third-party actions to immutable SHAs', async () => {
		const workflow = await readWorkflow()

		expect(workflow).toMatch(/uses: actions\/checkout@[a-f0-9]{40}/)
		expect(workflow).toMatch(/uses: oven-sh\/setup-bun@[a-f0-9]{40}/)
		expect(workflow).not.toMatch(/uses: (?:actions\/checkout|oven-sh\/setup-bun)@v/)
	})

	it('M-173: runs daily, watches apps/android lockfile/manifest, and notifies on scheduled failures', async () => {
		const workflow = await readWorkflow()

		expect(workflow).toMatch(/^\s*schedule:/m)
		expect(workflow).toContain('apps/android/package.json')
		expect(workflow).toContain('apps/android/bun.lock')
		expect(workflow).toContain('notify:')
	})
})
