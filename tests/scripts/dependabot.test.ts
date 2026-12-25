import {readFileSync} from 'node:fs'
import path from 'node:path'
import yaml from 'js-yaml'
import {describe, expect, it} from 'vite-plus/test'

interface DependabotUpdate {
	'package-ecosystem': string
	directory: string
	cooldown?: {'default-days'?: number}
}

interface DependabotConfig {
	version: number
	updates: DependabotUpdate[]
}

describe('dependabot.yml coverage (M-328)', () => {
	const config = yaml.load(readFileSync(path.resolve('.github/dependabot.yml'), 'utf8')) as DependabotConfig

	it('watches root bun, github-actions, apps/android bun, and apps/android/android gradle', () => {
		const entries = config.updates.map(u => `${u['package-ecosystem']}:${u.directory}`)
		expect(entries).toContain('bun:/')
		expect(entries).toContain('github-actions:/')
		expect(entries).toContain('bun:/apps/android')
		expect(entries).toContain('gradle:/apps/android/android')
	})

	it('keeps a 7-day cooldown on bun and gradle ecosystems', () => {
		for (const ecosystem of ['bun:/', 'bun:/apps/android', 'gradle:/apps/android/android']) {
			const match = config.updates.find(u => `${u['package-ecosystem']}:${u.directory}` === ecosystem)
			expect(match?.cooldown?.['default-days'], `${ecosystem} cooldown`).toBe(7)
		}
	})
})
