import fs from 'node:fs'
import path from 'node:path'
import type {ExpectedOutcome, StartupJourney} from './journeys.js'
import {packagedLaunchEnv} from './launchEnv.js'
import {launchPackagedOverCdp} from './launchPackaged.js'
import {inspectStartupLog, type LogPolicy, type LogViolation} from './logOracle.js'
import {provisionProfile} from './provisionProfile.js'
import {awaitTokenBranchSettled, awaitWarmupSettled} from './warmupSettled.js'

// A cold managed yt-dlp download plus PyInstaller unpack runs ~20s on a fast
// machine and much longer on a loaded runner; the budget is deliberately far
// above the observed cost so a slow runner is not read as a hang.
const MILESTONE_TIMEOUT_MS = 10 * 60 * 1000
// WarmupService gives up on the token after 30s, so a branch still open past this
// is stuck, not slow.
const TOKEN_SETTLE_TIMEOUT_MS = 45_000

export interface RunContext {
	packagedExe: string
	baseDir: string
	warmSource?: string
	inheritedSource?: string
	fakeToolsDir?: string
}

export interface JourneyVerdict {
	id: string
	outcome: 'pass' | 'fail'
	observed: ExpectedOutcome | 'none'
	violations: LogViolation[]
	error?: string
	elapsedMs: number
	/** Where this journey's profile was written — the `warm` journeys are seeded from it. */
	profileDir?: string
}

export function buildJourneyEnv(journey: StartupJourney, ctx: RunContext, profileDir: string): NodeJS.ProcessEnv {
	const env = packagedLaunchEnv(profileDir, journey.env)

	if (journey.pathContamination && ctx.fakeToolsDir) {
		env.PATH = `${ctx.fakeToolsDir}${path.delimiter}${env.PATH ?? ''}`
	}

	return env
}

// Closes the app before reading main.log so buffered startup and updater
// log writes are flushed before the oracle inspects them (M-146).
export async function readStartupLogAfterClose(closeApp: () => Promise<void>, readLog: () => string): Promise<string> {
	await closeApp()
	return readLog()
}

export async function closeAndInspectLog(closeApp: () => Promise<void>, readLog: () => string, policy: LogPolicy, tokenTimeoutMs: number = TOKEN_SETTLE_TIMEOUT_MS): Promise<LogViolation[]> {
	const tokenSettled = await awaitTokenBranchSettled(readLog, tokenTimeoutMs)
	const violations = inspectStartupLog(await readStartupLogAfterClose(closeApp, readLog), policy)
	return tokenSettled ? violations : [...violations, {kind: 'unsettled-branch', detail: 'token'}]
}

export async function runJourney(journey: StartupJourney, ctx: RunContext): Promise<JourneyVerdict> {
	const startedAt = Date.now()
	const base: JourneyVerdict = {id: journey.id, outcome: 'fail', observed: 'none', violations: [], elapsedMs: 0}

	let profileDir: string
	try {
		profileDir = await provisionProfile({kind: journey.profile.kind, baseDir: ctx.baseDir, warmSource: ctx.warmSource, inheritedSource: ctx.inheritedSource})
	} catch (err) {
		return {...base, error: `profile provisioning failed: ${err instanceof Error ? err.message : String(err)}`, elapsedMs: Date.now() - startedAt}
	}

	// Launch sits inside the protected path: a failed launch must become a
	// failed verdict for this journey — so verdict accounting stays complete
	// and the remaining journeys still report — not a rejection that skips
	// the verdict archive.
	let closeApp: (() => Promise<void>) | null = null
	try {
		const launched = await launchPackagedOverCdp(ctx.packagedExe, buildJourneyEnv(journey, ctx, profileDir))
		closeApp = launched.close
		const observed = await awaitWarmupSettled(launched.page, MILESTONE_TIMEOUT_MS)

		if (observed === 'main-screen') {
			await launched.page.locator('[data-testid="profiles-main-input"]').waitFor({state: 'visible', timeout: 15_000})
		}

		const logPath = path.join(profileDir, 'logs', 'main.log')
		const readLog = (): string => (fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : '')
		const closeOnce = async (): Promise<void> => {
			closeApp = null
			await launched.close()
		}
		// Any other outcome is closed by the `finally` below.
		const violations = observed === 'main-screen' ? await closeAndInspectLog(closeOnce, readLog, journey.logPolicy) : []

		const matched = observed === journey.expect
		return {id: journey.id, outcome: matched && violations.length === 0 ? 'pass' : 'fail', observed, violations, error: matched ? undefined : `expected ${journey.expect}, observed ${observed}`, elapsedMs: Date.now() - startedAt, profileDir}
	} catch (err) {
		return {...base, error: err instanceof Error ? err.message : String(err), elapsedMs: Date.now() - startedAt}
	} finally {
		if (closeApp) await closeApp()
	}
}
