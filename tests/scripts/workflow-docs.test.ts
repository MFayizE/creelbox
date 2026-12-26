import {readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const read = (rel: string): string => readFileSync(path.join(ROOT, rel), 'utf8')

function workflowTableFiles(markdown: string): string[] {
	const files: string[] = []
	for (const line of markdown.split(/\r?\n/)) {
		if (!line.trim().startsWith('|')) continue
		const match = /\|\s*`([a-z0-9-]+\.yml)`\s*\|/.exec(line)
		if (match) files.push(match[1])
	}
	return files
}

describe('IMP-020 workflow and fork documentation parity (M-340)', () => {
	it('lists every actual .github/workflows/*.yml file exactly once in dev-docs/ci-cd-strategy.md', () => {
		const actual = readdirSync(path.join(ROOT, '.github/workflows'))
			.filter(f => f.endsWith('.yml'))
			.sort()
		const documented = workflowTableFiles(read('dev-docs/ci-cd-strategy.md'))
		const sortedDoc = [...documented].sort()
		expect(new Set(documented).size).toBe(documented.length)
		expect(sortedDoc).toEqual(actual)
	})

	it('never references deleted WinGet or runtime-binary publish workflows as active', () => {
		const strategy = read('dev-docs/ci-cd-strategy.md')
		const runbook = read('dev-docs/release-runbook.md')
		const forkSetup = read('FORK_SETUP.md')

		expect(strategy).not.toContain('release_to_winget.yml')
		expect(strategy).not.toContain('runtime-binaries.yml')
		expect(strategy).not.toContain('publish-*.yml')
		expect(runbook).not.toContain('release_to_winget.yml')
		expect(runbook).toContain('build-flatpak')
		expect(forkSetup).not.toContain('the deleted `flatpak.yml`')
	})
})
