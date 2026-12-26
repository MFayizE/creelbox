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
