import {existsSync, readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const read = (rel: string): string => readFileSync(path.join(ROOT, rel), 'utf8')

describe('IMP-002 dedicated Flatpak repository (M-001)', () => {
	it('publishes Flatpak repo to MFayizE/creelbox-flatpak without touching main gh-pages or using --force', () => {
		const release = read('.github/workflows/release.yml')
		const start = release.indexOf('  publish-flatpak-repo:')
		expect(start).toBeGreaterThan(-1)
		const nextJob = release.indexOf('\n  publish-scoop:', start)
		const job = release.slice(start, nextJob > -1 ? nextJob : undefined)

		expect(job).toContain('environment: release-signing')
		expect(job).toContain('FLATPAK_REPO_DEPLOY_KEY')
		expect(job).toContain('MFayizE/creelbox-flatpak')
		expect(job).not.toContain('GITHUB_REPOSITORY')
		expect(job).not.toMatch(/git push[^\n]*--force\b|git push[^\n]*\s-f\b/)
	})

	it('ensures no workflow force-pushes gh-pages', () => {
		const workflowDir = path.join(ROOT, '.github/workflows')
		for (const file of readdirSync(workflowDir).filter(f => f.endsWith('.yml'))) {
			const text = read(`.github/workflows/${file}`)
			expect(text, file).not.toMatch(/git push[^\n]*--force[^\n]*gh-pages|git push[^\n]*gh-pages[^\n]*--force/)
		}
	})

	// The address written into the .flatpakref, the .flatpakrepo and the bundle.
	// A bundle on a published release can never be corrected.
	it('builds the Flatpak files with the address the repo is published at', () => {
		const release = read('.github/workflows/release.yml')
		const site = 'https://mfayize.github.io/creelbox-flatpak'
		expect([...release.matchAll(/^\s*FLATPAK_REPO_URL: (\S+)$/gm)].map(match => match[1])).toEqual([site])
		expect(release).toContain(`BASE="${site}"`)
		for (const file of ['scripts/flatpak/publish-repo.sh', 'scripts/install.sh', 'dev-docs/flatpak-repo.md', 'dev-docs/release-pipeline.md']) {
			expect(read(file), file).toContain(site)
			expect(read(file), file).not.toContain('github.io/creelbox/flatpak')
		}
	})

	it('points scripts/install.sh and flatpak-repo-health.yml at creelbox-flatpak', () => {
		expect(read('scripts/install.sh')).toContain('https://mfayize.github.io/creelbox-flatpak/')
		const healthPath = path.join(ROOT, '.github/workflows/flatpak-repo-health.yml')
		expect(existsSync(healthPath)).toBe(true)
		const health = read('.github/workflows/flatpak-repo-health.yml')
		expect(health).toContain('https://mfayize.github.io/creelbox-flatpak/')
		expect(health).toContain('summary')
		expect(health).toContain('.flatpakref')
	})
})
