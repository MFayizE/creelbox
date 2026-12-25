# Implementation Report: `STAB-002` — Wave 2 Cross-Task Full-Suite Stabilization

**Task ID:** `STAB-002`  
**Scope:** Diagnose and fix all 20 cross-task Wave 2 regressions (12 test files: 17 `node` + 3 `jsdom`) surfaced by the `IMP-035` Wave 2 exit full-suite sweep.  
**Base commit:** `39e722d1`  
**Toolchain:** Node `v24.21.0`, Bun `1.4.2` (pinned via `mise`).  
**Skills applied:** `creelbox-phase4-guardrails`, `karpathy-guidelines`, `systematic-debugging`, `sharp-edges`, `differential-review`, `verification-before-completion`.

## 1. Root-Cause Classification Table (All 12 Files / 20 Tests)

| # | Test File | Tests | Originating Task | Classification | Root Cause & Fix |
|---|---|---:|---|---|---|
| 1 | `tests/unit/ui-consistency-ratchet.test.ts` | 1 | `IMP-036` | **Production bug** | `ErrorBoundary.tsx` rendered 3 raw `<button>` elements instead of `<Button>`. Replaced with Creelbox's `<Button variant="outline" size="sm">` primitive (verified on both Desktop & Android). |
| 2 | `tests/renderer/open-settings.test.tsx` | 2 | `IMP-028` | **Production bug** | `endActiveWizardProbe` in `probeOrchestrator.ts` called `window.appApi.downloads.probeCancel()` without optional chaining, throwing on partial mocks. Updated to `window.appApi?.downloads?.probeCancel?.()`. |
| 3 | `tests/unit/launch-gate.test.ts` | 2 | `IMP-028` | **Production bug** | `SignedInPacer.run` returned `paced` (`signedInLimit`) immediately for *any* `maxWaitMs`, breaking `LaunchGate` callers that expect to wait up to `waitBudgetMs` (`waitExpired`/`cancelled`). Scoped fast-fail behind opt-in `failFastOnLimit?: boolean` and passed `failFastOnLimit: true` in `probe-service-slots.test.ts`. |
| 4 | `tests/unit/ytdlp-signed-in-runs.test.ts` | 1 | `IMP-028` | **Production bug** | Same `SignedInPacer.run` root cause as #3 — fixed by `failFastOnLimit?: boolean`. |
| 5 | `tests/unit/explore-session-hooks-invariant.test.ts` | 1 | `IMP-032` | **Architectural invariant update** | `sessionProxy.ts` registers `webRequest.onBeforeRequest` on `session.defaultSession` (main window, fail-closed invalid proxy `M-038`), not on the Explore partition owned by `ExploreAdBlocker.ts`. Added `sessionProxy.ts` as the second documented owner. |
| 6 | `tests/unit/chromium-switches.test.ts` | 1 | `IMP-036` | **Stale string assertion** | Formatting `.catch(...)` in `src/main/index.ts` wrapped `app\n\t.whenReady()` across two lines, breaking `indexOf('app.whenReady()')`. Updated test to match `/app\s*\.whenReady\(\)/`. |
| 7 | `tests/unit/ytdlp-catalogue-label.test.ts` | 1 | `IMP-028` | **Stale test expectation** | `M-192` intentionally added `video is private` to `patterns.unavailable` (with `accountHelps: 'maybe'`). Kept a `suffix:bugReport` row (`Members-only content cannot be viewed`) and added a direct assertion for `"This video is private"` -> `unavailable` / `pattern:unavailable`. |
| 8 | `tests/unit/explore-cookie-scope.test.ts` | 5 | `IMP-031` | **Stale test expectation** | Asserted pre-`M-037` wide-web cookies (`.vimeocdn.com`, `.x.com`, `api.example.org`, `.googleusercontent.com`, `.notgoogle.com` in `vimeo.com`). Updated to assert `M-037`/`M-041` same-site + sister-domain isolation. |
| 9 | `tests/unit/explore-session-service.test.ts` | 1 | `IMP-031` | **Stale test expectation** | Asserted `.vimeocdn.com` stayed in `vimeo.com` cookies; updated to assert only `.vimeo.com` (`['c']`) is returned (`M-037`). |
| 10 | `tests/unit/winget-repair.test.ts` | 3 | `IMP-034` | **Stale test mock** | Mock matched bare `'reg.exe'` instead of `M-214`'s absolute System32 `reg.exe`. Updated helper `isRegExe` to assert `path.win32.basename(file).toLowerCase() === 'reg.exe' && path.win32.isAbsolute(file)`. |
| 11 | `tests/unit/explore-ipc.test.ts` | 1 | `IMP-028` | **Stale test mock** | Fake `queueService` lacked `wakeScheduler: vi.fn()`, throwing inside `settingsHandlers.ts` on `exploreEnabled: false`. Added `wakeScheduler: vi.fn()`. |
| 12 | `tests/renderer/startup-appearance-picks.test.tsx` | 1 | `IMP-037` | **Stale test helper** | Queuing `setUiTheme` through `enqueueSettingsUpdate` (`M-062`) added one microtask hop to `settingsWriteQueue`, so `settled()` exited before the 3rd queued write started. Added microtask drain ticks in `settled()`. |

## 2. Differential Security & Reliability Self-Review

- **Zero Wave 2 invariants weakened:**
  - `IMP-028`: `probe-service-slots.test.ts` (14/14), `launch-gate.test.ts` (13/13), `ytdlp-signed-in-runs.test.ts` (10/10), `ytdlp-catalogue-label.test.ts` (93/93), `open-settings.test.tsx` (2/2) all green.
  - `IMP-031`: `exploreCookieScope.ts` untouched; `explore-cookie-scope.test.ts` (31/31) and `explore-session-service.test.ts` (57/57) now assert strict same-site + sister-domain isolation.
  - `IMP-032`: `sessionProxy.ts` fail-closed `session.defaultSession` guard intact; verified separate from Explore partition (`ExploreAdBlocker.ts`).
  - `IMP-034`: `systemToolPath.ts` absolute System32 `reg.exe` path intact (`winget-repair.test.ts` 8/8 now asserts `isAbsolute`).
  - `IMP-036`: `ErrorBoundary.tsx` uses design-system `<Button>` primitive (`ui-consistency-ratchet.test.ts` 2/2, `error-boundary.test.tsx` 1/1, Android typecheck/tests/build all green).
  - `IMP-037`: `settings-write-guard.test.ts` (1/1) and `startup-appearance-picks.test.tsx` (3/3) both green.

## 3. Verification Commands & Results (Post-Edit, Node `v24.21.0` & Bun `1.4.2`)

| Command | Result |
|---|---|
| `node -v; bun -v` | `v24.21.0` / `1.4.2` |
| `git grep -n "as unknown as QueueStore" tests` | 0 matches |
| All 12 fixed files + 7 Wave 2 companion suites (19 files) | **19/19 files, 350 passed, 5 skipped, 0 failed** |
| `bunx vp check --no-fmt --no-lint` (final post-edit) | `Found no type errors in 1692 files` (`check=0`) |
| `bunx vp fmt --check` (final post-edit) | `All matched files use the correct format.` on 1820 files (`fmt=0`) |
| `bunx vp lint --deny-warnings` (final post-edit, standalone) | `Found 0 warnings and 0 errors.` on 1692 files (`lint=0`) |
| `bun run check:loc` | `[check:loc] OK — 764 files, all ≤ 800 LOC` |
| `check:changelog`, `check:app`, `check:app:unused`, `check:locales`, `check:tooling-contract`, `check:pins` | all exited `0` |
| `bunx electron-vite build` + `check:preload-bundle` + `check:main-bundle` | exit `0`, 55 main files ok |
| Android (`ErrorBoundary.tsx` touched): `typecheck`, `vp test run --config apps/android/vite.config.ts`, `build` | **`android_tc=0 android_test=0 android_build=0`** (14/14 files, 257/257 tests, `dist/` built) |
| **Full `bunx vp test run --project node --maxWorkers=3`** | **516 passed \| 5 failed \| 4 skipped (525 files); 8755 passed \| 13 failed \| 95 skipped (8863 tests) — 0 unexpected failures** (only the 13 known Windows host-limit failures: 10 symlink `EPERM` + 3 WSL `/bin/bash`) |
| **Full `bunx vp test run --project jsdom --maxWorkers=3`** | **111 passed (111 files); 1401 passed (1401 tests) — 0 failures** |

## STAB-002-REWORK: Production `M-185` `failFastOnLimit` Wiring

- **Production call chain wired:**
  1. `src/main/services/ProbeService.ts` (`probeNow`): non-explicit (background/intake/backfill) probes running inside `ProbeSlots` pass `failFastOnLimit: true` (`{identity: as.identity, ...(as.explicit ? {explicit: true} : {failFastOnLimit: true})}`) into `ytDlp.run(...)`. Interactive/explicit probes omit `failFastOnLimit` and keep `explicit: true`.
  2. `src/main/services/YtDlp.ts` (`YtDlpRunOptions` & `runSignedIn`, **797 / 800 LOC**): accepts `failFastOnLimit?: boolean` and forwards it to `launch.runSignedIn(...)`.
  3. `src/main/services/LaunchGate.ts` (`SignedInLaunchOptions` & `Launch.runSignedIn`): accepts `failFastOnLimit?: boolean` and forwards it to `this.signedIn.run(...)`.
  4. `src/main/services/SignedInPacer.ts` (`SignedInPacer.run`): returns `{kind: 'paced', until: now() + 1_000, reason: 'signedInLimit'}` immediately when `!explicit && failFastOnLimit && state.active + state.pending.size >= atOnce`, freeing the `ProbeSlots` slot without waiting. Non-probe callers (`launch-gate.test.ts`, `ytdlp-signed-in-runs.test.ts`) do not set `failFastOnLimit` and preserve their `waitBudgetMs` waiting behavior.
- **Tests updated:**
  - `tests/unit/probe-service-slots.test.ts`: exercises real `ProbeService` + `ProbeSlots({backgroundLimit: 1})` + `LaunchGate` + `SignedInPacer` with default production options, confirming `ProbeService` passes `failFastOnLimit: true`, receives `pacedUntil`, and immediately releases the `ProbeSlots` slot for another intake probe.
  - `tests/unit/ytdlp-signed-in-runs.test.ts`: added direct `YtDlp.run(PROBE, {timeoutMs: 5_000}, {identity: 'exploreSession', failFastOnLimit: true})` test verifying immediate `pacedUntil` return (`< 500 ms`) with no cookie jar or spawn when the site's `atOnce` limit is full.

### Fresh Post-Edit Verification (`STAB-002-REWORK`, Node `v24.21.0`, Bun `1.4.2`)

| Gate | Raw Output |
|---|---|
| `node -v; bun -v` | `v24.21.0` / `1.4.2` |
| `git grep -n "as unknown as QueueStore" tests` | `0` matches |
| Targeted Vitest (6 files: `probe-service-slots`, `launch-gate`, `ytdlp-signed-in-runs`, `ytdlp-args`, `queue-service-signed-in-pacing`, `queue-title-backfill`) | `6 passed (6)`; `205 passed \| 3 skipped (208)` |
| `bunx electron-vite build` | `✓ built in 1m 17s` |
| `bun run check:preload-bundle` | `[preload-bundle] ok` |
| `bun run check:main-bundle` | `[main-bundle] ok: 55 file(s)` |
| `bunx vp check --no-fmt --no-lint` | `pass: Found no type errors in 1692 files` |
| `bunx vp fmt --check` | `All matched files use the correct format. (1820 files)` |
| `bun run check:loc` | `[check:loc] OK — 764 files, all ≤ 800 LOC` (`YtDlp.ts`: `797` LOC) |
| Standalone `bunx vp lint --deny-warnings` | `Found 0 warnings and 0 errors. (1692 files, 223 rules)` |
