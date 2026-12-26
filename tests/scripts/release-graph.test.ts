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

describe('IMP-061 unified release graph and repeatable channels', () => {
	const INSTALLER_YML = readFileSync(path.join(ROOT, '.github/workflows/installer-smoke.yml'), 'utf8')
	const RELEASE_SH = readFileSync(path.join(ROOT, 'scripts/release.sh'), 'utf8')
	const FLATPAK_YML_PATH = path.join(ROOT, '.github/workflows/flatpak.yml')

	it('M-002 (step b): calls installer-smoke.yml from release.yml and triggers only release.yml on v* tags', () => {
		expect(INSTALLER_YML).toMatch(/^\s*workflow_call:/m)
		expect(INSTALLER_YML).not.toMatch(/tags:\s*\['v\*'\]/)
		const buildWin = jobSection(RELEASE_YML, 'build-windows')
		expect(buildWin).toContain('uses: ./.github/workflows/installer-smoke.yml')
		const publish = jobSection(RELEASE_YML, 'publish-release')
		expect(publish).toMatch(/needs:\s*\[[^\]]*\bbuild-windows\b[^\]]*\]/)
		expect(publish).not.toContain('Wait for Windows artifacts')
	})

	it('M-002 (step b): publish-windows runs for the tag push that release.yml passes on', () => {
		const condition = /^    if:\s*(.+)$/m.exec(jobSection(INSTALLER_YML, 'publish-windows'))?.[1]
		expect(condition).toBe("github.event_name == 'push' && startsWith(github.ref, 'refs/tags/v')")
	})

	it('M-155 (step b): verifies published release is marked immutable after un-drafting', () => {
		const publish = jobSection(RELEASE_YML, 'publish-release')
		const undraftIdx = publish.indexOf('--draft=false')
		expect(undraftIdx).toBeGreaterThan(-1)
		const afterUndraft = publish.slice(undraftIdx)
		expect(afterUndraft).toContain('.immutable')
	})

	it('M-157: wires idempotent publish-channel.ts into Scoop and Homebrew and guards Flatpak re-runs', () => {
		expect(jobSection(RELEASE_YML, 'publish-scoop')).toContain('scripts/publish-channel.ts')
		expect(jobSection(RELEASE_YML, 'publish-homebrew')).toContain('scripts/publish-channel.ts')
		const flatpakRepo = jobSection(RELEASE_YML, 'publish-flatpak-repo')
		expect(flatpakRepo).toContain('git diff --cached --quiet')
	})

	it('M-159: adds .github/workflows/flatpak.yml for PR and weekly builds', () => {
		expect(existsSync(FLATPAK_YML_PATH)).toBe(true)
		const flatpakYml = readFileSync(FLATPAK_YML_PATH, 'utf8')
		expect(flatpakYml).toMatch(/^\s*pull_request:/m)
		expect(flatpakYml).toMatch(/^\s*schedule:/m)
		expect(flatpakYml).toContain('flatpak-builder')
	})

	it('M-158: pins the Flatpak build container image by @sha256: digest in release.yml and flatpak.yml', () => {
		const buildFlatpak = jobSection(RELEASE_YML, 'build-flatpak')
		expect(buildFlatpak).toMatch(/image:\s*ghcr\.io\/flathub-infra\/flatpak-github-actions:freedesktop-24\.08@sha256:[0-9a-f]{64}/)
		expect(buildFlatpak).not.toContain('TODO(IMP-060 / M-158 / OA-15)')
		const flatpakYml = readFileSync(FLATPAK_YML_PATH, 'utf8')
		expect(flatpakYml).toMatch(/image:\s*ghcr\.io\/flathub-infra\/flatpak-github-actions:freedesktop-24\.08@sha256:[0-9a-f]{64}/)
	})

	it('M-318 & M-321: release.sh checks required status checks for beta too and pushes only the tag', () => {
		expect(RELEASE_SH).not.toMatch(/PUSH=\(git push --atomic origin "HEAD:refs\/heads\/\$BRANCH" "refs\/tags\/\$TAG"\)/)
		const checksIdx = RELEASE_SH.indexOf('release-gate.ts" checks --commit "$TARGET"')
		expect(checksIdx).toBeGreaterThan(-1)
		// checks must not be gated strictly inside `if [[ "$MODE" == "stable" ]]; then`
		const beforeChecks = RELEASE_SH.slice(Math.max(0, checksIdx - 400), checksIdx)
		expect(beforeChecks).not.toContain('if [[ "$MODE" == "stable" ]]')
	})

	it('M-324: verifies build-time SHA-256 checksums and generates a CycloneDX SBOM in publish-release', () => {
		expect(jobSection(RELEASE_YML, 'build')).toContain('sha256sum')
		expect(jobSection(RELEASE_YML, 'build-android')).toContain('sha256sum')
		expect(jobSection(RELEASE_YML, 'build-flatpak')).toContain('sha256sum')
		const publish = jobSection(RELEASE_YML, 'publish-release')
		expect(publish).toContain('build-checksums')
		expect(publish).toContain('scripts/generate-sbom.ts')
		expect(publish).toContain('creelbox.cdx.json')
	})
})
