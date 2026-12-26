# Implementation Report — `STAB-001`: Signed-In Persistence Race & Cross-Task Full-Suite Regressions

**Status:** Complete & verified on pinned Node `v24.21.0` and Bun `1.4.2`.
**Unexpected failures remaining:** `0` across full `--project node` and full `--project jsdom`.

---

## 1. Root-Cause Classification

| # | Test File & Case | Origin | Classification | Root Cause & Resolution |
| --- | --- | --- | --- | --- |
| 1 | `tests/unit/queue-service-auth.test.ts` — `"has the item persisted as signed in before the escalated yt-dlp run starts"` | `IMP-026` | **Production bug** | After `IMP-026` switched `QueueStore.save()` to async `node:fs/promises`, `signedInFlow.ts` emitted `signingInWithExplore` (and `retryingWithoutSignIn`) synchronously and immediately spawned the escalated/safety `yt-dlp` run before the async queue write reached disk. Added `flushPersist?(): Promise<void>` on `PhaseContext`, `setPersistBarrier()` on `DownloadService`, wired `this.downloadService.setPersistBarrier?.(() => this.persistScheduler.flush())` in `QueueService`, and awaited `ctx.flushPersist?.()` after emitting `signingInWithExplore` and `retryingWithoutSignIn` in `signedInFlow.ts`. |
| 2 | `tests/unit/video-phase-media-title.test.ts` — `"keeps the title when the media landed but the SponsorBlock lookup failed"` | `IMP-023` (`M-013`) | **Stale test fixture** | `IMP-023` (`M-013` / `FUNC-003`) requires a real non-empty media file on disk before SponsorBlock failure recovery returns `{kind: 'continue'}`. The test's mock only wrote `_creelbox.info.json` and no media file. Updated the test fixture to write a real non-empty file in `outputDir` and record its path in `options.finalPathFile`, keeping `VideoPhase.ts` untouched. |
| 3 | `tests/renderer/queue-manager-tab.test.tsx` — `"acts on the row it was pressed on, whatever is ticked"` | `IMP-024` (`M-358`) | **Stale test expectation** | `IMP-024` routed row-level Retry in `QueueManagerTab` through `retryRow(itemId)` (which calls `retryQueueItem` for normal failed rows and `retryQuickDownloadRow` for probe-failed rows) instead of `applyQueueSelectionAction('retry', [id])`. Updated the assertion to expect `retryQueueItem('broken')` and `applyQueueSelectionAction` not called. Also added a direct regression test proving row-level Retry on a probe-failed row calls `retryQuickDownloadRow('probe-fail')` (`M-358`). |
| 4 | `tests/unit/security-hardening.test.ts` — `"bounds oversized inputs cleanly in parseBulkUrls"` | `IMP-030` (`M-217`) | **Production bug** | `parseBulkUrls` checked `rawToken.length > MAX_URL_LENGTH` (`8192`) **before** calling linear-time `trimUrlToken(rawToken)`, so a valid 29-char URL followed by 100,000 trailing `]` characters was discarded instead of trimmed. Moved the `MAX_URL_LENGTH` check after `trimUrlToken(rawToken)` (preserving both linear-time ReDoS safety and the `8192`-char cap on actual URLs before `cleanUrl`/`URL.canParse`). |
| 5 | `tests/renderer/download-profiles-home.test.tsx` — `"moves a profile with the keyboard from its grip, announces it and saves the order"` | `IMP-024` (`M-184` c) | **Production bug** | `applyProfilesMutationAsync` in `src/renderer/src/store/systemSlice.ts` invoked `mutate(currentProfiles(get().settings))` **twice**: once for `applyOptimistic` (which updated `get().settings.profiles`), and a second time inside `queueSettingsWrite` on the **already-mutated** state — reversing non-idempotent reorder mutations back to the original order. Captured `const next = mutate(currentProfiles(get().settings))` once and passed `{profiles: next}` to both `applyOptimistic` and `writeSettings`. |

---

## 2. Files Modified / Created

- **Production:**
  - `src/main/services/phases/types.ts` (`flushPersist?(): Promise<void>` on `PhaseContext`)
  - `src/main/services/DownloadService.ts` (`persistBarrier` + `setPersistBarrier()` + pass `flushPersist` into `PhaseContext`)
  - `src/main/services/QueueService.ts` (1 line in constructor; **795 / 800 LOC**)
  - `src/main/services/phases/signedInFlow.ts` (`await ctx.flushPersist?.()` after `signingInWithExplore` and `retryingWithoutSignIn`)
  - `src/shared/bulkUrls.ts` (trim trailing punctuation linearly before `MAX_URL_LENGTH` check)
  - `src/renderer/src/store/systemSlice.ts` (single `mutate` call in `applyProfilesMutationAsync`)
- **Tests:**
  - `tests/unit/video-phase-media-title.test.ts` (write real non-empty media file + `finalPathFile` in SponsorBlock test)
  - `tests/renderer/queue-manager-tab.test.tsx` (update row-retry assertion + add `M-358` probe-failed row retry regression test)
- **Report:**
  - `docs/engineering-audit/implementation-reports/STAB-001.md`

---

## 3. LOC & Guardrail Checks

- `src/main/services/QueueService.ts`: **795 / 800 LOC**
- `src/main/index.ts`: **791 / 800 LOC**
- `src/shared/schemas.ts`: **799 / 800 LOC**
- `as unknown as QueueStore` across `tests/`: **0** matches (`git grep -n "as unknown as QueueStore" tests` exit `1`)
- `CLAUDE.md` (`T  CLAUDE.md`), CI workflows, `package.json`, `bun.lock`, `.agents/skills/`, and `apps/android/` untouched.

---

## 4. Verification Commands & Results (Post-Edit, Node `v24.21.0` / Bun `1.4.2`)

| Command | Result |
| --- | --- |
| `node -v` / `bun -v` | `v24.21.0` / `1.4.2` |
| `git grep -n "as unknown as QueueStore" tests` | Exit `1` (**0** matches) |
| Direct 10-file test run (pre `M-358` assertion tweak) | 9 passed / 1 failed (new `M-358` test discovered `retryRow` dispatches to `retryQuickDownloadRow`; all 5 original failures passed) |
| `bunx vp test run tests/renderer/queue-manager-tab.test.tsx` | **1 passed (1)**, **87 passed (87)** (`QMT_EXIT=0`) |
| `apps/android`: `bun run typecheck` & `bun run test` | `ANDROID_TC_EXIT=0`; **14 passed (14)**, **255 passed (255)** (`ANDROID_TEST_EXIT=0`) |
| Full `bunx vp test run --project node --maxWorkers=3` | **507 passed, 4 skipped, 5 failed (516 files)**; **8,720 passed, 95 skipped, 13 failed (8,828 tests)** — **0 unexpected failures** (all 13 are Windows host limits: 10 known symlink `EPERM` in `agents-sync` 5 / `ffmpeg-package-materializer` 4 / `readme-relative-links` 1; 3 WSL `/bin/bash` missing in `fetch-lib-cache` 2 / `smoke-all-script` 1) |
| Full `bunx vp test run --project jsdom --maxWorkers=3` | **109 passed (109)**, **1,388 passed (1,388)** (`JSDOM_FULL_EXIT=0`) |
| `bunx electron-vite build` | `BUILD_EXIT=0` (`17.15s`) |
| `bun run check:preload-bundle` | `PRELOAD_EXIT=0` |
| `bun run check:main-bundle` | `MAIN_EXIT=0` (55 files) |
| `bunx vp check --no-fmt --no-lint` | `pass: Found no type errors in 1672 files (55.3s, 8 threads)` (`TYPE_EXIT=0`) |
| `bunx vp fmt --check` | `All matched files use the correct format.` (`FMT_EXIT=0`) |
| `bunx vp lint --deny-warnings` | `Found 0 warnings and 0 errors. Finished in 145.7s on 1672 files with 223 rules using 8 threads.` (`LINT_EXIT=0`) |
| `bun run check:loc` | `[check:loc] OK — 755 files, all ≤ 800 LOC` (`LOC_EXIT=0`) |
| `bun run check:changelog` | `CHANGELOG_EXIT=0` |
| `bun run check:app` | `APP_EXIT=0` |
| `bun run check:app:unused` | `No unused en keys found.` (`UNUSED_EXIT=0`) |
| `bun run check:locales` | `app and README locale lists in sync — 50 languages.` (`LOCALES_EXIT=0`) |
| `bun run check:tooling-contract` | `[tooling-contract] OK - 4 workspace packages checked.` (`TOOLING_EXIT=0`) |
| `bun run check:pins` | `[check:pins] OK — all dependencies exact-pinned` (`PINS_EXIT=0`) |
