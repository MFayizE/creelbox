import type {LogPolicy} from './logOracle.js'

export type StartupTier = 'pr' | 'release' | 'nightly'
export const STARTUP_TIERS: readonly StartupTier[] = ['pr', 'release', 'nightly']

/**
 * A `warm` profile names the journey it is cloned from. Ordering used to be an
 * array-position convention guarded by a comment; the nightly tier silently
 * declared three warm journeys and no seeder, and it took three CI runners to
 * find out. Naming the seeder makes that a preflight failure instead.
 */
export type ProfileSpec = {kind: 'empty'} | {kind: 'corrupt'} | {kind: 'inherited'} | {kind: 'warm'; from: string}

/** The provisioner's dispatch key — derived from `ProfileSpec`, so it cannot drift from what journeys declare. */
export type ProfileKind = ProfileSpec['kind']
export type ExpectedOutcome = 'main-screen' | 'repair-panel'

export interface StartupJourney {
	id: string
	description: string
	profile: ProfileSpec
	env: Readonly<Record<string, string>>
	/** Fake node/deno/yt-dlp on PATH — applied to the CHILD env only, never $GITHUB_PATH. */
	pathContamination?: boolean
	expect: ExpectedOutcome
	logPolicy: LogPolicy
	/** Per-tier override of `logPolicy`, resolved by `journeysForTier`. Use when a waiver is environmental to one tier (e.g. the release gate's draft-release updater 404) and would hide a real defect elsewhere. */
	tierLogPolicies?: Partial<Record<StartupTier, LogPolicy>>
	tiers: readonly StartupTier[]
}

const CLEAN: LogPolicy = {allowedWarnings: [], allowedErrors: []}

/**
 * The release gate exports GH_TOKEN, which lets electron-updater see the draft
 * release under construction; its latest-*.yml is not uploaded yet, so the soft
 * launch-time update check 404s. Environmental, not a startup defect — a
 * different updater failure still fails the journey.
 *
 * Release tier only. On `pr` and `nightly` no GH_TOKEN/draft release exists,
 * so the same 404 there means the updater genuinely cannot resolve the repo —
 * waiving it would hide a real startup defect. Journeys running on multiple
 * tiers declare the waiver via `tierLogPolicies`.
 */
// Windows channel files carry no platform suffix (`latest.yml`), unlike
// `latest-mac.yml` / `latest-linux.yml`. electron-updater also reports this
// message for the default-channel fallback on prerelease builds, so the file
// name in the message is `latest*.yml` even when the configured channel is
// `beta`.
const UPDATER_META_404 = /Cannot find latest(?:-\w+)?\.yml/i
const WITH_UPDATER_META_404: LogPolicy = {allowedWarnings: [], allowedErrors: [UPDATER_META_404]}

/**
 * TEMPORARY, AND TIED TO THIS FORK'S AGE — delete both patterns and
 * `withForkWaivers` once the fork cuts its first release and publishes its
 * runtime binaries (FORK_SETUP.md, "Runtime manifest key" and the runtime
 * binaries row).
 *
 * Two launch-time lookups legitimately find nothing on a fork this young, and
 * both are correct behaviour rather than startup defects:
 *
 *   - electron-updater resolves `MFayizE/creelbox`, which has no releases at
 *     all yet, so it reports "No published versions on GitHub".
 *   - the signed runtime index lives in `MFayizE/creelbox-runtime-binaries`,
 *     which does not exist yet. The app falls back to its bundled index — the
 *     behaviour the `index-off` journey already covers deliberately.
 *
 * Both patterns are deliberately narrow. In particular this does NOT waive
 * "no published release found for this channel", which is the updater failing
 * to resolve a repo that should have releases; `startup-journeys.test.ts` keeps
 * a case asserting that one still fails.
 */
const FORK_HAS_NO_RELEASES_YET = /No published versions on GitHub/i
const FORK_RUNTIME_INDEX_NOT_PUBLISHED_YET = /Remote runtime binary index unavailable/i

export interface ForkWaiverOptions {
	hasPublishedRelease?: boolean
	hasSignedIndex?: boolean
}

function withForkWaivers(policy: LogPolicy, options: ForkWaiverOptions = {}): LogPolicy {
	const allowedWarnings = options.hasSignedIndex ? [...policy.allowedWarnings] : [...policy.allowedWarnings, FORK_RUNTIME_INDEX_NOT_PUBLISHED_YET]
	const allowedErrors = options.hasPublishedRelease ? [...policy.allowedErrors] : [...policy.allowedErrors, FORK_HAS_NO_RELEASES_YET]
	return {allowedWarnings, allowedErrors}
}

export const JOURNEYS: readonly StartupJourney[] = [
	{id: 'fresh-cold', description: 'First launch ever: no profile, no runtime cache, managed yt-dlp downloaded from scratch.', profile: {kind: 'empty'}, env: {}, expect: 'main-screen', logPolicy: CLEAN, tierLogPolicies: {release: WITH_UPDATER_META_404}, tiers: ['pr', 'release', 'nightly']},
	{id: 'warm-restart', description: 'Second launch against a populated runtime cache — the path most users hit daily.', profile: {kind: 'warm', from: 'fresh-cold'}, env: {}, expect: 'main-screen', logPolicy: CLEAN, tierLogPolicies: {release: WITH_UPDATER_META_404}, tiers: ['pr', 'release']},
	{id: 'inherited-update', description: 'This build launched against a profile written by the previous release.', profile: {kind: 'inherited'}, env: {}, expect: 'main-screen', logPolicy: WITH_UPDATER_META_404, tiers: ['release']},
	{id: 'index-off', description: 'Remote runtime index unreachable; must fall back to last-known-good or bundled index.', profile: {kind: 'warm', from: 'fresh-cold'}, env: {CREELBOX_RUNTIME_INDEX_URL: 'off'}, expect: 'main-screen', logPolicy: CLEAN, tiers: ['nightly']},
	{id: 'no-gpu', description: 'Software rendering only — the app must still reach the main screen.', profile: {kind: 'warm', from: 'fresh-cold'}, env: {CREELBOX_GPU_MODE: 'software'}, expect: 'main-screen', logPolicy: CLEAN, tiers: ['nightly']},
	{id: 'contaminated-path', description: 'Stale node/deno and a broken yt-dlp on PATH; the app must still resolve its own binaries.', profile: {kind: 'warm', from: 'fresh-cold'}, env: {}, pathContamination: true, expect: 'main-screen', logPolicy: CLEAN, tiers: ['nightly']},
	{id: 'corrupt-profile', description: 'Malformed settings.json and queue.json must not prevent reaching the main screen.', profile: {kind: 'corrupt'}, env: {}, expect: 'main-screen', logPolicy: {allowedWarnings: [/settings/i, /queue/i, /parse/i], allowedErrors: []}, tiers: ['nightly']}
]

export function journeysForTier(tier: StartupTier, options: ForkWaiverOptions = {}): StartupJourney[] {
	return JOURNEYS.filter(journey => journey.tiers.includes(tier)).map(journey => {
		const override = journey.tierLogPolicies?.[tier]
		return {...journey, logPolicy: withForkWaivers(override ?? journey.logPolicy, options)}
	})
}

/**
 * Runs before any launch. A tier is not runnable when a warm journey's seeder
 * is not ahead of it, or when that seeder can never reach the main screen — the
 * runner only snapshots a warm source from a passing main-screen verdict. Each
 * problem must say so in one line rather than burning a runner per platform to
 * discover it.
 */
export function validateJourneySequence(journeys: readonly StartupJourney[], tier: StartupTier): string[] {
	if (journeys.length === 0) return [`tier "${tier}" selects no journeys`]

	const problems: string[] = []
	const byId = new Map(journeys.map(journey => [journey.id, journey]))
	const earlier = new Set<string>()
	for (const journey of journeys) {
		if (journey.profile.kind === 'warm') {
			const seeder = byId.get(journey.profile.from)
			if (!earlier.has(journey.profile.from)) {
				problems.push(`${journey.id}: warm profile is seeded from "${journey.profile.from}", which does not run earlier in tier "${tier}"`)
			} else if (seeder && seeder.expect !== 'main-screen') {
				problems.push(`${journey.id}: warm profile is seeded from "${journey.profile.from}", which expects ${seeder.expect} and can never seed a warm source`)
			}
		}
		earlier.add(journey.id)
	}
	return problems
}

export function validateTier(tier: StartupTier): string[] {
	return validateJourneySequence(journeysForTier(tier), tier)
}
