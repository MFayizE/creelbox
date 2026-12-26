# PHASE4-FINAL-GREEN — Baseline Fixes & Full Verification

**Branch:** `phase4/audit-hardening` (base `main` untouched at `39e722d1e8b90df5bbd4fa13de36af9da72e7390`)  
**Toolchains:** Node `v24.21.0`, Bun `1.4.2`, OpenJDK `21.0.7` (`C:\Program Files\Android\Android Studio\jbr`)  
**Dependencies / lockfile:** Zero changes.

## Root Causes & Fixes

1. **`tests/unit/release-asset-names.test.ts:263` (`IMP-063` `M-017`):**
   - **Root cause:** `IMP-063` added `macos-e2e-core` (`Run core E2E suite on macOS (M-017, OD-034 default (a))`) to `.github/workflows/startup-nightly.yml`, which runs `bun run test:e2e:fixtures:ci --grep "@core"`. That script invokes `embed:fetch:host` (`scripts/build/fetchEmbeddedHost.ts` → `scripts/build/btbnResolver.ts`), which legitimately requires `BTBN_GITHUB_TOKEN: ${{ github.token }}` to avoid unauthenticated GitHub API rate limits (the exact same pattern used in `e2e-fixtures.yml`). Neither `release.yml`, `installer-smoke.yml`, nor `e2e-cold-start.yml` gained any token usage.
   - **Fix:** Kept `BTBN_GITHUB_TOKEN` on `macos-e2e-core` (removing it would cause 403 rate limits on macOS runners) and tightened the `nightly` assertion in `tests/unit/release-asset-names.test.ts` to expect the exact 2-step list `[expect.stringMatching(/^Verify startup /), 'Run core E2E suite on macOS (M-017, OD-034 default (a))']`, while keeping `installer` (`[]`), `release`, and `coldStart` (`[Verify startup ...]`) strictly unchanged.
2. **`tests/scripts/dependency-pins.test.ts` (`IMP-038` `M-179` regression uncovered by full `--project node` sweep):**
   - **Root cause:** `IMP-038` updated `scripts/check-dependency-pins.mjs` to check both `package.json` and `apps/android/package.json`. The test fixture `runPins()` only created `package.json`, causing `ENOENT` in all 4 test cases.
   - **Fix:** Updated `runPins()` in `tests/scripts/dependency-pins.test.ts` to create a minimal `apps/android/package.json` alongside `package.json` and added a 5th test asserting unpinned ranges in `apps/android/package.json` are rejected. `scripts/check-dependency-pins.mjs` itself was not weakened.
3. **`dev-docs/ci-cd-strategy.md` trigger label (`IMP-061` `M-002` step b):**
   - Updated `Windows Installer` (`installer-smoke.yml`) trigger from ``PR/push `main`, `v*` tags + dispatch`` to ``PR/push `main`, `workflow_call` + dispatch``.

## Full Verification Results

- `git grep -n "as unknown as QueueStore" tests`: **0 matches** (`exit 1`)
- **Full `--project node` sweep** (`bunx vp test run --project node --maxWorkers=3`):
  - **543 passed | 3 skipped | 5 failed** (551 files)
  - **8,906 passed | 103 skipped | 12 failed** (9,021 tests)
  - **1 real regression fixed & re-verified:** `tests/scripts/dependency-pins.test.ts` (4 failures pre-fix → **5/5 passed** post-fix).
  - **4 Windows-environment-only failures (not regressions, left untouched):**
    - `tests/scripts/fetch-lib-cache.test.ts` (2 tests): WSL `bash` (`/bin/bash`) not installed on Windows.
    - `tests/unit/smoke-all-script.test.ts` (1 test): WSL `bash` (`/bin/bash`) not installed on Windows.
    - `tests/scripts/readme-relative-links.test.ts` (1 test): `symlinkSync` on Windows without symlink privilege (`EPERM`).
    - `tests/unit/ffmpeg-package-materializer.test.ts` (4 tests): archive/symlink extraction behavior on Windows (`EXTRACTION` instead of `ARCHIVE_SECURITY` / `EXECUTABLE_MISSING`).
- **Targeted post-fix regression tests:** `workflow-docs` (2/2), `imp063-e2e-coverage` (6/6), `release-asset-names` (23/23), `dependency-pins` (5/5) — **4/4 files, 36/36 tests passed**.
- **Gradle (`JDK 21.0.7`, `apps/android/android`):**
  - `.\gradlew.bat :app:copyLicenceAssets :app:testDebugUnitTest --no-daemon`: **BUILD SUCCESSFUL**
  - `.\gradlew.bat :app:lintDebug --no-daemon`: **BUILD SUCCESSFUL** (238 actionable tasks: 9 executed, 229 up-to-date)
  - `git diff --stat -- apps/android/android/app/src/main/assets/`: clean (0 unintended diffs)
- **Root static & repo gates:**
  - `bunx vp fmt --check`: **All matched files use the correct format** (1897 files)
  - `bunx vp check --no-fmt --no-lint`: **pass: Found no type errors in 1746 files** (14.7s)
  - `bunx vp lint --deny-warnings`: **Found 0 warnings and 0 errors** (1746 files, 223 rules, 37.3s)
  - `check:shared-boundary`, `check:shell`, `check:loc` (774 files ≤ 800 LOC), `check:changelog`, `check:app`, `check:locales` (50 languages), `check:tooling-contract` (4 workspace packages), `check:pins`: **all passed**
