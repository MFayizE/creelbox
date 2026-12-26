import {readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import yaml from 'js-yaml'
import {describe, expect, it} from 'vite-plus/test'

const WORKFLOW_DIR = path.resolve('.github/workflows')

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function loadWorkflows(): {file: string; text: string; doc: Record<string, unknown>}[] {
	return readdirSync(WORKFLOW_DIR)
		.filter(f => f.endsWith('.yml') || f.endsWith('.yaml'))
		.sort()
		.map(file => {
			const text = readFileSync(path.join(WORKFLOW_DIR, file), 'utf8')
			const doc = yaml.load(text)
			if (!isRecord(doc)) throw new Error(`${file} is not a YAML mapping`)
			return {file, text, doc}
		})
}

function findMissingTimeouts(file: string, doc: Record<string, unknown>): string[] {
	const jobs = isRecord(doc.jobs) ? doc.jobs : {}
	const missing: string[] = []
	for (const [name, job] of Object.entries(jobs)) {
		if (!isRecord(job) || typeof job.uses === 'string') continue
		const t = job['timeout-minutes']
		if (typeof t !== 'number' || !Number.isFinite(t) || t <= 0) {
			missing.push(`${file}:${name}`)
		}
	}
	return missing
}

function findMissingPermissions(file: string, doc: Record<string, unknown>): string[] {
	if (doc.permissions !== undefined) return []
	const jobs = isRecord(doc.jobs) ? doc.jobs : {}
	const missing: string[] = []
	for (const [name, job] of Object.entries(jobs)) {
		if (isRecord(job) && job.permissions === undefined) {
			missing.push(`${file}:${name}`)
		}
	}
	return missing
}

function findActionPinViolations(file: string, text: string): {unpinned: string[]; missingComment: string[]; refs: Map<string, Set<string>>} {
	const unpinned: string[] = []
	const missingComment: string[] = []
	const refs = new Map<string, Set<string>>()
	const lines = text.split(/\r?\n/)
	lines.forEach((line, idx) => {
		const m = /uses:\s*([^\s#]+)(?:\s+#\s*(.*))?$/.exec(line)
		if (!m || m[1].startsWith('./')) return
		const ref = m[1]
		const comment = (m[2] ?? '').trim()
		const at = ref.lastIndexOf('@')
		const action = at >= 0 ? ref.slice(0, at) : ref
		const sha = at >= 0 ? ref.slice(at + 1) : ''
		if (!/^[0-9a-f]{40}$/.test(sha)) {
			unpinned.push(`${file}:${idx + 1} ${ref}`)
			return
		}
		const set = refs.get(action) ?? new Set<string>()
		set.add(sha)
		refs.set(action, set)
		if (!comment || !/v?\d+/.test(comment)) {
			missingComment.push(`${file}:${idx + 1} ${ref}`)
		}
	})
	return {unpinned, missingComment, refs}
}

function findUnpinnedSetupNode(file: string, doc: Record<string, unknown>): string[] {
	const jobs = isRecord(doc.jobs) ? doc.jobs : {}
	const bad: string[] = []
	for (const [jobName, job] of Object.entries(jobs)) {
		if (!isRecord(job) || !Array.isArray(job.steps)) continue
		for (const step of job.steps) {
			if (!isRecord(step) || typeof step.uses !== 'string') continue
			if (!step.uses.startsWith('actions/setup-node@')) continue
			const w = isRecord(step.with) ? step.with : {}
			if (w['node-version-file'] !== '.node-version') {
				bad.push(`${file}:${jobName}`)
			}
		}
	}
	return bad
}

// A called workflow sees the caller's event, so `github.event_name` is never
// 'workflow_call' and a condition on it silently skips its job.
function findWorkflowCallEventChecks(file: string, text: string): string[] {
	return text.split(/\r?\n/).flatMap((line, idx) => (/github\.event_name\s*[!=]=\s*'workflow_call'/.test(line) ? [`${file}:${idx + 1}`] : []))
}

const ENGINE_TESTS = 'unittest discover -s apps/android/tests/engine'
const ENGINE_TEST_REQUIREMENTS = 'apps/android/tests/engine/requirements-contract.txt'

function findEngineTestsWithoutYtDlp(file: string, doc: Record<string, unknown>): string[] {
	const jobs = isRecord(doc.jobs) ? doc.jobs : {}
	return Object.entries(jobs).flatMap(([jobName, job]) => {
		if (!isRecord(job) || !Array.isArray(job.steps)) return []
		const script = job.steps.map(step => (isRecord(step) && typeof step.run === 'string' ? step.run : '')).join('\n')
		const testsAt = script.indexOf(ENGINE_TESTS)
		if (testsAt < 0) return []
		const install = script
			.slice(0, testsAt)
			.split('\n')
			.find(line => line.includes(ENGINE_TEST_REQUIREMENTS))
		return install?.includes('--require-hashes') ? [] : [`${file}:${jobName}`]
	})
}

// Packages a script needs before it can start: every import that is neither a
// built-in nor a type, followed through the script's own relative imports.
function packageImports(script: string, seen = new Set<string>()): string[] {
	if (seen.has(script)) return []
	seen.add(script)
	const imports = readFileSync(script, 'utf8').matchAll(/^(?:import|export)\s+(?!type\b)(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/gm)
	return [...imports].flatMap(([, specifier]) => {
		if (specifier.startsWith('.')) return packageImports(path.resolve(path.dirname(script), specifier.replace(/\.js$/, '.ts')), seen)
		return /^(?:node|bun):/.test(specifier) ? [] : [specifier]
	})
}

// A job that runs a script with a package import before `bun install` stops with
// "Cannot find package"; for the publish jobs that is after every build is done.
function findScriptsRunBeforeInstall(file: string, doc: Record<string, unknown>, importsOf: (script: string) => string[]): string[] {
	const jobs = isRecord(doc.jobs) ? doc.jobs : {}
	return Object.entries(jobs).flatMap(([jobName, job]) => {
		if (!isRecord(job) || !Array.isArray(job.steps)) return []
		const commands = job.steps.map(step => (isRecord(step) && typeof step.run === 'string' ? step.run : '')).join('\n')
		const installAt = commands.search(/\bbun (?:install|run bootstrap)\b/)
		const beforeInstall = installAt < 0 ? commands : commands.slice(0, installAt)
		return [...beforeInstall.matchAll(/\bbun (?:[\w./-]*\/)?(scripts\/[\w./-]+\.ts)\b/g)].flatMap(([, script]) => importsOf(script).map(name => `${file}:${jobName} ${script} needs ${name}`))
	})
}

describe('workflow policy rules catch bad samples (M-163)', () => {
	it('detects missing timeout-minutes', () => {
		expect(findMissingTimeouts('bad.yml', {jobs: {build: {steps: []}}})).toEqual(['bad.yml:build'])
	})

	it('detects missing permissions', () => {
		expect(findMissingPermissions('bad.yml', {jobs: {build: {steps: []}}})).toEqual(['bad.yml:build'])
	})

	it('detects unpinned action tags and missing version comments', () => {
		const res = findActionPinViolations('bad.yml', '      - uses: actions/checkout@v4\n      - uses: actions/cache@' + 'a'.repeat(40) + '\n')
		expect(res.unpinned).toHaveLength(1)
		expect(res.missingComment).toHaveLength(1)
	})

	it('detects setup-node without node-version-file: .node-version', () => {
		expect(findUnpinnedSetupNode('bad.yml', {jobs: {build: {steps: [{uses: 'actions/setup-node@' + 'a'.repeat(40), with: {'node-version': '22'}}]}}})).toEqual(['bad.yml:build'])
	})

	it('detects a condition on the workflow_call event name', () => {
		expect(findWorkflowCallEventChecks('bad.yml', "on:\n  workflow_call:\njobs:\n  a:\n    if: github.event_name == 'workflow_call'\n")).toEqual(['bad.yml:5'])
	})

	it('detects engine tests that run before the pinned yt-dlp is installed', () => {
		const tests = {run: `python -m ${ENGINE_TESTS} -v`}
		const install = {run: `python -m pip install --require-hashes --no-deps -r ${ENGINE_TEST_REQUIREMENTS}`}
		expect(findEngineTestsWithoutYtDlp('bad.yml', {jobs: {none: {steps: [tests]}, late: {steps: [tests, install]}, good: {steps: [install, tests]}}})).toEqual(['bad.yml:none', 'bad.yml:late'])
	})

	it('detects a script that needs a package before bun install', () => {
		const script = {run: 'ACTION=$(bun release-scripts/scripts/a.ts check)'}
		const install = {run: 'bun install --frozen-lockfile'}
		const jobs = {none: {steps: [script]}, late: {steps: [script, install]}, good: {steps: [install, script]}}
		expect(findScriptsRunBeforeInstall('bad.yml', {jobs}, () => ['zod'])).toEqual(['bad.yml:none scripts/a.ts needs zod', 'bad.yml:late scripts/a.ts needs zod'])
		expect(findScriptsRunBeforeInstall('good.yml', {jobs}, () => [])).toEqual([])
	})

	it('follows relative imports to the packages a script needs', () => {
		expect(packageImports('scripts/main-health.ts')).toEqual([])
		expect(packageImports('scripts/startup/fetchPreviousRelease.ts')).toContain('zod')
	})
})

describe('all .github/workflows/*.yml satisfy repository policies', () => {
	const workflows = loadWorkflows()

	it('every job sets a positive timeout-minutes (M-161)', () => {
		const missing = workflows.flatMap(w => findMissingTimeouts(w.file, w.doc))
		expect(missing).toEqual([])
	})

	it('every workflow or job declares explicit permissions (M-163)', () => {
		const missing = workflows.flatMap(w => findMissingPermissions(w.file, w.doc))
		expect(missing).toEqual([])
	})

	it('every third-party action is SHA-pinned with a version comment and one SHA per action (M-322)', () => {
		const unpinned: string[] = []
		const missingComment: string[] = []
		const allRefs = new Map<string, Set<string>>()
		for (const w of workflows) {
			const res = findActionPinViolations(w.file, w.text)
			unpinned.push(...res.unpinned)
			missingComment.push(...res.missingComment)
			for (const [action, shas] of res.refs.entries()) {
				const merged = allRefs.get(action) ?? new Set<string>()
				for (const sha of shas) merged.add(sha)
				allRefs.set(action, merged)
			}
		}
		expect(unpinned).toEqual([])
		expect(missingComment).toEqual([])
		const splitActions = [...allRefs.entries()].filter(([, shas]) => shas.size > 1).map(([action, shas]) => `${action}: ${[...shas].join(', ')}`)
		expect(splitActions).toEqual([])
	})

	it('every setup-node step pins node-version-file: .node-version (M-319)', () => {
		const bad = workflows.flatMap(w => findUnpinnedSetupNode(w.file, w.doc))
		expect(bad).toEqual([])
	})

	it('no condition tests for the workflow_call event name', () => {
		expect(workflows.flatMap(w => findWorkflowCallEventChecks(w.file, w.text))).toEqual([])
	})

	it('every job that runs the Android engine tests installs the pinned yt-dlp first', () => {
		expect(workflows.filter(w => w.text.includes(ENGINE_TESTS)).map(w => w.file)).toEqual(['android-ci.yml', 'release.yml'])
		expect(workflows.flatMap(w => findEngineTestsWithoutYtDlp(w.file, w.doc))).toEqual([])
	})

	it('every script that runs before bun install needs no package', () => {
		expect(workflows.flatMap(w => findScriptsRunBeforeInstall(w.file, w.doc, packageImports))).toEqual([])
	})

	it('every scheduled workflow is monitored or reports failures (M-320)', () => {
		const scheduled = workflows.filter(w => isRecord(w.doc.on) && Array.isArray(w.doc.on.schedule))
		expect(scheduled.length).toBeGreaterThan(0)
		const unmonitored = scheduled.filter(w => {
			const jobs = isRecord(w.doc.jobs) ? Object.keys(w.doc.jobs) : []
			const hasNotifyJob = jobs.some(j => /notify|report|issue|health|gate/i.test(j))
			const hasIssueStep = /issues:write|issues:\s*write|report-issue|createIssue/i.test(w.text)
			return !hasNotifyJob && !hasIssueStep
		})
		expect(unmonitored.map(w => w.file)).toEqual([])
	})

	it('no run: block interpolates untrusted step outputs, inputs, or event data directly (M-156)', () => {
		const bad: string[] = []
		for (const w of workflows) {
			const jobs = isRecord(w.doc.jobs) ? w.doc.jobs : {}
			for (const [jobName, job] of Object.entries(jobs)) {
				if (!isRecord(job) || !Array.isArray(job.steps)) continue
				for (const step of job.steps) {
					if (!isRecord(step) || typeof step.run !== 'string') continue
					if (/\$\{\{\s*(?:steps\.|inputs\.|github\.event\.)/.test(step.run)) {
						bad.push(`${w.file}:${jobName}:${typeof step.name === 'string' ? step.name : 'unnamed'}`)
					}
				}
			}
		}
		expect(bad).toEqual([])
	})

	it('release.yml verifies channel-prefixed mac and linux update manifests before publishing (M-314)', () => {
		const release = workflows.find(w => w.file === 'release.yml')
		expect(release).toBeDefined()
		expect(release?.text).toContain('Verify required update manifests')
		expect(release?.text).toContain('${channel}-mac.yml')
		expect(release?.text).toContain('${channel}-linux.yml')
	})
})
