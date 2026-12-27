import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import type {StartupJourney} from '../../scripts/startup/journeys.js'
import {buildJourneyEnv, closeAndInspectLog} from '../../scripts/startup/runJourney.js'

const BASE: StartupJourney = {id: 'test', description: 'test', profile: {kind: 'empty'}, env: {}, expect: 'main-screen', logPolicy: {allowedWarnings: [], allowedErrors: []}, tiers: ['nightly']}

const CTX = {packagedExe: '/app/Creelbox', baseDir: '/tmp/base'}

describe('buildJourneyEnv', () => {
	it('points the app at the provisioned profile', () => {
		expect(buildJourneyEnv(BASE, CTX, '/tmp/profile').ELECTRON_USER_DATA).toBe('/tmp/profile')
	})

	it('never leaks ELECTRON_RUN_AS_NODE into the app env', () => {
		const previous = process.env.ELECTRON_RUN_AS_NODE
		process.env.ELECTRON_RUN_AS_NODE = '1'
		try {
			expect(buildJourneyEnv(BASE, {...CTX}, '/tmp/profile').ELECTRON_RUN_AS_NODE).toBeUndefined()
		} finally {
			if (previous === undefined) delete process.env.ELECTRON_RUN_AS_NODE
			else process.env.ELECTRON_RUN_AS_NODE = previous
		}
	})

	it('never leaks MOCK_BACKEND into the app env', () => {
		const previous = process.env.MOCK_BACKEND
		process.env.MOCK_BACKEND = '1'
		try {
			expect(buildJourneyEnv(BASE, {...CTX}, '/tmp/profile').MOCK_BACKEND).toBeUndefined()
		} finally {
			if (previous === undefined) delete process.env.MOCK_BACKEND
			else process.env.MOCK_BACKEND = previous
		}
	})

	it('keeps the journey launch off the production heartbeat collector', () => {
		expect(buildJourneyEnv(BASE, CTX, '/tmp/profile').CREELBOX_HEARTBEAT_URL).toBe('off')
	})

	it('applies journey env overrides', () => {
		const journey = {...BASE, env: {CREELBOX_GPU_MODE: 'software'}}
		expect(buildJourneyEnv(journey, CTX, '/tmp/profile').CREELBOX_GPU_MODE).toBe('software')
	})

	it('prepends fake tools to the child PATH only when contamination is requested', () => {
		const journey = {...BASE, pathContamination: true}
		const env = buildJourneyEnv(journey, {...CTX, fakeToolsDir: '/tmp/fake'}, '/tmp/profile')
		expect(env.PATH?.startsWith(`/tmp/fake${path.delimiter}`)).toBe(true)
		expect(buildJourneyEnv(BASE, {...CTX, fakeToolsDir: '/tmp/fake'}, '/tmp/profile').PATH?.startsWith('/tmp/fake')).toBe(false)
	})
})

describe('closeAndInspectLog', () => {
	const CLEAN = {allowedWarnings: [], allowedErrors: []}
	const SUMMARY = "[2026-12-26 15:31:52.234] [info]  (warmup)                  Warmup branch settled { branch: 'ytDlp', elapsedMs: 2136 }\n[2026-12-26 15:31:52.239] [info]  (warmup)                  Warmup completed { totalMs: 2141, gatedBy: 'ytDlp', branches: { ytDlp: 2136 } }\n"
	const TOKEN_SETTLED = "[2026-12-26 15:31:54.664] [info]  (warmup)                  Warmup branch settled { branch: 'token', elapsedMs: 4566 }\n"
	const TOKEN_KILLED = "[2026-12-26 15:31:54.653] [warn]  (token)                   Token warm-up failed (non-fatal) { error: 'Render frame was disposed before the request completed' }\n"

	// The v1.0.1 release gate on macOS: closing the app disposed the hidden token
	// window mid-request, and the oracle blamed the app for the harness's own quit.
	it('lets the token warm-up finish before it closes the app', async () => {
		let log = SUMMARY
		let reads = 0
		const violations = await closeAndInspectLog(
			async () => {
				if (!log.includes(TOKEN_SETTLED)) log += TOKEN_KILLED + TOKEN_SETTLED
			},
			() => {
				if (++reads === 3) log += TOKEN_SETTLED
				return log
			},
			CLEAN,
			5000
		)
		expect(violations).toEqual([])
	})

	it('still fails a token warm-up that failed while the app was running', async () => {
		const violations = await closeAndInspectLog(
			async () => {},
			() => SUMMARY + TOKEN_KILLED + TOKEN_SETTLED,
			CLEAN,
			5000
		)
		expect(violations.map(violation => violation.kind)).toEqual(['disallowed-warning'])
	})

	it('fails a token warm-up that never settles, after closing the app', async () => {
		let closed = false
		const violations = await closeAndInspectLog(
			async () => {
				closed = true
			},
			() => SUMMARY,
			CLEAN,
			20
		)
		expect(closed).toBe(true)
		expect(violations).toEqual([{kind: 'unsettled-branch', detail: 'token'}])
	})
})
