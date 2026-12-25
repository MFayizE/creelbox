# STAB-003 Implementation Report — Wave 4 Desktop Stabilization & `IMP-056` Wiring

**Status:** Complete (ready for Phase 2 checkpoint)  
**Toolchain:** Node `v24.21.0`, Bun `1.4.2` (pinned via `mise`)  
**Base Commit:** `39e722d1` (`main`)

---

## Scope & Fixes

### 1. `IMP-056` Wiring Completions
1. **`M-243` (`TrayManager.refreshLanguage()`):** Wired `tray?.refreshLanguage()` inside the `refreshAppMenu` callback passed to `registerIpcHandlers` in `src/main/index.ts:682` (without overflowing the 800-LOC cap).
2. **`M-105` (`OD-015` default `(a)` — Profile-delete Undo toast):**
   - Added sorted `notifications.profileDeleted` (`"Profile deleted"`) to `src/shared/i18n/locales/en.json`.
   - Added `notify.profileDeleted(onUndo)` to `src/renderer/src/lib/notify.ts` using the existing notification sink and `common.undo`.
   - Wired custom-profile deletion in `src/renderer/src/components/wizard/DownloadProfilesHome.tsx` to emit the Undo toast calling `saveDownloadProfile(profile, wasActive)` (routed cleanly through `enqueueSettingsUpdate`, preserving `settings-write-guard.test.ts`).
   - Added test in `tests/renderer/imp056-profiles-settings-tray.test.tsx`.

### 2. Five Stale jsdom Test Files (8 Assertions From `IMP-053`–`055`)
1. `tests/renderer/playlist-probe-limit-selector.test.tsx` (1) — targeted `[data-slot="checkbox"]` (`IMP-055` `M-107`) and triggered Base UI Space `keyUp`.
2. `tests/renderer/step-playlist-items-nested.test.tsx` (1) — asserted `aria-checked` on `[data-slot="checkbox"]` (`IMP-055` `M-107`).
3. `tests/renderer/step-playlist-profiles.test.tsx` (3) — targeted inner `getByRole('checkbox')` for clicks and `aria-checked` (`IMP-055` `M-107`).
4. `tests/renderer/tooltip-pass-through.test.tsx` (2) — updated expectations to `IMP-054` `M-291` hoverable tooltips (`pointer-events-auto`, `select-text`, stays open on hover).
5. `tests/renderer/wizard-clipboard-autofill.test.tsx` (1) — updated `aria-selected="true"` to `aria-pressed="true"` (`IMP-053` `M-293`).

### 3. 14th `--project node` Failure Audit (Real CI Workflow Drift From `IMP-050`)
- `tests/scripts/ffmpeg-remux-matrix-workflow.test.ts` failed because `IMP-050` extracted `src/main/services/binary/renameWithRetry.ts` and `src/main/utils/processRegistry.ts` into the FFmpeg remux matrix import closure without listing them in `.github/workflows/ffmpeg-remux-matrix.yml`.
- **Fixed:** Added both paths to the `dorny/paths-filter` list in `.github/workflows/ffmpeg-remux-matrix.yml`. Verified `ffmpeg-remux-matrix-workflow.test.ts` passes (`4 passed (4)`), returning `--project node` to the exact **13 known Windows host-limit failures** (10 symlink `EPERM` + 3 WSL `/bin/bash`).

---

## Verification Results (Node `v24.21.0`, Bun `1.4.2`)

| Check | Result |
|---|---|
| `bunx vp fmt --check` | **PASS** (`1844 files`) |
| `bunx vp check --no-fmt --no-lint` | **PASS** (`0` type errors in `1714 files`) |
| `bunx vp lint --deny-warnings` | **PASS** (`0` warnings, `0` errors in `1714 files`) |
| `tests/scripts/ffmpeg-remux-matrix-workflow.test.ts` | **PASS** (`4 passed (4)`) |
| **Full `--project jsdom --maxWorkers=3`** (`task-3562`) | **PASS** — `116 passed (116)`, **`1427 passed (1427)`**, **`0` failures** |
| Remaining `--project node` failures (from `task-3481` minus fixed `ffmpeg-remux-matrix-workflow.test.ts`) | **13 known Windows host-limit failures**: 10 symlink `EPERM` (`agents-sync` 5, `ffmpeg-package-materializer` 4, `readme-relative-links` 1) + 3 WSL `/bin/bash` (`fetch-lib-cache` 2, `smoke-all-script` 1) |
