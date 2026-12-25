import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const RELEASE_YML = readFileSync(path.join(ROOT, '.github/workflows/release.yml'), 'utf8')
const ASSERT_DRAFT_SCRIPT = path.join(ROOT, 'scripts/assert-draft-release.sh')

function jobSection(yaml: string, jobName: string): string {
	const match = new RegExp(`^  ${jobName}:\\n([\\s\\S]*?)(?=^  [a-z][a-z0-9-]+:|^\\S|$(?![\\r\\n]))`, 'm').exec(yaml)
	if (!match) throw new Error(`Job "${jobName}" not found in release.yml`)
	return match[1]
}

describe('IMP-001 release graph guards', () => {
	it('M-154: removes workflow_dispatch backfill trigger from release.yml', () => {
		expect(RELEASE_YML).not.toMatch(/^\s*workflow_dispatch:/m)
	})

	it('M-005: runs all three Android test suites before assembleRelease in build-android', () => {
		const android = jobSection(RELEASE_YML, 'build-android')
		const buildIdx = android.indexOf('assembleRelease')
		expect(buildIdx).toBeGreaterThan(-1)
		const beforeBuild = android.slice(0, buildIdx)
		expect(beforeBuild).toContain('bun run test')
		expect(beforeBuild).toContain('unittest discover')
		expect(beforeBuild).toContain('testDebugUnitTest')
	})

	it('M-002: prepare-release deletes stale assets from an existing draft after checking isDraft', () => {
		const prepare = jobSection(RELEASE_YML, 'prepare-release')
		expect(prepare).toContain('assert-draft-release.sh')
		expect(prepare).toContain('gh release delete-asset')
	})

	it('M-155: scripts/assert-draft-release.sh exists and every gh release upload is guarded', () => {
		expect(existsSync(ASSERT_DRAFT_SCRIPT)).toBe(true)
		const script = readFileSync(ASSERT_DRAFT_SCRIPT, 'utf8')
		expect(script).toContain('isDraft')
		expect(jobSection(RELEASE_YML, 'build-android')).toContain('assert-draft-release.sh')
		expect(jobSection(RELEASE_YML, 'upload-flatpak')).toContain('assert-draft-release.sh')
		expect(jobSection(RELEASE_YML, 'publish-release')).toContain('assert-draft-release.sh')
	})
})

describe('IMP-060 release secrets and least-privilege guards', () => {
	it('M-160 (OD-010): removes WINGET_TOKEN and isolates Scoop and Homebrew tokens', () => {
		expect(RELEASE_YML).not.toContain('WINGET_TOKEN')
		const codeowners = readFileSync(path.join(ROOT, '.github/CODEOWNERS'), 'utf8')
		expect(codeowners).not.toContain('WINGET_TOKEN')
		const scoop = jobSection(RELEASE_YML, 'publish-scoop')
		const homebrew = jobSection(RELEASE_YML, 'publish-homebrew')
		expect(scoop).toContain('secrets.SCOOP_REPO_TOKEN')
		expect(scoop).not.toContain('HOMEBREW_REPO_TOKEN')
		expect(homebrew).toContain('secrets.HOMEBREW_REPO_TOKEN')
		expect(homebrew).not.toContain('SCOOP_REPO_TOKEN')
	})

	it('M-317 (OD-035): gates signing and channel-publish jobs behind protected release-signing environment', () => {
		for (const job of ['build-android', 'build-flatpak', 'publish-scoop', 'publish-homebrew']) {
			expect(jobSection(RELEASE_YML, job), `${job} missing environment: release-signing`).toMatch(/^\s+environment:\s*release-signing$/m)
		}
	})

	it('M-162: disables git credential persistence on non-push checkouts in release.yml', () => {
		for (const job of ['verify-version', 'prepare-release', 'build-android', 'build', 'publish-release', 'build-flatpak', 'upload-flatpak']) {
			const section = jobSection(RELEASE_YML, job)
			expect(section, `${job} missing persist-credentials: false`).toContain('persist-credentials: false')
		}
	})
})
