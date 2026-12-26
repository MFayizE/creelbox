# PHASE4-POLISH — Tail Audit & Wave 1–5 Watch-Item Closure

**Branch:** `phase4/audit-hardening` (base `main` untouched at `39e722d1e8b90df5bbd4fa13de36af9da72e7390`)  
**Toolchains:** Node `v24.21.0`, Bun `1.4.2` (pinned via `mise`)  
**Dependencies / lockfile:** Zero changes (`bun.lock`, `dependencies`, `devDependencies`, `overrides`, and Gradle dependencies untouched).

---

## Part A — Read-Only Inventory of the 7 Remaining Cards (`IMP-001`–`IMP-067`)

No card in this table was implemented during `PHASE4-POLISH`.

| Task | Title | Type & Lane | Size / Risk | Entries | Classification / Blocker |
| --- | --- | --- | --- | --- | --- |
| `IMP-002` | A lasting home for the Flatpak repository | `Hybrid (Repo + Owner Action)` · Lane A | S (3 pts) · Medium | `M-001` | **Blocked on owner action** (`OD-002` + `OA-03`: owner creates separate repo and Pages site). |
| `IMP-003` | Electron 45.8.2, Node 24.24.0, and overrides that no longer hold packages back | `Code/Repo` · Lane B | S (2 pts) · Medium | `M-164`, `M-168` | **Blocked offline** (needs npm registry / `bun.lock` resolution; Electron `45.8.2` passes 7-day rule on 2026-12-25). |
| `IMP-004` | FFmpeg 9.0.3 packages with source and licence | `Hybrid (Repo + Owner Action)` · Lane B | S (3 pts) · Medium | `M-167` | **Blocked on owner action / external build** (`OD-005`, `OD-006`, `OA-04`: build/publish 9.0.3 packages in `creelbox-runtime-binaries` and pass `ffmpeg-remux-matrix.yml` / `VB-108` before updating `FfmpegPackagePins.ts`). |
| `IMP-005` | Licence texts and correct notices in every package | `Hybrid (Repo + Owner Action)` · Lane A | S (3 pts) · Low | `M-004`, `M-165` (step a), `M-166` | **Partially ready / Hybrid** (repo-side `THIRD_PARTY_NOTICES.txt`, `extraResources`, Flatpak, Android assets, About/Settings links ready; `OA-07`/`OA-22` release-page links are owner action; `VB-005`/`VB-109` verify finished packages). |
| `IMP-006` | Explore cookies: one decision, one setting, honest texts | `Hybrid (Repo + Owner Action)` · Lane K | S (2 pts) · Medium | `M-035`, `M-194` | **Blocked on owner decisions/actions** (`OD-001`, `OD-007`, `OA-06`, `OA-08`, `OA-17`; `VB-021`/`VB-024` macOS/Linux verification). |
| `IMP-018` | Four quick guards in the release and contract workflows | `Code/Repo` · Lane A | M (4 pts) · Low | `M-156`, `M-314`, `M-315`, `M-316` | **Ready to run offline** (no external blocker). |
| `IMP-020` | Documents of the fork match the fork | `Hybrid (Repo + Owner Action)` · Lane A | S (2 pts) · Low | `M-326`, `M-340` | **Repo-side docs ready**; FFmpeg source/licence release asset upload is owner action. |

---

## Part B — Wave 1–5 Watch-Item Status & Fixes

| # | Watch-item | Status | Action / Verification |
| --- | --- | --- | --- |
| 1 | Wire `buildMainWindowOptions` in `src/main/index.ts` (`IMP-064` `M-144`) | **Closed** | Imported `buildMainWindowOptions` + `MainWindowPresentationOptions` from `@main/windowPresentation.js` (removed unused `resolveMainWindowBackgroundColor` import). `createMainWindow` spreads `...presentation` and keeps `show: !headless` for headless E2E. Updated `tests/unit/main-window-startup.test.ts` to assert wiring and `buildMainWindowOptions` outputs directly. |
| 2 | Expose `check:shared-boundary` in `package.json` & `QUALITY_GATES` (`IMP-067` `M-181`) | **Closed** | Added `"check:shared-boundary": "bun scripts/check-shared-boundary.ts"` to `package.json` and added `'check:shared-boundary'` to `QUALITY_GATES` in `vite.config.ts`. |
| 3 | Fix `scripts/check-native-versions.ts` parsing (`IMP-062` `M-174`) | **Closed** | Added literal-regex parsers `parseChaquopyVersion` (`apps/android/android/build.gradle`: `classpath 'com.chaquo.python:gradle:<ver>'`) and `parseQuickJsVersion` (`apps/android/scripts/fetch-quickjs.ts`: `const QUICKJS_VERSION = '<ver>'`). Added real-file assertions in `tests/scripts/check-native-versions.test.ts`. Verified live output: `quickjs-ng: v0.18.0`, `chaquopy: 17.2.0`. |
| 4 | Update stale release-graph/beta prose in `dev-docs/release-runbook.md` | **Closed** | Updated release graph summary (`build-windows` calling `installer-smoke.yml`, `flatpak.yml`, `scripts/publish-channel.ts`), beta channel phrasing, and tag-only `release:beta` push description to match `IMP-060` (`OD-010` `(a)`) and `IMP-061` (`M-002` step b, `M-321`). `tests/scripts/release-runbook.test.ts` passes. |
| 5 | Inspect `changelog.d/android-explore-separate.note.md` (`IMP-044` `M-077`) | **Already clean** | Single plain-text paragraph with no YAML frontmatter; accurately describes CSP, disabled plugins, Chrome 120 check, sign-out cookie wait, and backup exclusions without claiming a separate `ProfileStore` profile shipped. Left untouched. |
| 6a | Dangling sentence splice at `dev-docs/android-design.md:128` | **Closed** | Removed orphaned `Android 14+ predictive back). It dismisses whatever is on top, in exact order:` line after step 5. |
| 6b | Unused `wizard.url.profile.remove` key | **Already clean** | Already removed from `src/shared/i18n/locales/en.json` and `src/` (replaced by `removeNamed` in `IMP-056`). Remaining hits are only in `i18n/*.po` / `i18n/app.pot`, which must not be hand-edited per ADR 0017. |
| 6c | `FinishOrder.kt` & `pruneOrphanStaging` call sites | **Reported (not changed)** | `FinishOrder` is currently referenced only in `FinishOrderTest.kt`; `pruneOrphanStaging` is defined at `CreelboxEnginePlugin.kt:796` and typed in `apps/android/src/bridge/androidEnginePlugin.ts:86` with no production callers yet. Left untouched to avoid unrequested Kotlin/runtime changes outside polish scope. |

---

## Verification Results

All commands ran sequentially with Node `v24.21.0` and Bun `1.4.2` first on `PATH`:

- `git grep -n "as unknown as QueueStore" tests`: **0 matches** (`exit 1`)
- Targeted Vitest (`tests/unit/main-window-startup.test.ts`, `tests/unit/imp064-startup-upgrade.test.ts`, `tests/unit/imp067-gates.test.ts`, `tests/scripts/check-native-versions.test.ts`, `tests/scripts/release-runbook.test.ts`, `tests/scripts/workflow-policy.test.ts`, `tests/scripts/release-graph.test.ts`): **7 passed (7), 41 passed (41)**
- `bun scripts/check-native-versions.ts`:
  - `electron: 45.7.0`
  - `node: 24.21.0`
  - `yt-dlp (desktop): 2026.12.06`
  - `yt-dlp (android): 2026.12.12`
  - `quickjs-ng: v0.18.0`
  - `chaquopy: 17.2.0`
- `bunx electron-vite build`: **passed** (built in 16.96s)
- `bun run check:preload-bundle`: **ok** (`out/preload/index.cjs`)
- `bun run check:main-bundle`: **ok** (55 files in `out/main` load only `electron` and Node built-ins)
- `bunx vp fmt --check`: **All matched files use the correct format** (1893 files)
- `bunx vp check --no-fmt --no-lint`: **pass: Found no type errors in 1742 files** (32.8s)
- `bunx vp lint --deny-warnings`: **Found 0 warnings and 0 errors** (1742 files, 223 rules, 41.8s)
- `bun run check:shared-boundary`: **OK**
- `bun run check:shell`: **OK** (1 script passes sh syntax and keeps checksum verification)
- `bun run check:loc`: **OK** (774 files, all ≤ 800 LOC)
- `bun run check:changelog`: **OK** (exit 0)
- `bun run check:app`: **OK** (no hardcoded JSX literals; i18n catalogs valid; 49 locales lag `en` until release translation sync)
- `bun run check:locales`: **OK** (app and README locale lists in sync — 50 languages)
- `bun run check:tooling-contract`: **OK** (4 workspace packages checked)
- `bun run check:pins`: **OK** (all dependencies exact-pinned)
