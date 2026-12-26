# Engineering Roadmap (PLAN-002)

| | |
|---|---|
| Project | Creelbox (desktop and Android) |
| Based on | commit `39e722d1`, reports `00` to `10`, register `11` |
| Written | 2026-12-24 |
| Content | 81 tasks `IMP-001` to `IMP-081` for all 355 register entries |
| State | Plan only. No source file, test, setting or earlier report was changed |

Words used here:

- **Entry** (`M-NNN`): a line of the register `11`. **Task** (`IMP-NNN`): one piece of work for Phase 4. **Decision** (`OD-NNN`) and **check** (`VB-NNN`): sections 8 and 9 of the register.
- **Lane:** tasks of one subsystem that touch the same files. **Checkpoint** (`CP-N`): integration test of Phase 6. **Owner action** (`OA-NN`): only the owner can do it.
- **Size** of an entry comes from the register: `S` up to a day, `M` up to a week, `L` more. To compare tasks, `S` counts 1 point, `M` 3 and `L` 8. A task is `S` up to 3 points, `M` up to 9, `L` above. Points compare work; they are not a schedule.

---

## 1. Executive Roadmap Summary (Wave Overview, Task Counts, Effort Distribution & Critical Path)

### 1.1 In short

- **81 tasks cover all 355 entries.** 67 belong to Gate 0 and Waves 1 to 5. 14 wait for a trigger in Wave 6 and may never be needed.
- **Four entries are split** into a step for the tag and a later step: M-002, M-005, M-155 and M-165. All others belong to exactly one task (section 8).
- **The number order is always valid.** Every task depends only on tasks with a lower number and never on a later wave. Working strictly by number is therefore safe; section 2.4 shows what can run side by side.
- **Gate 0 is short but waits for the owner.** Five of its six tasks need an answer or an action outside the repository (section 3). Start these requests now.
- **Android is the longest line.** Its native code sits in one large file, so its tasks run one after another. Begin them early, beside the desktop work.

### 1.2 Wave overview

| Gate | Tasks | Numbers | Entries | `P1` | `S` / `M` / `L` | Points | Starts when |
|---|---|---|---|---|---|---|---|
| Gate 0 Pre-v1.0.1 Blockers | 6 | IMP-001 to IMP-006 | 14 | 5 | 5 / 1 / 0 | 18 | Now |
| Wave 1 Quick Wins | 14 | IMP-007 to IMP-020 | 36 | 4 | 10 / 4 / 0 | 36 | Now, beside Gate 0; both go into v1.0.1 (OD-008) |
| Wave 2 Core Reliability & Security | 17 | IMP-021 to IMP-037 | 71 | 6 | 1 / 12 / 4 | 125 | Queue saving is safe (IMP-007). IMP-021 is first, because Electron 46 is due on 2027-01-05 |
| Wave 3 Android & Cross-Platform | 13 | IMP-038 to IMP-050 | 77 | 1 | 0 / 3 / 10 | 148 | IMP-001, IMP-011 and IMP-019 are merged; IMP-038 is first |
| Wave 4 UI/UX & Accessibility | 8 | IMP-051 to IMP-058 | 65 | 0 | 0 / 1 / 7 | 105 | The harness IMP-051 is merged |
| Wave 5 Testing & CI Hardening | 9 | IMP-059 to IMP-067 | 54 | 1 | 0 / 2 / 7 | 112 | IMP-018, IMP-035 and IMP-038 are merged; may run beside Waves 3 and 4 |
| Wave 6 Post-Release & Trigger-Gated | 14 | IMP-068 to IMP-081 | 42 | 0 | 3 / 9 / 2 | 97 | The trigger of the single task |
| **Total** | **81** | | **359** | **17** | **19 / 32 / 30** | **641** | |

The total of 359 is 355 entries plus the second steps of the four split ones. `P1` counts the first step only.

### 1.3 Effort distribution

| Lane | Subsystem | Active tasks | Points | Trigger-gated |
|---|---|---|---|---|
| A | Release, CI and documents | 9 | 60 | 1 |
| B | Dependencies and downloaded tools | 6 | 32 | 4 |
| C | Desktop queue and Downloads screen | 7 | 56 | 1 |
| D | Desktop links and wizard | 5 | 42 | 0 |
| E | Desktop shell, IPC and settings | 5 | 44 | 3 |
| F | Desktop look and access | 4 | 31 | 0 |
| G | Android native and engine | 7 | 70 | 2 |
| H | Android page | 10 | 94 | 2 |
| I | Desktop installers and systems | 4 | 33 | 1 |
| K | Sign-ins, cookies and privacy | 4 | 21 | 0 |
| T | Tests and local gates | 6 | 61 | 0 |

By type: 54 `Code/Repo`, 13 `Hybrid`, 14 `Trigger-Gated Deferred`. A task is `Hybrid` when it cannot be closed without a change or an answer that only the owner can give. A check on a phone or another computer alone does not make it `Hybrid`.

### 1.4 Critical path

The longest chain of prerequisites has 103 of the 544 active points:

> IMP-001 → IMP-038 → IMP-039 → IMP-042 → IMP-043 → IMP-044 → IMP-045 → IMP-046 → IMP-058

It is the Android line: release guards, gates, saving, bridge answers, background, page security, updater, links, and the interface at the end. Most links exist because seven tasks change one file, `CreelboxEnginePlugin.kt`. Two people cannot shorten it by working in the same file; starting early does.

The longest chain without Android has 59 points: IMP-007 → IMP-022 → IMP-024 → IMP-026 → IMP-027 → IMP-028 → IMP-053.

### 1.5 Recommended first five tasks

| Order | Task | Why first | Waits for the owner |
|---|---|---|---|
| 1 | IMP-001 Release workflow guards and one runbook for failed and withdrawn releases | Start of the critical path. Without it, the act of releasing can do damage that cannot be undone | A look at two settings (OA-01, OA-02) and OD-004 |
| 2 | IMP-003 Electron 45.8.2, Node 24.24.0, and overrides that no longer hold packages back | Known holes with a finished repair; Electron 45.8.2 is allowed from 2026-12-25. IMP-021 needs it before 2027-01-05 | No, when merged on or after that day |
| 3 | IMP-007 A single bad row never stops queue saving | The worst data loss on the desktop, small repair, first step of Ruling 2; all queue tasks build on it | No |
| 4 | IMP-008 Android keeps every unfinished download row | The worst data loss on Android, small repair | No |
| 5 | IMP-009 Remove two unsafe Android WebView settings | Closes a reproduced script injection into the page with native functions; two lines | No |

All five can run at the same time; they share no file that they change. At the same moment, ask the owner for OA-03, OA-04 and OA-06, because these take the longest.

### 1.6 Task count against the target

The target was roughly 45 to 65 tasks. The plan has 81: 67 active ones, close to the target, and 14 that only start with a trigger. The second group is split finely on purpose: a trigger for the Android muxer must not pull in a change of the service type. Reaching 65 in total would put unrelated repairs into one pull request, which the brief rules out; ten tasks are already so large that section 2.10 cuts them. Section 2.9 names pairs that one session can take, so that the active part needs 63 dispatches.

---

## 2. Execution Governance, Parallel Lanes & Phase 6 Integration Checkpoints

### 2.1 Rules for every task

1. **One task, one branch, one pull request.** The steps are commits in the given order; each commit leaves the tests green and can be reverted alone. For the largest tasks, section 2.10 names the borders for stacked pull requests with the same task number.
2. **Check the ground first.** The line numbers come from commit `39e722d1`. Before the first edit, confirm that each fault still exists; earlier tasks may have moved or closed it. If a fault is gone, write that into the report and skip the step.
3. **Test before repair.** Every repair lands with a test that fails without it.
4. **Stay inside the task.** Something else that is broken goes into the report under "found on the way", not into the change.
5. **Decisions.** "Waits" in field 6 means: the affected step starts only after the owner has answered or approved the default. "Does not hold up" means: go on with the default. Name every default you used in the report.
6. **Expected-red tests** (section 2.7) change in the same commit as the repair. Any other red test is a regression.
7. **Texts in English only** (ADR 0017). User-visible changes add one file to `changelog.d/`. A decision that binds later work gets an ADR with the next free number.
8. **One open change per shared file** (section 2.5) and one open change of `bun.lock` at a time.
9. **Report** to `docs/engineering-audit/implementation-reports/IMP-NNN.md`: closed entries with their commit, commands with results, checks done and not done, decisions used, open points.
10. **Stop and ask** when a step would delete user data, move stored data without a way back, need a new dependency that the task does not name, or change a public file of a release.

### 2.2 Rules for waves and checkpoints

- A task may start as soon as its prerequisites are merged and no other open task changes the same shared file.
- A lane may enter the next wave when its tasks of the present wave are merged. It does not have to wait for the other lanes.
- A checkpoint closes a wave. No version with changes of that wave is released before its checkpoint is green, and no lane goes two waves ahead of an open checkpoint. Wave 5 is the exception: it may run beside Waves 3 and 4.
- A bad result at a checkpoint creates a new task. It does not reopen a merged one.

### 2.3 Lanes

| Lane | Subsystem | Main files | Gate 0 | Wave 1 | Wave 2 | Wave 3 | Wave 4 | Wave 5 | Wave 6 |
|---|---|---|---|---|---|---|---|---|---|
| A | Release, CI and documents | `.github/workflows/`, `scripts/release.sh`, `dev-docs/` | 001, 002, 005 | 018, 020 | – | 038 | – | 059, 060, 061 | 069 |
| B | Dependencies and downloaded tools | `package.json`, `bun.lock`, `src/main/services/binary/` | 003, 004 | 019 | 021, 035 | – | – | 062 | 068, 072, 078, 080 |
| C | Desktop queue and Downloads screen | `src/main/services/QueueService.ts`, `src/main/stores/QueueStore.ts`, `src/renderer/src/components/queue/` | – | 007, 013 | 022, 024, 026, 027 | – | 055 | – | 079 |
| D | Desktop links and wizard | `src/renderer/src/store/wizard/`, `src/renderer/src/components/wizard/`, `src/shared/` | – | 014 | 023, 028, 030 | – | 053 | – | – |
| E | Desktop shell, IPC and settings | `src/main/index.ts`, `src/main/ipc/`, `src/main/stores/SettingsStore.ts` | – | – | 033, 034, 036, 037 | – | 056 | – | 070, 076, 081 |
| F | Desktop look and access | `src/renderer/src/styles.css`, `src/renderer/src/components/ui/` | – | 010 | – | – | 051, 052, 054 | – | – |
| G | Android native and engine | `CreelboxEnginePlugin.kt`, `creelbox_engine.py` | – | 011 | 025 | 039, 043, 044, 045, 047 | – | – | 073, 074 |
| H | Android page | `apps/android/src/` | – | 008, 009, 017 | 029 | 040, 041, 042, 046 | 057, 058 | – | 071, 075 |
| I | Desktop installers and systems | `src/main/installChannel.ts`, `src/main/services/updater/`, `flatpak/` | – | 015 | – | 048, 049, 050 | – | – | 077 |
| K | Sign-ins, cookies and privacy | `src/main/services/ExploreSessionService.ts`, `src/main/services/cookiesResolver.ts` | 006 | 016 | 031, 032 | – | – | – | – |
| T | Tests and local gates | `tests/`, `vite.config.ts` | – | 012 | – | – | – | 063, 064, 065, 066, 067 | – |

Inside a lane, tasks run in the order of their numbers. Tasks of different lanes can run at the same time when section 2.4 puts them into the same round.

### 2.4 Safe parallel rounds and strict chains per wave

**How to read it:** the tasks of one round need nothing from each other and share none of the files of section 2.5. The rounds come from a script and assume that earlier waves are merged. With fewer workers, take a round in number order.

**Gate 0 Pre-v1.0.1 Blockers**

| Round | Safe at the same time |
|---|---|
| 1 | IMP-001, IMP-003, IMP-004, IMP-006 |
| 2 | IMP-002, IMP-005 |

Strict order: IMP-001 → IMP-002; IMP-001 → IMP-005. IMP-002 edits `release.yml` after IMP-001. IMP-004 and IMP-006 wait for the owner and disturb nobody.

**Wave 1 Quick Wins**

| Round | Safe at the same time |
|---|---|
| 1 | IMP-007, IMP-008, IMP-009, IMP-010, IMP-011, IMP-012, IMP-014, IMP-015, IMP-016, IMP-017, IMP-018, IMP-019 |
| 2 | IMP-013, IMP-020 |

Strict order: IMP-007 → IMP-013. IMP-013 follows IMP-007 in `QueueService.ts`. IMP-018 follows the Gate 0 changes of `release.yml`. IMP-019 waits for 2026-12-30.

**Wave 2 Core Reliability & Security**

| Round | Safe at the same time |
|---|---|
| 1 | IMP-021, IMP-022, IMP-025, IMP-030, IMP-033, IMP-035 |
| 2 | IMP-023, IMP-024, IMP-034 |
| 3 | IMP-026, IMP-029, IMP-036 |
| 4 | IMP-027 |
| 5 | IMP-028 |
| 6 | IMP-031 |
| 7 | IMP-032 |
| 8 | IMP-037 |

Strict order: IMP-022 → IMP-024 → IMP-026 → IMP-027 → IMP-028; IMP-033 → IMP-034 → IMP-036 → IMP-037; IMP-022 → IMP-023 → IMP-028; IMP-031 → IMP-032 → IMP-037; IMP-025 → IMP-029. **Ruling 2 fixes the queue chain:** partial data (IMP-022), commands with Undo (IMP-024), joined saving (IMP-026), then network recovery (IMP-027). Cookies come before proxy and secrets. The start-up file `src/main/index.ts` is changed by one task at a time.

**Wave 3 Android & Cross-Platform**

| Round | Safe at the same time |
|---|---|
| 1 | IMP-038 |
| 2 | IMP-039, IMP-048 |
| 3 | IMP-040, IMP-049 |
| 4 | IMP-041, IMP-050 |
| 5 | IMP-042 |
| 6 | IMP-043 |
| 7 | IMP-044 |
| 8 | IMP-045, IMP-047 |
| 9 | IMP-046 |

Strict order: IMP-038 → IMP-039 → IMP-042 → IMP-043 → IMP-044 → IMP-045 → IMP-046; IMP-038 → IMP-040 → IMP-041 → IMP-046; IMP-048 → IMP-049 → IMP-050; IMP-040 → IMP-042; IMP-043 → IMP-047. **Gates first (IMP-038), then saving, bridge, background, page security, updater.** The native plugin file allows one task at a time. The desktop systems (IMP-048 to IMP-050) run beside all of it.

**Wave 4 UI/UX & Accessibility**

| Round | Safe at the same time |
|---|---|
| 1 | IMP-051 |
| 2 | IMP-052, IMP-056, IMP-057 |
| 3 | IMP-053, IMP-054, IMP-055, IMP-058 |

Strict order: IMP-051 → IMP-052 → IMP-054; IMP-051 → IMP-057 → IMP-058; IMP-051 → IMP-053; IMP-051 → IMP-055; IMP-051 → IMP-056. **Harness first (IMP-051).** Then the areas are mostly separate; IMP-054 follows IMP-052 because both change the shared components.

**Wave 5 Testing & CI Hardening**

| Round | Safe at the same time |
|---|---|
| 1 | IMP-059, IMP-064, IMP-065 |
| 2 | IMP-060, IMP-066 |
| 3 | IMP-061, IMP-067 |
| 4 | IMP-062 |
| 5 | IMP-063 |

Strict order: IMP-059 → IMP-060 → IMP-061; IMP-065 → IMP-066 → IMP-067; IMP-062 → IMP-063. **Policy test first (IMP-059),** then rights, then the release graph. IMP-065 comes before IMP-066 so that the coverage is measured with the final stand-ins.

**Wave 6** has no rounds: each task starts alone when its trigger fires. Its prerequisites are in section 7.

### 2.5 Shared files: one open change at a time

Several tasks change these files. Two such tasks must not be open together, even when neither is a prerequisite of the other. Take them in the order shown. A file that a task only cites as evidence is left out here, but may appear in field 5 of the task.

| File | Tasks in order |
|---|---|
| `.github/workflows/release.yml` | 001, 002, 018, 020, 038, 048, 059, 060, 061, 062, 072 |
| `.github/workflows/android-ci.yml` | 011, 038, 059, 072 |
| `package.json` | 003, 038, 051, 059, 062, 066, 067, 069, 080 |
| `bun.lock` | 003, 051, 062, 067, 069, 080 |
| `vite.config.ts` | 020, 038, 051, 062, 066, 067, 080, 081 |
| `src/main/index.ts` | 015, 032, 033, 034, 036, 037, 049, 050, 056, 064, 076, 078, 081 |
| `src/main/services/QueueService.ts` | 007, 013, 022, 024, 026, 027, 065 |
| `src/main/stores/QueueStore.ts` | 007, 022, 026, 037 |
| `src/main/services/DownloadService.ts` | 022, 027, 032, 065 |
| `src/main/services/YtDlp.ts` | 022, 027, 028, 031, 032, 036, 081 |
| `src/main/stores/SettingsStore.ts` | 014, 032, 037 |
| `src/shared/schemas.ts` | 014, 033, 037, 054, 081 |
| `src/shared/constants.ts` | 016, 027, 028, 049, 069 |
| `src/main/services/explore/ExploreViewHost.ts` | 015, 031, 077 |
| `src/main/services/ExploreSessionService.ts` | 006, 031, 032, 050 |
| `src/main/ipc/registerUpdaterHandlers.ts` | 033, 036, 048 |
| `src/renderer/src/store/systemSlice.ts` | 036, 037 |
| `src/renderer/src/store/wizard/probeOrchestrator.ts` | 024, 028, 029, 031, 037 |
| `src/renderer/src/components/wizard/UrlStreamDeck.tsx` | 030, 052, 053 |
| `src/renderer/src/styles.css` | 052, 055, 080 |
| `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt` | 025, 039, 042, 043, 044, 045, 046 |
| `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt` | 009, 044, 046, 057, 058, 075 |
| `apps/android/android/app/src/main/python/creelbox_engine.py` | 011, 025, 039, 043, 047 |
| `apps/android/android/app/build.gradle` | 005, 011, 038, 045, 062, 072 |
| `apps/android/src/bridge/installAndroidBridge.ts` | 008, 025, 029, 040, 041, 042, 043, 071, 075 |
| `apps/android/src/AndroidApp.tsx` | 017, 029, 039, 040, 041, 042, 043, 044, 046, 047, 057, 058, 075 |
| `apps/android/src/ui/androidPrototype.css` | 017, 057, 058 |
| `apps/android/capacitor.config.ts` | 009, 044, 057 |

### 2.6 Where the nine rulings are kept

| Ruling | Kept by |
|---|---|
| 1. Android `captureInput` | M-074 and M-073 in IMP-009 (Wave 1); the page policy M-076 in IMP-044 (Wave 3), which depends on IMP-009 |
| 2. Data integrity | Step 1: IMP-007, IMP-008, tests M-130 in IMP-022. Step 2: IMP-022. Step 3: IMP-023. Step 4: IMP-024. Step 5: IMP-025 (Android, beside steps 2 to 4). Step 6: IMP-026, after all others |
| 3. FFmpeg 9.0.3 | IMP-004, before the tag |
| 4. Cookie encryption | IMP-006, waits for OD-001 |
| 5. `apps/android` stays outside the workspaces | IMP-019 (waiting rule), IMP-038 (pin check), IMP-062 (known holes, Dependabot) |
| 6. Shared links on Android | IMP-046: M-250 before M-251 |
| 7. Slow text patterns | IMP-030: M-053, then M-217, in one task |
| 8. Overwrite on Android 8 and 9 | IMP-039: M-080, then M-253, then M-258, in one task |
| 9. Corrected facts | IMP-012 (path limit), IMP-025 (three times the space), IMP-035 (no index exists), IMP-018 (Android number), IMP-001 (origin of the APK) |

### 2.7 Seven tests that turn red on purpose

| Test | Expects today | Entry | Task |
|---|---|---|---|
| `tests/unit/download-service-disk-full.test.ts:122` | The partial folder is deleted when a retry fails early | M-010 (FUNC-001) | IMP-022 |
| `tests/unit/release-asset-names.test.ts:94` | The Linux start file contains `--no-sandbox` | M-014 (SEC-001) | IMP-034 |
| `tests/unit/settings-store.test.ts:225` | A damaged settings file gives all defaults | M-060 (ARCH-005) | IMP-037 |
| `tests/unit/ytdlp-args.test.ts:560` | yt-dlp gets the user’s own cookies file | M-039 (FUNC-015) | IMP-031 |
| `apps/android/tests/storage-permission.test.tsx:188` | A file is opened without its type | M-267 (FUNC-056) | IMP-042 |
| `apps/android/tests/engine/test_creelbox_engine.py:482` | At most 200 entries are read | M-092 (FUNC-036) | IMP-047 |
| `apps/android/tests/engine/test_creelbox_engine.py:583` | H.264 wins at the same height | M-266 (FUNC-055) | IMP-047 |

### 2.8 Integration and regression checkpoints (Phase 6)

Each checkpoint runs on `main` with all tasks of the wave merged. "New" checks are done here for the first time. "Confirm" means: read the results in the task reports, and repeat those that failed or were skipped.

| Checkpoint | After | New checks here | Confirm from the task reports |
|---|---|---|---|
| CP-1 | Gate 0 and Wave 1, before the tag `v1.0.1` | VB-001, VB-002, VB-003, VB-004, VB-005, VB-006, VB-007, VB-008, VB-009, VB-021, VB-042, VB-074, VB-108 | VB-015, VB-049, VB-069, VB-084, VB-099 |
| CP-2 | Wave 2 | VB-018, VB-039, VB-068 | VB-013, VB-025, VB-031, VB-032, VB-033, VB-034, VB-036, VB-037, VB-038, VB-040, VB-041, VB-044, VB-052, VB-053 |
| CP-3 | Wave 3 | VB-019, VB-023, VB-024, VB-028, VB-030, VB-043, VB-046, VB-047, VB-064, VB-072 | VB-014, VB-016, VB-022, VB-026, VB-027, VB-029, VB-035, VB-050, VB-051, VB-054, VB-055, VB-056, VB-057, VB-058, VB-059, VB-061, VB-062, VB-063 |
| CP-4 | Wave 4 | VB-091, VB-092 | VB-017, VB-048, VB-075, VB-076, VB-077, VB-078, VB-079, VB-080, VB-081, VB-082, VB-083, VB-085, VB-086, VB-087, VB-088, VB-089, VB-090, VB-093, VB-094, VB-095 |
| CP-5 | Wave 5 | VB-096 | VB-010, VB-011, VB-097, VB-098, VB-100, VB-101, VB-102, VB-103, VB-104, VB-106, VB-107, VB-109 |
| With the task | Wave 6, when a trigger fires | VB-012, VB-020, VB-045, VB-060, VB-065, VB-066, VB-067, VB-070, VB-071, VB-073, VB-105 | – |

**CP-1: across modules.** Gate 0 and Wave 1, before the tag `v1.0.1`.

- Rehearse a full release with a beta tag in a private copy: old draft emptied, Windows marker compared, Android tests run first, licence texts in every package.
- Install over 1.0.0 on Windows, macOS, Linux and Android. Queue, settings, pins and profiles are complete; Explore asks for a sign-in once.
- Queue: pause a row that waits for its retry, end the app by force, start again. Android: 150 finished and 60 waiting rows survive a restart.
- New tools together: Electron 45.8.2, Node 24.24.0 and FFmpeg 9.0.3 load, join and save one YouTube, one HLS and one subtitle job.
- Android keyboard: text from the clipboard bar in the link field and in Explore.

**CP-2: across modules.** Wave 2.

- Data chain with 200 rows and joined saving: network loss, crash, retry, cancel and Undo in one run. No row is lost, no partial folder is left, no file is loaded twice.
- Sign-in chain: proxy on, Explore signed in to two sites, one download each. Each cookie file holds one site, and no request goes around the proxy.
- Packaged builds on three systems with all locks closed: start, one download, chosen tool, reset, update check.
- Index chain: valid, badly signed, older and unreachable index, with and without installed tools.
- One table of links gives equal results in the window, the main process and on Android.
- A damaged and an old settings file after all changes of the stores.

**CP-3: across modules.** Wave 3.

- Android from end to end on versions 8, 10, 14 and the newest: share a link, choose, load with the screen off, change the network, save, open, share, restart.
- The same with Explore signed in, then "Sign out": the app’s queue and settings stay.
- Update chain on Android: from the last public version, with rows and settings of that version.
- Every desktop channel updates from the last public version: installer, portable, Scoop, Homebrew, DMG, AppImage, tar.gz and Flatpak.
- The desktop suites stay green after changes in shared code (`urlIntent`, `subtitleTracks`, error patterns).

**CP-4: across modules.** Wave 4.

- Keyboard only: from link to finished file, with Undo and one error, on the desktop.
- Screen reader: the same path with NVDA, VoiceOver and TalkBack.
- Both themes, three interface sizes, one right-to-left language, German texts, smallest window.
- The list of known `axe` faults holds no entry of Wave 4.
- Lost work: Escape, back, delete and quit with unsaved changes, on both platforms.
- Repeat the queue part of CP-2, because the Downloads screen changed.

**CP-5: across modules.** Wave 5.

- Rehearse a release with the new release graph in a private copy: normal, repeated, one red Windows test, one replaced file, one missing channel.
- Break one rule per gate on purpose (workflow, licence, override, Android, layer, links) and see each gate turn red.
- Core downloads run on Windows, macOS and Linux with the pinned yt-dlp.
- Upgrade test with the data files of every published version.
- Compare time and memory of the full test run with the values before the wave.

**Exit rule for each checkpoint:** all commands of the repository gate are green (`bun run check`, `bun run test`, `bun run test:browser`, `bun run test:e2e:fixtures`, the three Android suites); each check has a dated result or a written reason why it was not possible; each bad result has a new task number.

**For Wave 6:** a trigger task repeats the points of the checkpoint that belong to its lane, for example CP-3 for lane G.

### 2.9 Pairs for one session

Small tasks that follow each other can go to one session. They stay two pull requests with two reports.

| Pair | Why it fits |
|---|---|
| IMP-008 + IMP-009 | Android page, both `S`, no common file |
| IMP-011 + IMP-012 | Both only change checks, no app code |
| IMP-018 + IMP-020 | Release files, then the documents about them |
| IMP-029 + IMP-030 | Link rules, then the cleaning of links |

### 2.10 Where to cut the largest tasks

Ten active tasks have 14 points or more. Each has one goal, but one review of everything would be long. Open them as stacked pull requests at these borders. Every part can be merged and reverted alone.

| Task | Points | Part 1 | Part 2 | Part 3 |
|---|---|---|---|---|
| IMP-039 | 15 | Commits 1 to 3: order of the last steps, names, clean-up | Commits 4 to 7: folder check, endings, emulator job | – |
| IMP-041 | 15 | Commits 1 to 3: Back, start, manifest | Commits 4 to 6: one pull request for each move | – |
| IMP-047 | 15 | Commits 1 to 3: signs of a real browser, tables, list limit | Commits 4 to 7: quality, subtitles, sign-in advice, HLS | – |
| IMP-053 | 14 | Commits 1 to 3: headings, focus, messages | Commits 4 to 8: way back, buttons, list and names | – |
| IMP-055 | 17 | Commits 1 to 5: roles, names, keyboard | Commits 6 to 9: reasons, full texts, direction | – |
| IMP-058 | 21 | Commits 1 to 4: states, focus, messages | Commits 5 to 8: playlist, waiting, Explore | Commits 9 to 11: sizes, filter, questions |
| IMP-061 | 15 | Commits 1 and 2: Windows build, proof of the setting | Commits 3 and 4: channels, Flatpak | Commits 5 to 7: checks on tags, hashes |
| IMP-062 | 19 | Commits 1 to 4: pins, known holes, watching | Commits 5 to 8: overrides and refresh | Commit 9: notices |
| IMP-064 | 14 | Commits 1 to 4: upgrade, start log, start screen | Commits 5 to 8: one pull request for each block | – |
| IMP-065 | 18 | Commits 1 and 2: fake service, no simulation in the app | Commits 3 to 5: preview, shared stand-in, network | – |

---

## 3. External & Owner-Only Actions Register (Non-Repo Dependencies & Decision Gates)

Nothing in this section can be done by a coding session. Section 3.1 lists actions, section 3.2 answers.

### 3.1 Owner actions

| ID | Action | Where | Unblocks | Decisions | Checks | Needed before |
|---|---|---|---|---|---|---|
| OA-01 | Check the setting "immutable releases", since when it is on, and whether `v1.0.0` is marked | Settings of the main repository | IMP-001, IMP-061 | – | VB-002 | Tag |
| OA-02 | Read the run of release 1.0.0, look for old drafts, check that tags `v*` cannot be moved, and list the required checks on `main` | Main repository on GitHub | IMP-001, IMP-061 | – | VB-003, VB-004, VB-007, VB-008 | Tag |
| OA-03 | Create the new home of the Flatpak repository with its own Pages site; until then stop the `creelbox-web` publisher from replacing `gh-pages` as a whole | New repository, `creelbox-web` | IMP-002 | OD-002 | VB-001 | Tag |
| OA-04 | Build or copy the FFmpeg 9.0.3 packages and publish them with source, recipe and licence text | `creelbox-runtime-binaries` | IMP-004 | OD-005, OD-006 | VB-108 | Tag |
| OA-05 | Add source, recipe and licence text to the two existing FFmpeg releases | `creelbox-runtime-binaries` | IMP-020 | OD-005 | – | v1.0.1, or right after |
| OA-06 | Decide on cookie encryption and test an installation over 1.0.0 on a Mac | Owner, one Mac | IMP-006 | OD-001 | VB-021 | Tag |
| OA-07 | Add links to licence, notices and source to the public 1.0.0 release, and name the commit of its APK | Release page of 1.0.0 | IMP-005 | OD-003 | VB-005 | Tag |
| OA-08 | Answer the three short questions about version numbers, the README text and the content of v1.0.1 | Owner | IMP-001, IMP-006, IMP-007, IMP-008, IMP-009 | OD-004, OD-007, OD-008 | – | Now |
| OA-09 | Make the "Android gate" a required check on `main`, after the pull request that adds it | Branch rules of the main repository | IMP-038 | OD-021 | VB-007 | End of IMP-038 |
| OA-10 | Create two fine-grained tokens with an end date for `scoop-bucket` and `homebrew-creelbox`; revoke the old token | GitHub account, secrets | IMP-060, IMP-061 | OD-010 | VB-006 | Look at the stored secrets: tag. New tokens: IMP-060 |
| OA-11 | Create a protected environment with a reviewer and move the signing secrets into it | Main repository | IMP-060 | OD-035 | VB-006, VB-007 | IMP-060 |
| OA-12 | Create the key pair for the runtime index, keep the private part offline with a backup, sign and publish the first index | Owner’s computer, `creelbox-runtime-binaries` | IMP-035 | OD-012 | VB-011 | IMP-035, step 3 |
| OA-13 | Check that the Scoop and Homebrew repositories hold the expected files, and correct the comment in the Homebrew file | `scoop-bucket`, `homebrew-creelbox` | IMP-048, IMP-061 | – | VB-003 | IMP-048 |
| OA-14 | Switch on Dependabot alerts, security updates and secret scanning | Settings of the main repository | IMP-062 | – | VB-009 | Look: tag. Switch on: any time before IMP-062 |
| OA-15 | Read the default right of the workflow token, and whether workflows may open pull requests | Settings of the main repository | IMP-059, IMP-060 | – | VB-010 | IMP-059 |
| OA-16 | Provide Android phones: Android 8, 10, 14 and the newest version, one with 3 to 4 GB of memory, one tablet | Owner or testers | IMP-008, IMP-009, IMP-017, IMP-025, IMP-029, IMP-038, IMP-039, IMP-041, IMP-042, IMP-043, IMP-044, IMP-046, IMP-047, IMP-057, IMP-058, IMP-072, IMP-073, IMP-074, IMP-075 | OD-042 | VB-048 to VB-064, VB-071 to VB-073, VB-082 to VB-086, VB-093, VB-094 | First Android task with a device check |
| OA-17 | Provide desktop test computers: Mac with Apple and with Intel processor, Linux with GNOME and KDE on Wayland, a Flatpak installation, a small Windows screen | Owner or testers | IMP-006, IMP-015, IMP-021, IMP-034, IMP-036, IMP-048, IMP-049, IMP-050, IMP-056 | OD-028 | VB-013 to VB-019, VB-022 to VB-031 | First desktop task with a system check |
| OA-18 | Run sessions with NVDA, Narrator, VoiceOver and TalkBack | Owner or testers | IMP-052, IMP-053, IMP-054, IMP-055, IMP-056, IMP-058 | – | VB-088 to VB-095 | CP-4 |
| OA-19 | Buy the certificates for Windows and Apple, or decide against them | Owner | IMP-068 | OD-036 | VB-005 | IMP-068, step 2 |
| OA-20 | Say whether the Cloudflare Workers are deployed, who owns the account and what happens to them | Cloudflare account | IMP-069 | OD-037 | VB-012 | IMP-069 |
| OA-21 | Set a date for the agent control, or let it go | Owner | IMP-070 | OD-038 | VB-020 | IMP-070 |
| OA-22 | Order a trademark search for the name "Creelbox" | Owner | IMP-005, IMP-020 | OD-047 | – | A wide launch |
| OA-23 | Approve the CI time for Windows and macOS, and make the Windows download job required after two weeks | Owner, branch rules | IMP-063 | OD-034 | VB-098 | IMP-063 |

**Blockers for `v1.0.1`:** OA-01 to OA-04, OA-06 and OA-07, and the answers to OD-001 to OD-007. OA-05 is wished for the same day. If OA-03 is late, the release goes out without the Flatpak channel (OD-002, option c).

### 3.2 Decision gates

All 47 decisions of the register with the tasks they concern. "Holds up" names tasks that need the answer, or the approval of the default, before the affected step. The others only touch the subject.

| Decision | Default if there is no answer | Holds up | Also concerns | Needed for |
|---|---|---|---|---|
| OD-001 | (a): Off everywhere, as ADR 0008 says | IMP-006 | – | Gate 0 |
| OD-002 | (a): Own repository with its own Pages site | IMP-002 | – | Gate 0 |
| OD-003 | (a): Add links to licence, notices and source, and name the commit of the APK | – | IMP-001, IMP-005 | Gate 0 |
| OD-004 | (a): A number is never used twice; take the next one | IMP-001 | – | Gate 0 |
| OD-005 | (a): The fork, with source and licence text beside the files | IMP-004, IMP-020 | – | Gate 0 |
| OD-006 | (a): Yes, with a written reason | IMP-003, IMP-004, IMP-019 | – | Gate 0 |
| OD-007 | (a): Say what happens: read and copied on this computer, sent only to the site being downloaded, never to Creelbox | IMP-006 | – | Gate 0 |
| OD-008 | (b): Blockers and Wave 1 | – | IMP-007, IMP-008, IMP-009 | Wave 1 |
| OD-009 | (a): Existing dark green, underlined | IMP-010 | – | Wave 1 |
| OD-010 | (a): No: remove code, token name and texts | IMP-020, IMP-060 | – | Wave 1 |
| OD-011 | (a): Test at start: keep the sandbox where it works, warn where it does not, Explore off by default there | IMP-034 | – | Wave 2 |
| OD-012 | (a): One named owner, offline with a backup, used only in a protected release step | IMP-035, IMP-045, IMP-059, IMP-064, IMP-068 | – | Wave 2 |
| OD-013 | (a): Narrow, as on Android: only the site of the link and its known sister addresses; amend ADR 0011 | IMP-031 | – | Wave 2 |
| OD-014 | (a): Skip with a notice and “save under another name” | IMP-023 | – | Wave 2 |
| OD-015 | (a): Clear only finished rows; Undo for removing; a question for “Cancel all” and for unsaved edits | IMP-024, IMP-056, IMP-058, IMP-065 | – | Wave 2 |
| OD-016 | (a): Keep the result, stay on the screen | IMP-028, IMP-053 | – | Wave 2 |
| OD-017 | (a): 500 rows, joined saving, no history file | IMP-026, IMP-076, IMP-079 | – | Wave 2 |
| OD-018 | (a): Videos only, with a second try when the channel has no Videos tab | IMP-029 | – | Wave 2 |
| OD-019 | “Use” shows the profile again. Edits: keep today’s behaviour, the tests expect it | IMP-037 | – | Wave 2 |
| OD-020 | Keep today’s behaviour until the live test in section 9 has run, then (a) | IMP-027 | – | Wave 2 |
| OD-021 | (a): Yes: required gate, one named owner, one recorded phone test per release | IMP-038, IMP-039, IMP-062 | IMP-001 | Wave 3 |
| OD-022 | (a): In the page for now, limits written down; native files after M-083 (ARCH-006) | IMP-040, IMP-071 | – | Wave 3 |
| OD-023 | (a): Reuse the desktop rules | IMP-047 | – | Wave 3 |
| OD-024 | (a): Wait for the user, with a visible “Resume” line | IMP-043, IMP-073 | – | Wave 3 |
| OD-025 | (a): Leave them out | IMP-044 | – | Wave 3 |
| OD-026 | (a): 120 | IMP-044 | – | Wave 3 |
| OD-027 | (a): No, pause it | IMP-046 | – | Wave 3 |
| OD-028 | (a): Promise only what CI starts or a person tests; Android 64-bit only | IMP-048 | – | Wave 3 |
| OD-029 | (a): Keep | IMP-049 | – | Wave 3 |
| OD-030 | (a): Errors stay until closed; other times follow the setting of the system | IMP-058 | – | Wave 4 |
| OD-031 | (a): Take the desktop values and add the icons | IMP-057 | – | Wave 4 |
| OD-032 | (a): Yes, with a list of known faults that may only shrink | IMP-051, IMP-052 | – | Wave 4 |
| OD-033 | (a): Accept | IMP-051 | – | Wave 4 |
| OD-034 | (a): Windows for each pull request, macOS every night | IMP-063 | – | Wave 5 |
| OD-035 | (a): Yes, one more click per release | IMP-060 | – | Wave 5 |
| OD-036 | (a): Buy both before a wide launch | IMP-068 | – | Wave 6 |
| OD-037 | (a): Remove them, feedback through GitHub issues | IMP-069 | – | Wave 6 |
| OD-038 | Set a date now; without one, (a) | IMP-070 | IMP-021 | Wave 6 |
| OD-039 | (a): No: remove the unused half | IMP-081 | – | Wave 6 |
| OD-040 | (a): Build only the shared sign-in decision and close 0018; correct 0021 to match the code | IMP-081 | IMP-040 | Wave 6 |
| OD-041 | (a): Only if YouTube was used lately | IMP-076 | – | Wave 6 |
| OD-042 | (a): 3 to 4 GB of memory, Android 10 | IMP-075 | – | Wave 6 |
| OD-043 | (a): Not now | IMP-073 | IMP-018 | Wave 6 |
| OD-044 | (a): Yes, can be switched off | – | IMP-049 | Wave 3 |
| OD-045 | (a): Remove | IMP-081 | – | Wave 6 |
| OD-046 | (a): Accept for good | – | IMP-005, IMP-062 | Gate 0 |
| OD-047 | (a): Strike the passage; order the search now | – | IMP-005, IMP-020 | Gate 0 |

### 3.3 Every check and its place

All 109 checks of the register. "CP" is the checkpoint that closes the check; `T` means together with a trigger task.

| Check | Tasks | CP | Check | Tasks | CP | Check | Tasks | CP | Check | Tasks | CP |
|---|---|---|---|---|---|---|---|---|---|---|---|
| VB-001 | 002 | 1 | VB-002 | 001, 061 | 1 | VB-003 | 061 | 1 | VB-004 | 001, 061 | 1 |
| VB-005 | 001, 005, 045, 068 | 1 | VB-006 | 060 | 1 | VB-007 | 001, 038, 060, 061, 068 | 1 | VB-008 | 001, 061 | 1 |
| VB-009 | 062 | 1 | VB-010 | 059, 060 | 5 | VB-011 | 035, 059 | 5 | VB-012 | 069 | T |
| VB-013 | 036 | 2 | VB-014 | 049 | 3 | VB-015 | 015 | 1 | VB-016 | 048 | 3 |
| VB-017 | 015, 049, 056 | 4 | VB-018 | 036 | 2 | VB-019 | 048, 049 | 3 | VB-020 | 070 | T |
| VB-021 | 006 | 1 | VB-022 | 050 | 3 | VB-023 | 048 | 3 | VB-024 | 006, 048 | 3 |
| VB-025 | 034 | 2 | VB-026 | 015, 049, 050 | 3 | VB-027 | 049 | 3 | VB-028 | 015, 050 | 3 |
| VB-029 | 015, 048 | 3 | VB-030 | 048, 049 | 3 | VB-031 | 021 | 2 | VB-032 | 013, 022, 027 | 2 |
| VB-033 | 027 | 2 | VB-034 | 027 | 2 | VB-035 | 022, 050 | 3 | VB-036 | 031 | 2 |
| VB-037 | 031 | 2 | VB-038 | 029 | 2 | VB-039 | 028 | 2 | VB-040 | 028, 037 | 2 |
| VB-041 | 032 | 2 | VB-042 | 016 | 1 | VB-043 | 024, 050 | 3 | VB-044 | 026 | 2 |
| VB-045 | 078 | T | VB-046 | 046 | 3 | VB-047 | 015, 018, 048 | 3 | VB-048 | 009, 057 | 4 |
| VB-049 | 009 | 1 | VB-050 | 043 | 3 | VB-051 | 025, 043 | 3 | VB-052 | 029 | 2 |
| VB-053 | 025 | 2 | VB-054 | 039 | 3 | VB-055 | 008, 043 | 3 | VB-056 | 042 | 3 |
| VB-057 | 041, 046 | 3 | VB-058 | 047 | 3 | VB-059 | 042 | 3 | VB-060 | 074 | T |
| VB-061 | 044 | 3 | VB-062 | 044 | 3 | VB-063 | 044 | 3 | VB-064 | 038, 039 | 3 |
| VB-065 | 076 | T | VB-066 | 077 | T | VB-067 | 076 | T | VB-068 | 026 | 2 |
| VB-069 | 013 | 1 | VB-070 | 078 | T | VB-071 | 075 | T | VB-072 | 043, 075 | 3 |
| VB-073 | 075 | T | VB-074 | 019, 068 | 1 | VB-075 | 054 | 4 | VB-076 | 054 | 4 |
| VB-077 | 054 | 4 | VB-078 | 052 | 4 | VB-079 | 053, 054 | 4 | VB-080 | 010, 052 | 4 |
| VB-081 | 055 | 4 | VB-082 | 057 | 4 | VB-083 | 057 | 4 | VB-084 | 017 | 1 |
| VB-085 | 057 | 4 | VB-086 | 057 | 4 | VB-087 | 055 | 4 | VB-088 | 055 | 4 |
| VB-089 | 055 | 4 | VB-090 | 053, 054 | 4 | VB-091 | 054, 058 | 4 | VB-092 | 052 | 4 |
| VB-093 | 058 | 4 | VB-094 | 058 | 4 | VB-095 | 052, 056 | 4 | VB-096 | 012, 067 | 5 |
| VB-097 | 066 | 5 | VB-098 | 063 | 5 | VB-099 | 011 | 1 | VB-100 | 064 | 5 |
| VB-101 | 064 | 5 | VB-102 | 066 | 5 | VB-103 | 065 | 5 | VB-104 | 066 | 5 |
| VB-105 | 080 | T | VB-106 | 062 | 5 | VB-107 | 062 | 5 | VB-108 | 004 | 1 |
| VB-109 | 005, 062 | 5 |  | |  |  | |  |  | |  |

---

## 4. Master Roadmap Index Table (`IMP-001`..`IMP-NNN` compact summary: Gate, Cluster, `M-NNN`s, Size, Risk, Prerequisites, Parallel Lane)

`a` and `b` mark the steps of a split entry. Clusters are those of the register. Under "Prerequisites", decisions that hold up the task follow the tasks.

| Task | Title | Gate | Cluster | Entries | Size | Risk | Prerequisites | Lane |
|---|---|---|---|---|---|---|---|---|
| IMP-001 | Release workflow guards and one runbook for failed and withdrawn releases | Gate 0 | RC-17, RC-19 | M-002a, M-003, M-005a, M-154, M-155a | M (5) | Medium | OD-004 | A |
| IMP-002 | A lasting home for the Flatpak repository | Gate 0 | RC-17 | M-001 | S (3) | Medium | IMP-001, OD-002 | A |
| IMP-003 | Electron 45.8.2, Node 24.24.0, and overrides that no longer hold packages back | Gate 0 | RC-18 | M-164, M-168 | S (2) | Medium | OD-006 | B |
| IMP-004 | FFmpeg 9.0.3 packages with source and licence | Gate 0 | RC-18 | M-167 | S (3) | Medium | OD-005, OD-006 | B |
| IMP-005 | Licence texts and correct notices in every package | Gate 0 | RC-18 | M-004, M-165a, M-166 | S (3) | Low | IMP-001 | A |
| IMP-006 | Explore cookies: one decision, one setting, honest texts | Gate 0 | RC-04 | M-035, M-194 | S (2) | Medium | OD-001, OD-007 | K |
| IMP-007 | A single bad row never stops queue saving | Wave 1 | RC-01 | M-006 | S (1) | Low | – | C |
| IMP-008 | Android keeps every unfinished download row | Wave 1 | RC-01 | M-007 | S (1) | Low | – | H |
| IMP-009 | Remove two unsafe Android WebView settings | Wave 1 | RC-10 | M-073, M-074 | S (2) | Medium | – | H |
| IMP-010 | Readable links and "active" icons in the light theme | Wave 1 | RC-13 | M-008 | S (1) | Low | OD-009 | F |
| IMP-011 | Test the Android engine against a real yt-dlp | Wave 1 | RC-16 | M-009 | S (1) | Low | – | G |
| IMP-012 | Local checks that work on a normal Windows computer | Wave 1 | RC-19 | M-178, M-335, M-336 | S (3) | Low | – | T |
| IMP-013 | Retry buttons that retry, and a quieter log | Wave 1 | RC-02, RC-08, RC-14 | M-024, M-025, M-101, M-183, M-224 | M (5) | Low | IMP-007 | C |
| IMP-014 | Choices that stay as the user made them | Wave 1 | RC-07, RC-08 | M-051, M-056, M-057, M-058 | M (4) | Low | – | D |
| IMP-015 | Four desktop system faults with one-line causes | Wave 1 | RC-05, RC-09 | M-043, M-067, M-068, M-069 | M (4) | Medium | – | I |
| IMP-016 | Privacy defaults: address, consent and page policy | Wave 1 | RC-04, RC-06 | M-036, M-195, M-209 | S (3) | Low | – | K |
| IMP-017 | Three small Android screen repairs | Wave 1 | RC-13, RC-15 | M-094, M-294, M-295 | S (3) | Low | – | H |
| IMP-018 | Four quick guards in the release and contract workflows | Wave 1 | RC-17 | M-156, M-314, M-315, M-316 | M (4) | Low | IMP-005 | A |
| IMP-019 | Current QuickJS-ng and the seven-day rule for Android packages | Wave 1 | RC-18 | M-169, M-170 | S (2) | Low | OD-006 | B |
| IMP-020 | Documents of the fork match the fork | Wave 1 | RC-18, RC-20 | M-326, M-340 | S (2) | Low | IMP-004, OD-005, OD-010 | A |
| IMP-021 | Move off two Electron APIs that Electron 46 and 47 remove | Wave 2 | RC-18 | M-171 | S (1) | Low | IMP-003 | B |
| IMP-022 | One rule for partial downloads on the desktop | Wave 2 | RC-01, RC-16 | M-010, M-018, M-021, M-130, M-131, M-132 | L (12) | High | IMP-007 | C |
| IMP-023 | Honest results: no false "Done", no changed older file, the picks the user made | Wave 2 | RC-01, RC-03 | M-012, M-013, M-032, M-033, M-034 | M (9) | Medium | IMP-014, IMP-022, OD-014 | D |
| IMP-024 | Queue commands that ask, undo and report | Wave 2 | RC-01, RC-02 | M-023, M-026, M-184, M-187 | L (10) | Medium | IMP-022, OD-015 | C |
| IMP-025 | Android keeps partial data and checks space before it starts | Wave 2 | RC-01 | M-011, M-020, M-022 | M (7) | High | IMP-008, IMP-011 | G |
| IMP-026 | Joined queue saving that never blocks the window | Wave 2 | RC-01 | M-019, M-182 | M (4) | High | IMP-007, IMP-022, IMP-024, OD-017 | C |
| IMP-027 | The queue survives a lost connection | Wave 2 | RC-02 | M-027, M-028, M-029 | M (7) | Medium | IMP-013, IMP-026, OD-020 | C |
| IMP-028 | Link checks that end, wait visibly and never pull the user back | Wave 2 | RC-02, RC-03, RC-07 | M-030, M-031, M-052, M-185, M-186, M-188, M-192 | L (11) | Medium | IMP-023, IMP-027, OD-016 | D |
| IMP-029 | Channel and list links on both platforms | Wave 2 | RC-07, RC-12 | M-015, M-054, M-055 | M (5) | Medium | IMP-025, OD-018 | H |
| IMP-030 | Fast and equal cleaning of pasted links | Wave 2 | RC-07 | M-053, M-217, M-218, M-219 | M (4) | Medium | – | D |
| IMP-031 | Cookies: only what a download needs, never the user's own file | Wave 2 | RC-04 | M-037, M-039, M-040, M-041, M-042, M-198 | M (8) | Medium | IMP-006, OD-013 | K |
| IMP-032 | The proxy covers everything, and secrets leave files, arguments and logs | Wave 2 | RC-04, RC-06 | M-038, M-196, M-197, M-213 | M (8) | Medium | IMP-016, IMP-031 | K |
| IMP-033 | One trusted window behind every IPC handler | Wave 2 | RC-06, RC-08, RC-16 | M-049, M-050, M-065, M-133, M-212 | L (11) | Medium | – | E |
| IMP-034 | The packaged app keeps its locks closed | Wave 2 | RC-06, RC-16 | M-014, M-134, M-210, M-211, M-214 | M (9) | Medium | IMP-033, OD-011 | E |
| IMP-035 | A runtime index that the fork signs itself | Wave 2 | RC-05, RC-08 | M-044, M-200, M-227 | M (5) | Medium | IMP-004, OD-012 | B |
| IMP-036 | Start-up and update status that tell the truth | Wave 2 | RC-05, RC-08 | M-045, M-059, M-061, M-225, M-228 | M (5) | Medium | IMP-034 | E |
| IMP-037 | Settings that survive one bad value and stay in step | Wave 2 | RC-08 | M-060, M-062, M-063, M-064, M-226 | M (9) | Medium | IMP-014, IMP-032, IMP-036, OD-019 | E |
| IMP-038 | Android gets the same quality gates as the desktop | Wave 3 | RC-19, RC-20 | M-005b, M-179, M-180, M-342 | M (8) | Low | IMP-001, IMP-011, IMP-019, OD-021 | A |
| IMP-039 | Saving a finished file on Android never loses or replaces another | Wave 3 | RC-11, RC-16 | M-016, M-080, M-253, M-258, M-259, M-260 | L (15) | Medium | IMP-001, IMP-025, IMP-038, OD-021 | G |
| IMP-040 | The Android app stops building on the development mock | Wave 3 | RC-12, RC-16, RC-20 | M-083, M-136, M-341 | L (12) | High | IMP-029, IMP-038, OD-022 | H |
| IMP-041 | Split `AndroidApp.tsx` in small steps, with Back and start under test | Wave 3 | RC-12, RC-15, RC-16 | M-084, M-118, M-135, M-296 | L (15) | High | IMP-029, IMP-038, IMP-040 | H |
| IMP-042 | The Android bridge answers honestly, and stored data is checked | Wave 3 | RC-11, RC-12 | M-078, M-254, M-255, M-256, M-262, M-263, M-267, M-271 | L (12) | Medium | IMP-008, IMP-039, IMP-040 | H |
| IMP-043 | Android downloads in the background: stop, network and waiting rows | Wave 3 | RC-11, RC-12 | M-079, M-081, M-082, M-086, M-252, M-257, M-264, M-268 | L (12) | High | IMP-025, IMP-042, OD-024 | G |
| IMP-044 | Separate Explore's web pages from the Android app page | Wave 3 | RC-10, RC-12 | M-075, M-076, M-077, M-085, M-248 | L (11) | High | IMP-009, IMP-038, IMP-043, OD-025, OD-026 | G |
| IMP-045 | The Android updater checks what it installs | Wave 3 | RC-05, RC-10, RC-16 | M-046, M-138, M-201, M-247, M-249 | M (9) | Medium | IMP-035, IMP-044, OD-012 | G |
| IMP-046 | Shared links, batches and Explore on Android | Wave 3 | RC-10, RC-12 | M-088, M-089, M-250, M-251, M-269, M-270, M-272, M-273 | L (10) | Medium | IMP-041, IMP-045, OD-027 | H |
| IMP-047 | The Android engine delivers what the screen promises | Wave 3 | RC-12, RC-16 | M-087, M-090, M-091, M-092, M-137, M-265, M-266 | L (15) | Medium | IMP-011, IMP-029, IMP-042, IMP-043, OD-023 | G |
| IMP-048 | Installing, updating and removing on every desktop channel | Wave 3 | RC-05, RC-20 | M-047, M-202, M-203, M-204, M-205, M-206, M-207, M-343, M-344 | L (11) | Medium | IMP-015, IMP-036, OD-028 | I |
| IMP-049 | Window, tray, shortcut and menu on each desktop system | Wave 3 | RC-09 | M-070, M-071, M-072, M-241, M-242 | M (7) | Medium | IMP-015, IMP-036, IMP-048, OD-029 | I |
| IMP-050 | Leftover locks, left-over processes and special disks | Wave 3 | RC-02, RC-03, RC-04, RC-08 | M-066, M-189, M-193, M-199, M-229 | L (11) | Medium | IMP-035, IMP-049 | I |
| IMP-051 | Harness first: real key presses, axe and contrast checks | Wave 4 | RC-16 | M-139, M-140 | M (6) | Low | IMP-021, OD-032, OD-033 | F |
| IMP-052 | Contrast and states in the desktop's light theme | Wave 4 | RC-13, RC-20 | M-095, M-096, M-097, M-098, M-099, M-278, M-280, M-282, M-345 | L (11) | Low | IMP-010, IMP-051, OD-032 | F |
| IMP-053 | Keyboard focus, headings and answers in the wizard | Wave 4 | RC-07, RC-14 | M-102, M-106, M-109, M-220, M-221, M-288, M-289, M-293 | L (14) | Medium | IMP-028, IMP-029, IMP-030, IMP-051, OD-016 | D |
| IMP-054 | Panels, dialogs and interface size | Wave 4 | RC-14 | M-103, M-110, M-111, M-112, M-113, M-290, M-291 | L (13) | Medium | IMP-051, IMP-052 | F |
| IMP-055 | Lists, tables and fields that say what they are | Wave 4 | RC-14 | M-107, M-108, M-114, M-115, M-116, M-117, M-286, M-287, M-292 | L (17) | Medium | IMP-024, IMP-051 | C |
| IMP-056 | Profiles, settings and tray without silent losses | Wave 4 | RC-08, RC-09, RC-14 | M-104, M-105, M-230, M-231, M-232, M-243, M-244, M-283, M-284, M-285 | L (10) | Low | IMP-014, IMP-015, IMP-024, IMP-037, IMP-051, OD-015 | E |
| IMP-057 | Android colours, system bars and large text | Wave 4 | RC-13, RC-15 | M-100, M-121, M-125, M-279, M-281, M-297, M-300, M-301, M-302 | L (13) | Medium | IMP-009, IMP-044, IMP-051, OD-031 | H |
| IMP-058 | Android states, focus and messages for everyone | Wave 4 | RC-15 | M-119, M-120, M-122, M-123, M-124, M-126, M-127, M-128, M-129, M-298, M-299 | L (21) | Medium | IMP-041, IMP-046, IMP-051, IMP-057, OD-015, OD-030 | H |
| IMP-059 | One policy test for all workflows, then the sweep | Wave 5 | RC-17 | M-161, M-163, M-319, M-320, M-322, M-323 | L (10) | Medium | IMP-018, IMP-035, IMP-038, OD-012 | A |
| IMP-060 | Release jobs with the fewest rights and protected secrets | Wave 5 | RC-17 | M-158, M-160, M-162, M-317 | L (10) | Medium | IMP-059, OD-010, OD-035 | A |
| IMP-061 | One release graph, and channels that can be repeated | Wave 5 | RC-17 | M-002b, M-155b, M-157, M-159, M-318, M-321, M-324 | L (15) | Medium | IMP-001, IMP-002, IMP-060 | A |
| IMP-062 | Dependencies: watch all of them, keep only useful overrides, generate the notices | Wave 5 | RC-18 | M-165b, M-172, M-173, M-174, M-175, M-176, M-327, M-328, M-329 | L (19) | Medium | IMP-003, IMP-005, IMP-019, IMP-035, IMP-051, OD-021 | B |
| IMP-063 | End-to-end downloads on Windows and macOS, with the version users get | Wave 5 | RC-16 | M-017, M-148, M-149, M-150, M-303, M-304 | L (12) | Medium | IMP-062, OD-034 | T |
| IMP-064 | Start-up and upgrade tests without excuses | Wave 5 | RC-16 | M-143, M-144, M-145, M-146, M-147 | L (14) | Medium | IMP-014, IMP-035, IMP-036, IMP-037, OD-012 | T |
| IMP-065 | Stand-ins that follow the same rules as the app | Wave 5 | RC-16 | M-141, M-142, M-151, M-152, M-310 | L (18) | Medium | IMP-024, IMP-027, OD-015 | T |
| IMP-066 | Tests that prove something, at a known cost | Wave 5 | RC-16 | M-153, M-305, M-306, M-307, M-308, M-309, M-311 | M (9) | Low | IMP-026, IMP-040, IMP-043, IMP-065 | T |
| IMP-067 | Gates that contributors can run and trust | Wave 5 | RC-19, RC-20 | M-181, M-337, M-338, M-339, M-346 | M (5) | Low | IMP-012, IMP-066 | T |
| IMP-068 | Signed desktop builds | Wave 6 | RC-05, RC-06 | M-048, M-208, M-216 | L (19) | High | IMP-034, IMP-035, IMP-061, OD-012, OD-036 | B |
| IMP-069 | Remove the Cloudflare Workers, or own them | Wave 6 | RC-16, RC-20 | M-312, M-348 | S (2) | Low | OD-037 | A |
| IMP-070 | Agent control: ship it by a date or remove it | Wave 6 | RC-20 | M-347, M-355 | M (4) | Medium | IMP-021, OD-038 | E |
| IMP-071 | Keep Android's queue and settings in app files | Wave 6 | RC-12 | M-093 | M (8) | High | IMP-008, IMP-040, IMP-042, OD-022 | H |
| IMP-072 | Android's Python 3.13 and a watched runtime | Wave 6 | RC-18 | M-177, M-333 | M (4) | Medium | IMP-038, IMP-062 | B |
| IMP-073 | Android downloads beyond six hours | Wave 6 | RC-11 | M-261 | S (3) | High | IMP-043, OD-024, OD-043 | G |
| IMP-074 | AV1 in MP4 on Android 8 to 13 | Wave 6 | RC-12 | M-277 | S (3) | Medium | IMP-039 | G |
| IMP-075 | Android list, tab and start costs, after measuring | Wave 6 | RC-12 | M-274, M-275, M-276 | M (7) | Medium | IMP-040, IMP-041, IMP-042, IMP-058, OD-042 | H |
| IMP-076 | Desktop start and diagnostics cost, after measuring | Wave 6 | RC-08 | M-237, M-238, M-239 | M (5) | High | IMP-028, IMP-036, IMP-064, OD-017, OD-041 | E |
| IMP-077 | Background tabs and block lists in the desktop's Explore | Wave 6 | RC-06, RC-09 | M-215, M-245, M-246 | M (7) | Medium | IMP-049, IMP-054 | I |
| IMP-078 | Clean up stored tools and saved lists | Wave 6 | RC-08 | M-233, M-234, M-235, M-236, M-240 | M (7) | Medium | IMP-028, IMP-035, IMP-050 | B |
| IMP-079 | Rare queue and playlist faults on the desktop | Wave 6 | RC-02, RC-07 | M-190, M-191, M-222, M-223 | M (4) | Medium | IMP-026, IMP-065, OD-017 | C |
| IMP-080 | Build and package upkeep | Wave 6 | RC-16, RC-17, RC-18 | M-313, M-325, M-330, M-331, M-332, M-334 | M (8) | Medium | IMP-003, IMP-062, IMP-067 | B |
| IMP-081 | Structure upkeep in shared code, bridge and IPC | Wave 6 | RC-20 | M-349, M-350, M-351, M-352, M-353, M-354 | L (16) | Medium | IMP-033, IMP-036, IMP-065, OD-039, OD-040, OD-045 | E |

---

## 5. Detailed Implementation Task Specifications — Gate 0 (Pre-`v1.0.1`) & Wave 1 (Quick Wins)

**Gate 0 Pre-v1.0.1 Blockers** (6 tasks)

In the repository: IMP-001, IMP-003 and IMP-005 can start at once; only the runbook step of IMP-001 waits for OD-004. Outside the repository: IMP-002, IMP-004 and IMP-006 need the owner first (section 3.1).

### IMP-001: Release workflow guards and one runbook for failed and withdrawn releases

1. **Task ID & title.** IMP-001, Release workflow guards and one runbook for failed and withdrawn releases. Gate 0 Pre-v1.0.1 Blockers · `Hybrid (Repo + Owner Action)` · Lane A · Size M (5 points) · Risk Medium · RC-17, RC-19
2. **Objective.** A `v*` tag publishes only files that this run built and tested, never changes a published release, and has one written way back.
3. **Problem being solved.** Files from an older run can end up in a new release, Android tests stop nothing, a manual start can rebuild an old version from new code, and the advice for a failed release contradicts itself.
   - M-002 (step a) · CICD-002 · P1: Old Windows files can be published in a new release, and a failed Windows test then stops nothing
   - M-003 · CICD-003 · P1: Nothing describes how to withdraw a bad release, and the advice for a failed one contradicts itself
   - M-005 (step a) · TEST-001 · P1: Failing Android tests stop neither a merge nor a release
   - M-154 · CICD-004 · P2: Adding Android to an old release builds today's code under the old version number, without any check
   - M-155 (step a) · CICD-005 · P2: The promise that published files never change depends on a setting nobody checks, and two paths break it
4. **Evidence supporting the task.** Read from the workflow files. Whether an old draft exists today, and whether "immutable releases" is on, is `NOT VERIFIED`.
   - Report `09`, CICD-002, for example `.github/workflows/release.yml:511`: VERIFIED (code); part NOT VERIFIED
   - Report `09`, CICD-003, for example `dev-docs/release-runbook.md:103`: VERIFIED (code)
   - Report `08`, TEST-001, for example `scripts/mainHealth.ts:15`: VERIFIED (code)
   - Report `09`, CICD-004, for example `.github/workflows/release.yml:6`: VERIFIED (code)
   - Report `09`, CICD-005, for example `dev-docs/release-pipeline.md:23`: VERIFIED (code); part NOT VERIFIED
   - Checks tied to these entries: VB-002, VB-004, VB-005, VB-007, VB-008
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `AGENTS.md`, `CONTRIBUTING.md`, `package.json`; `.github/actions/app-changes/action.yml`; `.github/workflows/`: `android-ci.yml`, `installer-smoke.yml`, `main-health.yml`, `release.yml`; `dev-docs/`: `ci-cd-strategy.md`, `flatpak-repo.md`, `release-pipeline.md`, `release-runbook.md`; `scripts/`: `changelog.ts`, `mainHealth.ts`, `release.sh`; `src/main/ipc/registerUpdaterHandlers.ts`; `tests/scripts/`: `main-health.test.ts`, `release-script.test.ts`; `tests/unit/release-asset-names.test.ts`
   - New: `tests/scripts/release-graph.test.ts`, `tests/scripts/release-runbook.test.ts`, `scripts/assert-draft-release.sh`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-003 (does not hold up), default (a): Add links to licence, notices and source, and name the commit of the APK
     - OD-004 (waits), default (a): A number is never used twice; take the next one
     - OD-021 (does not hold up), default (a): Yes: required gate, one named owner, one recorded phone test per release
   - Owner or outside: OA-01, OA-02, OA-08 (section 3.1)
7. **Proposed approach.**
   1. M-005 (step a): run the three Android suites (Vitest, Python engine, Kotlin unit) in `release.yml` before the APK is built.
   2. M-154: remove the `workflow_dispatch` start that adds Android files to an old release.
   3. M-002 (step a): let `prepare-release` delete all files of an existing draft, after it checked `isDraft`. Let `publish-windows` upload a small file with commit and run number, and let `publish-release` wait for that file and compare the commit.
   4. M-155 (step a): before each `gh release upload`, stop when the release is no longer a draft. Use one small script for both workflows. The owner checks the setting and its date is written into the runbook.
   5. M-003: add the chapter "When a release goes wrong" with three cases (re-run, next number, withdraw per channel) and make the messages of `scripts/release.sh` say the same.
8. **Alternative approaches considered.** *Reusable Windows workflow now:* the better end state, but too large a change just before a tag; it is the second step of M-002 in IMP-061. *A "withdraw release" workflow:* faster in an emergency, but needs the tokens of all channels; text first. *Keep the manual start with checks:* serves only release 1.0.0, which cannot be served correctly.
9. **Security implications.** Closes the way to publish unreviewed or foreign files under a trusted name. No new secret or permission.
10. **Compatibility implications.** No change for installed copies. Releases take a few minutes longer because of the Android suites. No release note.
11. **Regression risks.** A wrong wait condition can block `publish-release` for ever, so give the wait a limit. Rehearse with a beta tag in a private copy of the repository, not here.
12. **Acceptance criteria.**
    - [ ] An asset left in a draft by an older run is gone before the first upload of the new run.
    - [ ] `publish-release` fails when the Windows marker file is missing or names another commit.
    - [ ] A failing Kotlin, Python or Vitest test on Android stops the release job before `assembleRelease`.
    - [ ] `release.yml` contains no `workflow_dispatch`; an upload to a published release ends with an error.
    - [ ] The runbook has one rule for version numbers and names every channel that has a `publish-*` job.
13. **Required tests.**
    - New `tests/scripts/release-graph.test.ts` (job order, commit comparison, no manual start, draft check before each upload) and `tests/scripts/release-runbook.test.ts` (chapter exists, all channels named). Extend `tests/scripts/release-script.test.ts` (no advice to delete a tag).
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: before the tag: VB-002, VB-004, VB-005, VB-007, VB-008
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-001.md`. `dev-docs/release-runbook.md` (new chapter, date of the settings check), `dev-docs/release-pipeline.md`, `AGENTS.md` and `CONTRIBUTING.md` where they repeat the old advice. No changelog entry.

### IMP-002: A lasting home for the Flatpak repository

1. **Task ID & title.** IMP-002, A lasting home for the Flatpak repository. Gate 0 Pre-v1.0.1 Blockers · `Hybrid (Repo + Owner Action)` · Lane A · Size S (3 points) · Risk Medium · RC-17
2. **Objective.** Installed Flatpak copies keep an update address that no other publisher can delete.
3. **Problem being solved.** The website and the Flatpak repository share the `gh-pages` branch, and publishing the website replaces the whole branch.
   - M-001 · CICD-001 · P1: Publishing the website removes the Flatpak repository that installed copies update from
4. **Evidence supporting the task.** The address is stored in every installed copy, so each new installation makes a later move harder.
   - Report `09`, CICD-001, for example `.github/workflows/release.yml:812`: VERIFIED (code); part NOT VERIFIED
   - Checks tied to these entries: VB-001
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `README.md`; `.github/workflows/release.yml`; `dev-docs/flatpak-repo.md`; `scripts/install.sh`
   - New: `tests/scripts/pages-publishers.test.ts`, `.github/workflows/flatpak-repo-health.yml`, `changelog.d/flatpak-update-address.note.md`
6. **Prerequisites.**
   - Tasks: IMP-001 (same file `release.yml`; the draft check comes first)
   - Decisions:
     - OD-002 (waits), default (a): Own repository with its own Pages site
   - Owner or outside: OA-03 (section 3.1)
7. **Proposed approach.**
   1. M-001: the owner creates a separate repository with its own Pages site for the Flatpak repository (OD-002, option a).
   2. M-001: point the publish job in `release.yml`, the `.flatpakref` address and `scripts/install.sh` to the new home; push without force and touch only Flatpak files.
   3. M-001: add a last step and a daily job that request the `summary` file and the `.flatpakref` and fail when one is missing.
   4. M-001: keep the old address answering (a copy or a redirect) for copies that already have it. If the home is not ready at the tag, take Flatpak out of the jobs that a release waits for (option c).
8. **Alternative approaches considered.** *Stay on `gh-pages` and make the website publisher keep `flatpak/`:* works, but one mistake in another repository deletes the updates again. *One Pages workflow for both parts:* the website build would have to be reachable from this public repository.
9. **Security implications.** The repository stays signed with the same key, so moving the address does not weaken the trust of installed copies. The key itself is handled in IMP-060.
10. **Compatibility implications.** Linux Flatpak only. Existing installations keep the old address; the release note must give one command that changes it, in case the old address has to go.
11. **Regression risks.** A wrong address in the `.flatpakref` breaks new installations. Test an installation from the new address before the old one changes.
12. **Acceptance criteria.**
    - [ ] Publishing the website leaves the Flatpak `summary` file reachable.
    - [ ] A new installation and an update of an existing one both succeed from the new home.
    - [ ] The daily job turns red when `summary` or the `.flatpakref` is missing.
13. **Required tests.**
    - New `tests/scripts/pages-publishers.test.ts`: at most one job pushes `gh-pages`, and never with `--force`. By hand: publish the website once and update an installed Flatpak.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: before the tag: VB-001
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-002.md`. `dev-docs/flatpak-repo.md` (home, address, move of old copies), `README.md` (install command). New ADR about the home of the Flatpak repository, because every installed copy depends on it. Changelog: new `changelog.d/flatpak-update-address.note.md`.

### IMP-003: Electron 45.8.2, Node 24.24.0, and overrides that no longer hold packages back

1. **Task ID & title.** IMP-003, Electron 45.8.2, Node 24.24.0, and overrides that no longer hold packages back. Gate 0 Pre-v1.0.1 Blockers · `Code/Repo` · Lane B · Size S (2 points) · Risk Medium · RC-18
2. **Objective.** Shipped desktop runtimes and npm packages contain the published security repairs of their own release line.
3. **Problem being solved.** The Electron and Node pins are behind security releases. Four old overrides win over newer or repaired versions, two of them against the project's own direct pins.
   - M-164 · MOD-001 · P2: Electron and Node pins are behind published security releases
   - M-168 · DEBT-007, MOD-008 · P2: Old overrides hold shipped packages back: two on vulnerable versions, two against newer direct pins
4. **Evidence supporting the task.** `js-yaml` and `postcss` are pinned twice with different versions (`package.json:227` against `:261`, `:234` against `:263`). Electron 45.8.2 passes the seven-day rule on 2026-12-25.
   - Report `04`, MOD-001, for example `package.json:219`: VERIFIED (code)
   - Report `10`, DEBT-007, for example `package.json:256`; Report `04`, MOD-008: VERIFIED (measured)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.node-version`, `bun.lock`, `package.json`; `dev-docs/dependabot-triage.md`; `scripts/check-dependency-pins.mjs`; `tests/scripts/`: `ci-node-version.test.ts`, `dependency-pins.test.ts`
   - New: `changelog.d/electron-security-update.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-006 (waits), default (a): Yes, with a written reason; only needed for a merge before 2026-12-25
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-168, commit 1: remove the overrides for `fast-uri` and `ip-address`; set `js-yaml` and `postcss` to the versions of their direct pins; refresh only these lockfile entries.
   2. M-168, commit 2: extend `scripts/check-dependency-pins.mjs`, so that a direct pin with a different override fails.
   3. M-164, commit 3: raise Electron and Node together in `package.json`, `bun.lock`, `.node-version` and the `engines` entry.
8. **Alternative approaches considered.** *Raise the two overrides instead of removing them:* starts the same clock again. *Electron 46 now:* removes an API the app still uses; that is IMP-021. *Wait for the next regular update:* the app opens arbitrary websites, so browser repairs should not wait.
9. **Security implications.** Main reason for this task: Chromium, Node and OpenSSL repairs, plus two npm packages with known holes. Whether a hole can be reached through the app is `NOT VERIFIED`.
10. **Compatibility implications.** Desktop on all systems. No user data changes. Mention the update in the release notes.
11. **Regression risks.** Explore and the packaged JavaScript runtime for yt-dlp react most to a Chromium change. The lockfile refresh must not re-resolve the whole tree.
12. **Acceptance criteria.**
    - [ ] The packaged smoke test reports Electron 45.8.2 and Node 24.24.0 as yt-dlp's runtime.
    - [ ] `bun run check:pins` fails on the old manifest and passes on the new one.
    - [ ] The lockfile diff contains only the four packages, Electron and what they need.
13. **Required tests.**
    - `tests/scripts/dependency-pins.test.ts` (new case: pin against override), `tests/scripts/ci-node-version.test.ts`. By hand: three sites in Explore, one YouTube download, one sign-in.
    - Commands: `bun run check:pins`; `bun run check:tooling-contract`; `bun run deps:vuln`; `bun run check`; `bun run test`; `bun run smoke`
    - Runtime and device checks: none in the register; CP-1 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-003.md`. `dev-docs/dependabot-triage.md` (reasons for the overrides that stay). Changelog: new `changelog.d/electron-security-update.fix.md`.

### IMP-004: FFmpeg 9.0.3 packages with source and licence

1. **Task ID & title.** IMP-004, FFmpeg 9.0.3 packages with source and licence. Gate 0 Pre-v1.0.1 Blockers · `Hybrid (Repo + Owner Action)` · Lane B · Size S (3 points) · Risk Medium · RC-18
2. **Objective.** Every desktop package uses FFmpeg 9.0.3, published by the fork together with its source and licence text.
3. **Problem being solved.** The pinned version 9.0.2 has holes that 9.0.3 repairs. Ruling 3 replaced the earlier decision to keep it.
   - M-167 · DEBT-004 · P2: FFmpeg is pinned to 9.0.2: upgrade the pins to 9.0.3
4. **Evidence supporting the task.** Report `10` compared the repaired holes with NVD, for example `CVE-2026-154752`.
   - Report `10`, DEBT-004, for example `src/main/services/binary/FfmpegPackagePins.ts:23`: VERIFIED (measured); part POSSIBLE
   - Checks tied to these entries: VB-108
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/ffmpeg-remux-matrix.yml`; `dev-docs/ffmpeg-packages.md`; `src/main/services/YtDlp.ts`; `src/main/services/binary/FfmpegPackagePins.ts`; `tests/scripts/ffmpeg-remux-matrix.test.ts`; `tests/unit/ffmpeg-package-materializer.test.ts`
   - New: `changelog.d/ffmpeg-security-update.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-005 (waits), default (a): The fork, with source and licence text beside the files
     - OD-006 (waits), default (a): Yes, with a written reason
   - Owner or outside: OA-04 (section 3.1)
7. **Proposed approach.**
   1. M-167: the owner builds or copies the 9.0.3 packages into `creelbox-runtime-binaries`, with source, build recipe and licence file beside them (OD-005).
   2. M-167: run the workflow `ffmpeg-remux-matrix.yml` against the new packages on all systems, and look for LCEVC with `ffmpeg -decoders` (VB-108).
   3. M-167: change version, address and hashes in `FfmpegPackagePins.ts` in one commit.
8. **Alternative approaches considered.** *Straight to 9.1:* more repairs, but a new feature version; later. *A smaller own build with only the needed formats:* best protection, but a build system of its own. *Point the pins at the original project:* gives up control over the files.
9. **Security implications.** FFmpeg reads data from any website, so its repairs count as security repairs. Hashes stay pinned.
10. **Compatibility implications.** Desktop on all systems. New copies download the new package once; existing ones replace it after the app update. The signed index does not work in this fork yet (M-044), so the change reaches users only with a release.
11. **Regression risks.** A changed FFmpeg can break joining. The remux matrix is the guard; do not change the pins before it is green.
12. **Acceptance criteria.**
    - [ ] The remux matrix passes on Windows, macOS and Linux, and `ffmpeg -version` prints 9.0.3.
    - [ ] The release page of the package offers source, recipe and licence text.
    - [ ] An app with 9.0.2 installed replaces it and can still join a video and an audio file.
13. **Required tests.**
    - `tests/scripts/ffmpeg-remux-matrix.test.ts` and `tests/unit/ffmpeg-package-materializer.test.ts`.
    - Commands: `ffmpeg-remux-matrix.yml`; `bun run check`; `bun run test`
    - Runtime and device checks: before the tag: VB-108
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-004.md`. `dev-docs/ffmpeg-packages.md` (new version, who publishes). Changelog: new `changelog.d/ffmpeg-security-update.fix.md`.

### IMP-005: Licence texts and correct notices in every package

1. **Task ID & title.** IMP-005, Licence texts and correct notices in every package. Gate 0 Pre-v1.0.1 Blockers · `Hybrid (Repo + Owner Action)` · Lane A · Size S (3 points) · Risk Low · RC-18
2. **Objective.** Every published file carries the GPL text, correct third-party notices and the original author's copyright notice.
3. **Problem being solved.** Published apps lack the licence texts that must travel with them, three statements in the notices are wrong, and four documents promise a copyright notice that exists nowhere.
   - M-004 · DEBT-001 · P1: Published apps do not carry the licence texts that must travel with them
   - M-165 (step a) · DEBT-002 · P2: The notices name 16 of 189 shipped npm packages, and three statements in them are wrong
   - M-166 · DEBT-003 · P2: Four documents promise the original author's copyright notice, but it is in neither file they name
4. **Evidence supporting the task.** Report `10` unpacked published files. Only the content of the two Linux packages is `LIKELY` and not seen.
   - Report `10`, DEBT-001, for example `electron-builder.json5:34`: VERIFIED (measured); part LIKELY
   - Report `10`, DEBT-002, for example `THIRD_PARTY_NOTICES.txt:8`: VERIFIED (measured)
   - Report `10`, DEBT-003, for example `README.md:410`: VERIFIED (measured)
   - Checks tied to these entries: VB-005, VB-109
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `CHANGELOG.md`, `FORK_SETUP.md`, `README.md`, `THIRD_PARTY_NOTICES.txt`, `TRADEMARKS.md`, `bun.lock`, `electron-builder.json5`; `apps/android/android/app/build.gradle`; `apps/android/src/ui/SettingsScreen.tsx`; `flatpak/io.github.MFayizE.Creelbox.yml.in`; `scripts/dependencyAuditScope.ts`; `src/renderer/src/components/system/AboutDialog.tsx`; `src/shared/cleanUrl.ts`; `src/shared/i18n/locales/en.json`; `tests/unit/internal-docs.test.ts`
   - New: `tests/scripts/package-licences.test.ts`, `changelog.d/licences-in-the-app.note.md`
6. **Prerequisites.**
   - Tasks: IMP-001 (the Android suites run before the new assets are packed)
   - Decisions:
     - OD-003 (does not hold up), default (a): Add links to licence, notices and source, and name the commit of the APK
     - OD-046 (does not hold up), default (a): Accept for good
     - OD-047 (does not hold up), default (a): Strike the passage; order the search now
   - Owner or outside: OA-07, OA-22 (section 3.1)
7. **Proposed approach.**
   1. M-166: add a short notice block at the top of `THIRD_PARTY_NOTICES.txt`: original project, author, years, licence, starting commit, date, old MIT notice.
   2. M-165 (step a): correct the three wrong statements. The generated list of all shipped packages follows in IMP-062.
   3. M-004: add `LICENSE` to the desktop `extraResources` and to the Flatpak; put both texts into the Android assets; add "Licences and source code" in Android's Settings and the desktop About dialog, with a link to the source of exactly this version.
   4. M-004: the owner adds links to licence, notices and source to the public 1.0.0 release (OD-003).
8. **Alternative approaches considered.** *Only a link to GitHub:* the text would not travel with the program. *The notice inside `LICENSE`:* can break GitHub's licence detection. *Generate the full list now:* correct, but not needed for the tag.
9. **Security implications.** None for the code. It removes a legal risk that each published copy repeats.
10. **Compatibility implications.** All packages grow by a few hundred kilobytes at most. No data changes.
11. **Regression risks.** Low. The packaging lists are easy to get wrong per system, so the check must read finished packages and not the configuration only.
12. **Acceptance criteria.**
    - [ ] Every zip, AppImage, tar.gz, installer, Flatpak and APK contains the GPL text and the notices.
    - [ ] Android's Settings opens both texts without a network connection.
    - [ ] The notices contain the author's name and the starting commit, and none of the three wrong statements.
13. **Required tests.**
    - New `tests/scripts/package-licences.test.ts` for the packaging settings; new cases in `tests/unit/internal-docs.test.ts`; a step in the packaging jobs that lists the finished files.
    - Commands: `bun run check`; `bun run test`; `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: before the tag: VB-005; with this task (Phase 4): VB-109
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-005.md`. `THIRD_PARTY_NOTICES.txt`, `README.md`, `FORK_SETUP.md`, `TRADEMARKS.md`. Changelog: new `changelog.d/licences-in-the-app.note.md`.

### IMP-006: Explore cookies: one decision, one setting, honest texts

1. **Task ID & title.** IMP-006, Explore cookies: one decision, one setting, honest texts. Gate 0 Pre-v1.0.1 Blockers · `Hybrid (Repo + Owner Action)` · Lane K · Size S (2 points) · Risk Medium · RC-04
2. **Objective.** The cookie encryption setting, ADR 0008, the README and the release notes say the same thing.
3. **Problem being solved.** Encryption is switched on although the project decided against it, because unsigned macOS builds ask for the keychain and Linux may have none. The README makes promises about cookies that the code does not keep.
   - M-035 · PLAT-001 · P2: Cookie encryption is switched on, although the project decided against it because of macOS and Linux
   - M-194 · SEC-022 · P3: The README's privacy statements do not match the code
4. **Evidence supporting the task.** `electron-builder.json5` sets the fuse; ADR 0008 says the opposite. What happens to a user of 1.0.0 is `NOT VERIFIED` until the Mac test (VB-021).
   - Report `06`, PLAT-001, for example `electron-builder.json5:17`: VERIFIED (code); effect LIKELY
   - Report `01`, SEC-022, for example `README.md:232`: VERIFIED (code)
   - Checks tied to these entries: VB-021, VB-024
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `README.md`, `electron-builder.json5`; `build/afterPack.mjs`; `dev-docs/in-app-browser-spec.md`; `docs/adr/0008-explore-signs-in-without-impersonating.md`; `src/main/services/ExploreSessionService.ts`; `src/main/token/providers/HiddenWindowTokenProvider.ts`; `tests/unit/release-asset-names.test.ts`
   - New: `changelog.d/explore-sign-in-once-more.note.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-001 (waits), default (a): Off everywhere, as ADR 0008 says
     - OD-007 (waits), default (a): Say what happens: read and copied on this computer, sent only to the site being downloaded, never to Creelbox
   - Owner or outside: OA-06, OA-08, OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-035: the owner answers OD-001. With the default, set `enableCookieEncryption` to `false` and add a unit test that ties the value to the recorded decision.
   2. M-035: write the one-time effect into the release notes: users of 1.0.0 must sign in to Explore once more.
   3. M-194: replace the privacy sentence in the README and its translations with the text proposed in SEC-022, and mention the request to YouTube at start.
8. **Alternative approaches considered.** *On for Windows only:* a good later step through `build/afterPack.mjs`, but needs its own test per system. *Keep it on everywhere:* needs a changed ADR and an explanation in the app before the macOS question. *Remove the README statement:* users would learn nothing.
9. **Security implications.** With encryption off, programs of the same user can read the cookie database, as in most unsigned apps. Say so in ADR 0008. IMP-031 later narrows which cookies leave Explore.
10. **Compatibility implications.** Desktop. Cookies that 1.0.0 encrypted become unreadable; the app must treat them as "signed out" and not as an error.
11. **Regression risks.** Changing the value a second time signs users out a second time, so decide once. An unreadable cookie database must not stop Explore from opening.
12. **Acceptance criteria.**
    - [ ] The unit test fails when the setting and the recorded decision differ.
    - [ ] An installation over 1.0.0 on a Mac starts without a keychain question and shows Explore signed out.
    - [ ] The README text matches the behaviour described in report `01`, section 2.
13. **Required tests.**
    - New case in `tests/unit/release-asset-names.test.ts` for the fuse. By hand: VB-021 on a Mac, and Linux with and without a keyring.
    - Commands: `bun run check`; `bun run test`; `bun run check:readme`
    - Runtime and device checks: before the tag: VB-021; at CP-3 (Phase 6): VB-024
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-006.md`. `docs/adr/0008-explore-signs-in-without-impersonating.md`, `dev-docs/in-app-browser-spec.md`, `README.md` and its translations. Changelog: new `changelog.d/explore-sign-in-once-more.note.md`.

**Wave 1 Quick Wins** (14 tasks)

### IMP-007: A single bad row never stops queue saving

1. **Task ID & title.** IMP-007, A single bad row never stops queue saving. Wave 1 Quick Wins · `Code/Repo` · Lane C · Size S (1 points) · Risk Low · RC-01
2. **Objective.** The desktop queue is always saved, whatever state one row is in, and the user is told when it is not.
3. **Problem being solved.** Pausing a download that waits for its retry creates a row that the store's own check refuses. From then on no change of the queue is saved until the app ends.
   - M-006 · ARCH-001 · P1: Pausing a download that waits for its retry can stop all queue saving
4. **Evidence supporting the task.** `VERIFIED`: the schema refuses the state that the pause produces, and an existing test asserts exactly that state (`tests/unit/queue-service-scheduler.test.ts:580`).
   - Report `02`, ARCH-001, for example `src/shared/queueTransition.ts:86`: VERIFIED (reproduced)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `docs/adr/0001-two-state-pause-and-partial-file-resume.md`; `src/main/quitGate.ts`; `src/main/services/QueueService.ts`; `src/main/services/download/queueJobSpawn.ts`; `src/main/stores/QueueStore.ts`; `src/shared/`: `queueItemSchema.ts`, `queueTransition.ts`; `tests/unit/`: `queue-service-scheduler.test.ts`, `queue-store.test.ts`
   - New: `changelog.d/queue-always-saved.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-008 (does not hold up), default (b): Blockers and Wave 1
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-006: allow `resumeContext` on paused rows in `queueItemSchema.ts`; clearing it would throw away partial downloads.
   2. M-006: set `failureKind` to match the new error in `queueJobSpawn.ts`.
   3. M-006: let `save()` check each row as `load()` does, and keep the last valid form of a bad row.
   4. M-006: show one message when saving fails.
8. **Alternative approaches considered.** *Check only on load:* the bad row would reach the disk and be dropped there. *Move the rules into the type:* stronger, but a large change to a type with 34 fields.
9. **Security implications.** No new input and no new right. The stricter check of each row before saving also refuses damaged data. The new message must not show links or file paths.
10. **Compatibility implications.** The schema accepts more than before, so old files still load. After a downgrade, an older version would drop such a row.
11. **Regression risks.** Saving a stale form of a row must not hide a real fault, so log the refused field.
12. **Acceptance criteria.**
    - [ ] Pause during the wait for a retry, change another row, end the app by force, start again: both rows are there.
    - [ ] Every state that `illegalTransition()` allows passes `queueItemSchema`.
    - [ ] A refused row is logged once with the name of the field.
13. **Required tests.**
    - New property test over all allowed transitions in `tests/unit/queue-store.test.ts`; adjust `tests/unit/queue-service-scheduler.test.ts`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: none in the register; CP-1 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-007.md`. Correct ADR 0001 if its list of kept fields differs. Changelog: new `changelog.d/queue-always-saved.fix.md`.

### IMP-008: Android keeps every unfinished download row

1. **Task ID & title.** IMP-008, Android keeps every unfinished download row. Wave 1 Quick Wins · `Code/Repo` · Lane H · Size S (1 points) · Risk Low · RC-01
2. **Objective.** No waiting, paused or failed row is lost on Android because of the row limit.
3. **Problem being solved.** Android stores only the oldest 150 rows. Newer rows disappear at the next start, also when they are still waiting.
   - M-007 · ARCH-003 · P1: Android saves only the oldest 150 rows
4. **Evidence supporting the task.** `apps/android/src/bridge/queueStorage.ts` cuts the list by age and does not look at the state.
   - Report `02`, ARCH-003, for example `apps/android/src/bridge/queueStorage.ts:40`: VERIFIED (code)
   - Checks tied to these entries: VB-055
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/src/bridge/`: `installAndroidBridge.ts`, `queueStorage.ts`; `apps/android/tests/result-continuity.test.tsx`; `dev-docs/android-design.md`
   - New: `apps/android/tests/queue-storage.test.ts`, `changelog.d/android-keep-all-downloads.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-008 (does not hold up), default (b): Blockers and Wave 1
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-007: keep all unfinished rows, and the newest finished rows up to the limit.
   2. M-007: report a failed write, and confirm a native result only after its row was saved.
   3. M-007: offer "Clear finished", which the bridge already supports.
8. **Alternative approaches considered.** *Raise the limit:* only delays the loss. *Move the queue into native files now:* the right end state for long queues, planned as IMP-071 after the bridge is separated.
9. **Security implications.** No new input or permission. The rows stay in the app’s own storage; more rows mean that more links are kept on the phone until the user clears them.
10. **Compatibility implications.** Android 8 and later. The stored format does not change, so no migration is needed.
11. **Regression risks.** The page storage has a size limit. Many unfinished rows can reach it, so the failed write must be visible.
12. **Acceptance criteria.**
    - [ ] With 150 finished and 60 waiting rows, all 60 waiting rows exist after a restart.
    - [ ] When a write fails, the native result stays unconfirmed and is offered again at the next start.
    - [ ] "Clear finished" removes finished rows only.
13. **Required tests.**
    - New `apps/android/tests/queue-storage.test.ts` with both cases; extend `apps/android/tests/result-continuity.test.tsx`. Device: end the app right after "Saved" (VB-055).
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: with this task (Phase 4): VB-055
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-008.md`. `dev-docs/android-design.md` (row limit). Changelog: new `changelog.d/android-keep-all-downloads.fix.md`.

### IMP-009: Remove two unsafe Android WebView settings

1. **Task ID & title.** IMP-009, Remove two unsafe Android WebView settings. Wave 1 Quick Wins · `Code/Repo` · Lane H · Size S (2 points) · Risk Medium · RC-10
2. **Objective.** Release builds of the Android app accept no remote debugger, and keyboard text never runs as script.
3. **Problem being solved.** `captureInput` makes the keyboard send text through a path that loses it or runs it in the page that holds the native bridge. Web debugging is also switched on in release builds.
   - M-073 · SEC-009 · P2: WebView debugging is switched on in Android release builds
   - M-074 · PLAT-002 · P2: Keyboard text is lost or runs as script in the page with the native bridge (`captureInput: true`)
4. **Evidence supporting the task.** PLAT-002 reproduced the script run. Which keyboards send text this way is `LIKELY` (VB-048).
   - Report `01`, SEC-009, for example `apps/android/capacitor.config.ts:9`: VERIFIED (code)
   - Report `06`, PLAT-002, for example `apps/android/capacitor.config.ts:9`: VERIFIED (reproduced); keyboards LIKELY
   - Checks tied to these entries: VB-048, VB-049
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/release.yml`; `apps/android/capacitor.config.ts`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt`; `apps/android/tests/android-smoke.test.tsx`; `dev-docs/android-design.md`
   - New: `changelog.d/android-keyboard-text.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-008 (does not hold up), default (b): Blockers and Wave 1
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-074: remove `captureInput` from `apps/android/capacitor.config.ts`.
   2. M-073: remove `webContentsDebuggingEnabled`; debug builds keep the default.
   3. M-073: after `cap sync` in the release job, fail when the generated configuration switches debugging on.
8. **Alternative approaches considered.** *Repair the library's input code:* keeps the poor keyboard and needs care at each update. *Set debugging from an environment variable:* one wrong CI value brings the problem back.
9. **Security implications.** Closes a reproduced script injection into the page with the native functions, and a way to read the app's page over USB. The missing page policy follows in IMP-044 (Ruling 1).
10. **Compatibility implications.** Android 8 and later. Typing changes: suggestions, swipe and the clipboard bar start to work.
11. **Regression risks.** The keyboard also moves the page. Check that the text field stays visible with the keyboard open (MOD-021 is IMP-057).
12. **Acceptance criteria.**
    - [ ] Neither setting is in the configuration or in the generated file of a release build.
    - [ ] Text with quotes and angle brackets from the clipboard bar arrives unchanged in the field.
    - [ ] A release APK does not appear in the browser's list of debuggable pages.
13. **Required tests.**
    - New cases in `apps/android/tests/android-smoke.test.tsx`: both settings are absent. Device: VB-048 before and after, VB-049.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: with this task (Phase 4): VB-048, VB-049
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-009.md`. `dev-docs/android-design.md` only if the keyboard section describes the old behaviour. Changelog: new `changelog.d/android-keyboard-text.fix.md`.

### IMP-010: Readable links and "active" icons in the light theme

1. **Task ID & title.** IMP-010, Readable links and "active" icons in the light theme. Wave 1 Quick Wins · `Code/Repo` · Lane F · Size S (1 points) · Risk Low · RC-13
2. **Objective.** Every link and active icon reaches 4.5:1 in the light theme.
3. **Problem being solved.** The lime brand colour is used as text on white. Links and "active" marks cannot be read.
   - M-008 · UIUX-001 · P1: In the light theme, links and "active" icons are lime on white and cannot be read
4. **Evidence supporting the task.** The replacement token `--selected-foreground` already exists: 12.16:1 on white in light, still lime in dark.
   - Report `07`, UIUX-001, for example `src/renderer/src/styles/minimal.css:30`: VERIFIED (measured)
   - Checks tied to these entries: VB-080
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`; `src/renderer/src/components/layout/StatusStrip.tsx`; `src/renderer/src/components/queue/QueueListOffer.tsx`; `src/renderer/src/components/shared/IconTile.tsx`; `src/renderer/src/components/system/`: `AboutDialog.tsx`, `UpdateCheckControl.tsx`; `src/renderer/src/components/ui/button.variants.ts`; `src/renderer/src/components/wizard/`: `CookiesSettingsFields.tsx`, `ProfileCard.tsx`, `StepConfirm.tsx`, `SubtitleFields.tsx`; `src/renderer/src/components/wizard/format/`: `CookiesErrorAlert.tsx`, `VideoPartControls.tsx`; `src/renderer/src/styles/minimal.css`; `tests/unit/style-contract.test.ts`
   - New: `changelog.d/readable-links-light-theme.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-009 (waits), default (a): Existing dark green, underlined
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-008: change both `link` variants and the three hover rules to `text-selected-foreground`, and underline links at rest.
   2. M-008: use the same token for the "active" icons and the two update texts.
   3. M-008: extend the contrast test to the class names of the button and badge variants.
8. **Alternative approaches considered.** *A darker lime for text:* a second brand colour, which `DESIGN.md` does not allow. *Fix each place alone:* leaves the trap in the shared component.
9. **Security implications.** No effect: only colours and an underline change. The underline also makes it easier to see where a link leads away from the app.
10. **Compatibility implications.** Desktop, light theme. The dark theme looks the same as before.
11. **Regression risks.** Snapshots that contain the class name need a new version. Nothing else should change.
12. **Acceptance criteria.**
    - [ ] No component uses `text-primary` for text on a light surface.
    - [ ] Each text token of the button and badge variants reaches 4.5:1 on all three surfaces in both themes.
13. **Required tests.**
    - Extend `tests/unit/style-contract.test.ts`; look at the kit page in both themes (VB-080).
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: with this task (Phase 4): VB-080
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-010.md`. `DESIGN.md` (which token to use for links). Changelog: new `changelog.d/readable-links-light-theme.fix.md`.

### IMP-011: Test the Android engine against a real yt-dlp

1. **Task ID & title.** IMP-011, Test the Android engine against a real yt-dlp. Wave 1 Quick Wins · `Code/Repo` · Lane G · Size S (1 points) · Risk Low · RC-16
2. **Objective.** CI proves that each option and format choice of the Android engine works with the yt-dlp version that Android ships.
3. **Problem being solved.** The engine tests use a stand-in that accepts any option name, so a wrong name goes unnoticed.
   - M-009 · TEST-004 · P1: The Android engine is never tested with a real yt-dlp
4. **Evidence supporting the task.** The engine passes `yes_playlist`, which yt-dlp does not know (MOD-014).
   - Report `08`, TEST-004, for example `.github/workflows/android-ci.yml:49`: VERIFIED (code)
   - Checks tied to these entries: VB-099
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/android-ci.yml`; `apps/android/android/app/build.gradle`; `apps/android/android/app/src/main/python/creelbox_engine.py`; `apps/android/tests/engine/test_creelbox_engine.py`; `dev-docs/android-plan.md`; `scripts/check-selection-parity.ts`
   - New: `apps/android/tests/engine/test_real_ytdlp_contract.py`
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-009: load the pinned yt-dlp once in `android-ci.yml`, with version and checksum fixed.
   2. M-009: check that each option name exists, that each format choice is accepted and picks the expected entry from stored lists, and that each file-name pattern and fallback client works.
   3. M-009: keep the fast stand-in for tests about the order of steps. List `yes_playlist` as a known fault until IMP-047 removes it.
8. **Alternative approaches considered.** *A download from a real site:* not repeatable. *Only check option names:* misses broken format choices, which fail for users.
9. **Security implications.** Pin and check the checksum; CI must not run an unpinned package.
10. **Compatibility implications.** Only CI. No change for users.
11. **Regression risks.** The first run may show more faults than the one known. List them as known faults with their `M` number; do not repair them here.
12. **Acceptance criteria.**
    - [ ] The check fails when a bracket is removed from one format choice.
    - [ ] The version used in the test equals the one in `apps/android/android/app/build.gradle`.
    - [ ] The list of known faults holds only entries with an `M` number.
13. **Required tests.**
    - New `apps/android/tests/engine/test_real_ytdlp_contract.py`.
    - Commands: `python -m unittest discover -s apps/android/tests/engine -v`
    - Runtime and device checks: with this task (Phase 4): VB-099
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-011.md`. `dev-docs/android-plan.md` (how the check is updated with yt-dlp). No changelog entry.

### IMP-012: Local checks that work on a normal Windows computer

1. **Task ID & title.** IMP-012, Local checks that work on a normal Windows computer. Wave 1 Quick Wins · `Code/Repo` · Lane T · Size S (3 points) · Risk Low · RC-19
2. **Objective.** `bun run check` and the assistant rules work on a standard Windows account.
3. **Problem being solved.** One parity check can never pass on Windows, one copy step needs administrator rights, and `CLAUDE.md` is only a nine-letter text file there.
   - M-178 · PLAT-014 · P2: `check:filename-parity` can never pass on Windows
   - M-335 · MOD-010 · P3: Profile copy needs administrator rights on Windows
   - M-336 · PLAT-041 · P3: On Windows, `CLAUDE.md` is a nine-letter text file, so one coding assistant works without the project's rules
4. **Evidence supporting the task.** PLAT-014 (Ruling 9): 13 of 260 path characters are left in the test folder, too few for any name in the check.
   - Report `06`, PLAT-014, for example `scripts/check-filename-parity.ts:226`: VERIFIED (reproduced)
   - Report `04`, MOD-010, for example `scripts/startup/provisionProfile.ts:34`: VERIFIED (reproduced)
   - Report `06`, PLAT-041, for example `CLAUDE.md:1`: VERIFIED (code)
   - Checks tied to these entries: VB-096
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `vite.config.ts`; `.github/workflows/ci.yml`; `dev-docs/`: `README.md`, `agent-setup.md`; `scripts/check-filename-parity.ts`; `scripts/startup/provisionProfile.ts`; `src/main/services/binary/ProbeVerdictCache.ts`; `src/shared/pathLimits.ts`; `tests/unit/`: `agents-sync.test.ts`, `startup-provision-profile.test.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-178: compare names with Linux limits on every host, as the script already does for one case; keep one short case with the host's own limit.
   2. M-335: replace `/COPYALL` with `/COPY:DAT` and add `/DCOPY:DAT`.
   3. M-336: make `CLAUDE.md` a normal file with the line `@AGENTS.md`.
8. **Alternative approaches considered.** *Skip the check on Windows:* the local gate would say less than it seems to. *Ask for symbolic links or administrator rights:* not possible on managed computers. *`fs.cp` for the profile copy:* breaks the exact comparison the code protects.
9. **Security implications.** M-336 matters slightly: `CLAUDE.md` must stay one line, because assistants follow what it says. The other two change checks only.
10. **Compatibility implications.** Development only. macOS and Linux behave as before.
11. **Regression risks.** Low. The parity check must still find a difference in how names are written.
12. **Acceptance criteria.**
    - [ ] `bun run check:filename-parity` exits 0 on a standard Windows account and in the `test-windows` job.
    - [ ] The provision test passes without administrator rights.
    - [ ] `git ls-files -s CLAUDE.md` shows mode `100644`.
13. **Required tests.**
    - Add the parity command to the `test-windows` job; `tests/unit/startup-provision-profile.test.ts`; `tests/unit/agents-sync.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run check:filename-parity`
    - Runtime and device checks: at CP-5 (Phase 6): VB-096
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-012.md`. `CONTRIBUTING.md`, `dev-docs/agent-setup.md`, `dev-docs/README.md`. No changelog entry.

### IMP-013: Retry buttons that retry, and a quieter log

1. **Task ID & title.** IMP-013, Retry buttons that retry, and a quieter log. Wave 1 Quick Wins · `Code/Repo` · Lane C · Size M (5 points) · Risk Low · RC-02, RC-08, RC-14
2. **Objective.** Every retry in Downloads does what its button says, and short network breaks no longer create failed rows.
3. **Problem being solved.** Direct downloads try only three times without a pause. "Retry failed" ignores links that failed while being checked. "Cancel all" leaves planned retries behind.
   - M-024 · PERF-005 · P2: Direct downloads retry only three times and without a pause
   - M-025 · FUNC-010 · P2: "Retry Failed" and both Retry buttons in the details panel do nothing for links that failed while being checked
   - M-101 · UIUX-037 · P2: One button in Downloads has no name, and two show only an icon without a hint
   - M-183 · FUNC-042 · P3: "Cancel all" leaves a scheduled automatic retry behind, which starts at the next launch
   - M-224 · PERF-010 · P3: While rows wait for a site, every progress report writes a long log line
4. **Evidence supporting the task.** FUNC-010 and FUNC-042 were reproduced. PERF-010 is measured: 1,000 progress reports with waiting rows wrote 1,000 lines and 4.8 MB.
   - Report `03`, PERF-005, for example `packages/yt-dlp-bridge/src/workflow.ts:196`: VERIFIED (code); effect LIKELY
   - Report `05`, FUNC-010, for example `src/renderer/src/components/queue/QueueTopActions.tsx:25`: VERIFIED (reproduced)
   - Report `07`, UIUX-037, for example `src/renderer/src/components/queue/QueueTopActions.tsx:74`: VERIFIED (code)
   - Report `05`, FUNC-042, for example `src/main/services/QueueService.ts:402`: VERIFIED (reproduced)
   - Report `03`, PERF-010, for example `src/main/services/QueueService.ts:669`: VERIFIED (measured)
   - Checks tied to these entries: VB-032, VB-069
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`; `packages/yt-dlp-bridge/src/workflow.ts`; `packages/yt-dlp-bridge/src/generated/ytdlp-options.json`; `packages/yt-dlp-bridge/tests/command-planner.test.ts`; `src/main/services/QueueService.ts`; `src/main/services/download/`: `QueueAutoRetry.ts`, `progressParser.ts`; `src/main/services/phases/VideoPhase.ts`; `src/main/utils/logFile.ts`; `src/renderer/src/components/queue/`: `QueueAttentionRow.tsx`, `QueueInspector.tsx`, `QueueTopActions.tsx`; `src/shared/sites/signedInPacing.ts`; `tests/renderer/`: `queue-inspector.test.tsx`, `queue-top-actions.test.tsx`; `tests/unit/queue-service-auto-retry.test.ts`
   - New: `changelog.d/retry-and-short-breaks.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-007 (same file `QueueService.ts`)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-024: pass a second value `--retry-sleep http:exp=1:20` and raise the number of tries to 6, which bridges about 50 seconds.
   2. M-025: add one store action `retryRow(item)` that picks the right command, and use it in all three places.
   3. M-183: let `clearAll` also remove `retryAt`.
   4. M-224: do not plan again after a progress report; log held rows only when the result changes.
   5. M-101: give the details button a name, and the two icon buttons a hint.
8. **Alternative approaches considered.** *Rely on the queue's automatic retry:* it is off by default and starts after 30 seconds. *Leave unchecked rows out of the count:* honest, but the button would still not help.
9. **Security implications.** A shorter log holds less private data.
10. **Compatibility implications.** Desktop. No stored format changes. A dead link fails about 50 seconds later than today.
11. **Regression risks.** A held row must still start when its time comes. The timers of the site pause must prove that without the extra planning.
12. **Acceptance criteria.**
    - [ ] A server that refuses connections for 10 seconds in the middle of a file leads to a finished download.
    - [ ] "Retry failed" starts a check for a row that failed while being checked.
    - [ ] After "Cancel all", no row has `retryAt`, and nothing starts at the next launch.
    - [ ] 1,000 progress reports with 500 held rows write at most one such line.
13. **Required tests.**
    - `tests/renderer/queue-top-actions.test.tsx`, `tests/renderer/queue-inspector.test.tsx`, `tests/unit/queue-service-auto-retry.test.ts`, `packages/yt-dlp-bridge/tests/command-planner.test.ts`. By hand: the network breaks of VB-032.
    - Commands: `bun run check`; `bun run test`; `bun run bridge:check`
    - Runtime and device checks: with this task (Phase 4): VB-032, VB-069
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-013.md`. No other document. Changelog: new `changelog.d/retry-and-short-breaks.fix.md`.

### IMP-014: Choices that stay as the user made them

1. **Task ID & title.** IMP-014, Choices that stay as the user made them. Wave 1 Quick Wins · `Code/Repo` · Lane D · Size M (4 points) · Risk Low · RC-07, RC-08
2. **Objective.** Batch titles, pinned profiles, waiting times and audio quality are saved exactly as shown on screen.
3. **Problem being solved.** Four choices are shown but stored differently: batch rows keep the web address as title, pins vanish at a restart, custom waiting times stay unused, and "Best quality" means 192 kbps.
   - M-051 · FUNC-008 · P2: Batch links whose title is not loaded yet are saved under their web address
   - M-056 · FUNC-020 · P2: Pinned profiles are lost at every restart
   - M-057 · FUNC-024 · P2: "Custom" gentle downloads show waiting times that are not used
   - M-058 · FUNC-026 · P2: "Best quality" for MP3, M4A and Opus profiles is saved as 192 kbps
4. **Evidence supporting the task.** All four were reproduced with the app's own code.
   - Report `05`, FUNC-008, for example `src/renderer/src/store/wizard/probeResultProjection.ts:279`: VERIFIED (reproduced)
   - Report `05`, FUNC-020, for example `src/shared/schemas.ts:301`: VERIFIED (reproduced)
   - Report `05`, FUNC-024, for example `src/renderer/src/components/wizard/NetworkPacingSettings.tsx:35`: VERIFIED (reproduced)
   - Report `05`, FUNC-026, for example `src/renderer/src/store/wizard/downloadProfileDraft.ts:236`: VERIFIED (reproduced)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `CHANGELOG.md`; `packages/yt-dlp-bridge/src/workflow.ts`; `src/main/stores/SettingsStore.ts`; `src/renderer/src/components/wizard/NetworkPacingSettings.tsx`; `src/renderer/src/store/queueSlice.ts`; `src/renderer/src/store/wizard/`: `downloadProfileDraft.ts`, `probeResultProjection.ts`; `src/shared/`: `downloadProfiles.ts`, `networkPacing.ts`, `schemas.ts`; `tests/renderer/`: `download-profile-editor.test.tsx`, `probe-orchestrator.test.tsx`; `tests/unit/`: `network-pacing.test.ts`, `settings-store.test.ts`
   - New: `changelog.d/choices-stay-saved.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-051: set `titleIsPlaceholder` on every batch row without a loaded title.
   2. M-056: read `pinned` like `order` in both functions of the settings store.
   3. M-057: use the "Balanced" value for each empty custom field, and build the summary from the same function.
   4. M-058: store 320 for "Best quality" with MP3, M4A and Opus, and add 256 to the list.
8. **Alternative approaches considered.** *Hold the batch until all titles are loaded:* one slow site would stop everything. *Show "0s" for empty waiting times:* honest, but less safe for the user's connection.
9. **Security implications.** No new input. Profile values still pass the shared schema before they are stored.
10. **Compatibility implications.** Desktop. Pins that are already lost cannot come back. Existing profiles stay at 192 until they are edited. Users with empty custom fields get slower downloads than today; say so in the changelog.
11. **Regression risks.** Rows with a placeholder title are named by yt-dlp at download time. Check that the late naming keeps the user's pattern.
12. **Acceptance criteria.**
    - [ ] A batch with one failed and one unfinished title check never saves a file under its web address.
    - [ ] Pins survive a restart.
    - [ ] "Custom" without values equals "Balanced", on screen and in yt-dlp's arguments.
    - [ ] MP3 with "Best quality" stores 320, and a stored 256 survives an edit.
13. **Required tests.**
    - `tests/unit/settings-store.test.ts`, `tests/unit/network-pacing.test.ts`, `tests/renderer/download-profile-editor.test.tsx`, and a new batch case in `tests/renderer/probe-orchestrator.test.tsx`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: none in the register; CP-1 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-014.md`. No other document. Changelog: new `changelog.d/choices-stay-saved.fix.md`.

### IMP-015: Four desktop system faults with one-line causes

1. **Task ID & title.** IMP-015, Four desktop system faults with one-line causes. Wave 1 Quick Wins · `Code/Repo` · Lane I · Size M (4 points) · Risk Medium · RC-05, RC-09
2. **Objective.** Updating, reopening, right-to-left layout and Flatpak sound work on every desktop system.
3. **Problem being solved.** Each fault breaks one basic function on one kind of system: a tar.gz copy can overwrite another program, a hidden window does not come back, Explore covers the navigation, and Flatpak videos are silent.
   - M-043 · PLAT-012 · P2: The tar.gz version can overwrite another program's AppImage when it updates
   - M-067 · FUNC-023 · P2: Starting Creelbox again does not bring back a window hidden in the tray
   - M-068 · PLAT-006 · P2: Explore covers the navigation on right-to-left systems
   - M-069 · PLAT-009 · P2: In the Flatpak, videos in Explore have no sound
4. **Evidence supporting the task.** PLAT-006 was reproduced outside the app; the other three are read from the code.
   - Report `06`, PLAT-012, for example `src/main/installChannel.ts:44`: VERIFIED (code); frequency LIKELY
   - Report `05`, FUNC-023, for example `src/main/index.ts:520`: VERIFIED (code); visible effect LIKELY
   - Report `06`, PLAT-006, for example `src/main/services/explore/ExploreViewHost.ts:131`: VERIFIED (reproduced); in the app LIKELY
   - Report `06`, PLAT-009, for example `flatpak/io.github.MFayizE.Creelbox.yml.in:9`: VERIFIED (code); effect LIKELY
   - Checks tied to these entries: VB-015, VB-017, VB-026, VB-028, VB-029, VB-047
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/release.yml`; `flatpak/io.github.MFayizE.Creelbox.yml.in`; `src/main/`: `index.ts`, `installChannel.ts`; `src/main/ipc/registerUpdaterHandlers.ts`; `src/main/linkScheme/linkDelivery.ts`; `src/main/services/ExploreSessionService.ts`; `src/main/services/explore/ExploreViewHost.ts`; `src/renderer/src/components/layout/ConsoleRail.tsx`; `tests/unit/`: `install-channel.test.ts`, `linux-desktop-identity.test.ts`, `window-lifecycle.test.ts`
   - New: `changelog.d/desktop-system-repairs.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-043: report `appimage` only when the running program lies inside `APPDIR`; otherwise remove `APPIMAGE` and report `tarball`.
   2. M-067: use one helper "show, restore, focus" for a second start and for a delivered link.
   3. M-068: add the switch `force-ui-direction=ltr` before the app is ready.
   4. M-069: add `--socket=pulseaudio` to the Flatpak file.
8. **Alternative approaches considered.** *A marker file in the tar.gz:* the same files build the Flatpak. *Calculate the mirrored place of the page:* depends on undocumented behaviour. *A sound permission without recording:* does not exist.
9. **Security implications.** The Flatpak permission also allows recording; the app refuses microphone requests from pages (`src/main/services/ExploreSessionService.ts:90`).
10. **Compatibility implications.** M-043 Linux tar.gz; M-067 all desktops; M-068 Windows and macOS in Hebrew or Arabic; M-069 Flatpak. No data changes.
11. **Regression risks.** Native menus and dialogs also become left-to-right on these systems; look at the macOS window buttons. Test runs without a visible window must stay hidden.
12. **Acceptance criteria.**
    - [ ] With `APPIMAGE` of another program set, the channel is `tarball` and no foreign file is touched.
    - [ ] A second start shows a window that was hidden in the tray.
    - [ ] With Arabic as system language, the page in Explore lies exactly over its placeholder.
    - [ ] The Flatpak file contains the sound permission.
13. **Required tests.**
    - `tests/unit/install-channel.test.ts`, `tests/unit/window-lifecycle.test.ts`, `tests/unit/linux-desktop-identity.test.ts`; an Electron test with `--lang=ar`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: with this task (Phase 4): VB-015, VB-017, VB-026, VB-029; at CP-3 (Phase 6): VB-028, VB-047
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-015.md`. No other document. Changelog: new `changelog.d/desktop-system-repairs.fix.md`.

### IMP-016: Privacy defaults: address, consent and page policy

1. **Task ID & title.** IMP-016, Privacy defaults: address, consent and page policy. Wave 1 Quick Wins · `Code/Repo` · Lane K · Size S (3 points) · Risk Low · RC-04, RC-06
2. **Objective.** No public address reaches a log, nothing is counted without a yes, and the main page allows only what it uses.
3. **Problem being solved.** FFmpeg prints media links that contain the user's public IP address into the log and the diagnostics file. An unset analytics choice counts as consent. The page policy allows an unused third party.
   - M-036 · SEC-008 · P2: The user's public IP address is written to the log and stays in "Save diagnostics"
   - M-195 · SEC-023 · P3: An unset analytics choice counts as consent
   - M-209 · SEC-015 · P3: CSP allows an unused third party; no permission rules on the main window
4. **Evidence supporting the task.** SEC-008: an existing fixture line contains an address in the form that reaches the log.
   - Report `01`, SEC-008, for example `src/main/services/phases/mediaRequest.ts:67`: VERIFIED (code)
   - Report `01`, SEC-023, for example `src/main/index.ts:412`: VERIFIED (code); no harm today
   - Report `01`, SEC-015, for example `src/renderer/index.html:5`: VERIFIED (code)
   - Checks tied to these entries: VB-042
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/heartbeat.md`; `packages/yt-dlp-bridge/tests/command-planner.test.ts`; `src/main/index.ts`; `src/main/services/`: `DiagnosticsFile.ts`, `diagnosticRedaction.ts`, `heartbeat.ts`; `src/main/services/download/progressParser.ts`; `src/main/services/phases/`: `VideoPhase.ts`, `mediaRequest.ts`; `src/renderer/index.html`; `src/renderer/src/components/settings/DownloadSettingsFields.tsx`; `src/shared/constants.ts`; `tests/unit/`: `diagnostic-redaction.test.ts`, `progressParser.test.ts`
   - New: `tests/unit/renderer-csp.test.ts`, `changelog.d/privacy-defaults.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-036: in `logOutputLine`, shorten each address that FFmpeg prints to its host; in the redactor, add `ip` and the path-style names, so old logs are cleaned on export too.
   2. M-195: ask for `=== true` in both places, and show "off" when the value is unset.
   3. M-209: remove `tally.so`, allow local rules only in development, add `base-uri`, `form-action` and `object-src` with `'none'`, and refuse all permissions on the main session.
8. **Alternative approaches considered.** *Lower FFmpeg's log level:* loses the lines that explain slow or failed downloads. *Keep `tally.so` for later feedback:* the form can open in the system browser instead.
9. **Security implications.** Main reason for this task: signed media addresses and the public address of the user leave the log, statistics need a clear "yes", and the page policy allows only what the app uses.
10. **Compatibility implications.** Desktop. Users who never chose are counted as "no" from now on. Mention it in the changelog.
11. **Regression risks.** `style-src 'unsafe-inline'` is probably needed by the interface libraries; leave it. Support loses only the query part of links.
12. **Acceptance criteria.**
    - [ ] Neither the log nor the exported file contains `203.0.113.7` or `sig=` after the fixture run.
    - [ ] With an unset choice, nothing is sent.
    - [ ] The built page allows no host other than `'self'`, `data:` and `https:` images.
13. **Required tests.**
    - `tests/unit/progressParser.test.ts`, `tests/unit/diagnostic-redaction.test.ts`, a new test that reads the policy of the built `index.html`.
    - Commands: `bun run check`; `bun run test`; `bun run build`
    - Runtime and device checks: at CP-1 (Phase 6): VB-042
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-016.md`. `dev-docs/heartbeat.md` (meaning of "unset"). Changelog: new `changelog.d/privacy-defaults.fix.md`.

### IMP-017: Three small Android screen repairs

1. **Task ID & title.** IMP-017, Three small Android screen repairs. Wave 1 Quick Wins · `Code/Repo` · Lane H · Size S (3 points) · Risk Low · RC-13, RC-15
2. **Objective.** The dark confirmation button is readable, closing the search shows all rows, and "remove animations" stops movement.
3. **Problem being solved.** Each fault sits in one place and misleads the user on a screen they use often.
   - M-094 · UIUX-017 · P2: In the dark theme the red confirmation button has text with too little contrast
   - M-294 · UIUX-038 · P3: Closing the search in Downloads leaves the list filtered
   - M-295 · UIUX-050 · P3: With "remove animations" the endless animations run faster instead of stopping
4. **Evidence supporting the task.** UIUX-017 and UIUX-038 are measured; UIUX-050 is `LIKELY`, read from the reduced-motion rule.
   - Report `07`, UIUX-017, for example `apps/android/src/ui/androidPrototype.css:1093`: VERIFIED (measured)
   - Report `07`, UIUX-038, for example `apps/android/src/AndroidApp.tsx:756`: VERIFIED (measured)
   - Report `07`, UIUX-050, for example `apps/android/src/ui/androidPrototype.css:1254`: LIKELY
   - Checks tied to these entries: VB-084
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/src/AndroidApp.tsx`; `apps/android/src/ui/`: `DownloadsScreen.tsx`, `InteractiveSheet.tsx`, `androidPrototype.css`; `apps/android/tests/android-smoke.test.tsx`; `dev-docs/android-design.md`; `src/renderer/src/styles.css`
   - New: `apps/android/tests/style-contract.test.ts`, `changelog.d/android-small-screen-repairs.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-094: use dark text on the red button in the dark theme (`var(--cta-fg)`, 6.6:1).
   2. M-294: clear the text when the search closes; focus the field when it opens.
   3. M-295: add `animation-iteration-count: 1 !important`, and a still sign for "working".
8. **Alternative approaches considered.** *A darker red everywhere:* would break the error text on dark cards. *`animation: none`:* an empty bar without progress would look broken.
9. **Security implications.** No effect: style and one text field. The confirmation button that becomes readable guards a deletion.
10. **Compatibility implications.** Android 8 and later. No data changes.
11. **Regression risks.** Very low. A bar without movement must still say that work is going on.
12. **Acceptance criteria.**
    - [ ] The danger button reaches 4.5:1 in both themes.
    - [ ] After closing the search, all rows are visible.
    - [ ] With animations off, no element moves for longer than one cycle.
13. **Required tests.**
    - New contrast case that reads `androidPrototype.css`, component test for the search in `apps/android/tests/android-smoke.test.tsx`, `postcss` test for the reduced-motion block.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: with this task (Phase 4): VB-084
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-017.md`. `dev-docs/android-design.md` (still sign for "working"). Changelog: new `changelog.d/android-small-screen-repairs.fix.md`.

### IMP-018: Four quick guards in the release and contract workflows

1. **Task ID & title.** IMP-018, Four quick guards in the release and contract workflows. Wave 1 Quick Wins · `Code/Repo` · Lane A · Size M (4 points) · Risk Low · RC-17
2. **Objective.** Outside text never runs as a command, and a release cannot be published incomplete, twice at once or with a used Android number.
3. **Problem being solved.** A version name from another project is pasted into a shell command. Two update files are missing from the list that a release checks. Two runs can touch one release. Beta and final Android versions share one number.
   - M-156 · CICD-013 · P2: The version name of an outside project is run as a command in a job with write access
   - M-314 · PLAT-029 · P3: A release can be published without the files that macOS and AppImage updates need
   - M-315 · CICD-015 · P3: Two release runs can work on the same release at the same time
   - M-316 · CICD-020 · P3: On Android, a test version and the final version have the same internal number
4. **Evidence supporting the task.** Android 1.0.0 is public, so the number may only grow; the proposed formula still gives higher values (register section 2.3).
   - Report `09`, CICD-013, for example `.github/workflows/youtube-url-contract.yml:68`: VERIFIED (code)
   - Report `06`, PLAT-029, for example `.github/workflows/release.yml:603`: VERIFIED (code)
   - Report `09`, CICD-015, for example `.github/workflows/release.yml:310`: VERIFIED (measured)
   - Report `09`, CICD-020, for example `.github/workflows/release.yml:211`: VERIFIED (code)
   - Checks tied to these entries: VB-047
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/`: `deps-vuln-gate.yml`, `e2e-fixtures-nightly.yml`, `installer-smoke.yml`, `pr-policy.yml`, `release.yml`, `startup-nightly.yml`, `windows-ytdlp-probe-soak.yml`, `youtube-url-contract.yml`; `dev-docs/release-pipeline.md`; `tests/scripts/workflow-concurrency.test.ts`; `tests/unit/release-asset-names.test.ts`
   - New: `scripts/androidVersion.ts`, `tests/scripts/android-version.test.ts`
6. **Prerequisites.**
   - Tasks: IMP-005 (same file `release.yml`, after the Gate 0 changes)
   - Decisions:
     - OD-043 (does not hold up), default (a): Not now
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-156: pass outside values through `env:` and stop unless the version matches the date pattern.
   2. M-314: add `latest-mac.yml` and `latest-linux.yml` to the list of required files, with the channel name for test versions.
   3. M-315: add `concurrency: {group: release, cancel-in-progress: false}` to `release.yml`.
   4. M-316: move the Android number into `scripts/androidVersion.ts` with the formula `core * 100 + n`, and 99 for the final version.
8. **Alternative approaches considered.** *Check only the pattern of the version:* enough here, but the general rule "no outside text in commands" is easier to test. *One group per tag:* would let two tags publish to the channels together.
9. **Security implications.** M-156 closes a command injection in a job with write access.
10. **Compatibility implications.** Android updates keep working because the new numbers are higher than those of 1.0.0. Must land before the first test version of 1.0.1.
11. **Regression risks.** A mistake in the number cannot be taken back once an APK is public. Check the formula against 1.0.0 in a test.
12. **Acceptance criteria.**
    - [ ] No `run:` block contains text from a step output, an event or an input.
    - [ ] A release without `latest-mac.yml` or `latest-linux.yml` stops before publishing.
    - [ ] Beta 1 is lower than beta 2, final and the next patch, and each is higher than the number of 1.0.0.
13. **Required tests.**
    - New `tests/scripts/android-version.test.ts`; `tests/unit/release-asset-names.test.ts`; `tests/scripts/workflow-concurrency.test.ts`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: at CP-3 (Phase 6): VB-047
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-018.md`. `dev-docs/release-pipeline.md` (Android number, list of files). No changelog entry.

### IMP-019: Current QuickJS-ng and the seven-day rule for Android packages

1. **Task ID & title.** IMP-019, Current QuickJS-ng and the seven-day rule for Android packages. Wave 1 Quick Wins · `Code/Repo` · Lane B · Size S (2 points) · Risk Low · RC-18
2. **Objective.** Android ships a repaired script engine, and its npm packages follow the same waiting rule as the desktop.
3. **Problem being solved.** QuickJS-ng 0.18.0 misses security repairs that its makers do not announce. The rule in the root `bunfig.toml` does not reach `apps/android`.
   - M-169 · DEBT-005 · P2: QuickJS-ng 0.18.0 in the Android app misses security repairs, and its makers will not announce them
   - M-170 · DEBT-009 · P2: The seven-day waiting rule does not apply to the Android packages
4. **Evidence supporting the task.** The new version 0.19.0 passes the seven-day rule on 2026-12-30.
   - Report `10`, DEBT-005, for example `apps/android/scripts/fetch-quickjs.ts:5`: VERIFIED (code); part POSSIBLE
   - Report `10`, DEBT-009, for example `bunfig.toml:5`: VERIFIED (measured)
   - Checks tied to these entries: VB-074
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `bun.lock`, `bunfig.toml`, `package.json`; `.github/workflows/`: `android-ci.yml`, `release.yml`; `apps/android/bun.lock`; `apps/android/scripts/fetch-quickjs.ts`; `dev-docs/dependabot-triage.md`
   - New: `apps/android/bunfig.toml`, `tests/scripts/bunfig-coverage.test.ts`, `changelog.d/android-script-engine-update.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions:
     - OD-006 (waits), default (a): Yes, with a written reason; only needed for QuickJS-ng before 2026-12-30
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-170: copy the `[install]` part to a new `apps/android/bunfig.toml` (Ruling 5: no workspace).
   2. M-169: from 2026-12-30, set 0.19.0 with new hashes for both processor types in `apps/android/scripts/fetch-quickjs.ts`.
8. **Alternative approaches considered.** *Make `apps/android` a workspace:* withdrawn by Ruling 5. *Wait for 0.19.1:* avoids early faults, but leaves known holes open. *Run the scripts in the WebView:* a larger change.
9. **Security implications.** The engine runs downloaded scripts, so its repairs matter. Hashes stay pinned.
10. **Compatibility implications.** Android, `arm64-v8a` and `x86_64`. Part of v1.0.1 if the tag comes after 2026-12-30.
11. **Regression risks.** A changed engine can break YouTube downloads for everybody on Android. One real YouTube download on a phone is required before merging.
12. **Acceptance criteria.**
    - [ ] The APK contains `libqjs.so` 0.19.0 for both processor types.
    - [ ] Each folder with a `bun.lock` has a `bunfig.toml` with the same waiting time.
13. **Required tests.**
    - New `tests/scripts/bunfig-coverage.test.ts`. Device: one YouTube download, time compared with before (VB-074).
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`; `bun run check`; `bun run test`
    - Runtime and device checks: at CP-1 (Phase 6): VB-074
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-019.md`. `dev-docs/dependabot-triage.md` (which folders follow the rule). Changelog: new `changelog.d/android-script-engine-update.fix.md`.

### IMP-020: Documents of the fork match the fork

1. **Task ID & title.** IMP-020, Documents of the fork match the fork. Wave 1 Quick Wins · `Hybrid (Repo + Owner Action)` · Lane A · Size S (2 points) · Risk Low · RC-18, RC-20
2. **Objective.** Release, dependency and fork documents describe what exists today, and the project's FFmpeg downloads offer source and licence.
3. **Problem being solved.** Documents still name WinGet, npm and four workflows that do not exist. The two FFmpeg releases of the fork hold program files only.
   - M-326 · DEBT-014 · P3: The project's own FFmpeg downloads offer no source code or licence text; both exist only at the original project
   - M-340 · CICD-025, DEBT-018 · P3: Release, dependency and fork documents describe an earlier state (WinGet, npm, four workflows that do not exist)
4. **Evidence supporting the task.** The wrong lines are listed one by one in section 7.4 of report `09` and in DEBT-018 of report `10`.
   - Report `10`, DEBT-014, for example `dev-docs/ffmpeg-packages.md:217`: VERIFIED (measured)
   - Report `09`, CICD-025, for example `dev-docs/ci-cd-strategy.md:23`; Report `10`, DEBT-018, for example `FORK_SETUP.md:9`: VERIFIED (code)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `AGENTS.md`, `CONTRIBUTING.md`, `FORK_SETUP.md`, `PRODUCT.md`, `THIRD_PARTY_NOTICES.txt`, `package.json`, `vite.config.ts`; `.github/dependabot.yml`; `.github/workflows/`: `release.yml`, `startup-nightly.yml`; `dev-docs/`: `ci-cd-strategy.md`, `ffmpeg-packages.md`, `release-pipeline.md`, `runtime-binaries.md`; `src/shared/runtimeBinaryManifest.ts`; `tests/unit/internal-docs.test.ts`
   - New: `tests/scripts/workflow-docs.test.ts`
6. **Prerequisites.**
   - Tasks: IMP-004 (M-326 needs M-167)
   - Decisions:
     - OD-005 (waits), default (a): The fork, with source and licence text beside the files
     - OD-010 (waits), default (a): No: remove code, token name and texts
     - OD-047 (does not hold up), default (a): Strike the passage; order the search now
   - Owner or outside: OA-05, OA-22 (section 3.1)
7. **Proposed approach.**
   1. M-340: correct all listed lines in one change; keep the list of workflows only in `dev-docs/ci-cd-strategy.md`; turn `FORK_SETUP.md` into a short list of open points.
   2. M-326: the owner copies the source, recipe and licence files into both existing FFmpeg releases, as IMP-004 does for 9.0.3.
8. **Alternative approaches considered.** *Create the workflow list from the files:* the column "Purpose" must be written by a person. *Delete `FORK_SETUP.md`:* loses the starting commit; IMP-005 moves that into the notices first.
9. **Security implications.** None. Correct documents prevent mistakes in a release.
10. **Compatibility implications.** Documents, comments and texts only. No change for installed copies on any system.
11. **Regression risks.** None for the app. Do not remove a WinGet passage before OD-010 is answered.
12. **Acceptance criteria.**
    - [ ] Each workflow file appears once in the table, and each workflow named in a document exists.
    - [ ] Both FFmpeg releases offer source, recipe and licence text.
    - [ ] No document names WinGet or npm publishing as active.
13. **Required tests.**
    - New `tests/scripts/workflow-docs.test.ts`; new cases in `tests/unit/internal-docs.test.ts` for sentences that must not return.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: none in the register; CP-1 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-020.md`. `dev-docs/ci-cd-strategy.md`, `dev-docs/release-pipeline.md`, `dev-docs/ffmpeg-packages.md`, `FORK_SETUP.md`, `AGENTS.md`, `CONTRIBUTING.md`, `PRODUCT.md`. No changelog entry.

---

## 6. Detailed Implementation Task Specifications — Wave 2 (Core Reliability & Security) & Wave 3 (Android & Cross-Platform)

**Wave 2 Core Reliability & Security** (17 tasks)

### IMP-021: Move off two Electron APIs that Electron 46 and 47 remove

1. **Task ID & title.** IMP-021, Move off two Electron APIs that Electron 46 and 47 remove. Wave 2 Core Reliability & Security · `Code/Repo` · Lane B · Size S (1 points) · Risk Low · RC-18
2. **Objective.** The app compiles and runs on Electron 46 without the two removed calls, long before the upgrade is needed.
3. **Problem being solved.** Stored secrets use the old immediate encryption calls, and the preload log listener uses the old list of arguments. Electron 46 is planned for 2027-01-05.
   - M-171 · MOD-002 · P2: Two Electron APIs in use are removed in Electron 46 and 47
4. **Evidence supporting the task.** MOD-002, checked against Electron's published list of removed functions. Old and new calls exist side by side in Electron 45.
   - Report `04`, MOD-002, for example `src/main/control/clients/secretCipher.ts:23`: VERIFIED (code)
   - Checks tied to these entries: VB-031
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `src/main/preloadDiagnostics.ts`; `src/main/control/clients/secretCipher.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Tasks: IMP-003 (M-171 needs M-164)
   - Decisions:
     - OD-038 (does not hold up), default: Set a date now; without one, (a)
   - Owner or outside: OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-171, commit 1: use `isAsyncEncryptionAvailable`, `encryptStringAsync` and `decryptStringAsync`, and let every caller in `src/main/control/clients` wait for the result.
   2. M-171, commit 2: read `level`, `message`, `lineNumber` and `sourceId` from the event; `level` is now a word.
   3. M-171, commit 3: add a text check, so that the old names cannot return.
8. **Alternative approaches considered.** *Change together with the upgrade to 46:* mixes two risks in one change and puts it under time pressure. *Remove the agent control first (OD-038):* would delete one of the two places, but the decision is open.
9. **Security implications.** Encryption stays the same; the new call reads data written by the old one. On Linux, check whether the test for an insecure key store still works (VB-031).
10. **Compatibility implications.** Desktop. Stored secrets survive. No visible change and no release note.
11. **Regression risks.** A caller that does not wait stores a promise instead of a text. The type check finds most of these places, a test must cover the rest.
12. **Acceptance criteria.**
    - [ ] No source file contains the old method names or a listener with five parameters.
    - [ ] A secret written by the old method is read by the new one.
    - [ ] Startup warnings of the page still reach the log with the right level.
    - [ ] The type check passes against Electron 46 beta definitions in a throwaway copy.
13. **Required tests.**
    - Extend the tests of `src/main/control/clients` with a stored old secret; new case for `src/main/preloadDiagnostics.ts`. By hand: VB-031 on Linux without a keyring.
    - Commands: `bun run check`; `bun run test`; `bun run control:check`
    - Runtime and device checks: with this task (Phase 4): VB-031
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-021.md`. No other document. Name the later upgrade to Electron 46 in the task report. No changelog entry.

### IMP-022: One rule for partial downloads on the desktop

1. **Task ID & title.** IMP-022, One rule for partial downloads on the desktop. Wave 2 Core Reliability & Security · `Code/Repo` · Lane C · Size L (12 points) · Risk High · RC-01, RC-16
2. **Objective.** Data that was already downloaded is kept as long as the row can continue, and removed when the user removes the row.
3. **Problem being solved.** Three places decide on their own about the partial folder. A retry that fails early deletes it, a crash forgets it, and a removed row leaves it behind.
   - M-010 · FUNC-001 · P1: A resume or retry that fails early deletes everything already downloaded
   - M-018 · PERF-001 · P2: After a crash, running downloads start again from zero
   - M-021 · FUNC-013 · P2: Cancelling or removing a paused download after a restart leaves its partial file on disk
   - M-130 · TEST-005 · P2: No test lets the queue file fail to save or load
   - M-131 · TEST-006 · P2: No test ends the app the hard way
   - M-132 · TEST-007 · P2: The tests cannot tell "continued" from "downloaded again"
4. **Evidence supporting the task.** FUNC-001 was reproduced on four routes with the real services. ADR 0001 already names the failures that can continue.
   - Report `05`, FUNC-001, for example `src/main/services/DownloadService.ts:221`: VERIFIED (reproduced)
   - Report `03`, PERF-001, for example `src/shared/queueTransition.ts:61`: VERIFIED (reproduced)
   - Report `05`, FUNC-013, for example `src/main/services/download/QueueResumeLifecycle.ts:89`: VERIFIED (reproduced)
   - Report `08`, TEST-005, for example `src/main/services/QueueService.ts:782`: VERIFIED (measured)
   - Report `08`, TEST-006, for example `tests/e2e/fixtureProductE2E.ts:237`: VERIFIED (code)
   - Report `08`, TEST-007, for example `tests/e2e/fixture-resilience.spec.ts:300`: VERIFIED (code)
   - Checks tied to these entries: VB-032, VB-035
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `PRODUCT.md`; `dev-docs/fixture-e2e.md`; `docs/adr/0001-two-state-pause-and-partial-file-resume.md`; `src/main/services/`: `DownloadService.ts`, `QueueService.ts`, `YtDlp.ts`; `src/main/services/download/`: `QueueResumeLifecycle.ts`, `cleanup.ts`, `jobTempDir.ts`, `queueArtifactCleanup.ts`, `queueSuspendForExit.ts`, `startupTempSweep.ts`; `src/main/stores/QueueStore.ts`; `src/main/utils/diskSpace.ts`; `src/shared/queueTransition.ts`; `tests/e2e/`: `fixture-queue-controls.spec.ts`, `fixture-resilience.spec.ts`, `fixtureHarness.ts`, `fixtureProductE2E.ts`; `tests/integration/`: `queue-lifecycle.test.ts`, `queue-pause-resume.test.ts`; `tests/unit/`: `download-service-disk-full.test.ts`, `queue-service-events.test.ts`, `queue-service-exit.test.ts`, `quit-gate.test.ts`
   - New: `tests/helpers/fakeQueueStore.ts`, `changelog.d/keep-partial-downloads.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-007 (M-010 needs M-006; M-130 needs M-006)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-132, commit 1: record the real answer and start position of each request in the end-to-end tests, and expect a position above zero after a resume.
   2. M-130, commit 2: add one shared fake queue store with the real schema that can be told to fail, and test failed saves and loads.
   3. M-010, commit 3: keep a folder that a job was given for every failure that ADR 0001 calls resumable; subtract the bytes already there in the space check; let `resume()` wait for the site pause. Change the red test here.
   4. M-021, commit 4: clean `item.tempDir ?? item.resumeContext?.tempDir` on cancel, remove and cancel all.
   5. M-018, commit 5: write the folder into the row as soon as it exists, and keep it when a running row goes back to waiting.
   6. M-131, commit 6: end the app by force in a test, start it again, and expect all rows, no left-over process and a request that continues.
8. **Alternative approaches considered.** *Read yt-dlp's line "Resuming download at byte":* repairs one of four routes. *Calculate the folder from the job number:* works, but ties two parts together. *Clean up only at start:* does not reach folders that no row names.
9. **Security implications.** The check that a folder lies inside the output folder stays before every deletion.
10. **Compatibility implications.** Desktop on all systems. Old rows without a folder keep working. More partial data stays on disk until the row is removed; say so in the changelog.
11. **Regression risks.** **Expected red:** `tests/unit/download-service-disk-full.test.ts:122` asserts that the folder is deleted; change it in the commit for M-010. Watch that failures which cannot continue still delete the folder, and that a kept damaged file does not block a row for ever.
12. **Acceptance criteria.**
    - [ ] The four routes of FUNC-001 keep the partial file.
    - [ ] After a kill at 50 % of a 500 MB file, less than 5 % is loaded a second time.
    - [ ] Cancel, remove and cancel all leave no partial folder, also after a restart.
    - [ ] Undoing the fix of M-006 on a branch turns at least one new test red.
13. **Required tests.**
    - `tests/unit/download-service-disk-full.test.ts`, `tests/unit/queue-service-events.test.ts`, `tests/unit/queue-service-exit.test.ts`, `tests/e2e/fixture-resilience.spec.ts`, `tests/e2e/fixture-queue-controls.spec.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-032, VB-035
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-022.md`. `docs/adr/0001-two-state-pause-and-partial-file-resume.md` (who owns the folder), `dev-docs/fixture-e2e.md`. Changelog: new `changelog.d/keep-partial-downloads.fix.md`.

### IMP-023: Honest results: no false "Done", no changed older file, the picks the user made

1. **Task ID & title.** IMP-023, Honest results: no false "Done", no changed older file, the picks the user made. Wave 2 Core Reliability & Security · `Code/Repo` · Lane D · Size M (9 points) · Risk Medium · RC-01, RC-03
2. **Objective.** A finished row means that the right file exists, and an older file is never changed.
3. **Problem being solved.** A download without sound can strip an older file, SponsorBlock can hide a failed download, a second quality says "Done" without loading anything, and a retry can keep a poor automatic pick.
   - M-012 · FUNC-004 · P1: A "video without sound" download removes the sound from a file the user already has
   - M-013 · FUNC-003 · P1: With SponsorBlock on, a failed download can be shown as "Done" with no file
   - M-032 · FUNC-005 · P2: Retry after a limited link check keeps the poor automatic pick, or saves the video without sound
   - M-033 · FUNC-009 · P2: On Windows, list items without a title lose the user's file name pattern and show a false "folder too deep" warning
   - M-034 · FUNC-011 · P2: Downloading the same video again in another quality says "Done" but downloads nothing
4. **Evidence supporting the task.** All five were reproduced with the app's own code (report `05`).
   - Report `05`, FUNC-004, for example `src/main/services/download/progressParser.ts:175`: VERIFIED (reproduced)
   - Report `05`, FUNC-003, for example `src/main/services/phases/VideoPhase.ts:50`: VERIFIED (reproduced)
   - Report `05`, FUNC-005, for example `src/renderer/src/store/wizard/probeResultProjection.ts:122`: VERIFIED (reproduced)
   - Report `05`, FUNC-009, for example `src/shared/nameBudget.ts:74`: VERIFIED (reproduced)
   - Report `05`, FUNC-011, for example `src/shared/filenameTemplate.ts:23`: VERIFIED (reproduced)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `docs/adr/0004-filename-budget-per-platform-and-resolved-at-bind-time.md`; `packages/yt-dlp-bridge/src/workflow.ts`; `src/main/services/audioStrip.ts`; `src/main/services/download/progressParser.ts`; `src/main/services/phases/`: `DropAudioPhase.ts`, `VideoPhase.ts`, `index.ts`; `src/renderer/src/components/queue/useQueueManagerColumns.tsx`; `src/renderer/src/store/wizard/probeResultProjection.ts`; `src/shared/`: `filenameTemplate.ts`, `nameBudget.ts`, `outputTemplates.ts`; `src/shared/i18n/locales/en.json`; `tests/renderer/wizard-retry-keeps-edits.test.tsx`; `tests/unit/`: `drop-audio-phase.test.ts`, `filename-template.test.ts`, `name-budget.test.ts`, `video-phase-quality-limit.test.ts`, `video-phase.test.ts`
   - New: `changelog.d/honest-download-results.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-014 (M-033 and M-051 write the same title marks); IMP-022 (same phase and download files)
   - Decisions:
     - OD-014 (waits), default (a): Skip with a notice and “save under another name”
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-012, commit 1: record on the job that the file was already there, and skip every phase that changes a file in place. A resumed job must still treat its own file as its own.
   2. M-013, commit 2: go on after a SponsorBlock error only when a final media file is known and exists.
   3. M-034, commit 3: carry `alreadyDownloaded` to the finished row and show a notice with "save under another name" (OD-014).
   4. M-032, commit 4: after a retry, replace automatic picks by the profile's pick from the new check, and keep the user's own picks.
   5. M-033, commit 5: count the reserve for open titles in the unit of the system, so that the file name pattern survives.
8. **Alternative approaches considered.** *Overwrite by default:* destroys files without asking. *Add the quality to every file name:* changes how playlist folders are matched. *One more try without SponsorBlock:* another start on a site that may be limiting requests.
9. **Security implications.** None directly. M-012 protects files of the user.
10. **Compatibility implications.** Desktop. M-033 mainly concerns Windows. File names of finished downloads do not change. Changelog for the notice and the sound fix.
11. **Regression risks.** The notice needs new text; add it in English only (ADR 0017). The check for a final file must accept a file that was already there.
12. **Acceptance criteria.**
    - [ ] A "video without sound" job never touches a media file that existed before it started.
    - [ ] A SponsorBlock error plus a network error ends as a failed row of kind `network`.
    - [ ] A second download of the same video shows the notice and offers another name.
    - [ ] On Windows, macOS and Linux, an untitled row in a 28-character folder keeps the user's pattern.
13. **Required tests.**
    - `tests/unit/drop-audio-phase.test.ts`, `tests/unit/video-phase.test.ts`, `tests/unit/video-phase-quality-limit.test.ts`, `tests/renderer/wizard-retry-keeps-edits.test.tsx`, `tests/unit/filename-template.test.ts`, `tests/unit/name-budget.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`; `bun run check:filename-parity`
    - Runtime and device checks: none in the register; CP-2 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-023.md`. `docs/adr/0004-filename-budget-per-platform-and-resolved-at-bind-time.md` (unit of the reserve). Changelog: new `changelog.d/honest-download-results.fix.md`.

### IMP-024: Queue commands that ask, undo and report

1. **Task ID & title.** IMP-024, Queue commands that ask, undo and report. Wave 2 Core Reliability & Security · `Code/Repo` · Lane C · Size L (10 points) · Risk Medium · RC-01, RC-02
2. **Objective.** No click removes more than its text says, and every refused command is explained.
3. **Problem being solved.** "Clear completed" also removes failed rows, "Cancel all" runs without a question, refused commands are dropped without a word, and four narrow races can hit the wrong row.
   - M-023 · UIUX-006 · P2: "Clear completed" also deletes failed and cancelled downloads, and "Cancel all" runs without a question
   - M-026 · ARCH-011 · P2: The interface discards refused commands, and one Retry button does nothing
   - M-184 · ARCH-019 · P3: Four narrow races: stale row numbers in "Clear finished", token page, profile edits, first snapshot
   - M-187 · FUNC-044 · P3: Retrying an old failed row skips the "already in the queue" rule
4. **Evidence supporting the task.** Read from `QueueService.ts` and `queueSlice.ts`. The preview's stand-in approves the wrong rule; M-151 corrects it later.
   - Report `07`, UIUX-006, for example `src/main/services/QueueService.ts:485`: VERIFIED (code)
   - Report `02`, ARCH-011, for example `src/renderer/src/store/queueSlice.ts:129`: VERIFIED (code)
   - Report `02`, ARCH-019, for example `src/main/services/QueueService.ts:485`: VERIFIED (code); parts LIKELY or POSSIBLE
   - Report `05`, FUNC-044, for example `src/main/services/QueueService.ts:215`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-043
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`; `src/main/ipc/fileHandlers.ts`; `src/main/services/`: `ExploreSessionService.ts`, `QueueService.ts`; `src/main/token/providers/HiddenWindowTokenProvider.ts`; `src/renderer/src/components/queue/`: `QueueManagerTab.tsx`, `QueueManagerToolbar.tsx`; `src/renderer/src/components/wizard/`: `DeckPullsTray.tsx`, `StepError.tsx`; `src/renderer/src/store/`: `queueProjection.ts`, `queueSlice.ts`, `systemSlice.ts`; `src/renderer/src/store/wizard/probeOrchestrator.ts`; `src/shared/queueActions.ts`; `src/shared/i18n/locales/en.json`; `tests/renderer/queue-top-actions.test.tsx`; `tests/unit/queue-service-events.test.ts`
   - New: `changelog.d/queue-clear-and-cancel.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-022 (M-023 needs M-021)
   - Decisions:
     - OD-015 (waits), default (a): Clear only finished rows; Undo for removing; a question for “Cancel all” and for unsaved edits
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-026, commit 1: add one helper that runs a command and shows its error through `notify`; let Retry after a failed submission return to the confirm step.
   2. M-184, commit 2: stop retries before a clean-up, use `pageLoadFailure` in the token page, build profile changes inside the queued write, and skip ids that already exist.
   3. M-187, commit 3: refuse a retry when a live row with the same link exists, with the message that `add` uses.
   4. M-023, commit 4: "Clear completed" removes `done` rows only; add "Clear failed and cancelled"; ask before "Cancel all"; give "Remove" and "Clear" an Undo that delays the deletion of partial data.
8. **Alternative approaches considered.** *Change only the text of the button:* honest, but the loss stays one click away. *A question before every action:* slows down harmless cases. *Handle errors in each component:* will be forgotten again.
9. **Security implications.** No new right. Error texts that now reach the screen must pass the existing redactor, because yt-dlp prints full addresses.
10. **Compatibility implications.** Desktop. The meaning of "Clear completed" changes; name it in the changelog. New texts in English only (ADR 0017).
11. **Regression risks.** Undo delays the clean-up that IMP-022 put in order. If the app ends during the delay, the next start must finish the deletion.
12. **Acceptance criteria.**
    - [ ] "Clear completed" keeps failed and cancelled rows.
    - [ ] "Cancel all" with one running row opens a question, and nothing is cancelled before the answer.
    - [ ] Undo brings back the row with its partial data and its place.
    - [ ] A lint rule reports a result of `window.appApi` that nobody reads.
13. **Required tests.**
    - `tests/unit/queue-service-events.test.ts`, `tests/renderer/queue-top-actions.test.tsx`, one test per race with a controlled delay.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`; `bun run test:e2e:fixtures`
    - Runtime and device checks: at CP-3 (Phase 6): VB-043
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-024.md`. `DESIGN.md` only if the pattern "Undo or question" is not described there yet. Changelog: new `changelog.d/queue-clear-and-cancel.fix.md`.

### IMP-025: Android keeps partial data and checks space before it starts

1. **Task ID & title.** IMP-025, Android keeps partial data and checks space before it starts. Wave 2 Core Reliability & Security · `Code/Repo` · Lane G · Size M (7 points) · Risk High · RC-01
2. **Objective.** A broken connection on Android costs seconds and not the whole file, and a full phone is noticed before the download.
3. **Problem being solved.** A failed run deletes its working folder. A lost connection can count as an error. HD downloads need three times their size while saving, and nothing checks the space first.
   - M-011 · FUNC-002 · P1: A failed download loses its partial file, and a lost connection can count as a failure
   - M-020 · PERF-007 · P2: HD downloads need three times their size when saving
   - M-022 · FUNC-029 · P2: Android: free space is not checked before a download
4. **Evidence supporting the task.** PERF-007 corrected the number to three times the size (Ruling 9). The order of the network events on real phones is `NOT VERIFIED` (VB-051).
   - Report `05`, FUNC-002, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:427`: VERIFIED (reproduced); on a phone NOT VERIFIED
   - Report `03`, PERF-007, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:446`: VERIFIED (code)
   - Report `05`, FUNC-029, for example `dev-docs/android-plan.md:181`: VERIFIED (code)
   - Checks tied to these entries: VB-051, VB-053
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `PRODUCT.md`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt`; `apps/android/android/app/src/main/python/creelbox_engine.py`; `apps/android/android/app/src/test/java/com/creelbox/app/DownloadSessionTest.kt`; `apps/android/src/bridge/installAndroidBridge.ts`; `apps/android/src/ui/DownloadsScreen.tsx`; `apps/android/tests/`: `error-guidance.test.tsx`, `queue-runs.test.tsx`; `dev-docs/`: `android-design.md`, `android-plan.md`; `docs/adr/0001-two-state-pause-and-partial-file-resume.md`; `src/main/services/phases/PreflightPhase.ts`
   - New: `apps/android/android/app/src/test/java/com/creelbox/app/FreeSpaceTest.kt`, `changelog.d/android-keep-partial-downloads.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-008 (same bridge and row storage); IMP-011 (the engine check protects this change)
   - Decisions: none
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-011, commit 1: keep the working folder for the failures that ADR 0001 names; treat a network failure as a hold when the phone is offline or has just lost its connection; add a growing pause between tries; clear the folder when the row is removed.
   2. M-020, commit 2: delete the two parts as soon as joining has succeeded, which lowers the need to twice the size.
   3. M-022, commit 3: before the start and before saving, compare the expected size with the free space of both places; without a known size, require a fixed minimum.
8. **Alternative approaches considered.** *More tries only:* delays the problem. *Join directly into the target file:* needs less space, but not every chosen folder allows it. *Move instead of copy:* Android's folder access does not allow it for all targets.
9. **Security implications.** Kept folders stay inside the app's private storage.
10. **Compatibility implications.** Android 8 and later. No stored format changes. Some folder providers do not report free space; then only the private storage is checked.
11. **Regression risks.** Continuing is safe only for the same link, item and tracks; the engine already compares them. If joining fails, the parts are still needed for the second attempt, so delete them only after success.
12. **Acceptance criteria.**
    - [ ] Flight mode in the middle of 500 MB: the row waits, goes on by itself, and less than 5 % is loaded twice.
    - [ ] The highest use of space for a 500 MB video is about 1 GB, before about 1.5 GB.
    - [ ] A phone without enough space shows a message before any data is loaded.
13. **Required tests.**
    - `apps/android/tests/queue-runs.test.tsx`, `apps/android/tests/error-guidance.test.tsx`, `DownloadSessionTest.kt`, a new Kotlin test for the space comparison.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 4): VB-051, VB-053
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-025.md`. `dev-docs/android-design.md` (hold instead of error), `docs/adr/0001-two-state-pause-and-partial-file-resume.md` (valid on Android too). Changelog: new `changelog.d/android-keep-partial-downloads.fix.md`.

### IMP-026: Joined queue saving that never blocks the window

1. **Task ID & title.** IMP-026, Joined queue saving that never blocks the window. Wave 2 Core Reliability & Security · `Code/Repo` · Lane C · Size M (4 points) · Risk High · RC-01
2. **Objective.** Saving the queue costs little with 500 rows, and a locked file no longer freezes the app.
3. **Problem being solved.** Each small change rewrites the whole queue file in the main process. When another program holds the file, each save blocks the app for a second.
   - M-019 · PERF-002 · P2: The whole queue file is rewritten on every change
   - M-182 · PERF-011 · P3: A locked queue file freezes the app for a second per save
4. **Evidence supporting the task.** PERF-002 measured about 24 seconds of blocked time for 500 loaded titles.
   - Report `03`, PERF-002, for example `src/main/services/QueueService.ts:632`: VERIFIED (measured)
   - Report `03`, PERF-011, for example `src/main/services/QueueService.ts:782`: VERIFIED (measured); frequency POSSIBLE
   - Checks tied to these entries: VB-044, VB-068
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `docs/adr/0001-two-state-pause-and-partial-file-resume.md`; `src/main/services/QueueService.ts`; `src/main/services/download/queueTitleBackfill.ts`; `src/main/stores/QueueStore.ts`; `tests/unit/`: `queue-service-exit.test.ts`, `queue-store.test.ts`, `quit-gate.test.ts`
   - New: `changelog.d/faster-queue-saving.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-007 (M-019 needs M-006); IMP-022 (M-019 needs M-130); IMP-024 (Ruling 2, step 4 before step 6)
   - Decisions:
     - OD-017 (waits), default (a): 500 rows, joined saving, no history file
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-019, commit 1: mark the queue as changed and write once after a short wait (250 ms, at most 1 second); write at once for added, removed, finished and paused rows and on quit.
   2. M-019, commit 2: replace the immediate write by the project's own pattern "temporary file, then rename".
   3. M-182, commit 3: run saves one after another without blocking, with short waits while the file is locked and one more attempt later.
8. **Alternative approaches considered.** *Check only the changed row:* saves about a fifth of the time, not the disk part. *A database or one file per row:* scales best, but needs a migration and a new package; not needed for 500 rows (OD-017). *A shorter time limit:* loses more saves.
9. **Security implications.** The temporary file gets the same access rights as the queue file.
10. **Compatibility implications.** Desktop on all systems. The file format stays the same. A crash loses at most the last second of stage changes, never a row.
11. **Regression risks.** This is the last step of Ruling 2: a new way of saving must not bring back the fault of M-006. Two saves must not overtake each other. Quitting must wait for the last write.
12. **Acceptance criteria.**
    - [ ] One merged download causes at most 5 saves; 100 loaded titles at most 10.
    - [ ] Total blocked time for 500 loaded titles is below 500 ms.
    - [ ] With a locked file, the window reacts within 50 ms, and the newest state is on disk within two seconds after the lock ends.
    - [ ] All tests of IMP-007 and IMP-022 pass unchanged.
13. **Required tests.**
    - `tests/unit/queue-store.test.ts`, `tests/unit/quit-gate.test.ts`, `tests/unit/queue-service-exit.test.ts` with a counting store.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-044; at CP-2 (Phase 6): VB-068
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-026.md`. New ADR or an addition to ADR 0001: which changes are written at once. Changelog: new `changelog.d/faster-queue-saving.fix.md`.

### IMP-027: The queue survives a lost connection

1. **Task ID & title.** IMP-027, The queue survives a lost connection. Wave 2 Core Reliability & Security · `Code/Repo` · Lane C · Size M (7 points) · Risk Medium · RC-02
2. **Objective.** A dead line pauses the queue and does not empty it into errors; a silent server cannot hold it for ever.
3. **Problem being solved.** Without a connection, the queue starts row after row and marks each as failed. FFmpeg can wait for ever on a dead line. Four paused rows stop the whole queue without a reason on screen.
   - M-027 · PERF-004 · P2: A lost connection turns the rest of the queue into errors
   - M-028 · PERF-006 · P2: A dead connection can hold the queue for ever when FFmpeg downloads
   - M-029 · FUNC-012 · P2: Four downloads paused one by one stop the whole queue without an explanation
4. **Evidence supporting the task.** PERF-004 was reproduced with 50 rows and a fake dead connection; the endless wait of PERF-006 is `LIKELY`.
   - Report `03`, PERF-004, for example `src/shared/constants.ts:112`: VERIFIED (reproduced); pace NOT VERIFIED
   - Report `03`, PERF-006, for example `src/main/services/YtDlp.ts:734`: VERIFIED (code); endless wait LIKELY
   - Report `05`, FUNC-012, for example `src/main/services/QueueService.ts:682`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-032, VB-033, VB-034
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/download-workflows.md`; `packages/yt-dlp-bridge/src/workflow.ts`; `src/main/index.ts`; `src/main/services/`: `DownloadService.ts`, `QueueService.ts`, `YtDlp.ts`; `src/renderer/src/components/queue/QueueManagerTab.tsx`; `src/shared/`: `autoRetry.ts`, `constants.ts`; `tests/e2e/fixture-resilience.spec.ts`; `tests/unit/queue-service-scheduler.test.ts`
   - New: `changelog.d/queue-waits-for-connection.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-013 (M-027 needs M-024); IMP-026 (same file `QueueService.ts`, after the new saving)
   - Decisions:
     - OD-020 (waits), default: Keep today’s behaviour until the live test in section 9 has run, then (a)
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-027, commit 1: after network errors on two rows in a row, start nothing new, show "waiting for the connection", and try one row again after 30 seconds, then with longer pauses up to five minutes.
   2. M-028, commit 2: stop a run as a network error when for five minutes no line arrives and no file in its folder grows. Keep today's Pause for live streams until VB-034 has run (OD-020).
   3. M-029, commit 3: do not count paused rows as running, and check the limit when one row is resumed.
8. **Alternative approaches considered.** *`net.isOnline()` alone:* says "online" when the router works and the line behind it is dead. *FFmpeg's own time limit:* does not cover other causes. *Only a notice about the four paused rows:* smaller, but the queue still stands still.
9. **Security implications.** Fewer blind retries also mean fewer requests with cookies to a site that refuses them. The app adds no address of its own to test the connection.
10. **Compatibility implications.** Desktop on all systems. No stored format changes.
11. **Regression risks.** One dead site must not stop the others: the two failures must come from different sites, or a check must confirm them. Joining a very large file can be silent; the check of the growing file covers that.
12. **Acceptance criteria.**
    - [ ] In the test with 50 rows, at most 2 fail, and all others start after the connection returns.
    - [ ] A server that stops sending ends the row within six minutes, and the next row starts.
    - [ ] With four paused rows, the fifth starts.
13. **Required tests.**
    - `tests/unit/queue-service-scheduler.test.ts`, a new case with a silent local server in `tests/e2e/fixture-resilience.spec.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-032, VB-033, VB-034
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-027.md`. `dev-docs/download-workflows.md` (waiting for the connection). Changelog: new `changelog.d/queue-waits-for-connection.fix.md`.

### IMP-028: Link checks that end, wait visibly and never pull the user back

1. **Task ID & title.** IMP-028, Link checks that end, wait visibly and never pull the user back. Wave 2 Core Reliability & Security · `Code/Repo` · Lane D · Size L (11 points) · Risk Medium · RC-02, RC-03, RC-07
2. **Objective.** Each link check ends within its limit, each long wait names its reason, and a late answer never changes the screen.
3. **Problem being solved.** One hanging YouTube page blocks all checks until a restart. Signed-in downloads wait up to ten minutes without a word. A late answer throws the user back into the wizard.
   - M-030 · FUNC-014 · P2: A YouTube token page that never finishes loading blocks all background link checks until a restart
   - M-031 · FUNC-019 · P2: Signed-in downloads can wait about ten minutes without a reason on screen
   - M-052 · ARCH-009 · P2: A late link check pulls the user back into the wizard
   - M-185 · PERF-012 · P3: A signed-in link check waits inside its slot and then reports a false time-out
   - M-186 · PERF-013 · P3: The title search throws a complete link check away
   - M-188 · FUNC-046 · P3: Turning Explore cookies off does not wake rows that wait for the signed-in allowance
   - M-192 · FUNC-045 · P3: A country block set by a rights holder, a private video and an upcoming premiere are not recognised
4. **Evidence supporting the task.** FUNC-014 and FUNC-019 were reproduced. PERF-013: each video is asked for twice where once is enough.
   - Report `05`, FUNC-014, for example `src/main/services/YtDlp.ts:294`: VERIFIED (reproduced); frequency LIKELY
   - Report `05`, FUNC-019, for example `src/main/services/LaunchGate.ts:188`: VERIFIED (reproduced)
   - Report `02`, ARCH-009, for example `src/renderer/src/store/wizard/probeOrchestrator.ts:74`: VERIFIED (code)
   - Report `03`, PERF-012, for example `src/main/services/SignedInPacer.ts:7`: VERIFIED (code)
   - Report `03`, PERF-013, for example `src/main/services/download/titleBackfillProbe.ts:19`: VERIFIED (code)
   - Report `05`, FUNC-046, for example `src/main/services/exploreSignIns.ts:52`: VERIFIED (reproduced)
   - Report `05`, FUNC-045, for example `packages/ytdlp-errors/src/patterns.ts:59`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-039, VB-040
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `docs/adr/0022-sites-that-do-better-signed-in-start-signed-in.md`; `packages/ytdlp-errors/src/patterns.ts`; `packages/ytdlp-errors/tests/classifier.test.ts`; `src/main/ipc/settingsHandlers.ts`; `src/main/services/`: `LaunchGate.ts`, `ProbeService.ts`, `ProbeSlots.ts`, `SignedInPacer.ts`, `TokenService.ts`, `YtDlp.ts`, `exploreSignIns.ts`; `src/main/services/download/titleBackfillProbe.ts`; `src/main/token/providers/HiddenWindowTokenProvider.ts`; `src/renderer/src/components/layout/ConsoleRail.tsx`; `src/renderer/src/components/queue/useQueueManagerColumns.tsx`; `src/renderer/src/store/wizard/`: `probeOrchestrator.ts`, `probeResultProjection.ts`, `wizardDialogs.ts`; `src/shared/constants.ts`; `tests/unit/`: `probe-service-slots.test.ts`, `queue-service-signed-in-pacing.test.ts`, `token-service.test.ts`
   - New: `changelog.d/link-checks-that-end.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-023 (same file `probeResultProjection.ts`); IMP-027 (same files `YtDlp.ts` and `src/shared/constants.ts`)
   - Decisions:
     - OD-016 (waits), default (a): Keep the result, stay on the screen
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-030, commit 1: give `getToken` a limit of about 30 seconds and the caller's cancel signal; treat a crashed page and a cancelled load as failures.
   2. M-031, commit 2: publish the pacer's waits (site, reason, end) and show waits longer than 15 seconds in the row.
   3. M-185, commit 3: give the slot back while a site is full, and do not repeat a check that never started.
   4. M-188, commit 4: send the same wake-up when cookies, Explore or the pacing setting change.
   5. M-186, commit 5: keep the complete answer of a title search and use it at the start of the download.
   6. M-052, commit 6: end the current check through one function on every exit, and store a late result without changing the step (OD-016).
   7. M-192, commit 7: recognise a block by a rights holder, a private video and a planned premiere.
8. **Alternative approaches considered.** *Look at the current screen when the answer arrives:* fails when the user has already started another link. *Do not count signed-in downloads:* weakens the protection of the user's account. *A cheaper request for titles only:* exists for some sites only.
9. **Security implications.** The limit for signed-in requests protects the user's account; do not loosen it.
10. **Compatibility implications.** Desktop; M-192 also improves messages on Android through the shared package.
11. **Regression risks.** A limit that is too short sends slow connections to the path without a token, which can offer fewer formats. Broad error patterns can catch other errors, so match whole phrases.
12. **Acceptance criteria.**
    - [ ] A page that never finishes loading frees its slot after about 30 seconds.
    - [ ] A held row shows "Waits for … until …".
    - [ ] For each way out of the wizard, a late answer leaves the step unchanged.
    - [ ] 20 rows with loaded titles cause 20 checks, before 40.
13. **Required tests.**
    - `tests/unit/token-service.test.ts`, `tests/unit/probe-service-slots.test.ts`, `tests/unit/queue-service-signed-in-pacing.test.ts`, `packages/ytdlp-errors/tests/classifier.test.ts`, a store test with one case per exit.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`; `bun run errors:check`
    - Runtime and device checks: at CP-2 (Phase 6): VB-039; with this task (Phase 4): VB-040
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-028.md`. `docs/adr/0022-sites-that-do-better-signed-in-start-signed-in.md` (visible waits). Changelog: new `changelog.d/link-checks-that-end.fix.md`.

### IMP-029: Channel and list links on both platforms

1. **Task ID & title.** IMP-029, Channel and list links on both platforms. Wave 2 Core Reliability & Security · `Code/Repo` · Lane H · Size M (5 points) · Risk Medium · RC-07, RC-12
2. **Objective.** The same link means the same thing on desktop and Android, and a channel never blocks the queue.
3. **Problem being solved.** Android copied the link rules. A channel link goes to the queue as if it were a video and blocks it. On the desktop, channels without a Videos tab cannot be loaded, and Retry after a failed batch joins the links into one.
   - M-015 · ARCH-002 · P1: A channel link blocks the Android queue, because link rules are copied
   - M-054 · FUNC-006 · P2: Retry after a batch of playlists fails joins the pasted links into one broken address
   - M-055 · FUNC-007 · P2: Channels without a Videos tab cannot be loaded
4. **Evidence supporting the task.** ARCH-002 compared both sets of rules. The time a channel blocks a phone is `NOT VERIFIED` (VB-052).
   - Report `02`, ARCH-002, for example `apps/android/src/ui/playlistUtils.ts:8`: VERIFIED (code); delay NOT VERIFIED
   - Report `05`, FUNC-006, for example `src/renderer/src/store/wizard/probeOrchestrator.ts:404`: VERIFIED (reproduced)
   - Report `05`, FUNC-007, for example `src/shared/intake/urlIntake.ts:24`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-038, VB-052
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/src/AndroidApp.tsx`; `apps/android/src/bridge/installAndroidBridge.ts`; `apps/android/src/ui/playlistUtils.ts`; `apps/android/tests/multi-item-post.test.tsx`; `apps/android/tests/engine/test_creelbox_engine.py`; `dev-docs/android-design.md`; `src/main/services/download/queueAdmission.ts`; `src/renderer/src/store/wizard/probeOrchestrator.ts`; `src/shared/`: `cleanUrl.ts`, `urlIntent.ts`; `src/shared/intake/urlIntake.ts`; `tests/renderer/probe-orchestrator.test.tsx`; `tests/unit/rewrite-yt-channel-root.test.ts`
   - New: `changelog.d/channel-links.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-025 (same bridge and engine files)
   - Decisions:
     - OD-018 (waits), default (a): Videos only, with a second try when the channel has no Videos tab
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-015, commit 1: replace the copied detection in `playlistUtils.ts` with `classifyUrlIntent`, and send each collection to the existing list check.
   2. M-015, commit 2: refuse collection links in the bridge's `queue.cmd.add`, and add a small `playlistend` in the engine as a second line of defence.
   3. M-055, commit 3: keep the Videos tab as the default, and try once more with the plain channel address when yt-dlp reports that there is no such tab (OD-018).
   4. M-054, commit 4: keep the links of a batch in the store, and let both retries use them.
8. **Alternative approaches considered.** *Repair only the channel pattern:* one line, but the two copies drift apart again. *Stop the Python thread:* unsafe. *Let yt-dlp choose for channels:* mixes in Shorts and live streams and makes lists longer.
9. **Security implications.** None. IMP-046 handles links that arrive from outside.
10. **Compatibility implications.** Desktop and Android 8 and later. On Android, some links that go straight to the queue today open the list screen; name it in the changelog.
11. **Regression risks.** The engine tests at lines 495 and 504 describe today's fallback and need a review. A retry must not use a batch that the user has replaced.
12. **Acceptance criteria.**
    - [ ] One shared table of links gives the same kinds on desktop and Android.
    - [ ] A channel link on Android opens the list and never becomes one queue row.
    - [ ] A Shorts-only channel loads after exactly one second check.
    - [ ] Retry after a failed batch checks each link again on its own.
13. **Required tests.**
    - `apps/android/tests/engine/test_creelbox_engine.py`, `apps/android/tests/multi-item-post.test.tsx`, `tests/unit/rewrite-yt-channel-root.test.ts`, `tests/renderer/probe-orchestrator.test.tsx`; a static check that `apps/android/src` defines no link parser.
    - Commands: `bun run check`; `bun run test`; `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`
    - Runtime and device checks: with this task (Phase 4): VB-038, VB-052
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-029.md`. `dev-docs/android-design.md` (what happens with collections). Changelog: new `changelog.d/channel-links.fix.md`.

### IMP-030: Fast and equal cleaning of pasted links

1. **Task ID & title.** IMP-030, Fast and equal cleaning of pasted links. Wave 2 Core Reliability & Security · `Code/Repo` · Lane D · Size M (4 points) · Risk Medium · RC-07
2. **Objective.** Typing and pasting stay smooth with 500 links, no text can freeze the app, and both processes clean links alike.
3. **Problem being solved.** Each key press cleans every link again. Some patterns need seconds for unusual text. The window and the main process use different rules, and some valid links disappear without a word.
   - M-053 · PERF-003 · P2: The link field cleans every pasted link again on each key press
   - M-217 · PERF-017 · P3: Some text patterns need seconds for unusual text
   - M-218 · FUNC-040 · P3: The same link is cleaned differently in the window and in the background process
   - M-219 · FUNC-041 · P3: Batch paste drops or damages some valid links without saying so
4. **Evidence supporting the task.** PERF-003: about 130 ms per key with 500 links. PERF-017: up to 29 seconds for 128,000 characters.
   - Report `03`, PERF-003, for example `src/renderer/src/components/wizard/UrlStreamDeck.tsx:95`: VERIFIED (measured)
   - Report `03`, PERF-017, for example `src/shared/bulkUrls.ts:37`: VERIFIED (measured); harm POSSIBLE
   - Report `05`, FUNC-040, for example `src/renderer/src/App.tsx:173`: VERIFIED (reproduced)
   - Report `05`, FUNC-041, for example `src/shared/bulkUrls.ts:176`: VERIFIED (reproduced)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `packages/yt-dlp-bridge/src/output-events.ts`; `src/main/intake/IntakeService.ts`; `src/main/services/`: `ClipboardWatcher.ts`, `HotkeyService.ts`; `src/renderer/src/App.tsx`; `src/renderer/src/components/wizard/`: `UrlStreamDeck.tsx`, `bulkUrlPreview.ts`, `urlDeckHelpers.ts`; `src/shared/`: `bulkUrls.ts`, `cleanUrl.ts`, `constants.ts`; `tests/unit/bulk-urls.test.ts`
   - New: `tests/unit/clean-url-parity.test.ts`, `changelog.d/fast-link-field.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-053, commit 1: remember the cleaned form per link in a map with a limit; empty it once when the complete cleaner arrives; calculate the preview with `useDeferredValue`.
   2. M-217, commit 2: skip links longer than 8,192 characters; replace the end patterns by a loop from the end; cut the yt-dlp line without a slow pattern (Ruling 7).
   3. M-218, commit 3: load the complete cleaner in the main process too, and limit the short list to YouTube hosts.
   4. M-219, commit 4: skip the file filter for known video hosts and for parts that start with `@`; keep a closing bracket that belongs to the link; show how many links were skipped.
8. **Alternative approaches considered.** *Wait 150 ms after the last key:* simple, but the paste stays slow. *A worker:* more than needed. *A smaller limit for the whole text:* cuts long valid lists. *Remove the file filter:* sends pictures and PDFs to yt-dlp.
9. **Security implications.** M-217 closes a local denial of service: text from the clipboard or from a site can freeze the app today.
10. **Compatibility implications.** Desktop. Android uses the same shared functions and gains the same limits. Links on other hosts keep the parameters `si`, `pp` and `feature`.
11. **Regression risks.** The map must not keep results of the simple cleaner. Loading the full rules costs about 376 KB in the main process, so keep it delayed.
12. **Acceptance criteria.**
    - [ ] With 500 known links, one more key costs below 10 ms, and a paste of 500 links below 200 ms.
    - [ ] The four texts of PERF-017 finish in under 50 ms each.
    - [ ] A shared table gives the same result in both processes.
    - [ ] The batch panel shows the number of skipped links.
13. **Required tests.**
    - `tests/unit/bulk-urls.test.ts`, a new shared table test for `cleanUrl`, `packages/yt-dlp-bridge/tests` for the output line.
    - Commands: `bun run check`; `bun run test`; `bun run bridge:check`
    - Runtime and device checks: none in the register; CP-2 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-030.md`. No other document. Changelog: new `changelog.d/fast-link-field.fix.md`.

### IMP-031: Cookies: only what a download needs, never the user's own file

1. **Task ID & title.** IMP-031, Cookies: only what a download needs, never the user's own file. Wave 2 Core Reliability & Security · `Code/Repo` · Lane K · Size M (8 points) · Risk Medium · RC-04
2. **Objective.** A download gets the sign-in of its own site and nothing else, and the user's cookies file is never written.
3. **Problem being solved.** The cookie file for a download holds the sign-ins of every site. yt-dlp rewrites the user's own cookies file. Some addresses of a site do not find its sign-in.
   - M-037 · SEC-006 · P2: Cookie file holds the sign-ins of every other site
   - M-039 · FUNC-015 · P2: The user's own cookies file is rewritten by every run and can be destroyed when two runs end together
   - M-040 · FUNC-016 · P2: A missing cookies file gives no message, and a read-only one makes every link fail
   - M-041 · FUNC-017 · P2: Links on `twitter.com` and `instagr.am` do not use the sign-in from `x.com` and `instagram.com`
   - M-042 · FUNC-018 · P2: "Sign in in Explore" does not open the site when Explore shows its start page
   - M-198 · FUNC-047 · P3: "Sign out of Explore" leaves other tabs on their signed-in pages
4. **Evidence supporting the task.** FUNC-015, FUNC-016 and FUNC-017 were reproduced, SEC-006 is read from the code. An existing test asserts that the original file is passed.
   - Report `01`, SEC-006, for example `src/shared/sites/exploreCookieScope.ts:40`: VERIFIED (code)
   - Report `05`, FUNC-015, for example `src/main/services/cookiesResolver.ts:19`: VERIFIED (reproduced)
   - Report `05`, FUNC-016, for example `src/shared/cookiesConfig.ts:14`: VERIFIED (reproduced)
   - Report `05`, FUNC-017, for example `src/shared/sites/siteKeys.ts:53`: VERIFIED (reproduced)
   - Report `05`, FUNC-018, for example `src/renderer/src/store/wizard/probeOrchestrator.ts:751`: VERIFIED (code)
   - Report `05`, FUNC-047, for example `src/main/services/explore/ExploreViewHost.ts:484`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-036, VB-037
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `README.md`; `apps/android/android/app/src/main/java/com/creelbox/app/SiteCookies.kt`; `apps/android/android/app/src/test/java/com/creelbox/app/SiteCookiesTest.kt`; `dev-docs/in-app-browser-spec.md`; `docs/adr/0011-explore-browses-the-open-web.md`; `src/main/services/`: `ExploreSessionService.ts`, `ProbeService.ts`, `YtDlp.ts`, `cookiesResolver.ts`, `exploreGate.ts`, `netscapeCookieJar.ts`; `src/main/services/explore/ExploreViewHost.ts`; `src/renderer/src/components/explore/`: `ExploreTab.tsx`, `ExploreViewport.tsx`; `src/renderer/src/components/wizard/CookiesSettingsFields.tsx`; `src/renderer/src/store/wizard/probeOrchestrator.ts`; `src/shared/cookiesConfig.ts`; `src/shared/sites/`: `exploreCookieScope.ts`, `siteKeys.ts`; `tests/renderer/`: `explore-tab.test.tsx`, `wizard-cookies-config.test.tsx`; `tests/unit/`: `cookies-resolver.test.ts`, `explore-gate.test.ts`, `explore-view-host-last-page.test.ts`, `netscape-cookie-jar.test.ts`, `ytdlp-args.test.ts`
   - New: `changelog.d/cookies-stay-with-their-site.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-006 (the README text and ADR 0008 change there first)
   - Decisions:
     - OD-013 (waits), default (a): Narrow, as on Android: only the site of the link and its known sister addresses; amend ADR 0011
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-037, commit 1: port Android's rule: only cookies that would be sent to the link's host, plus a short table of sister domains. Share the cases with `SiteCookiesTest.kt` (OD-013).
   2. M-041, commit 1: let the gate ask for the site's own sign-in cookie, so that `twitter.com` uses `x.com`. Both must land together.
   3. M-039, commit 2: copy the chosen file to a private temporary file for each run and delete it afterwards. Change the red test here.
   4. M-040, commit 3: check the file before a run and say "Cookies file not found", with a button to choose it again.
   5. M-042, commit 4: let a component that is always present open the waiting address, also from the start page.
   6. M-198, commit 5: send every Explore tab home on "Sign out of Explore".
8. **Alternative approaches considered.** *Pass cookies through a pipe:* yt-dlp writes to its cookie file and expects a path. *A lock around runs with a file:* ends parallel checks and still changes the file. *Rewrite known addresses at intake:* leaves other names broken.
9. **Security implications.** Main reason for this task. A stolen or logged cookie file then holds one site. The private copies get strict access rights and are deleted, also after a crash.
10. **Compatibility implications.** Desktop on all systems; Android already has the narrow rule. A cookies file is no longer refreshed by yt-dlp, so an export may expire sooner; say so in the changelog.
11. **Regression risks.** **Expected red:** `tests/unit/ytdlp-args.test.ts:560` expects the original path; change it in the commit for M-039. Sites that sign in on a second domain stop working until the domain is in the table, so log which scope was used.
12. **Acceptance criteria.**
    - [ ] A cookie jar for `vimeo.com` holds no cookie of `instagram.com` or `x.com`.
    - [ ] The user's cookies file is the same byte for byte after a run, also with two runs at once.
    - [ ] A `twitter.com` link uses the sign-in from `x.com`.
    - [ ] After signing out, no Explore tab shows a signed-in page.
13. **Required tests.**
    - `tests/unit/netscape-cookie-jar.test.ts`, `tests/unit/cookies-resolver.test.ts`, `tests/unit/ytdlp-args.test.ts`, `tests/unit/explore-gate.test.ts`, `tests/renderer/explore-tab.test.tsx`, `tests/unit/explore-view-host-last-page.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-036, VB-037
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-031.md`. `docs/adr/0011-explore-browses-the-open-web.md` (narrow rule), `dev-docs/in-app-browser-spec.md`, `README.md` (the words "that site's cookies" are now true). Changelog: new `changelog.d/cookies-stay-with-their-site.fix.md`.

### IMP-032: The proxy covers everything, and secrets leave files, arguments and logs

1. **Task ID & title.** IMP-032, The proxy covers everything, and secrets leave files, arguments and logs. Wave 2 Core Reliability & Security · `Code/Repo` · Lane K · Size M (8 points) · Risk Medium · RC-04, RC-06
2. **Objective.** With a proxy set, no request of the app goes around it, and no password or token is readable in a file, a process list or a log.
3. **Problem being solved.** Thumbnails ignore the proxy and show the user's real address. The proxy password is stored in plain text and passed on the command line. Logs hold full links.
   - M-038 · SEC-007 · P2: Thumbnails bypass the user's proxy and reveal the real IP address
   - M-196 · SEC-016 · P3: Proxy passwords and playback tokens are stored and passed in plain text
   - M-197 · SEC-017 · P3: Logs hold full links, arguments and some unredacted values
   - M-213 · SEC-018 · P3: Two helper requests and yt-dlp itself can be steered to local network addresses
4. **Evidence supporting the task.** SEC-007, SEC-016 and SEC-017, read from the code. A packet capture is planned (VB-041).
   - Report `01`, SEC-007, for example `src/renderer/src/components/queue/QueueRowThumbnail.tsx:33`: VERIFIED (code)
   - Report `01`, SEC-016, for example `src/main/services/YtDlp.ts:304`: VERIFIED (code)
   - Report `01`, SEC-017, for example `src/main/services/DownloadService.ts:177`: VERIFIED (code)
   - Report `01`, SEC-018, for example `src/main/services/formatSizeLookup.ts:44`: VERIFIED (code)
   - Checks tied to these entries: VB-041
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/in-app-browser-spec.md`; `packages/yt-dlp-bridge/src/redaction.ts`; `src/main/index.ts`; `src/main/services/`: `DownloadService.ts`, `ExploreSessionService.ts`, `FeedbackDiagnostics.ts`, `ProbeInfoJsonCache.ts`, `YtDlp.ts`, `formatSizeLookup.ts`, `shareLink.ts`, `vhxTitleRecovery.ts`; `src/main/stores/SettingsStore.ts`; `src/renderer/index.html`; `src/renderer/src/components/explore/ExploreSniffer.tsx`; `src/renderer/src/components/queue/QueueRowThumbnail.tsx`; `src/renderer/src/components/shared/VideoSummaryCard.tsx`; `src/renderer/src/components/wizard/`: `PlaylistItemRow.tsx`, `PlaylistProfileCells.tsx`, `StepConfirm.tsx`; `tests/unit/`: `diagnostic-redaction.test.ts`, `settings-store.test.ts`, `ytdlp-args.test.ts`
   - New: `changelog.d/proxy-covers-thumbnails.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-016 (M-197 needs M-036); IMP-031 (same files `ExploreSessionService.ts` and `YtDlp.ts`)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-038, commit 1: apply Explore's proxy settings and login answer to the main session at start and at each change; block requests when the setting is invalid.
   2. M-196, commit 2: pass the proxy to yt-dlp through its standard input or environment; encrypt the stored password with `safeStorage`; send the page a masked value.
   3. M-197, commit 3: log host and video id instead of the link, and only names of switches; match secret parameter names by their ending; write the probe cache with mode `0600`.
   4. M-213, commit 4: use the checked lookup of `shareLink.ts` in both helper requests, and stop reading after 512 KB.
8. **Alternative approaches considered.** *Hide thumbnails while a proxy is set:* safe, but a worse interface. *A temporary configuration file:* one more secret file. *A filtering proxy for yt-dlp:* covers everything, but breaks media servers at home.
9. **Security implications.** Main reason for this task. Changes who can see the user's address, password and viewing history.
10. **Compatibility implications.** Desktop. A stored proxy password is encrypted at the first start; without a key store (some Linux systems) it stays readable, and the app says so. Less detail in logs for support.
11. **Regression risks.** The update check may use the same session, so test an update behind a proxy. A wrong mask must never be saved back as the password.
12. **Acceptance criteria.**
    - [ ] With a proxy set, the image host sees only the proxy's address.
    - [ ] No argument list and no settings file contains the password when encryption is available.
    - [ ] The table of secret names in the redaction test covers all names of SEC-017.
    - [ ] A public name that leads to a local address makes no connection.
13. **Required tests.**
    - `tests/unit/diagnostic-redaction.test.ts`, `tests/unit/ytdlp-args.test.ts`, `tests/unit/settings-store.test.ts`, a fixture end-to-end test with a local proxy.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-041
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-032.md`. `dev-docs/in-app-browser-spec.md` (proxy for both sessions). New ADR about where the proxy password is kept. Changelog: new `changelog.d/proxy-covers-thumbnails.fix.md`.

### IMP-033: One trusted window behind every IPC handler

1. **Task ID & title.** IMP-033, One trusted window behind every IPC handler. Wave 2 Core Reliability & Security · `Code/Repo` · Lane E · Size L (11 points) · Risk Medium · RC-06, RC-08, RC-16
2. **Objective.** Only the app's own window can call the main process, and it cannot choose programs or open unsafe paths.
3. **Problem being solved.** Trust is decided by the address of the calling page, and three updater handlers skip even that. The page can also name the program that the main process runs.
   - M-049 · SEC-004 · P2: IPC trust decided by URL, and skipped by three updater handlers
   - M-050 · SEC-005 · P2: Renderer can choose which program the main process runs
   - M-065 · FUNC-027 · P2: A manually chosen yt-dlp or FFmpeg cannot be reset once it works
   - M-133 · TEST-010 · P2: Half of the IPC handlers have no test, and no test sends a refused caller through one
   - M-212 · SEC-014 · P3: Some raw IPC handlers accept paths and strings with weak checks
4. **Evidence supporting the task.** SEC-004 lists three handlers without the check. Report `08` counted the handlers without a test.
   - Report `01`, SEC-004, for example `src/main/ipc/utils.ts:33`: VERIFIED (code); attack NOT VERIFIED
   - Report `01`, SEC-005, for example `src/shared/schemas.ts:661`: VERIFIED (code)
   - Report `05`, FUNC-027, for example `src/main/services/BinaryManager.ts:444`: VERIFIED (code)
   - Report `08`, TEST-010, for example `src/main/ipc/utils.ts:33`: VERIFIED (measured)
   - Report `01`, SEC-014, for example `src/main/ipc/fileHandlers.ts:58`: VERIFIED (code)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/runtime-binaries.md`; `src/main/index.ts`; `src/main/ipc/`: `fileHandlers.ts`, `registerUpdaterHandlers.ts`, `settingsHandlers.ts`, `utils.ts`; `src/main/services/BinaryManager.ts`; `src/main/services/binary/BinaryProbe.ts`; `src/renderer/src/components/system/RepairPanel.tsx`; `src/shared/schemas.ts`; `tests/renderer/settings-sections.test.tsx`; `tests/unit/`: `ipc-handlers.test.ts`, `security-hardening.test.ts`, `updater-handlers.test.ts`
   - New: `changelog.d/tools-in-settings.fix.md`
6. **Prerequisites.**
   - Tasks: none
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-049, commit 1: register the main window's `webContents` once and compare the sender with it; move the three updater handlers to `handleRaw()`; refuse an event without a sender.
   2. M-133, commit 2: add a table test over all channels with a foreign sender and a bad payload, and allow `ipcMain.handle` only in `src/main/ipc/utils.ts` and a named list.
   3. M-050, commit 3: keep the path chosen in the dialog in the main process, and accept only that path, a stored one or a removal; refuse UNC and relative paths.
   4. M-212, commit 4: give the raw file handlers a schema, and prefer opening by queue item.
   5. M-065, commit 5: add a "Tools" part in Settings with source and version of each tool and "Reset to default".
8. **Alternative approaches considered.** *Only tighten the address rule:* still trusts any window that reaches the address. *Ask before each change of a tool:* can be clicked through. *Drop a chosen path after an app update:* surprises users who chose it on purpose.
9. **Security implications.** Main reason for this task. It is the last wall when a page in the app is taken over. All changes make rules stricter.
10. **Compatibility implications.** Desktop. Users who typed a tool path by hand must use the dialog. Network drives stay allowed when they match a stored output folder.
11. **Regression risks.** About 40 test calls pass no sender and must get a fake one; that is mechanical. A reload keeps the same `webContents`, so identity is stable.
12. **Acceptance criteria.**
    - [ ] A second window with a local address is refused on every channel.
    - [ ] A new channel without the wrapper turns the table test red.
    - [ ] A tool path that the dialog did not return is refused, and nothing is written.
    - [ ] A chosen tool can be reset in Settings.
13. **Required tests.**
    - `tests/unit/security-hardening.test.ts`, `tests/unit/updater-handlers.test.ts`, `tests/unit/ipc-handlers.test.ts`, `tests/renderer/settings-sections.test.tsx`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: none in the register; CP-2 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-033.md`. `dev-docs/runtime-binaries.md` (chosen tools and reset). Changelog: new `changelog.d/tools-in-settings.fix.md`.

### IMP-034: The packaged app keeps its locks closed

1. **Task ID & title.** IMP-034, The packaged app keeps its locks closed. Wave 2 Core Reliability & Security · `Code/Repo` · Lane E · Size M (9 points) · Risk Medium · RC-06, RC-16
2. **Objective.** The released app runs in the system sandbox wherever that works, ignores developer switches and closes the fuses it does not need.
3. **Problem being solved.** The Linux AppImage and tar.gz always start without the sandbox, although Explore opens any website. Developer switches work in released builds, and two fuses stay open.
   - M-014 · SEC-001 · P1: Linux AppImage and tar.gz run without the OS sandbox
   - M-134 · TEST-011 · P2: The locked-down window settings are checked for Explore only; for two other windows the test stand-in hides them
   - M-210 · SEC-012 · P3: Development switches honoured in packaged builds
   - M-211 · SEC-013 · P3: Two hardening fuses (inspector arguments, file privileges) stay at Electron's permissive defaults
   - M-214 · SEC-020 · P3: System tools are started by bare name
4. **Evidence supporting the task.** SEC-001 is read from `build/afterPack.mjs`; an existing test asserts the switch. Whether the sandbox works on current distributions is `NOT VERIFIED` (VB-025).
   - Report `01`, SEC-001, for example `build/afterPack.mjs:60`: VERIFIED (code)
   - Report `08`, TEST-011, for example `tests/unit/explore-view-host.test.ts:36`: VERIFIED (measured)
   - Report `01`, SEC-012, for example `src/main/index.ts:270`: VERIFIED (code)
   - Report `01`, SEC-013, for example `electron-builder.json5:13`: VERIFIED (code)
   - Report `01`, SEC-020, for example `src/main/services/binary/WingetRepair.ts:52`: VERIFIED (code); hijack POSSIBLE
   - Checks tied to these entries: VB-025
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `electron-builder.json5`; `build/afterPack.mjs`; `dev-docs/`: `in-app-browser-spec.md`, `linux-vm-testing.md`; `flatpak/creelbox.sh`; `packages/yt-dlp-bridge/src/runner.ts`; `src/main/`: `chromiumSwitches.ts`, `e2eHarness.ts`, `index.ts`; `src/main/services/`: `BinaryManager.ts`, `ytDlpJsRuntime.ts`; `src/main/services/binary/WingetRepair.ts`; `src/main/services/explore/exploreNavigationPolicy.ts`; `src/main/token/providers/HiddenWindowTokenProvider.ts`; `tests/unit/`: `explore-view-host.test.ts`, `hidden-window-token-provider.test.ts`, `main-window-startup.test.ts`, `release-asset-names.test.ts`
   - New: `changelog.d/linux-sandbox.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-033 (same file `src/main/index.ts`)
   - Decisions:
     - OD-011 (waits), default (a): Test at start: keep the sandbox where it works, warn where it does not, Explore off by default there
   - Owner or outside: OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-134, commit 1: move the options of all windows into one module and assert them exactly, before anything else changes.
   2. M-014, commit 2 (alone, so that it can be taken back): let the Linux launcher test for user namespaces and add `--no-sandbox` only when they are missing; then show a notice and turn Explore off by default (OD-011). Change the red test here.
   3. M-210, commit 3: read developer variables only when the app is not packaged, with a short list for support; compile the test harness out of releases.
   4. M-211, commit 4: close the inspector fuse now, and the file-privilege fuse after a packaged smoke test.
   5. M-214, commit 5: start system tools with their full path.
8. **Alternative approaches considered.** *Ship a setuid helper:* does not work inside an AppImage. *Always remove the switch:* the app would not start on systems that restrict namespaces. *Only log developer switches:* weaker.
9. **Security implications.** Main reason for this task; M-014 is the only open `P1` about security.
10. **Compatibility implications.** M-014 concerns Linux AppImage and tar.gz; the Flatpak has its own sandbox. On restricted systems the app starts as today, with a notice. Changelog entry needed.
11. **Regression risks.** **Expected red:** `tests/unit/release-asset-names.test.ts:94` asserts that the start file contains `--no-sandbox`; change it in the commit for M-014. A wrong namespace test can stop the app from starting, so the launcher must fall back and not end. Packaged smoke tests use some of the switches and need a test-only build.
12. **Acceptance criteria.**
    - [ ] On a system with user namespaces, no process of the packaged AppImage carries `--no-sandbox`.
    - [ ] Without user namespaces, the app starts, shows the notice and has Explore switched off.
    - [ ] A packaged build ignores `ELECTRON_RENDERER_URL` and `MOCK_BACKEND`.
    - [ ] CI reads the fuses of each packaged program and compares them with a list.
13. **Required tests.**
    - `tests/unit/release-asset-names.test.ts`, `tests/unit/main-window-startup.test.ts`, `tests/unit/hidden-window-token-provider.test.ts`; a Linux smoke job with the packaged AppImage. By hand: VB-025 on three distributions.
    - Commands: `bun run check`; `bun run test`; `bun run smoke`
    - Runtime and device checks: with this task (Phase 4): VB-025
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-034.md`. `dev-docs/in-app-browser-spec.md` (sandbox per package), `dev-docs/linux-vm-testing.md`. New ADR about the sandbox decision on Linux. Changelog: new `changelog.d/linux-sandbox.fix.md`.

### IMP-035: A runtime index that the fork signs itself

1. **Task ID & title.** IMP-035, A runtime index that the fork signs itself. Wave 2 Core Reliability & Security · `Hybrid (Repo + Owner Action)` · Lane B · Size M (5 points) · Risk Medium · RC-05, RC-08
2. **Objective.** yt-dlp and FFmpeg updates on the desktop come from an index that the fork's own key has signed.
3. **Problem being solved.** The app trusts the original project's key, which the fork does not have. So the signed way can never work, and yt-dlp comes in through the unsigned one.
   - M-044 · SEC-002 · P2: Signed runtime index cannot work for the fork; unsigned path used for yt-dlp
   - M-200 · SEC-019 · P3: The runtime index accepts older signed versions and unlimited sizes
   - M-227 · FUNC-053 · P3: On a network that silently drops traffic, every start waits about a minute although the tools are installed
4. **Evidence supporting the task.** SEC-002; the fork's package repository holds two FFmpeg releases and no index (Ruling 9).
   - Report `01`, SEC-002, for example `src/shared/runtimeBinaryManifest.ts:4`: VERIFIED (code); published index NOT VERIFIED
   - Report `01`, SEC-019, for example `src/main/services/binary/RuntimeBinaryIndexService.ts:195`: VERIFIED (code)
   - Report `05`, FUNC-053, for example `src/main/services/binary/RuntimeBinaryIndexService.ts:192`: VERIFIED (reproduced); duration LIKELY
   - Checks tied to these entries: VB-011
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `FORK_SETUP.md`; `dev-docs/`: `binary-distribution.md`, `runtime-binaries.md`; `src/main/services/binary/`: `BinaryDownloader.ts`, `RuntimeBinaryIndexService.ts`, `RuntimeBinaryTrust.ts`, `UpstreamYtDlpIndex.ts`; `src/shared/runtimeBinaryManifest.ts`; `tests/unit/`: `runtime-binary-index-service.test.ts`, `runtime-binary-trust.test.ts`
   - New: `changelog.d/signed-tool-updates.note.md`
6. **Prerequisites.**
   - Tasks: IMP-004 (same pins and package repository)
   - Decisions:
     - OD-012 (waits), default (a): One named owner, offline with a backup, used only in a protected release step
   - Owner or outside: OA-12 (section 3.1)
7. **Proposed approach.**
   1. M-044, commit 1: treat "signature invalid" differently from "not reachable": keep the last good index and never go on to the unsigned source.
   2. M-044, commit 2: until the index exists, check yt-dlp's own signed checksum file against a pinned key.
   3. M-044, commit 3: the owner creates the key pair, keeps the private part offline and publishes the first index (OD-012); then pin the new public key.
   4. M-200, commit 4: refuse an index older than the newest accepted one, and limit its size to about 1 MB.
   5. M-227, commit 5: with a valid copy installed, wait only a few seconds for the index and refresh in the background.
8. **Alternative approaches considered.** *Give up the signed index:* simpler, but nobody can hold back a bad release. *Bundle yt-dlp only:* safest, but downloads break between app releases when YouTube changes. *An expiry date in the index:* stronger, but needs regular signing.
9. **Security implications.** Main reason for this task: this path installs and runs programs. The private key never enters the repository or an ordinary CI secret.
10. **Compatibility implications.** Desktop. Installed copies of 1.0.0 trust the old key and stay on the unsigned path until they update the app.
11. **Regression risks.** Losing the private key blocks updates, so a backup is part of the owner's step. The startup check excuses two lines about this index; IMP-064 removes the excuse afterwards.
12. **Acceptance criteria.**
    - [ ] An index with a wrong signature never leads to a call of the unsigned source.
    - [ ] The pinned key's fingerprint equals the recorded one of the fork and differs from the original project's.
    - [ ] On a silent network with installed tools, the app is ready within the short limit.
13. **Required tests.**
    - `tests/unit/runtime-binary-index-service.test.ts`, `tests/unit/runtime-binary-trust.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run runtime-manifest:validate`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-011
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-035.md`. `dev-docs/runtime-binaries.md`, `dev-docs/binary-distribution.md`, `FORK_SETUP.md`. New ADR: who holds the key and how the index is published. Changelog: new `changelog.d/signed-tool-updates.note.md`.

### IMP-036: Start-up and update status that tell the truth

1. **Task ID & title.** IMP-036, Start-up and update status that tell the truth. Wave 2 Core Reliability & Security · `Code/Repo` · Lane E · Size M (5 points) · Risk Medium · RC-05, RC-08
2. **Objective.** A failed start is visible, a drawing error stays in its own part, and "up to date" is only said when it is true.
3. **Problem being solved.** An error during the start leaves an invisible app that blocks the next launch. One drawing error blanks the window. The update check can say "Up to date" although an update exists.
   - M-045 · FUNC-022 · P2: "Check for updates" says "Up to date" although an update exists
   - M-059 · ARCH-004 · P2: A startup error leaves an invisible app that blocks the next launch
   - M-061 · ARCH-008 · P2: One drawing error blanks the whole window
   - M-225 · ARCH-018 · P3: Two copies of "the tools are ready" can disagree
   - M-228 · FUNC-054 · P3: A setup that fails without details opens the app as if it were ready
4. **Evidence supporting the task.** FUNC-022 was reproduced; ARCH-004 and ARCH-008 are read from the code. The present test hides the update fault, because its stand-in waits.
   - Report `05`, FUNC-022, for example `src/main/ipc/registerUpdaterHandlers.ts:118`: VERIFIED (reproduced); screen text LIKELY
   - Report `02`, ARCH-004, for example `src/main/index.ts:288`: VERIFIED (code); trigger LIKELY
   - Report `02`, ARCH-008, for example `src/renderer/src/main.tsx:43`: VERIFIED (code)
   - Report `02`, ARCH-018, for example `src/main/services/YtDlp.ts:612`: VERIFIED (code)
   - Report `05`, FUNC-054, for example `src/renderer/src/store/systemSlice.ts:363`: VERIFIED (code)
   - Checks tied to these entries: VB-013, VB-018
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/src/main.tsx`; `dev-docs/`: `in-app-updates.md`, `startup-verification.md`; `src/main/index.ts`; `src/main/ipc/`: `registerIpcHandlers.ts`, `registerUpdaterHandlers.ts`; `src/main/services/`: `BinaryManager.ts`, `WarmupService.ts`, `YtDlp.ts`; `src/renderer/src/main.tsx`; `src/renderer/src/components/system/WarmupSplash.tsx`; `src/renderer/src/store/`: `systemSlice.ts`, `updateStore.ts`; `tests/renderer/warmup-splash.test.tsx`; `tests/unit/updater-handlers.test.ts`
   - New: `changelog.d/honest-start-and-updates.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-034 (same file `src/main/index.ts`)
   - Decisions: none
   - Owner or outside: OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-059, commit 1: add a `.catch` to the start that logs, shows an error box with the place of the log, and ends the app with code 1.
   2. M-061, commit 2: put one error boundary around the app and one around each main tab, with "Reload" and "Save diagnostics", on desktop and Android.
   3. M-228, commit 3: treat a failed setup as blocked and show "Try again", with a way to Settings.
   4. M-225, commit 4: store one complete "tools are ready" object after every step succeeded, and clear it together with the one in `BinaryManager`.
   5. M-045, commit 5: wait for the announcement in the check handler, and ignore a later "up to date".
8. **Alternative approaches considered.** *Treat every unhandled error as fatal:* ends a working app for small faults. *One boundary around everything only:* most of the gain, but one bad tab still hides the queue. *Ask `BinaryManager` each time:* simplest; measure the cost first.
9. **Security implications.** The error box shows no private data, only the place of the log.
10. **Compatibility implications.** Desktop; the error boundary also on Android. No data changes.
11. **Regression risks.** Smoke modes end through their own path and must keep doing so. When updates are switched off, the answer must stay "up to date".
12. **Acceptance criteria.**
    - [ ] A settings store that throws leads to one error box and exit code 1, and the next start works.
    - [ ] A tab that throws shows its message, and the other tabs work.
    - [ ] With an update announced late, the check ends with "available".
13. **Required tests.**
    - `tests/unit/updater-handlers.test.ts`, `tests/renderer/warmup-splash.test.tsx`, a component test for the boundary in both apps, a test of the start function.
    - Commands: `bun run check`; `bun run test`; `bun run typecheck` and `bun run test` in `apps/android`; `bun run verify:startup`
    - Runtime and device checks: with this task (Phase 4): VB-013; at CP-2 (Phase 6): VB-018
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-036.md`. `dev-docs/startup-verification.md` (failed start), `dev-docs/in-app-updates.md`. Changelog: new `changelog.d/honest-start-and-updates.fix.md`.

### IMP-037: Settings that survive one bad value and stay in step

1. **Task ID & title.** IMP-037, Settings that survive one bad value and stay in step. Wave 2 Core Reliability & Security · `Code/Repo` · Lane E · Size M (9 points) · Risk Medium · RC-08
2. **Objective.** One invalid value costs one setting and not all 68, and window and main process never disagree.
3. **Problem being solved.** The common settings are checked as one block and replaced as a whole. Six writes go around the queue, so an old folder can come back. The name field eats spaces.
   - M-060 · ARCH-005 · P2: One invalid value resets all 68 common settings
   - M-062 · ARCH-010 · P2: Six settings writes go around the queue, and an old folder comes back
   - M-063 · FUNC-021 · P2: The file name field in Settings swallows spaces and cannot be cleared
   - M-064 · FUNC-025 · P2: "Use" on a hidden profile silently activates another one
   - M-226 · ARCH-020 · P3: Window and main process can disagree about settings
4. **Evidence supporting the task.** ARCH-005 was reproduced with an unknown theme, language, close behaviour and download count.
   - Report `02`, ARCH-005, for example `src/main/stores/SettingsStore.ts:171`: VERIFIED (reproduced)
   - Report `02`, ARCH-010, for example `src/renderer/src/store/systemSlice.ts:44`: VERIFIED (code)
   - Report `05`, FUNC-021, for example `src/shared/schemas.ts:723`: VERIFIED (reproduced)
   - Report `05`, FUNC-025, for example `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:297`: VERIFIED (reproduced)
   - Report `02`, ARCH-020, for example `src/main/index.ts:577`: VERIFIED (code)
   - Checks tied to these entries: VB-040
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `src/main/index.ts`; `src/main/ipc/settingsHandlers.ts`; `src/main/stores/`: `QueueStore.ts`, `SettingsStore.ts`; `src/renderer/src/components/settings/DownloadSettingsFields.tsx`; `src/renderer/src/components/shared/FilenameTemplateField.tsx`; `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx`; `src/renderer/src/store/`: `systemSlice.ts`, `uiSlice.ts`; `src/renderer/src/store/wizard/`: `outputConfig.ts`, `persistFormatPrefs.ts`, `probeOrchestrator.ts`, `wizardProfileState.ts`; `src/shared/`: `downloadProfiles.ts`, `schemas.ts`; `tests/renderer/`: `profile-card.test.tsx`, `wizard-cookies-config.test.tsx`; `tests/unit/`: `download-profile-actions.test.ts`, `settings-store.test.ts`
   - New: `changelog.d/settings-survive.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-014 (same stores and schema); IMP-032 (the proxy password changes the same store); IMP-036 (same file `src/main/index.ts`)
   - Decisions:
     - OD-019 (waits), default: “Use” shows the profile again. Edits: keep today’s behaviour, the tests expect it
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-060, commit 1: take each field that passes by itself, use the default for the others, log their names, and save the old file once under another name. Change the red test here.
   2. M-062, commit 2: send all six writes through the existing queued writer.
   3. M-226, commit 3: add one `settings:changed` event, return a failure when a check fails, and read all three parts in the same `try`.
   4. M-063, commit 4: keep a local draft in the name and proxy fields, and save it on Enter or when the field loses focus.
   5. M-064, commit 5: let "Use" show a hidden profile again, and guard the store action as well (OD-019).
8. **Alternative approaches considered.** *Make each field lenient in the schema:* must be remembered for each new field. *Refuse to start:* worse for the user. *Read the settings again when the window gets focus:* still wrong in between.
9. **Security implications.** The copy of a damaged file may hold the proxy login; it gets the same access rights as the original.
10. **Compatibility implications.** Desktop on all systems. Old and damaged files load better than before; no migration.
11. **Regression risks.** **Expected red:** `tests/unit/settings-store.test.ts:225` expects all defaults after a damaged file; change it in the commit for M-060. Fields that depend on each other must be checked together after the merge. The new event must not overwrite a change that still waits in the window.
12. **Acceptance criteria.**
    - [ ] For each of the 68 fields, an invalid value leaves the other 67 unchanged.
    - [ ] A damaged file leaves a copy beside it.
    - [ ] Change the folder in the editor, cancel, start a download: the new folder is used.
    - [ ] A pattern with spaces can be typed character by character.
    - [ ] A hidden profile never becomes the active one without being shown.
13. **Required tests.**
    - `tests/unit/settings-store.test.ts`, `tests/renderer/wizard-cookies-config.test.tsx`, `tests/renderer/profile-card.test.tsx`, `tests/unit/download-profile-actions.test.ts`; a lint rule that allows `appApi.settings.update` only in `systemSlice.ts`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: with this task (Phase 4): VB-040
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-037.md`. No other document. Changelog: new `changelog.d/settings-survive.fix.md`.

**Wave 3 Android & Cross-Platform** (13 tasks)

### IMP-038: Android gets the same quality gates as the desktop

1. **Task ID & title.** IMP-038, Android gets the same quality gates as the desktop. Wave 3 Android & Cross-Platform · `Hybrid (Repo + Owner Action)` · Lane A · Size M (8 points) · Risk Low · RC-19, RC-20
2. **Objective.** A pull request that breaks Android cannot be merged, and the release version is built and started before release day.
3. **Problem being solved.** Lint, line limit, unused-code check and pin check stop at `src/`. Android CI does not run for all paths that reach the app, blocks no merge, and never starts the app.
   - M-005 (step b) · TEST-001 · P1: Failing Android tests stop neither a merge nor a release
   - M-179 · ARCH-013 · P2: Quality gates stop at the edge of `src/`
   - M-180 · PLAT-013 · P2: No automatic check ever starts the Android app, and the release version is first built on release day
   - M-342 · ARCH-027, MOD-015 · P3: Android template leftovers: example tests, Google plugin, unused Tailwind step, unreferenced scripts
4. **Evidence supporting the task.** ARCH-013 names three paths that are missing from the triggers of `android-ci.yml`.
   - Report `08`, TEST-001, for example `scripts/mainHealth.ts:15`: VERIFIED (code)
   - Report `02`, ARCH-013, for example `vite.config.ts:141`: VERIFIED (code)
   - Report `06`, PLAT-013, for example `.github/workflows/android-ci.yml:134`: VERIFIED (code)
   - Report `02`, ARCH-027, for example `apps/android/android/build.gradle:11`; Report `04`, MOD-015, for example `apps/android/src/main.tsx:11`: VERIFIED (code)
   - Checks tied to these entries: VB-007, VB-064
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `AGENTS.md`, `knip.json`, `package.json`, `tsconfig.json`, `vite.config.ts`; `.github/actions/app-changes/action.yml`; `.github/workflows/`: `android-ci.yml`, `main-health.yml`, `release.yml`; `apps/android/`: `package.json`, `vite.config.ts`; `apps/android/android/`: `build.gradle`, `variables.gradle`; `apps/android/android/app/`: `build.gradle`, `proguard-rules.pro`; `apps/android/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt`; `apps/android/android/app/src/main/python/creelbox_engine.py`; `apps/android/android/app/src/test/java/com/getcapacitor/myapp/ExampleUnitTest.java`; `apps/android/src/`: `AndroidApp.tsx`, `android.css`, `main.tsx`; `apps/android/src/bridge/errorClassification.ts`; `dev-docs/`: `android-plan.md`, `ci-cd-strategy.md`, `tooling-contract.md`; `scripts/`: `alias-latest-release-assets.sh`, `check-ts-max-loc.mjs`, `clear-logs.mjs`, `dev-env.ts`, `mainHealth.ts`; `src/preload/global.d.ts`; `tests/scripts/main-health.test.ts`
   - New: `tests/scripts/android-ci-paths.test.ts`
6. **Prerequisites.**
   - Tasks: IMP-001 (M-180 needs M-005; M-005 continues step a); IMP-011 (same file `android-ci.yml`); IMP-019 (the pin check builds on the new `bunfig.toml`)
   - Decisions:
     - OD-021 (waits), default (a): Yes: required gate, one named owner, one recorded phone test per release
   - Owner or outside: OA-09, OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-179, commit 1: add the missing paths; remove the lint exclusion for `apps/android`; extend the line limit with today's two larger files as exceptions that may only shrink; add Android to `knip` and `check:pins` (Ruling 5).
   2. M-342, commit 2: delete the template tests, the Google plugin, the unused Tailwind step and the two scripts that nothing calls, one item at a time.
   3. M-005 (step b), commit 3: give `android-ci.yml` the pattern of the other suites with one "Android gate"; add it to `MAIN_REQUIRED_CHECKS`, the document and `main-health.yml`. The owner then makes it required on GitHub.
   4. M-180, commit 4: build the release version with a throw-away key, add `:app:lintDebug` with `NewApi` as an error, look for both `libqjs.so`, and start the app on emulators with Android 8 and the newest version, on `main` and before a release only.
8. **Alternative approaches considered.** *Make today's check required as it is:* blocks every change that does not touch Android. *A workspace for `apps/android`:* withdrawn by Ruling 5. *Emulators for each pull request:* several minutes for little gain.
9. **Security implications.** The lint rule for native functions and the pin check cover the page with the native bridge for the first time.
10. **Compatibility implications.** No change for users. Capacitor's own build files still read `cordovaAndroidVersion`, so keep that line.
11. **Regression risks.** The lint run may report many style points at first. Change style only, no behaviour. Emulator jobs can fail for no reason, so they report first and block later.
12. **Acceptance criteria.**
    - [ ] A pull request with one failing Android test cannot be merged.
    - [ ] A meta-test compares the trigger paths with the folders that `apps/android/src/main.tsx` reaches.
    - [ ] Removing one rule from `proguard-rules.pro` on a branch turns the release build job red.
    - [ ] A search for `com.getcapacitor.myapp` and `google-services` finds nothing.
13. **Required tests.**
    - `tests/scripts/main-health.test.ts`, a new meta-test for the trigger paths.
    - Commands: `bun run check`; `bun run test`; `bun run typecheck` and `bun run test` in `apps/android`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: answered at CP-1, confirm: VB-007; at CP-3 (Phase 6): VB-064
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-038.md`. `dev-docs/ci-cd-strategy.md` (Android gate), `dev-docs/tooling-contract.md`, `AGENTS.md`. No changelog entry.

### IMP-039: Saving a finished file on Android never loses or replaces another

1. **Task ID & title.** IMP-039, Saving a finished file on Android never loses or replaces another. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane G · Size L (15 points) · Risk Medium · RC-11, RC-16
2. **Objective.** A finished download ends under its own free name, complete, in the folder the user chose, or stays available for another try.
3. **Problem being solved.** The code that saves the user's file has no test. On Android 8 and 9, a second quality overwrites the first file. A failed save leaves a cut-off file, and a missing folder deletes the finished download.
   - M-016 · TEST-003 · P1: The Android code that saves the user's file has no test
   - M-080 · FUNC-061 (item 9) · P2: Android 8 and 9: the same video in another quality silently overwrites the finished file
   - M-253 · PERF-027 · P3: A failed save leaves a cut-off video under its final name
   - M-258 · PLAT-032 · P3: Android 8 and 9: if the chosen folder is gone, the finished download is deleted
   - M-259 · PLAT-033 · P3: Android: less common file types are announced as MP4 or M4A, which can change the file name
   - M-260 · PLAT-034 · P3: Android: a folder with other capital letters leads to a new numbered folder for each file
4. **Evidence supporting the task.** Ruling 8 raised the silent overwrite to `P2`. Report `08` counted the untested native files.
   - Report `08`, TEST-003, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:903`: VERIFIED (measured)
   - Report `05`, FUNC-061 (item 9), for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:394`: VERIFIED (code)
   - Report `03`, PERF-027, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:965`: VERIFIED (code)
   - Report `06`, PLAT-032, for example `apps/android/src/bridge/storageAccess.ts:9`: VERIFIED (code)
   - Report `06`, PLAT-033, for example `apps/android/android/app/src/main/python/creelbox_engine.py:1098`: VERIFIED (reproduced); names LIKELY
   - Report `06`, PLAT-034, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:963`: VERIFIED (code); names LIKELY
   - Checks tied to these entries: VB-054, VB-064
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/android-ci.yml`; `apps/android/android/app/src/main/java/com/creelbox/app/`: `AndroidMediaMuxer.kt`, `CreelboxDownloadService.kt`, `CreelboxEnginePlugin.kt`, `CreelboxExplorePlugin.kt`, `CreelboxInsetsPlugin.kt`, `MainActivity.kt`; `apps/android/android/app/src/main/python/creelbox_engine.py`; `apps/android/android/app/src/test/java/com/creelbox/app/SaveFolderTest.kt`; `apps/android/src/AndroidApp.tsx`; `apps/android/src/bridge/`: `downloadResults.ts`, `storageAccess.ts`; `apps/android/src/ui/DownloadsScreen.tsx`; `apps/android/tests/`: `android-smoke.test.tsx`, `result-continuity.test.tsx`, `storage-permission.test.tsx`; `apps/android/tests/engine/test_creelbox_engine.py`; `dev-docs/android-design.md`
   - New: `apps/android/android/app/src/test/java/com/creelbox/app/SaveTargetTest.kt`, `apps/android/android/app/src/test/java/com/creelbox/app/FinishOrderTest.kt`, `changelog.d/android-save-never-overwrites.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-001 (M-016 needs M-005); IMP-025 (M-258 needs M-011); IMP-038 (Android gates first)
   - Decisions:
     - OD-021 (waits), default (a): Yes: required gate, one named owner, one recorded phone test per release
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-016, commit 1: take two plain classes out of the plugin: one for the order of the last steps, one that saves through a small `Destination` interface. Test both with a missing folder, a full disk and a break in the middle.
   2. M-080, commit 2: on Android 8 and 9, add a number when the name is taken. This comes before the next two steps.
   3. M-253, commit 3: delete the target after an error, but only the file that this run created.
   4. M-258, commit 4: check the folder before the download and hold the row with "Choose the save folder again"; keep the file when only saving has failed.
   5. M-259, commit 5: use an own table for the usual media endings, and read the real name back after saving.
   6. M-260, commit 6: look for the exact folder name first, then without regard to capital letters, once per download.
   7. M-016, commit 7: add one emulator job that saves to Downloads and to a chosen folder, first as information only.
8. **Alternative approaches considered.** *Robolectric instead of an emulator:* cheaper, but it imitates exactly the parts in question. *Always ask for storage access:* asks people who do not need it. *Copy under a temporary name and rename:* some folder providers cannot rename.
9. **Security implications.** Deleting is limited to files of the same run. No wider storage permission.
10. **Compatibility implications.** Android 8 and 9 for the overwrite and the missing folder; all versions for names and cut-off files. Old rows keep their stored address.
11. **Regression risks.** Order matters (Ruling 8): with M-253 before M-080, the clean-up after an error could delete the user's older file. The refactoring in commit 1 must not change behaviour.
12. **Acceptance criteria.**
    - [ ] Android 8: two qualities of one video give two files.
    - [ ] A source that fails halfway leaves no file in the target folder.
    - [ ] With the chosen folder removed, nothing is loaded and the row says what to do.
    - [ ] An `.mkv` keeps its ending on Android 8, 10 and 14.
    - [ ] Removing the line that deletes the working folder, or swapping the last two steps, turns a test red.
13. **Required tests.**
    - New `SaveTargetTest.kt` and `FinishOrderTest.kt`; extend `SaveFolderTest.kt`, `apps/android/tests/storage-permission.test.tsx` and `apps/android/tests/engine/test_creelbox_engine.py`.
    - Commands: `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`; `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`
    - Runtime and device checks: with this task (Phase 4): VB-054; at CP-3 (Phase 6): VB-064
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-039.md`. `dev-docs/android-design.md` (names, missing folder). Changelog: new `changelog.d/android-save-never-overwrites.fix.md`.

### IMP-040: The Android app stops building on the development mock

1. **Task ID & title.** IMP-040, The Android app stops building on the development mock. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane H · Size L (12 points) · Risk High · RC-12, RC-16, RC-20
2. **Objective.** The production Android app offers exactly the functions it really has, from native code only.
3. **Problem being solved.** The Android bridge starts from the browser mock of the desktop. Functions without a native version answer with invented data.
   - M-083 · ARCH-006, SEC-029 · P2: The production Android app is built on the development mock
   - M-136 · TEST-026 · P2: The Android stand-ins have drifted from the real app parts, and nothing can notice
   - M-341 · ARCH-025 · P3: Android's architecture is not recorded, and its plan contradicts the code
4. **Evidence supporting the task.** Report `02`, section 6.3 lists 40 functions without a native version. The stand-ins of the tests have drifted from the real parts.
   - Report `02`, ARCH-006, for example `apps/android/src/bridge/installAndroidBridge.ts:642`; Report `01`, SEC-029, for example `apps/android/src/bridge/installAndroidBridge.ts:642`: VERIFIED (code)
   - Report `08`, TEST-026, for example `apps/android/tests/android-smoke.test.tsx:14`: VERIFIED (code)
   - Report `02`, ARCH-025: VERIFIED (code)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `AGENTS.md`, `GLOSSARY.md`; `apps/android/src/AndroidApp.tsx`; `apps/android/src/bridge/`: `downloadResults.ts`, `installAndroidBridge.ts`, `queueStorage.ts`; `apps/android/tests/android-smoke.test.tsx`; `dev-docs/android-plan.md`; `src/renderer/src/browserMock.ts`; `src/renderer/src/dev/browserMockScenarios.ts`; `src/shared/constants.ts`
   - New: `apps/android/src/bridge/androidAppApi.ts`, `apps/android/tests/fakeEngine.ts`
6. **Prerequisites.**
   - Tasks: IMP-029 (same file `installAndroidBridge.ts`); IMP-038 (M-083 needs M-179)
   - Decisions:
     - OD-022 (waits), default (a): In the page for now, limits written down; native files after M-083 (ARCH-006)
     - OD-040 (does not hold up), default (a): Build only the shared sign-in decision and close 0018; correct 0021 to match the code
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-083, commit 1: define `AndroidAppApi` as a selection of the functions that Android really offers, and use it as the type of `window.appApi`. Every other call becomes a type error.
   2. M-083, commit 2: build the object from native code only, take defaults from `defaultAppSettings`, and stop with a clear error when the plugin is missing on a phone. Keep the mock for development in a browser.
   3. M-136, commit 3: add one typed test helper that throws for functions that were not set up, and a small folder of JSON examples that Python, Kotlin and TypeScript tests all read.
   4. M-341, commit 4: record the architecture in one ADR, mark the plan as history, and give each ADR a status line.
8. **Alternative approaches considered.** *Only answer "not supported" from the mock:* smaller, but the mock stays in the shipped file. *Generate the contract from Kotlin:* too much for this size. *Build what the old plan says:* only when long queues become common (OD-022).
9. **Security implications.** No update function and no test data in a phone build. Fewer functions are reachable from the page.
10. **Compatibility implications.** Android 8 and later. No stored data changes; the check of stored rows is IMP-042.
11. **Regression risks.** High. Screens may rely on mock answers without knowing it. The type error in commit 1 finds them before commit 2 removes them. Both commits can land and be taken back alone.
12. **Acceptance criteria.**
    - [ ] The built Android file contains neither `mock-diagnostic-sha256` nor `/mock/yt-dlp`.
    - [ ] A lint rule refuses imports from `src/renderer/src/dev` and `browserMock.ts` in `apps/android/src`.
    - [ ] Removing one field from a JSON example breaks a test in each of the three languages.
    - [ ] With the plugin missing on a phone, the app shows an error and no invented version.
13. **Required tests.**
    - All suites of `apps/android/tests`, a type test for the contract, a content check in Android CI. Device: start, one download, one update check.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: none in the register; CP-3 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-040.md`. New ADR "Android runs its own interface over a narrow contract"; `dev-docs/android-plan.md`, `GLOSSARY.md`, `AGENTS.md`. No changelog entry.

### IMP-041: Split `AndroidApp.tsx` in small steps, with Back and start under test

1. **Task ID & title.** IMP-041, Split `AndroidApp.tsx` in small steps, with Back and start under test. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane H · Size L (15 points) · Risk High · RC-12, RC-15, RC-16
2. **Objective.** Start, Back and list handling live in modules that a test can load, and `AndroidApp.tsx` only shrinks.
3. **Problem being solved.** One component of 1,346 lines runs the whole app. Back leaves the app instead of going one step back, and no test covers start, Back or shared links.
   - M-084 · ARCH-014 · P2: `AndroidApp.tsx` is one 1,346-line component
   - M-118 · FUNC-031 · P2: Back leaves the app instead of going one step back
   - M-135 · TEST-025 · P2: Start, Back button, shared links and Explore's native side are run by no test
   - M-296 · PLAT-035 · P3: Android: changing the font size restarts the page, and an old shared link comes back
4. **Evidence supporting the task.** ARCH-014 and TEST-025; the coming line limit for Android (IMP-038) lists this file as an exception.
   - Report `02`, ARCH-014, for example `apps/android/src/AndroidApp.tsx:224`: VERIFIED (code)
   - Report `05`, FUNC-031, for example `apps/android/src/main.tsx:18`: VERIFIED (code)
   - Report `08`, TEST-025, for example `apps/android/src/main.tsx:31`: VERIFIED (code)
   - Report `06`, PLAT-035, for example `apps/android/android/app/src/main/AndroidManifest.xml:16`: VERIFIED (code); restart LIKELY
   - Checks tied to these entries: VB-057
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/AndroidManifest.xml`; `apps/android/android/app/src/main/java/com/creelbox/app/MainActivity.kt`; `apps/android/android/app/src/test/java/com/creelbox/app/`: `BackupRulesTest.kt`, `IncomingLinksTest.kt`; `apps/android/src/`: `AndroidApp.tsx`, `main.tsx`; `apps/android/src/bridge/`: `capacitorRuntime.ts`, `insetsPlugin.ts`, `installAndroidBridge.ts`; `apps/android/tests/`: `android-smoke.test.tsx`, `incoming-links.test.ts`, `queue-runs.test.tsx`; `dev-docs/android-design.md`
   - New: `changelog.d/android-back-button.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-029 (M-084 needs M-015); IMP-038 (M-084 needs M-179); IMP-040 (the contract first, then the component)
   - Decisions: none
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-135, commit 1: move the Back rule and the start steps into modules, and test them with all three plugins switched on.
   2. M-118, commit 2: use one ordered list of "can I go back?" steps (dialog, page in Settings, web history, tab) and minimise only when all say no.
   3. M-296, commit 3: add the missing values to the manifest, set the text size when it changes, and handle a shared link only for a fresh start.
   4. M-084, commits 4 to 6: run the start effect once and sort in one place; move preferences and profiles into a hook with its own storage module; move row building and list expansion into a plain module.
8. **Alternative approaches considered.** *Use the desktop's store:* its wizard and window ideas do not fit the Android screens. *Rewrite with a new state library:* not justified. *Send Escape on every Back:* the app would never close.
9. **Security implications.** The start and Back rules decide which page may act first. Keep the check of shared links in one place while the code moves; IMP-044 and IMP-046 build on it.
10. **Compatibility implications.** Android 8 and later. Without the restart, the page keeps the old text size until it is set, so commit 3 must do both.
11. **Regression risks.** High because of the size. One step per commit, behaviour unchanged in commits 4 to 6. Other tasks that edit this file wait.
12. **Acceptance criteria.**
    - [ ] Back on Downloads shows the first tab; Back on the first tab minimises the app.
    - [ ] Changing the profile starts no second warm-up and keeps the order of the list.
    - [ ] Changing the font size keeps the text in the field, and an old shared link does not return.
    - [ ] `AndroidApp.tsx` has fewer lines than before, and the exception in the line limit is lowered.
13. **Required tests.**
    - `apps/android/tests/android-smoke.test.tsx`, `apps/android/tests/incoming-links.test.ts`, `BackupRulesTest.kt` (style for the manifest test), `IncomingLinksTest.kt`.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 4): VB-057
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-041.md`. `dev-docs/android-design.md` (order of Back). Changelog: new `changelog.d/android-back-button.fix.md`.

### IMP-042: The Android bridge answers honestly, and stored data is checked

1. **Task ID & title.** IMP-042, The Android bridge answers honestly, and stored data is checked. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane H · Size L (12 points) · Risk Medium · RC-11, RC-12
2. **Objective.** Every failure and fallback reaches the user, and one bad stored row costs one row.
3. **Problem being solved.** The bridge reports failures as success, asks for permissions in a way that never gives an answer, forgets the file type, and reads stored rows without a check.
   - M-078 · ARCH-007 · P2: The Android bridge reports failures and fallbacks as plain success
   - M-254 · PERF-028 · P3: Android: working folders that no row refers to are never deleted by themselves
   - M-255 · PERF-030 · P3: "Clear temporary files" also deletes files in use
   - M-256 · MOD-013 · P3: Two old Android request patterns give wrong answers
   - M-262 · ARCH-015 · P3: Android's stored data has no version and little validation
   - M-263 · ARCH-024 · P3: The Kotlin–Python–TypeScript contract is loose text; small Android defects
   - M-267 · FUNC-056 · P3: "Open File" does not tell Android what kind of file it is
   - M-271 · FUNC-061 (items 1–8) · P3: Eight further small Android defects (notifications, counts, theme, pins, cookies message)
4. **Evidence supporting the task.** ARCH-007, ARCH-015 and ARCH-024, read from the code on both sides of the bridge.
   - Report `02`, ARCH-007, for example `apps/android/src/bridge/installAndroidBridge.ts:531`: VERIFIED (code)
   - Report `03`, PERF-028, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:437`: VERIFIED (code)
   - Report `03`, PERF-030, for example `apps/android/android/app/src/main/java/com/creelbox/app/TempCache.kt:17`: VERIFIED (code); damage POSSIBLE
   - Report `04`, MOD-013: VERIFIED (code); folder effect POSSIBLE
   - Report `02`, ARCH-015, for example `apps/android/src/bridge/queueStorage.ts:22`: VERIFIED (code)
   - Report `02`, ARCH-024, for example `apps/android/src/bridge/androidUpdater.ts:10`: VERIFIED (code); parts LIKELY
   - Report `05`, FUNC-056, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:867`: VERIFIED (code); visible effect LIKELY
   - Report `05`, FUNC-061 (items 1–8), for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:394`: VERIFIED (code)
   - Checks tied to these entries: VB-056, VB-059
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/java/com/creelbox/app/`: `CreelboxDownloadService.kt`, `CreelboxEnginePlugin.kt`, `TempCache.kt`; `apps/android/src/AndroidApp.tsx`; `apps/android/src/bridge/`: `androidUpdater.ts`, `downloadResults.ts`, `installAndroidBridge.ts`, `queueStorage.ts`; `apps/android/src/ui/`: `DownloadsScreen.tsx`, `SettingsScreen.tsx`; `apps/android/tests/`: `android-smoke.test.tsx`, `engine-update.test.tsx`, `result-continuity.test.tsx`, `storage-permission.test.tsx`; `dev-docs/android-design.md`; `src/main/stores/QueueStore.ts`; `src/renderer/src/dev/scenarios/diagnosticScenarios.ts`
   - New: `changelog.d/android-honest-results.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-008 (M-254 needs M-007; M-262 needs M-007); IMP-039 (same Kotlin file and result order); IMP-040 (same bridge, after the narrow contract)
   - Decisions: none
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-263, commit 1: put all codes into one JSON file that the tests of all three languages read; compare versions with the `semver` package that the root already uses; store the ad-block choice with the other preferences; handle a crashed page as the desktop does.
   2. M-078, commit 2: add `subtitlesFailed`, `savedPath` and `fellBack` to the result, return the failure of the warm-up, and answer "not supported" from the two empty functions.
   3. M-271, commit 3: repair the eight small faults with the same result type (title, height, type and folder on the row).
   4. M-267, commit 4: store the file type on the row and pass it to "Open File". Change the red test here.
   5. M-256, commit 5: declare the notification permission as an alias with a callback; start the folder view directly and catch a missing program.
   6. M-262, commit 6: check each stored row with the shared schema, extended by the Android fields, and store a version number.
   7. M-254, commit 7: after the queue was loaded, delete working folders that no row names; delete nothing when loading failed.
   8. M-255, commit 8: leave out files in use, clear the page cache with `WebView.clearCache(true)`, and delete an old update file at the next start.
8. **Alternative approaches considered.** *Fail the download when the folder cannot be written:* honest, but loses a finished file. *Generated bindings:* too much for some fifteen codes. *Delete folders by age:* keeps large files for a month.
9. **Security implications.** Stored rows are treated as untrusted input. "Clear temporary files" really removes page data.
10. **Compatibility implications.** Android 8 and later. Stored rows get a version number; old rows load without a loss. The permission answer changes from "requested" to a real yes or no.
11. **Regression risks.** **Expected red:** `apps/android/tests/storage-permission.test.tsx:188` opens a file without its type; change it in the commit for M-267. A schema that is too strict drops good rows, so extend it first.
12. **Acceptance criteria.**
    - [ ] A list with one broken and two good rows loads two rows.
    - [ ] A download that fell back to Downloads says so on its row.
    - [ ] Android 13: agreeing and refusing the notification question give different answers.
    - [ ] "Open File" on a finished MP4 passes `video/mp4`.
    - [ ] Only the folder that no row names is deleted.
13. **Required tests.**
    - `apps/android/tests/storage-permission.test.tsx`, `apps/android/tests/result-continuity.test.tsx`, `apps/android/tests/engine-update.test.tsx`, `TempCacheTest.kt`, contract tests in three languages.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 4): VB-056, VB-059
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-042.md`. `dev-docs/android-design.md` (messages for fallbacks). Changelog: new `changelog.d/android-honest-results.fix.md`.

### IMP-043: Android downloads in the background: stop, network and waiting rows

1. **Task ID & title.** IMP-043, Android downloads in the background: stop, network and waiting rows. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane G · Size L (12 points) · Risk High · RC-11, RC-12
2. **Objective.** Stop works within two seconds, "Wi-Fi only" holds with the screen off, and no waiting row gets stuck.
3. **Problem being solved.** Pause and cancel do nothing while a server is silent. Network changes go unnoticed in the background. After Android's six-hour limit, the queue can stay blocked.
   - M-079 · PERF-008 · P2: Pause and cancel do not work while the server is silent
   - M-081 · PLAT-003 · P2: Android: with the app in the background, "Wi-Fi only" does not notice a change to mobile data
   - M-082 · PLAT-004 · P2: Android: nothing keeps the processor awake during a download with the screen off
   - M-086 · FUNC-028 · P2: After the six-hour limit, cancelling the stopped row leaves the queue stuck
   - M-252 · PERF-024 · P3: Cancelled link checks keep threads that downloads need
   - M-257 · PLAT-031 · P3: Android: two different answers to "is there a connection?"
   - M-264 · PERF-025 · P3: Losing or regaining the network saves the queue once per row
   - M-268 · FUNC-057 · P3: Android: "Resume" on a waiting row does nothing
4. **Evidence supporting the task.** PERF-008 measured 11 seconds until a stop, with a shortened limit. Battery and data effects need a phone (VB-050).
   - Report `03`, PERF-008, for example `apps/android/android/app/src/main/python/creelbox_engine.py:808`: VERIFIED (measured); frequency LIKELY
   - Report `06`, PLAT-003, for example `apps/android/src/bridge/networkWatch.ts:27`: VERIFIED (code)
   - Report `06`, PLAT-004, for example `apps/android/android/app/src/main/AndroidManifest.xml:66`: VERIFIED (code); effect LIKELY
   - Report `05`, FUNC-028, for example `apps/android/src/bridge/installAndroidBridge.ts:160`: VERIFIED (reproduced)
   - Report `03`, PERF-024, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1038`: VERIFIED (measured)
   - Report `06`, PLAT-031, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:158`: VERIFIED (code); effect LIKELY
   - Report `03`, PERF-025, for example `apps/android/src/bridge/installAndroidBridge.ts:185`: VERIFIED (measured)
   - Report `05`, FUNC-057, for example `apps/android/src/AndroidApp.tsx:1425`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-050, VB-051, VB-055, VB-072
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/AndroidManifest.xml`; `apps/android/android/app/src/main/java/com/creelbox/app/`: `CreelboxDownloadService.kt`, `CreelboxEnginePlugin.kt`; `apps/android/android/app/src/main/python/creelbox_engine.py`; `apps/android/android/app/src/test/java/com/creelbox/app/DownloadSessionTest.kt`; `apps/android/src/AndroidApp.tsx`; `apps/android/src/bridge/`: `installAndroidBridge.ts`, `networkWatch.ts`, `queueStorage.ts`; `apps/android/src/ui/`: `DownloadsScreen.tsx`, `InteractiveSheet.tsx`; `apps/android/tests/queue-runs.test.tsx`; `apps/android/tests/engine/test_creelbox_engine.py`; `dev-docs/`: `android-design.md`, `android-plan.md`
   - New: `changelog.d/android-background-downloads.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-025 (M-081 needs M-011); IMP-042 (same Kotlin and bridge files)
   - Decisions:
     - OD-024 (waits), default (a): Wait for the user, with a visible “Resume” line
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-079, commit 1: look at the stop mark between two attempts, shorten the reading limit to about 10 seconds with more attempts, and close the open connection when the stop arrives.
   2. M-252, commit 2: give downloads their own thread, so that cancelled checks cannot take it.
   3. M-081, commit 3: watch the network in Kotlin while a download runs, and stop the run there with the existing pause reason.
   4. M-257, commit 4: use one definition of "connected" for page and native code; treat events as signals only.
   5. M-082, commit 5: hold a partial wake lock with a time limit from the start to the end of a run.
   6. M-086, commit 6: lift the stop after the time limit also on Cancel and Remove, and show "Queue paused by Android" with a Resume button (OD-024).
   7. M-268, commit 7: show "Pause" for waiting rows.
   8. M-264, commit 8: change all rows first, then save and announce once.
8. **Alternative approaches considered.** *Free the place at once and let the old run end alone:* two runs could write into the same folder. *Ask for the network at intervals from the page:* Android slows such timers down. *Android's own transfer jobs:* a later step with its own trigger (IMP-073).
9. **Security implications.** The new permission `WAKE_LOCK` needs no question to the user.
10. **Compatibility implications.** Android 8 and later. New permission in the manifest; mention battery use in the changelog.
11. **Regression risks.** High. A stop from Kotlin and one from the page can arrive together; the names of the runs already allow for that. A wake lock that is not released empties the battery, so release it where every run ends. Slow servers may fail more often with the shorter limit.
12. **Acceptance criteria.**
    - [ ] Stopping a run on a silent server returns within 2 seconds.
    - [ ] Screen off, Wi-Fi off, "Wi-Fi only" on: no mobile data is used, and the partial file stays.
    - [ ] Cancelling the row that was stopped by the time limit starts the next row.
    - [ ] 200 waiting rows and one network change cause one save, before 200.
    - [ ] The wake lock is gone after success, failure and stop.
13. **Required tests.**
    - `apps/android/tests/queue-runs.test.tsx`, `DownloadSessionTest.kt`, `apps/android/tests/engine/test_creelbox_engine.py` with a silent local server.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 4): VB-050, VB-051, VB-055; at CP-3 (Phase 6): VB-072
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-043.md`. `dev-docs/android-design.md` (paused by Android), `dev-docs/android-plan.md` (six-hour rule). Changelog: new `changelog.d/android-background-downloads.fix.md`.

### IMP-044: Separate Explore's web pages from the Android app page

1. **Task ID & title.** IMP-044, Separate Explore's web pages from the Android app page. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane G · Size L (11 points) · Risk High · RC-10, RC-12
2. **Objective.** Web pages opened in Explore and the app's own page share neither storage nor rights.
3. **Problem being solved.** Explore uses the app's own WebView profile, so "clear" leaves data behind. The app page has powerful plugins and no content policy, and no WebView version is required.
   - M-075 · SEC-010 · P2: Two "clear" actions on Android leave the data behind
   - M-076 · SEC-028 · P2: The Android app page has powerful plugins and no content security policy
   - M-077 · MOD-005 · P2: Explore shares the app's own WebView profile
   - M-085 · MOD-003 · P2: Android declares no usable minimum WebView version
   - M-248 · SEC-025 · P3: Android backups include website storage
4. **Evidence supporting the task.** Ruling 1 raised the missing policy to `P2`, because PLAT-002 ran a script in this page.
   - Report `01`, SEC-010, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:563`: VERIFIED (code)
   - Report `01`, SEC-028, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:537`: VERIFIED (code)
   - Report `04`, MOD-005, for example `apps/android/android/variables.gradle:11`: VERIFIED (code)
   - Report `04`, MOD-003, for example `apps/android/capacitor.config.ts:9`: VERIFIED (code); effect LIKELY
   - Report `01`, SEC-025, for example `apps/android/android/app/src/main/AndroidManifest.xml:5`: VERIFIED (code); content LIKELY
   - Checks tied to these entries: VB-061, VB-062, VB-063
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/`: `capacitor.config.ts`, `vite.config.ts`; `apps/android/android/variables.gradle`; `apps/android/android/app/src/main/AndroidManifest.xml`; `apps/android/android/app/src/main/java/com/creelbox/app/`: `CreelboxEnginePlugin.kt`, `CreelboxExplorePlugin.kt`; `apps/android/android/app/src/main/res/xml/data_extraction_rules.xml`; `apps/android/android/app/src/test/java/com/creelbox/app/BackupRulesTest.kt`; `apps/android/src/AndroidApp.tsx`; `dev-docs/`: `android-design.md`, `in-app-browser-spec.md`; `src/main/services/ExploreSessionService.ts`; `src/shared/`: `bulkUrls.ts`, `pathLimits.ts`, `qualitySorter.ts`
   - New: `changelog.d/android-explore-separate.note.md`
6. **Prerequisites.**
   - Tasks: IMP-009 (M-076 needs M-074); IMP-038 (Android gates first); IMP-043 (same Kotlin files)
   - Decisions:
     - OD-025 (waits), default (a): Leave them out
     - OD-026 (waits), default (a): 120
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-085, commit 1: set the minimum WebView version to 120, build for `chrome120`, and add a static page that asks for an update (OD-026).
   2. M-076, commit 2: add a content policy to the app page, switch off `CapacitorHttp`, `CapacitorCookies` and `resolveServiceWorkerRequests`, and take the site name of a found link from its address.
   3. M-077, commit 3: add `androidx.webkit`, create an `explore` profile before a tab does anything, and read the engine's cookies from that profile. Keep today's way when the phone lacks the function.
   4. M-075, commit 4: clear cache, history, form data and storage of the Explore profile, wait for the cookie answer, and import cookies under one fixed name.
   5. M-248, commit 5: leave WebView storage, engine files and partial results out of backups (OD-025).
8. **Alternative approaches considered.** *Clear all web storage without a second profile:* deletes the app's own queue. *Only shorten the list of plugins:* leaves the page without a second wall. *WebView 110 as the lowest version:* possible with one code change, but tested less.
9. **Security implications.** Main reason for this task. It limits what a taken-over web page or a script in the app page can reach.
10. **Compatibility implications.** Android 8 and later. Users sign in to Explore once more, because old cookies stay in the old profile. Phones below WebView 120 see the update page. Settings and queue no longer move to a new phone through a backup. All three belong into the changelog.
11. **Regression risks.** High. A forgotten call to the default cookie manager looks like a lost sign-in. Check on a phone that Capacitor's own script runs under the new policy.
12. **Acceptance criteria.**
    - [ ] Signing out removes cookies and storage of a test site, and the app's queue stays.
    - [ ] A signed-in download works with the new profile and with the function switched off by force.
    - [ ] The built `index.html` has a policy without `unsafe-inline` in `script-src`.
    - [ ] An old WebView shows the update page and not a white screen.
13. **Required tests.**
    - `BackupRulesTest.kt`, `SiteCookiesTest.kt`, `CookieFilesTest.kt`, a test of the built `index.html`, an instrumented sign-out test.
    - Commands: `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`; `bun run typecheck` and `bun run test` in `apps/android`; `bun run check`; `bun run test`
    - Runtime and device checks: with this task (Phase 4): VB-061, VB-062, VB-063
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-044.md`. `dev-docs/android-design.md`, `dev-docs/in-app-browser-spec.md` (Android profile). New ADR about the second WebView profile. Changelog: new `changelog.d/android-explore-separate.note.md`.

### IMP-045: The Android updater checks what it installs

1. **Task ID & title.** IMP-045, The Android updater checks what it installs. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane G · Size M (9 points) · Risk Medium · RC-05, RC-10, RC-16
2. **Objective.** The app offers only an APK of its own name, signature and a higher version, and shares and logs no more than needed.
3. **Problem being solved.** The updater downloads a file and opens the installer without looking at it. The test for the right file does not check the choice. Shared folders and diagnostics are wider than needed.
   - M-046 · SEC-011 · P2: The Android updater does not check what it is about to install
   - M-138 · TEST-028 · P2: The test "matches ABI-specific APK assets" does not check which file is chosen
   - M-201 · SEC-030 · P3: Android's downloaded code and build inputs rely on version numbers or same-server hashes
   - M-247 · SEC-024 · P3: Android shares more folders than it needs, and local release builds use the debug key
   - M-249 · SEC-026 · P3: Android diagnostics are saved without redaction
4. **Evidence supporting the task.** SEC-011 and TEST-028, read from `CreelboxEnginePlugin.kt` and the smoke test.
   - Report `01`, SEC-011, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:724`: VERIFIED (code)
   - Report `08`, TEST-028, for example `apps/android/tests/android-smoke.test.tsx:67`: VERIFIED (code)
   - Report `01`, SEC-030, for example `apps/android/android/app/src/main/python/creelbox_updates.py:361`: VERIFIED (code)
   - Report `01`, SEC-024, for example `apps/android/android/app/src/main/res/xml/file_paths.xml:3`: VERIFIED (code)
   - Report `01`, SEC-026, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:243`: VERIFIED (code)
   - Checks tied to these entries: VB-005
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/release.yml`; `apps/android/android/app/build.gradle`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt`; `apps/android/android/app/src/main/python/creelbox_updates.py`; `apps/android/android/app/src/main/res/xml/file_paths.xml`; `apps/android/android/gradle/wrapper/gradle-wrapper.properties`; `apps/android/src/bridge/androidUpdater.ts`; `apps/android/tests/android-smoke.test.tsx`; `apps/android/tests/engine/test_creelbox_updates.py`; `dev-docs/in-app-updates.md`
   - New: `apps/android/android/app/src/test/java/com/creelbox/app/UpdateCheckTest.kt`, `changelog.d/android-safer-updates.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-035 (M-201 needs M-044); IMP-044 (same Kotlin file)
   - Decisions:
     - OD-012 (waits), default (a): One named owner, offline with a backup, used only in a protected release step
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-046, commit 1: check package name, signer and version before opening the installer; accept only the project's release address, with redirects only to GitHub's file host; limit size and time.
   2. M-138, commit 2: test the choice for each processor type; open the release page when nothing fits.
   3. M-201, commit 3: offer an engine update only after about 48 hours, or read its hash from the signed index of IMP-035; add the checksum of the Gradle wrapper and dependency verification.
   4. M-247, commit 4: limit shared paths to the download folder and the folder for app updates; leave release builds unsigned when no key is set.
   5. M-249, commit 5: log the host only, and shorten links in the saved report.
8. **Alternative approaches considered.** *Open the release page in the browser instead:* removes the code, but makes updating harder. *Only compare a checksum from the same server:* the same attacker controls both.
9. **Security implications.** Main reason for this task. Android itself refuses another signer for an update, but not a first installation of another package.
10. **Compatibility implications.** Android 8 and later; reading certificates differs between Android 8 and newer versions, so test both. Old rows on Android 8 and 9 that point elsewhere no longer open.
11. **Regression risks.** A renamed repository would block all updates, so keep the address in one constant. A delay slows urgent YouTube repairs.
12. **Acceptance criteria.**
    - [ ] Another package, another signer, and an equal or lower version are refused before the installer opens.
    - [ ] `https://github.com.example.org/…` is refused.
    - [ ] Replacing the choice by "the first file" fails a test.
    - [ ] The saved report holds no query part of a link.
13. **Required tests.**
    - A new `UpdateCheckTest.kt`; `apps/android/tests/android-smoke.test.tsx`; `apps/android/tests/engine/test_creelbox_updates.py`. Device: a real update over the last public version (VB-047 for Android).
    - Commands: `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`; `bun run typecheck` and `bun run test` in `apps/android`; `python -m unittest discover -s apps/android/tests/engine -v`
    - Runtime and device checks: answered at CP-1, confirm: VB-005
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-045.md`. `dev-docs/in-app-updates.md` (Android checks). Changelog: new `changelog.d/android-safer-updates.fix.md`.

### IMP-046: Shared links, batches and Explore on Android

1. **Task ID & title.** IMP-046, Shared links, batches and Explore on Android. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane H · Size L (10 points) · Risk Medium · RC-10, RC-12
2. **Objective.** Nothing the user pasted, shared or opened disappears, and no outside link starts a request without a tap.
3. **Problem being solved.** "Interactive" erases the other pasted links, one unreadable playlist stops the batch, a second shared link replaces the first, and an outside link can start a request. Explore mixes up tabs and lacks full screen.
   - M-088 · FUNC-032 · P2: "Interactive" with several pasted links takes the first and erases the others
   - M-089 · FUNC-033 · P2: One playlist that cannot be read stops the whole batch
   - M-250 · SEC-027 · P3: On Android, a link from outside can start a request without a tap
   - M-251 · FUNC-058 · P3: Shared links are not queued as promised, and an unanswered one is replaced by the next
   - M-269 · FUNC-059 · P3: The number of found links in Explore can belong to another tab
   - M-270 · FUNC-060 · P3: Android: search words with a dot open a broken address
   - M-272 · PLAT-036 · P3: Android: Explore lacks full-screen video, file selection and app links, and goes on playing in the background
   - M-273 · PLAT-037 · P3: Small Android differences, collected
4. **Evidence supporting the task.** Ruling 6 settles the conflict: security first, the question stays, both misleading texts change.
   - Report `05`, FUNC-032, for example `apps/android/src/ui/PullScreen.tsx:132`: VERIFIED (code)
   - Report `05`, FUNC-033, for example `apps/android/src/AndroidApp.tsx:494`: VERIFIED (code)
   - Report `01`, SEC-027, for example `apps/android/src/AndroidApp.tsx:635`: VERIFIED (code)
   - Report `05`, FUNC-058, for example `apps/android/src/ui/PullScreen.tsx:230`: VERIFIED (code)
   - Report `05`, FUNC-059, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:344`: VERIFIED (code)
   - Report `05`, FUNC-060, for example `apps/android/src/ui/ExploreScreen.tsx:33`: VERIFIED (reproduced)
   - Report `06`, PLAT-036, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:155`: VERIFIED (code); effects LIKELY
   - Report `06`, PLAT-037, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:226`: VERIFIED (code); effects vary
   - Checks tied to these entries: VB-046, VB-057
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/java/com/creelbox/app/`: `CreelboxEnginePlugin.kt`, `CreelboxExplorePlugin.kt`; `apps/android/src/AndroidApp.tsx`; `apps/android/src/ui/`: `ExploreScreen.tsx`, `PullScreen.tsx`, `playlistUtils.ts`; `apps/android/tests/`: `android-smoke.test.tsx`, `error-guidance.test.tsx`, `incoming-links.test.ts`; `dev-docs/android-design.md`; `docs/adr/0020-a-video-in-a-list-is-asked-about-beside-a-this-video-path.md`; `src/shared/sites/exploreAddress.ts`
   - New: `changelog.d/android-shared-links.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-041 (after the split of `AndroidApp.tsx`); IMP-045 (same Explore plugin and page files)
   - Decisions:
     - OD-027 (waits), default (a): No, pause it
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-250, commit 1: compare hosts exactly or by their ending, and check an outside link only after a tap.
   2. M-251, commit 2: keep shared links in a list, offer them one after the other or as a batch, and correct both texts.
   3. M-088, commit 3: remove only the queued link from the field and say "1 of 3 queued".
   4. M-089, commit 4: queue the links that work, leave the failed ones in the field, and show the reason.
   5. M-269, commit 5: send the tab's id with each list of found links, and keep one list per tab.
   6. M-270, commit 6: use the desktop's shared address rules, `isExploreAddress`.
   7. M-272, commit 7: add full screen, stop unknown address types with a message, and pause pages when the app leaves the screen (OD-027).
   8. M-273, commit 8: use a fixed left side for the page, catch a missing folder selection, and read the clipboard only when it holds a link.
8. **Alternative approaches considered.** *Queue shared links at once, as the old text says:* starts requests without a tap (Ruling 6). *Go through all links one by one:* the best experience, but more work. *Clear the list on every tab change:* shows "0 found" until the next scan.
9. **Security implications.** M-250 closes an unasked request that another app can cause.
10. **Compatibility implications.** Android 8 and later. One more tap for shared playlists. New texts in English only.
11. **Regression risks.** The clipboard description is missing on some phones; keep today's behaviour there. The test for one unreadable playlist must stay valid.
12. **Acceptance criteria.**
    - [ ] `https://soundcloud.com.evil.example/sets/x` is not a known playlist, and opening it sends nothing.
    - [ ] Two shared links are both offered.
    - [ ] One bad playlist and two good videos lead to two queued rows and one remaining link.
    - [ ] Words with a dot start a search.
13. **Required tests.**
    - `apps/android/tests/android-smoke.test.tsx`, `apps/android/tests/error-guidance.test.tsx`, `apps/android/tests/incoming-links.test.ts`, a Kotlin test for unknown address types.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: at CP-3 (Phase 6): VB-046; with this task (Phase 4): VB-057
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-046.md`. `dev-docs/android-design.md` (shared links), `docs/adr/0020-a-video-in-a-list-is-asked-about-beside-a-this-video-path.md` if its text names Android. Changelog: new `changelog.d/android-shared-links.fix.md`.

### IMP-047: The Android engine delivers what the screen promises

1. **Task ID & title.** IMP-047, The Android engine delivers what the screen promises. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane G · Size L (15 points) · Risk Medium · RC-12, RC-16
2. **Objective.** Subtitles, long playlists, quality names and sign-in advice match what the engine really does.
3. **Problem being solved.** English subtitles are missed under other names, lists are cut at 200 without a word, "Best (AV1/VP9)" delivers H.264, and some sites cannot be downloaded at all.
   - M-087 · FUNC-030 · P2: Sites that serve picture and sound only as separate HLS streams cannot be downloaded as video
   - M-090 · FUNC-034 · P2: English subtitles are missed when the site calls them `en-US`, `en-GB` or `eng`
   - M-091 · FUNC-035 · P2: With a cookies file imported, a sign-in error gives the wrong advice for other sites
   - M-092 · FUNC-036 · P2: Playlists with more than 200 videos are cut without a word
   - M-137 · TEST-027 · P2: The format list, subtitles and progress are untested on both sides
   - M-265 · MOD-014 · P3: Unknown and ageing options in the Android engine
   - M-266 · FUNC-055 · P3: Android: "Best (AV1/VP9)" delivers H.264 up to 1080p
4. **Evidence supporting the task.** Five of the seven entries were reproduced with the engine and stored answers.
   - Report `05`, FUNC-030, for example `apps/android/android/app/src/main/python/creelbox_engine.py:635`: VERIFIED (reproduced); sites LIKELY
   - Report `05`, FUNC-034, for example `apps/android/src/ui/InteractiveSheet.tsx:162`: VERIFIED (reproduced)
   - Report `05`, FUNC-035, for example `apps/android/src/ui/errorGuidance.ts:64`: VERIFIED (reproduced)
   - Report `05`, FUNC-036, for example `apps/android/android/app/src/main/python/creelbox_engine.py:294`: VERIFIED (reproduced)
   - Report `08`, TEST-027, for example `apps/android/android/app/src/main/python/creelbox_engine.py:137`: VERIFIED (measured)
   - Report `04`, MOD-014, for example `apps/android/android/app/src/main/python/creelbox_links.py:22`: VERIFIED (code)
   - Report `05`, FUNC-055, for example `apps/android/src/ui/InteractiveSheet.tsx:313`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-058
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/java/com/creelbox/app/SiteCookies.kt`; `apps/android/android/app/src/main/python/`: `creelbox_engine.py`, `creelbox_links.py`; `apps/android/src/AndroidApp.tsx`; `apps/android/src/ui/`: `InteractiveSheet.tsx`, `errorGuidance.ts`, `formatName.ts`; `apps/android/tests/`: `error-guidance.test.tsx`, `video-goal.test.tsx`; `apps/android/tests/engine/`: `test_creelbox_engine.py`, `test_creelbox_links.py`; `dev-docs/android-design.md`; `src/shared/subtitleTracks.ts`
   - New: `changelog.d/android-engine-promises.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-011 (M-137 needs M-009; M-265 needs M-009); IMP-029 (M-092 needs M-015); IMP-042 (M-090 needs M-078); IMP-043 (same file `creelbox_engine.py`)
   - Decisions:
     - OD-023 (waits), default (a): Reuse the desktop rules
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-265, commit 1: remove the unknown option, take the browser name from yt-dlp or the phone, and allow remote scripts only when the built-in package is missing.
   2. M-137, commit 2: add table tests with shortened real answers from `src/renderer/src/dev/probeSources/`, read by Python and TypeScript, and one progress test.
   3. M-092, commit 3: report "list was cut" and the total, show "First 200 of 350", offer the next part, and use the desktop's pauses between requests (OD-023). Change the red test at line 482 here.
   4. M-266, commit 4: rename the choice to "Best quality" and show the real codec and height on the row. Change the red test at line 583 here.
   5. M-090, commit 5: choose subtitle tracks with the shared `subtitleTracks` functions and pass the real codes.
   6. M-091, commit 6: let Kotlin say which sign-in source was used, and write the advice from that.
   7. M-087, commit 7: accept HLS tracks that yt-dlp can load without FFmpeg when Android can join them; otherwise say plainly that the site is not supported.
8. **Alternative approaches considered.** *Ship FFmpeg on Android:* solves M-087 fully, but adds size and licence duties. *A higher list limit:* makes checks slower and still cuts longer lists. *Prefer AV1 in the choice:* breaks playback on older phones and TVs.
9. **Security implications.** M-265 limits scripts from the network to one case.
10. **Compatibility implications.** Android 8 and later. Text and order of choices change; name both in the changelog.
11. **Regression risks.** **Expected red:** `apps/android/tests/engine/test_creelbox_engine.py:482` (at most 200 entries, change with M-092) and `apps/android/tests/engine/test_creelbox_engine.py:583` (H.264 wins at the same height, change with M-266). HLS parts in the old format may not be readable for Android's joiner, so test before accepting them.
12. **Acceptance criteria.**
    - [ ] 201 entries give 200 and the mark "cut".
    - [ ] A video that offers only `en-GB` is saved with those subtitles.
    - [ ] A finished row shows the codec and height from the engine's answer.
    - [ ] The list of known faults from IMP-011 is empty.
    - [ ] A list with only separate HLS tracks gives a playable file or a clear message.
13. **Required tests.**
    - `apps/android/tests/engine/test_creelbox_engine.py`, `apps/android/tests/engine/test_creelbox_links.py`, `apps/android/tests/error-guidance.test.tsx`, `apps/android/tests/video-goal.test.tsx`.
    - Commands: `python -m unittest discover -s apps/android/tests/engine -v`; `bun run typecheck` and `bun run test` in `apps/android`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 4): VB-058
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-047.md`. `dev-docs/android-design.md` (names of choices, long lists). Changelog: new `changelog.d/android-engine-promises.fix.md`.

### IMP-048: Installing, updating and removing on every desktop channel

1. **Task ID & title.** IMP-048, Installing, updating and removing on every desktop channel. Wave 3 Android & Cross-Platform · `Hybrid (Repo + Owner Action)` · Lane I · Size L (11 points) · Risk Medium · RC-05, RC-20
2. **Objective.** Each desktop channel recognises itself, updates without losing work, and is described as it is.
3. **Problem being solved.** Scoop is never recognised, the macOS updater fails on another volume or takes the wrong file, a protected folder stops the work before failing, and Setup ends the app by force.
   - M-047 · PLAT-011 · P2: Installs from Scoop are never recognised, so the update notice sends their users around Scoop
   - M-202 · PLAT-016 · P3: The macOS updater always fails when Creelbox is on another volume
   - M-203 · PLAT-017 · P3: The macOS updater installs a version that cannot start if no matching one was published
   - M-204 · PLAT-018 · P3: macOS: any Homebrew installation on the computer makes every copy a "Homebrew copy"
   - M-205 · PLAT-019 · P3: Update in a protected folder stops work, then fails
   - M-206 · PLAT-020 · P3: Starting the portable version a second time deletes files under the running one
   - M-207 · PLAT-021 · P3: Windows: running Setup or the uninstaller by hand ends the app without saving
   - M-343 · PLAT-027 · P3: Uninstalling leaves sign-ins and tools behind, and the Linux script names a folder that does not exist
   - M-344 · PLAT-028 · P3: The install instructions do not match what the packages support
4. **Evidence supporting the task.** Read from the updater and packaging files. Four of the nine entries need a real installation to confirm (VB-016, VB-023, VB-029, VB-047).
   - Report `06`, PLAT-011, for example `.github/workflows/release.yml:868`: VERIFIED (code)
   - Report `06`, PLAT-016, for example `src/main/services/updater/MacSelfUpdater.ts:202`: LIKELY
   - Report `06`, PLAT-017, for example `src/main/services/updater/MacSelfUpdater.ts:65`: VERIFIED (code)
   - Report `06`, PLAT-018, for example `src/main/installChannel.ts:36`: VERIFIED (code)
   - Report `06`, PLAT-019, for example `src/main/ipc/registerUpdaterHandlers.ts:163`: VERIFIED (code); restart LIKELY
   - Report `06`, PLAT-020, for example `electron-builder.json5:50`: LIKELY
   - Report `06`, PLAT-021, for example `dev-docs/release-pipeline.md:70`: VERIFIED (code)
   - Report `06`, PLAT-027, for example `scripts/install.sh:51`: VERIFIED (code)
   - Report `06`, PLAT-028, for example `README.md:180`: VERIFIED (code); macOS LIKELY
   - Checks tied to these entries: VB-016, VB-019, VB-023, VB-024, VB-029, VB-030, VB-047
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `README.md`, `electron-builder.json5`, `package.json`; `.github/workflows/`: `installer-smoke.yml`, `release.yml`; `apps/android/android/app/build.gradle`; `build/installer.nsh`; `build/banners/manifest.json`; `dev-docs/`: `android-plan.md`, `in-app-updates.md`, `release-pipeline.md`; `packages/creelbox-mcp/src/environment.ts`; `scripts/install.sh`; `src/main/`: `index.ts`, `installChannel.ts`; `src/main/ipc/registerUpdaterHandlers.ts`; `src/main/services/hotkeyOsNotifier.ts`; `src/main/services/binary/HomebrewRepair.ts`; `src/main/services/updater/MacSelfUpdater.ts`; `tests/scripts/install-script.test.ts`; `tests/unit/`: `install-channel.test.ts`, `mac-self-updater.test.ts`, `updater-handlers.test.ts`
   - New: `changelog.d/install-and-update-channels.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-015 (M-205 needs M-043; M-206 needs M-067); IMP-036 (same file `registerUpdaterHandlers.ts`)
   - Decisions:
     - OD-028 (waits), default (a): Promise only what CI starts or a person tests; Android 64-bit only
   - Owner or outside: OA-13, OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-047, commit 1: look for the Scoop folder in `PORTABLE_EXECUTABLE_FILE` first, then for Scoop's own files beside the program.
   2. M-204, commit 2: report `homebrew` only when the running copy lies in `/Applications` and `brew` confirms it.
   3. M-202, commit 3: unpack next to the app, on the same volume.
   4. M-203, commit 4: remove both fallbacks to the first file, and compare the lowest macOS version before the exchange.
   5. M-205, commit 5: check before the announcement whether the folder can be written; if not, offer the download page.
   6. M-206, commit 6: give each start of the portable version its own folder, and remove old ones at the next start.
   7. M-207, commit 7: ask the app to close through the installer's hook, wait a few seconds, and only then use force.
   8. M-343, commit 8: correct the folder in the Linux script, document where data lies, and offer "also delete my data", switched off.
   9. M-344, commit 9: write the supported systems into the README and its translations (OD-028).
8. **Alternative approaches considered.** *The variable `SCOOP`:* not set for most users. *An own replacement step for updates:* more code to maintain. *Delete data by default:* would also hit a portable copy with the same profile.
9. **Security implications.** The macOS updater still cannot check the publisher; that is IMP-068.
10. **Compatibility implications.** Windows, macOS and Linux, each entry on its own channel. No profile moves. Installer changes need a test on a computer without the app.
11. **Regression risks.** Own installer code has caused crashes before (`dev-docs/release-pipeline.md:70`). The updater code runs in the old version, so a mistake shows only one release later.
12. **Acceptance criteria.**
    - [ ] A Scoop copy is reported as `scoop`, and its notice names Scoop.
    - [ ] An update works from another macOS volume, and an `x64` Mac never gets an `arm64` file.
    - [ ] Running Setup during a download keeps the queue and leaves no `yt-dlp.exe` behind.
    - [ ] Starting the portable version twice deletes no file of the first one.
    - [ ] The README names the same processor types as the packages.
13. **Required tests.**
    - `tests/unit/install-channel.test.ts`, `tests/unit/mac-self-updater.test.ts`, `tests/unit/updater-handlers.test.ts`, `tests/scripts/install-script.test.ts`, the workflow `installer-smoke.yml`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: with this task (Phase 4): VB-016, VB-029; at CP-3 (Phase 6): VB-019, VB-023, VB-024, VB-030, VB-047
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-048.md`. `README.md`, `dev-docs/in-app-updates.md`, `dev-docs/release-pipeline.md`. Changelog: new `changelog.d/install-and-update-channels.fix.md`.

### IMP-049: Window, tray, shortcut and menu on each desktop system

1. **Task ID & title.** IMP-049, Window, tray, shortcut and menu on each desktop system. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane I · Size M (7 points) · Risk Medium · RC-09
2. **Objective.** The window fits small screens, never hides where nothing brings it back, and keys do what users expect.
3. **Problem being solved.** The smallest window is taller than many laptop screens. On Linux the app can hide where no tray exists. On Wayland the shortcut can be dead while it is shown as active. Ctrl+W ends the app.
   - M-070 · PLAT-005 · P2: The smallest allowed window is taller than the screen of many laptops
   - M-071 · PLAT-008 · P2: On Linux, "keep running in the tray" can hide the window where no tray icon exists
   - M-072 · PLAT-010 · P2: On Wayland the global shortcut can be dead while the app shows it as active
   - M-241 · PLAT-025 · P3: Windows and Linux: Ctrl+W closes the whole app and Ctrl+R reloads it
   - M-242 · PLAT-030 · P3: Small desktop differences, collected
4. **Evidence supporting the task.** PLAT-005 and PLAT-025 were reproduced; the tray and Wayland effects are `LIKELY` and need VB-017 and VB-027.
   - Report `06`, PLAT-005, for example `src/shared/constants.ts:97`: VERIFIED (reproduced)
   - Report `06`, PLAT-008, for example `src/main/services/TrayManager.ts:49`: VERIFIED (code); effect LIKELY
   - Report `06`, PLAT-010, for example `src/main/services/HotkeyService.ts:120`: VERIFIED (code); effect LIKELY
   - Report `06`, PLAT-025, for example `src/main/installAppMenu.ts:30`: VERIFIED (reproduced); in the app LIKELY
   - Report `06`, PLAT-030, for example `src/main/services/hotkeyOsNotifier.ts:30`: VERIFIED (code)
   - Checks tied to these entries: VB-014, VB-017, VB-019, VB-026, VB-027, VB-030
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `README.md`, `package.json`; `.github/workflows/release.yml`; `dev-docs/`: `interactive-download.md`, `linux-vm-testing.md`; `flatpak/io.github.MFayizE.Creelbox.yml.in`; `src/main/`: `index.ts`, `installAppMenu.ts`; `src/main/ipc/hotkeyHandlers.ts`; `src/main/services/`: `HotkeyService.ts`, `TrayManager.ts`, `hotkeyOsNotifier.ts`; `src/renderer/src/browserMock.ts`; `src/renderer/src/components/layout/TitleBar.tsx`; `src/renderer/src/components/settings/DownloadSettingsFields.tsx`; `src/renderer/src/components/wizard/ProfileAdvancedPanel.tsx`; `src/renderer/src/dev/browserMockKnobs.ts`; `src/shared/constants.ts`; `src/shared/i18n/locales/en.json`; `tests/main/hotkey-service.test.ts`; `tests/renderer/title-bar.test.tsx`; `tests/unit/`: `hotkey-os-notifier.test.ts`, `linux-desktop-identity.test.ts`, `window-constants.test.ts`, `window-lifecycle.test.ts`
   - New: `changelog.d/window-tray-and-shortcut.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-015 (M-071 needs M-067); IMP-036 (same file `src/main/index.ts`); IMP-048 (same lane, shared notifier file)
   - Decisions:
     - OD-029 (waits), default (a): Keep
     - OD-044 (does not hold up), default (a): Yes, can be switched off
   - Owner or outside: OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-070, commit 1: use the smaller of 760 and the free height of the screen as the minimum, let the content scroll, and correct the unit test.
   2. M-071, commit 2: add the tray permission to the Flatpak, ask the session whether a tray exists, and minimise when it does not.
   3. M-072, commit 3: on Wayland show "waiting for the first press" until a press arrives, and name the desktop's own settings.
   4. M-241, commit 4: set a small menu on Windows and Linux with editing and zoom, and let Ctrl+W close the Explore tab.
   5. M-242, commit 5: repair the collected small points; leave the optional system message for a finished download out until Wave 4 is done (OD-044).
8. **Alternative approaches considered.** *Back to 680 as the minimum:* enough for 1366 × 768, not for 1280 × 720. *Never hide on Linux:* takes the function from KDE users. *Shortcut off by default on Wayland:* honest, but `PRODUCT.md` names it on purpose (OD-029).
9. **Security implications.** The tray permission in the Flatpak names one service only (`org.kde.StatusNotifierWatcher`); no wildcard. Ctrl+W must act on the app’s tabs and never on a page’s own window.
10. **Compatibility implications.** M-070 and M-241 Windows and Linux; M-071 and M-072 Linux. A stored window place outside the screen is replaced, `maximised` is kept.
11. **Regression risks.** The layout below 760 has not been checked. A tray can disappear while the app is hidden; the second start from IMP-015 brings the window back.
12. **Acceptance criteria.**
    - [ ] At 1280 × 672 free space, the footer buttons are visible.
    - [ ] Without a tray, closing the window minimises it.
    - [ ] Ctrl+W on the download page does not end the app; Ctrl+R does nothing.
    - [ ] The shortcut is shown as active only after a real press on Wayland.
13. **Required tests.**
    - `tests/unit/window-constants.test.ts`, `tests/unit/window-lifecycle.test.ts`, `tests/unit/linux-desktop-identity.test.ts`, `tests/main/hotkey-service.test.ts`, `tests/unit/hotkey-os-notifier.test.ts`, `tests/renderer/title-bar.test.tsx`.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: with this task (Phase 4): VB-014, VB-017, VB-026, VB-027; at CP-3 (Phase 6): VB-019, VB-030
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-049.md`. `dev-docs/interactive-download.md` (window size), `README.md` (Linux key store and shortcut). Changelog: new `changelog.d/window-tray-and-shortcut.fix.md`.

### IMP-050: Leftover locks, left-over processes and special disks

1. **Task ID & title.** IMP-050, Leftover locks, left-over processes and special disks. Wave 3 Android & Cross-Platform · `Code/Repo` · Lane I · Size L (11 points) · Risk Medium · RC-02, RC-03, RC-04, RC-08
2. **Objective.** Neither a crash nor a special disk leaves the app stuck, and each such case has its own message.
3. **Problem being solved.** A lock from a crashed start can block the tool download for ever. FFmpeg can go on after a forced quit. Files over 4 GB fail late on FAT32, and browser cookies in unusual places are not explained.
   - M-066 · PLAT-007 · P2: A setup lock left behind can block the tool download at every start, most likely in the Flatpak
   - M-189 · PLAT-015 · P3: After a crash or forced quit on macOS and Linux, FFmpeg can keep downloading unseen
   - M-193 · PLAT-024 · P3: On USB sticks with FAT32, files over 4 GB fail at the end without a usable message
   - M-199 · PLAT-023 · P3: Browser cookies: unusual places not found or explained
   - M-229 · PLAT-022 · P3: On Windows, one busy moment of the virus scanner can fail the tool setup
4. **Evidence supporting the task.** PLAT-007 and PLAT-024 were reproduced; PLAT-015 and PLAT-022 are `LIKELY` (VB-022, VB-026).
   - Report `06`, PLAT-007, for example `src/main/services/binary/ArtifactInstall.ts:118`: VERIFIED (reproduced); Flatpak LIKELY
   - Report `06`, PLAT-015, for example `packages/yt-dlp-bridge/src/runner.ts:39`: LIKELY
   - Report `06`, PLAT-024, for example `packages/ytdlp-errors/src/patterns.ts:75`: VERIFIED (reproduced); texts LIKELY
   - Report `06`, PLAT-023, for example `src/renderer/src/components/wizard/CookiesSettingsFields.tsx:142`: VERIFIED (code); macOS LIKELY
   - Report `06`, PLAT-022, for example `src/main/services/binary/RuntimeBinaryMaterializer.ts:142`: LIKELY
   - Checks tied to these entries: VB-022, VB-026, VB-028, VB-035, VB-043
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `README.md`; `dev-docs/runtime-binaries.md`; `flatpak/creelbox.sh`; `packages/yt-dlp-bridge/src/runner.ts`; `packages/ytdlp-errors/src/patterns.ts`; `packages/ytdlp-errors/tests/classifier.test.ts`; `src/main/index.ts`; `src/main/ipc/appHandlers.ts`; `src/main/services/ExploreSessionService.ts`; `src/main/services/binary/`: `ArtifactInstall.ts`, `FfmpegPackageMaterializer.ts`, `RuntimeBinaryMaterializer.ts`; `src/main/services/download/startupTempSweep.ts`; `src/main/utils/`: `diskSpace.ts`, `process.ts`; `src/renderer/src/components/wizard/CookiesSettingsFields.tsx`; `src/shared/i18n/locales/en.json`; `tests/e2e/fixture-resilience.spec.ts`; `tests/unit/artifact-lock.test.ts`
   - New: `changelog.d/stuck-setup-and-leftovers.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-035 (same tool installation code); IMP-049 (same file `src/main/index.ts`)
   - Decisions: none
   - Owner or outside: OA-17 (section 3.1)
7. **Proposed approach.**
   1. M-066, commit 1: treat a lock as old when it names this process but is not held by it, or when it is older than the longest download; add a random token per start; release locks on quit.
   2. M-229, commit 2: add one helper that repeats a rename for up to two seconds on Windows, and use it in both places.
   3. M-189, commit 3: write group number, start time and program to a small file for each run; at the next start end only groups that still match; wait for children within the 5 seconds of quitting.
   4. M-193, commit 4: add the message "This drive cannot hold files larger than 4 GB", and warn before the download when the disk type is known.
   5. M-199, commit 5: recognise "browser cookies not found or not allowed", and give advice per system.
8. **Alternative approaches considered.** *Remove all locks at start:* fails for development copies that share a folder. *Never start a process group:* children would survive a normal stop. *Search known browser folders alone:* best for users, but the list needs care and touches private data.
9. **Security implications.** Never end a process whose program or start time does not match. Reading another browser's data needs the user's choice.
10. **Compatibility implications.** M-066 mainly Flatpak; M-189 macOS and Linux; M-229 Windows; M-193 and M-199 all systems. One new small file in the profile.
11. **Regression risks.** Ending a foreign process with a reused number is the worst case, so three values must match. A real permission error is reported up to two seconds later on Windows.
12. **Acceptance criteria.**
    - [ ] A lock with the number of this process that it does not hold is removed.
    - [ ] After a forced end during a live stream, the next start ends the left-over FFmpeg and nothing else.
    - [ ] A file that a scanner holds for 300 ms does not fail the setup.
    - [ ] On a FAT32 disk, the message names the limit of 4 GB.
13. **Required tests.**
    - `tests/unit/artifact-lock.test.ts`, `packages/ytdlp-errors/tests/classifier.test.ts`, `tests/e2e/fixture-resilience.spec.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`; `bun run errors:check`
    - Runtime and device checks: with this task (Phase 4): VB-022, VB-026, VB-035; at CP-3 (Phase 6): VB-028, VB-043
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-050.md`. `dev-docs/runtime-binaries.md` (locks), `README.md` (cookies from Snap and Flatpak browsers). Changelog: new `changelog.d/stuck-setup-and-leftovers.fix.md`.

---

## 7. Detailed Implementation Task Specifications — Wave 4 (UI/UX & Accessibility), Wave 5 (Testing & CI Hardening) & Wave 6 (Deferred / Trigger-Gated)

**Wave 4 UI/UX & Accessibility** (8 tasks)

### IMP-051: Harness first: real key presses, axe and contrast checks

1. **Task ID & title.** IMP-051, Harness first: real key presses, axe and contrast checks. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane F · Size M (6 points) · Risk Low · RC-16
2. **Objective.** Every later repair in this wave is protected by a test that acts and looks like a user.
3. **Problem being solved.** Window tests set values directly and miss faults in typing and focus. No automatic check looks at the accessibility of a rendered screen.
   - M-139 · TEST-021 · P2: Window tests set text and clicks directly, never like a user
   - M-140 · TEST-023 · P2: No automatic accessibility check runs on a rendered screen
4. **Evidence supporting the task.** Report `08` counted the direct events; report `07` measured contrast by hand.
   - Report `08`, TEST-021, for example `tests/renderer/wizard-cookies-config.test.tsx:132`: VERIFIED (measured)
   - Report `08`, TEST-023, for example `vite.config.ts:119`: VERIFIED (measured)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`, `package.json`, `vite.config.ts`; `dev-docs/visual-debugging.md`; `tests/renderer/wizard-cookies-config.test.tsx`; `tests/unit/`: `style-contract.test.ts`, `ui-consistency-ratchet.test.ts`
   - New: `tests/browser/accessibility.spec.ts`, `tests/browser/accessibility-known-faults.json`
6. **Prerequisites.**
   - Tasks: IMP-021 (one open change of `package.json` and `bun.lock` at a time)
   - Decisions:
     - OD-032 (waits), default (a): Yes, with a list of known faults that may only shrink
     - OD-033 (waits), default (a): Accept
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-139: add `@testing-library/user-event`; convert the text fields that save while typing, the wizard path with the keyboard only, dialogs and selection tables; add a ratchet that only lets the number of direct changes fall.
   2. M-140: run `axe-core` over the scenarios of the browser suite in both themes, with a list of known faults that may only shrink (OD-032, OD-033).
   3. M-140: extend the contrast test to all token pairs of report `07`, for text and for controls, and to the Android style sheet.
8. **Alternative approaches considered.** *`axe` in the unit test environment:* faster, but it cannot measure contrast or overlap. *Convert all tests at once:* not worth it. *Manual checks only:* found the faults, but cannot stop new ones.
9. **Security implications.** None. `axe-core` (MPL-2.0) is a development tool and is not shipped.
10. **Compatibility implications.** Development only. The browser suite takes longer.
11. **Regression risks.** The first run finds many known faults; list each with its `M` number and do not repair them here. Tests with real key presses are slower, so use them where typing or focus matters.
12. **Acceptance criteria.**
    - [ ] Removing the name of one icon button on a branch fails the check.
    - [ ] The list of known faults names an `M` number for each entry.
    - [ ] The ratchet fails when a new direct change event is added.
13. **Required tests.**
    - `tests/unit/style-contract.test.ts`, `tests/unit/ui-consistency-ratchet.test.ts`, a new browser spec for `axe`.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: none in the register; CP-4 covers it
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-051.md`. `dev-docs/visual-debugging.md` (how to read the list), `DESIGN.md` (contrast limits block a merge). No changelog entry.

### IMP-052: Contrast and states in the desktop's light theme

1. **Task ID & title.** IMP-052, Contrast and states in the desktop's light theme. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane F · Size L (11 points) · Risk Low · RC-13, RC-20
2. **Objective.** Text reaches 4.5:1 and control edges and states reach 3:1 in both desktop themes, and `DESIGN.md` says so.
3. **Problem being solved.** Error labels, switches, chosen chips, empty checkboxes, focus marks and small grey text are too faint in the light theme. Half of `DESIGN.md` describes the old look.
   - M-095 · UIUX-018 · P2: Error and warning labels do not reach the required contrast in the light theme
   - M-096 · UIUX-019 · P2: In the light theme a switch that is on is a lime shape with an invisible knob
   - M-097 · UIUX-020 · P2: In the light theme the chosen quality looks almost the same as the others
   - M-098 · UIUX-021 · P2: Empty checkboxes, "off" switches and input fields are hardly visible against their background
   - M-099 · UIUX-022 · P2: Four fields and the column handles lose their focus mark in the light theme
   - M-278 · UIUX-048 · P3: The small grey text is just below the contrast limit on most surfaces other than a card
   - M-280 · UIUX-053 · P3: Users of the light theme may see one dark frame at the start
   - M-282 · UIUX-059 · P3: Leftovers in the desktop styles, and small breaks of the design rules, collected
   - M-345 · UIUX-057 · P3: Half of `DESIGN.md` still describes the look that was removed
4. **Evidence supporting the task.** Report `07` calculated all values from the tokens; only the dark first frame is `LIKELY` (VB-078).
   - Report `07`, UIUX-018, for example `src/renderer/src/components/ui/badge.tsx:15`: VERIFIED (measured)
   - Report `07`, UIUX-019, for example `src/renderer/src/components/ui/switch.tsx:19`: VERIFIED (measured)
   - Report `07`, UIUX-020, for example `src/renderer/src/components/ui/radio-group.tsx:41`: VERIFIED (measured)
   - Report `07`, UIUX-021, for example `src/renderer/src/components/ui/checkbox.tsx:13`: VERIFIED (measured)
   - Report `07`, UIUX-022, for example `src/renderer/src/styles.css:1339`: VERIFIED (measured)
   - Report `07`, UIUX-048, for example `src/renderer/src/styles/minimal.css:29`: VERIFIED (measured)
   - Report `07`, UIUX-053, for example `src/renderer/index.html:2`: LIKELY
   - Report `07`, UIUX-059, for example `src/renderer/src/styles.css:299`: VERIFIED (measured)
   - Report `07`, UIUX-057, for example `DESIGN.md:5`: VERIFIED (code)
   - Checks tied to these entries: VB-078, VB-080, VB-092, VB-095
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`; `docs/adr/0023-creelbox-has-one-look.md`; `src/renderer/index.html`; `src/renderer/src/`: `App.tsx`, `main.tsx`, `styles.css`; `src/renderer/src/components/explore/`: `ExploreNotice.tsx`, `ExploreSniffer.tsx`; `src/renderer/src/components/queue/`: `QueueCards.tsx`, `QueueInspectorLogs.tsx`, `QueueTableHeaderRow.tsx`, `QueueTopActions.tsx`, `queueSelectionContext.tsx`; `src/renderer/src/components/system/`: `RepairPanel.tsx`, `ThemeToggle.tsx`; `src/renderer/src/components/ui/`: `alert-dialog.tsx`, `alert.tsx`, `badge.tsx`, `button.variants.ts`, `checkbox.tsx`, `dialog.tsx`, `progress.tsx`, `radio-group.tsx`, `switch.tsx`; `src/renderer/src/components/wizard/`: `DownloadProfilesManageTab.tsx`, `DownloadProfilesSettingsTab.tsx`, `ProfileLibraryToolbar.tsx`, `UrlStreamDeck.tsx`; `src/renderer/src/components/wizard/format/FormatLine.tsx`; `src/renderer/src/styles/minimal.css`; `tests/unit/`: `style-contract.test.ts`, `toggle-styling-invariants.test.ts`, `ui-consistency-ratchet.test.ts`
   - New: `changelog.d/light-theme-contrast.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-010 (M-095 needs M-008); IMP-051 (the contrast harness first)
   - Decisions:
     - OD-032 (waits), default (a): Yes, with a list of known faults that may only shrink
   - Owner or outside: OA-18 (section 3.1)
7. **Proposed approach.**
   1. M-095, commit 1: darken `--destructive` to about 44 % and `--warning` to about 31 % lightness, and mark hover with the border.
   2. M-278, commit 2: use `#567067` in light and `#7f9c92` in dark for `--text-subtle`.
   3. M-098, commit 3: add the token `--control-edge` and use it for checkboxes, radio buttons, the "off" switch and the list in Explore.
   4. M-096, commit 4: use the dark knob in both themes, with a border around the "on" track.
   5. M-097, commit 5: mark the chosen chip with border, fill and a small tick.
   6. M-099, commit 6: use `--ring` for the focus mark in all five places.
   7. M-280, commit 7: set the theme class in `main.tsx` before the first drawing.
   8. M-282, commit 8: remove unused rules and tokens, share one backdrop class, and make `role="alert"` a choice.
   9. M-345, commit 9: rewrite the header and three chapters of `DESIGN.md` from the current tokens, with the table of allowed pairs.
8. **Alternative approaches considered.** *Solid labels with white text:* pass, but `DESIGN.md` asks for a quiet tint. *A darker `--border-strong` everywhere:* changes all cards and buttons. *A script in `index.html` for the theme:* the page policy refuses it.
9. **Security implications.** No effect: colours and style rules. Warnings that can be read are part of safe use.
10. **Compatibility implications.** Desktop, mostly the light theme. No layout changes.
11. **Regression risks.** Colour changes touch many snapshots. The change of the "chosen" chip must not move the grid, so do not use bold text.
12. **Acceptance criteria.**
    - [ ] The contrast test covers every pair in the new table, and the list of known faults loses these entries.
    - [ ] The colour values in the header of `DESIGN.md` equal the tokens in `minimal.css`.
    - [ ] A recording at 60 frames per second shows no dark frame in the light theme.
13. **Required tests.**
    - `tests/unit/style-contract.test.ts`, `tests/unit/toggle-styling-invariants.test.ts`, `tests/unit/ui-consistency-ratchet.test.ts`, the kit page in both themes.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: with this task (Phase 4): VB-078, VB-080, VB-095; at CP-4 (Phase 6): VB-092
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-052.md`. `DESIGN.md`, `docs/adr/0023-creelbox-has-one-look.md` only if a rule changes. Changelog: new `changelog.d/light-theme-contrast.fix.md`.

### IMP-053: Keyboard focus, headings and answers in the wizard

1. **Task ID & title.** IMP-053, Keyboard focus, headings and answers in the wizard. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane D · Size L (14 points) · Risk Medium · RC-07, RC-14
2. **Objective.** A keyboard or screen reader user can walk from link to queue without losing the place.
3. **Problem being solved.** Each step of the wizard drops the focus, headings do not name the step, results are not announced, and "back" deletes a loaded playlist.
   - M-102 · UIUX-002 · P2: Each step of the wizard, and many list actions, throw away the keyboard focus
   - M-106 · UIUX-009 · P2: The "back" link of the wizard deletes the loaded playlist, while the navigation bar keeps it
   - M-109 · UIUX-013 · P2: The result of a link check is not announced
   - M-220 · FUNC-038 · P3: The remove button in the batch list does nothing for links that share a line
   - M-221 · FUNC-039 · P3: The file name shown on the link tab ignores the global file name pattern
   - M-288 · UIUX-046 · P3: The review step has three main buttons with three names for the same action
   - M-289 · UIUX-047 · P3: Headings do not say on which step or screen the user is
   - M-293 · UIUX-060 · P3: Small points in the wizard and the profiles, collected
4. **Evidence supporting the task.** Report `07` measured the focus after each step with the real components.
   - Report `07`, UIUX-002, for example `src/renderer/src/components/layout/WizardPanel.tsx:132`: VERIFIED (measured)
   - Report `07`, UIUX-009, for example `src/renderer/src/components/wizard/WizardHeader.tsx:50`: VERIFIED (measured)
   - Report `07`, UIUX-013, for example `src/renderer/src/components/wizard/UrlPeekCard.tsx:61`: VERIFIED (measured)
   - Report `05`, FUNC-038, for example `src/renderer/src/components/wizard/urlDeckHelpers.ts:36`: VERIFIED (reproduced)
   - Report `05`, FUNC-039, for example `src/renderer/src/components/wizard/UrlStreamDeck.tsx:220`: VERIFIED (reproduced)
   - Report `07`, UIUX-046, for example `DESIGN.md:251`: VERIFIED (measured)
   - Report `07`, UIUX-047, for example `src/renderer/src/components/wizard/WizardHeader.tsx:55`: VERIFIED (measured)
   - Report `07`, UIUX-060, for example `src/renderer/src/components/wizard/UrlStreamDeck.tsx:258`: VERIFIED (code)
   - Checks tied to these entries: VB-079, VB-090
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`; `src/renderer/src/components/layout/`: `TopBar.tsx`, `WizardPanel.tsx`; `src/renderer/src/components/ui/`: `card.tsx`, `empty.tsx`; `src/renderer/src/components/wizard/`: `DownloadProfilesManageTab.tsx`, `DownloadProfilesSettingsTab.tsx`, `PlaylistProbeLoading.tsx`, `PlaylistScopeControl.tsx`, `ProfileAdvancedPanel.tsx`, `ProfileEditLine.tsx`, `StepConfirm.tsx`, `StepError.tsx`, `StepPlaylistItems.tsx`, `SubtitleFields.tsx`, `UrlBatchList.tsx`, `UrlPeekCard.tsx`, `UrlStreamDeck.tsx`, `WizardHeader.tsx`, `WizardStepFooterActions.tsx`, `WizardSummary.tsx`, `urlDeckHelpers.ts`, `usePlaylistDeleteShortcut.ts`; `src/renderer/src/components/wizard/format/VideoColumn.tsx`; `src/renderer/src/store/wizard/`: `commands.ts`, `wizardDialogs.ts`; `src/shared/downloadProfiles.ts`; `tests/unit/url-deck-helpers.test.ts`
   - New: `changelog.d/wizard-keyboard-and-back.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-028 (M-106 needs M-052); IMP-029 (same file `probeOrchestrator.ts`); IMP-030 (same link field files); IMP-051 (real key presses first)
   - Decisions:
     - OD-016 (waits), default (a): Keep the result, stay on the screen
   - Owner or outside: OA-18 (section 3.1)
7. **Proposed approach.**
   1. M-289, commit 1: give each step one `h2` with its name and each screen one `h1`; let `CardTitle`, `EmptyTitle` and `Panel` take a heading level.
   2. M-102, commit 2: focus the heading of the new step, and the next item after a list action.
   3. M-109, commit 3: put `role="status"` on the result under the field and on the count, and focus a heading on the error step.
   4. M-106, commit 4: let "back" keep the state, show "Continue your download", and add "Start over" (OD-016).
   5. M-288, commit 5: keep the strong style for one button per step, with the same words for the same action.
   6. M-220, commit 6: remove the matching link and not the whole line in the batch list.
   7. M-221, commit 7: use the global file name pattern for the name on the link tab.
   8. M-293, commit 8: repair the collected small points in wizard and profiles.
8. **Alternative approaches considered.** *Announce "Step 2 of 4" only:* less work, but the focus is still lost. *Focus the first control:* skips the explanation above it. *Ask before going back:* keeps two rules for the same step.
9. **Security implications.** "Continue your download" may restore the link and the choices, but no sign-in data. Titles from websites stay plain text when they become headings.
10. **Compatibility implications.** Desktop. "Back" changes its meaning; name it in the changelog. New texts in English only.
11. **Regression risks.** Late-loading steps must be ready before the focus moves. Removing a link must not cut a longer link that starts the same way.
12. **Acceptance criteria.**
    - [ ] After "Continue", the heading of the new step has the focus.
    - [ ] Selected videos are still selected after "back"; "Start over" empties them.
    - [ ] `https://vimeo.com/1` can be removed next to `https://vimeo.com/11`.
    - [ ] Each step has exactly one heading of level 1 and one button with the strong style.
13. **Required tests.**
    - Component tests for each step with `user-event`; `tests/unit/url-deck-helpers.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: with this task (Phase 4): VB-079, VB-090
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-053.md`. `DESIGN.md` (one strong button per step, focus rule). Changelog: new `changelog.d/wizard-keyboard-and-back.fix.md`.

### IMP-054: Panels, dialogs and interface size

1. **Task ID & title.** IMP-054, Panels, dialogs and interface size. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane F · Size L (13 points) · Risk Medium · RC-14
2. **Objective.** Whatever covers the screen behaves as a dialog, fits into the window, and grows with the chosen interface size.
3. **Problem being solved.** Two side panels cover the screen without being dialogs, one opens behind the web page, large dialogs can be higher than the window, and "Interface size" leaves out dialogs and menus.
   - M-103 · UIUX-005 · P2: Explore: below about 960 px the list of found videos opens behind the web page
   - M-110 · UIUX-024 · P2: Two side panels cover the screen but do not behave as dialogs for keyboard and screen reader
   - M-111 · UIUX-025 · P2: The start and repair screen leaves the hidden app behind it in the Tab order
   - M-112 · UIUX-026 · P2: "Interface size" does not change dialogs, menus, hints and messages, and the layout does not react to it
   - M-113 · UIUX-027 · P2: Large dialogs can be higher than the window, and then their buttons cannot be reached
   - M-290 · UIUX-051 · P3: Explore: page tabs and list boxes have the look of standard controls but not their behaviour
   - M-291 · UIUX-052 · P3: Hints close when the pointer moves onto them
4. **Evidence supporting the task.** Read from the components; the covered panel and the high dialogs are `LIKELY` (VB-075, VB-077).
   - Report `07`, UIUX-005, for example `src/renderer/src/components/explore/exploreLayout.ts:3`: LIKELY
   - Report `07`, UIUX-024, for example `src/renderer/src/components/queue/QueueManagerTab.tsx:37`: VERIFIED (code)
   - Report `07`, UIUX-025, for example `src/renderer/src/App.tsx:195`: VERIFIED (code)
   - Report `07`, UIUX-026, for example `src/renderer/src/App.tsx:194`: VERIFIED (code)
   - Report `07`, UIUX-027, for example `src/renderer/src/components/ui/dialog.tsx:41`: LIKELY
   - Report `07`, UIUX-051, for example `src/renderer/src/components/explore/ExploreTabStrip.tsx:14`: VERIFIED (code)
   - Report `07`, UIUX-052, for example `src/renderer/src/components/ui/tooltip.tsx:15`: VERIFIED (code)
   - Checks tied to these entries: VB-075, VB-076, VB-077, VB-079, VB-090, VB-091
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`; `dev-docs/in-app-browser-spec.md`; `src/renderer/src/App.tsx`; `src/renderer/src/components/console/Inspector.tsx`; `src/renderer/src/components/explore/`: `ExploreSniffer.tsx`, `ExploreTab.tsx`, `ExploreTabStrip.tsx`, `ExploreToolbar.tsx`, `exploreLayout.ts`; `src/renderer/src/components/layout/WizardPanel.tsx`; `src/renderer/src/components/queue/QueueManagerTab.tsx`; `src/renderer/src/components/shared/useWidthBreakpoint.ts`; `src/renderer/src/components/system/`: `AboutDialog.tsx`, `RepairPanel.tsx`, `ShareDialog.tsx`, `WarmupSplash.tsx`; `src/renderer/src/components/ui/`: `alert-dialog.tsx`, `dialog.tsx`, `tooltip.tsx`; `src/shared/`: `constants.ts`, `schemas.ts`; `tests/browser/explore-layout.spec.ts`
   - New: `changelog.d/panels-and-interface-size.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-051 (real key presses first); IMP-052 (same shared style files)
   - Decisions: none
   - Owner or outside: OA-18 (section 3.1)
7. **Proposed approach.**
   1. M-113, commit 1: limit both dialog components to the window height and let the content scroll.
   2. M-110, commit 2: use the existing `Sheet` for the covering form of both panels.
   3. M-103, commit 3: use the same `Sheet` for the list of found videos below 896 px, so that the web page steps aside.
   4. M-111, commit 4: set `inert` on the hidden app behind the start screen, and focus the title of the repair screen.
   5. M-112, commit 5: let the setting change the zoom of the whole window, up to 200 %.
   6. M-290, commit 6: give Explore's tabs, list boxes and toolbar the behaviour of standard controls.
   7. M-291, commit 7: keep hints open when the pointer moves onto them, except in tables and chips.
8. **Alternative approaches considered.** *A hand-made focus trap:* repeats what the library does and is easy to get wrong. *Limits in each dialog:* will be forgotten again. *`zoom` on the page root:* smaller, but leaves layout rules wrong.
9. **Security implications.** `inert` on the hidden app behind the start screen stops keys from reaching buttons that cannot be seen. The zoom value still passes the schema.
10. **Compatibility implications.** Desktop. The stored interface size keeps its meaning; Ctrl and plus and the setting must not multiply.
11. **Regression risks.** Dialogs with their own scroll area must not get a second scroll bar. The place of the web page in Explore must follow the new zoom.
12. **Acceptance criteria.**
    - [ ] At 1,024 px, opening the details moves the focus into a dialog, and Escape gives it back.
    - [ ] At zoom 2 and 720 × 760, every dialog fits and its last button can be reached.
    - [ ] Below 896 px, opening the list hides the web page.
    - [ ] At 150 %, dialogs and menus are larger too.
13. **Required tests.**
    - Component tests with `user-event`, `tests/browser/explore-layout.spec.ts`, a browser test for dialog height.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: with this task (Phase 4): VB-075, VB-076, VB-077, VB-079, VB-090; at CP-4 (Phase 6): VB-091
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-054.md`. `DESIGN.md` (covering panels), `dev-docs/in-app-browser-spec.md` (panel over the page). Changelog: new `changelog.d/panels-and-interface-size.fix.md`.

### IMP-055: Lists, tables and fields that say what they are

1. **Task ID & title.** IMP-055, Lists, tables and fields that say what they are. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane C · Size L (17 points) · Risk Medium · RC-14
2. **Objective.** Lists, tables and fields have correct roles, names and states, and no text is cut without a way to read it.
3. **Problem being solved.** Every second checkbox in the playlist does nothing with the space bar. Cards hide their buttons from screen readers. Sort state, field names and reasons for grey buttons are missing.
   - M-107 · UIUX-011 · P2: In the playlist list, each second checkbox does nothing with the space bar
   - M-108 · UIUX-012 · P2: Several fields have no name, and their errors are not linked to them
   - M-114 · UIUX-029 · P2: Buttons are grey without saying why, also "Save" in the profile editor
   - M-115 · UIUX-034 · P2: The card view of Downloads has a list role that hides its buttons from screen readers
   - M-116 · UIUX-035 · P2: The Downloads table does not tell a screen reader how it is sorted
   - M-117 · UIUX-036 · P2: Pinned profiles cannot be reordered with the keyboard, although the card says how
   - M-286 · UIUX-044 · P3: The reason of a failed update is cut off after one line
   - M-287 · UIUX-045 · P3: Long texts are cut without a way to read the rest
   - M-292 · UIUX-054 · P3: A few details stay on the left side in right-to-left languages
4. **Evidence supporting the task.** Report `07` measured the double checkbox and the tab stops of the table header.
   - Report `07`, UIUX-011, for example `src/renderer/src/components/wizard/PlaylistItemRow.tsx:84`: VERIFIED (measured)
   - Report `07`, UIUX-012, for example `src/renderer/src/components/wizard/PlaylistScopeControl.tsx:139`: VERIFIED (measured)
   - Report `07`, UIUX-029, for example `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:284`: VERIFIED (code)
   - Report `07`, UIUX-034, for example `src/renderer/src/components/queue/QueueCards.tsx:60`: VERIFIED (code)
   - Report `07`, UIUX-035, for example `src/renderer/src/components/queue/useQueueManagerColumns.tsx:52`: VERIFIED (code)
   - Report `07`, UIUX-036, for example `src/renderer/src/components/wizard/PinnedProfileDock.tsx:102`: VERIFIED (measured)
   - Report `07`, UIUX-044, for example `src/renderer/src/components/system/UpdateBanner.tsx:58`: VERIFIED (code)
   - Report `07`, UIUX-045, for example `src/renderer/src/components/shared/OptionCard.tsx:22`: VERIFIED (code)
   - Report `07`, UIUX-054, for example `src/renderer/src/components/wizard/ProfilePicker.tsx:139`: VERIFIED (code)
   - Checks tied to these entries: VB-081, VB-087, VB-088, VB-089
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `DESIGN.md`, `PRODUCT.md`; `src/renderer/src/styles.css`; `src/renderer/src/components/explore/ExploreSettingsPanel.tsx`; `src/renderer/src/components/queue/`: `QueueCards.tsx`, `QueueTableHeaderRow.tsx`, `useQueueManagerColumns.tsx`; `src/renderer/src/components/shared/`: `FilenameTemplateField.tsx`, `LimitRatePicker.tsx`, `OptionCard.tsx`; `src/renderer/src/components/system/UpdateBanner.tsx`; `src/renderer/src/components/ui/sonner.tsx`; `src/renderer/src/components/wizard/`: `DownloadProfileEditor.tsx`, `DownloadProfilesManageTab.tsx`, `NetworkPacingSettings.tsx`, `PinnedProfileDock.tsx`, `PlaylistItemRow.tsx`, `PlaylistScopeControl.tsx`, `ProfilePicker.tsx`, `ProfileVideoPanel.tsx`, `StepConfirm.tsx`, `StepFolderConfirm.tsx`, `UrlPeekCard.tsx`, `WizardStepFooterActions.tsx`; `src/renderer/src/components/wizard/format/FormatFooter.tsx`; `tests/browser/queue-manager-workbench.spec.ts`
   - New: `changelog.d/lists-for-keyboard-and-screen-readers.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-024 (same files of the Downloads screen); IMP-051 (real key presses first)
   - Decisions: none
   - Owner or outside: OA-18 (section 3.1)
7. **Proposed approach.**
   1. M-107, commit 1: make the shared `Checkbox` the only control in a playlist row, named after the video.
   2. M-108, commit 2: give each field a name, and link its error with `aria-describedby` and `aria-invalid`.
   3. M-115, commit 3: use `list` and `listitem` for the cards, and take the card out of the tab order.
   4. M-116, commit 4: set `aria-sort`, and make the table header one tab stop.
   5. M-117, commit 5: add a grip button with translated instructions for moving pinned profiles.
   6. M-114, commit 6: use `Hint` with the reason and `focusableWhenDisabled` for every grey button.
   7. M-286, commit 7: show the full reason of a failed update, with `role="alert"`.
   8. M-287, commit 8: let explanations wrap, and use `Hint reveal` for titles and folders.
   9. M-292, commit 9: use `start` and `end` in place of `left` and `right`.
8. **Alternative approaches considered.** *A full `grid` with arrow keys for cards:* the most complete solution, but much more code; the table offers part of it. *"Move left" and "Move right" in a menu:* easier on touch screens, but more texts. *Direction in the button name:* works, but `aria-sort` is the standard.
9. **Security implications.** Titles and names from websites go into labels and hints; keep them plain text and limit their length.
10. **Compatibility implications.** Desktop, all languages; M-292 mainly Arabic, Hebrew and Persian.
11. **Regression risks.** Tests that read `aria-checked` from the row must change. The library for moving columns sets the role of a cell, so check that both attributes end on one element.
12. **Acceptance criteria.**
    - [ ] Tab and space change the selection of a row exactly once.
    - [ ] A sorted column reports `aria-sort="ascending"`.
    - [ ] Every input in Settings and in the wizard has a name.
    - [ ] No component uses `left-`, `right-`, `text-left` or `text-right` outside a short list.
13. **Required tests.**
    - Component tests with `user-event`; `tests/browser/queue-manager-workbench.spec.ts`; the `axe` list loses these entries.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: with this task (Phase 4): VB-081, VB-087, VB-088, VB-089
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-055.md`. `DESIGN.md` (lists, reasons for grey buttons), `PRODUCT.md` stays as it is. Changelog: new `changelog.d/lists-for-keyboard-and-screen-readers.fix.md`.

### IMP-056: Profiles, settings and tray without silent losses

1. **Task ID & title.** IMP-056, Profiles, settings and tray without silent losses. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane E · Size L (10 points) · Risk Low · RC-08, RC-09, RC-14
2. **Objective.** No edit is thrown away without a question, every deletion can be undone, and "Saved" is only shown when it is true.
3. **Problem being solved.** Escape discards all changes of a profile, deleting is immediate and unnamed, "Saved ✓" also appears after a failure, and several small faults sit in settings, tray and menu.
   - M-104 · UIUX-007 · P2: One press of Escape throws away all changes in the profile editor
   - M-105 · UIUX-008 · P2: Deleting or resetting a profile happens at once, and the button does not say which profile
   - M-230 · FUNC-049 · P3: "Embed chapters" does nothing for audio-only profiles, and editing the built-in one turns chapters off
   - M-231 · FUNC-050 · P3: Two small faults on the Settings screen: the minus button and the search
   - M-232 · FUNC-052 · P3: Profile list: wrong pin display, and the "keep one profile" rule can be bypassed
   - M-243 · FUNC-051 · P3: Three small tray faults: "Open" hides the window, the old language stays, and a click on the message does nothing
   - M-244 · PLAT-026 · P3: The macOS menu bar is half English in every other language
   - M-283 · UIUX-041 · P3: Settings shows "Saved ✓" also when saving failed
   - M-284 · UIUX-042 · P3: "Cancel" in the shortcut recorder does nothing when it is clicked
   - M-285 · UIUX-043 · P3: An own waiting time that is not allowed stays on screen but is not saved
4. **Evidence supporting the task.** Report `07` measured the lost edits; the profile and settings faults were reproduced in report `05`.
   - Report `07`, UIUX-007, for example `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:176`: VERIFIED (measured)
   - Report `07`, UIUX-008, for example `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:310`: VERIFIED (measured)
   - Report `05`, FUNC-049, for example `src/renderer/src/store/wizard/downloadProfileDraft.ts:365`: VERIFIED (reproduced)
   - Report `05`, FUNC-050, for example `src/renderer/src/components/settings/DownloadSettingsFields.tsx:76`: VERIFIED (reproduced)
   - Report `05`, FUNC-052, for example `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:58`: VERIFIED (reproduced)
   - Report `05`, FUNC-051, for example `src/main/services/TrayManager.ts:127`: VERIFIED (code)
   - Report `06`, PLAT-026, for example `src/main/appMenu.ts:57`: VERIFIED (code)
   - Report `07`, UIUX-041, for example `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:180`: VERIFIED (code)
   - Report `07`, UIUX-042, for example `src/renderer/src/components/wizard/HotkeySettingsSection.tsx:96`: VERIFIED (measured)
   - Report `07`, UIUX-043, for example `src/renderer/src/components/wizard/NetworkPacingSettings.tsx:72`: VERIFIED (measured)
   - Checks tied to these entries: VB-017, VB-095
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `src/main/`: `appMenu.ts`, `index.ts`; `src/main/ipc/registerIpcHandlers.ts`; `src/main/services/TrayManager.ts`; `src/renderer/src/components/settings/DownloadSettingsFields.tsx`; `src/renderer/src/components/wizard/`: `DownloadProfileEditor.tsx`, `DownloadProfilesHome.tsx`, `DownloadProfilesManageTab.tsx`, `DownloadProfilesSettingsTab.tsx`, `HotkeySettingsSection.tsx`, `NetworkPacingSettings.tsx`, `ProfileAdvancedPanel.tsx`, `pinnedProfiles.ts`; `src/renderer/src/components/wizard/format/WizardProfileLine.tsx`; `src/renderer/src/store/uiSlice.ts`; `src/renderer/src/store/wizard/downloadProfileDraft.ts`; `src/shared/`: `downloadProfiles.ts`, `settingLimits.ts`; `tests/renderer/`: `download-connections-setting.test.tsx`, `download-profile-editor.test.tsx`, `pinned-profiles.test.ts`, `settings-sections.test.tsx`; `tests/unit/`: `app-menu.test.ts`, `download-profiles.test.ts`, `tray-manager.test.ts`
   - New: `changelog.d/profiles-and-settings-care.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-014 (M-232 needs M-056; M-285 needs M-057); IMP-015 (M-243 needs M-067); IMP-024 (M-283 needs M-026); IMP-037 (same settings store); IMP-051 (real key presses first)
   - Decisions:
     - OD-015 (waits), default (a): Clear only finished rows; Undo for removing; a question for “Cancel all” and for unsaved edits
   - Owner or outside: OA-17, OA-18 (section 3.1)
7. **Proposed approach.**
   1. M-104, commit 1: ask "Keep editing" or "Discard changes" when the draft differs (OD-015).
   2. M-105, commit 2: show "Profile deleted" with Undo for about eight seconds, and put the profile name into the labels.
   3. M-283, commit 3: let the "Saved" mark follow the answer of the store.
   4. M-232, commit 4: count only visible pins, drop deleted ones, and apply "keep one profile" to deletion.
   5. M-230, commit 5: save the chapters switch for audio, or hide it where it cannot apply.
   6. M-231, commit 6: set a lower limit per row, and show all rows of a heading that matches the search.
   7. M-285, commit 7: show the allowed range for a waiting time that is refused.
   8. M-284, commit 8: let "Cancel" end the recording of a shortcut.
   9. M-243, commit 9: repair the three tray faults with the shared "show window" helper.
   10. M-244, commit 10: give each standard entry of the macOS menu a translated text.
8. **Alternative approaches considered.** *Save each profile change at once:* a larger change of how the editor works. *A question before deleting:* safer, but interrupts; Undo fits OD-015. *Remove the "Saved" mark:* honest, but the feedback is useful.
9. **Security implications.** The question before unsaved edits must not hold up a forced quit. The Undo of a deleted profile keeps it in memory only.
10. **Compatibility implications.** Desktop; M-244 macOS only. About 20 new menu texts; English first (ADR 0017).
11. **Regression risks.** Undo must bring back order, pins and the active profile. The click on the tray icon stays a toggle, as a test expects.
12. **Acceptance criteria.**
    - [ ] Escape with a changed draft opens a question; without a change it closes at once.
    - [ ] Undo puts the profile back in the same place with the same pin.
    - [ ] A refused save shows an error and no "Saved".
    - [ ] "Open" in the tray always shows the window.
13. **Required tests.**
    - `tests/renderer/download-profile-editor.test.tsx`, `tests/renderer/pinned-profiles.test.ts`, `tests/unit/download-profiles.test.ts`, `tests/renderer/settings-sections.test.tsx`, `tests/renderer/download-connections-setting.test.tsx`, `tests/unit/tray-manager.test.ts`, `tests/unit/app-menu.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`
    - Runtime and device checks: with this task (Phase 4): VB-017, VB-095
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-056.md`. No other document. Changelog: new `changelog.d/profiles-and-settings-care.fix.md`.

### IMP-057: Android colours, system bars and large text

1. **Task ID & title.** IMP-057, Android colours, system bars and large text. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane H · Size L (13 points) · Risk Medium · RC-13, RC-15
2. **Objective.** Everything on Android is readable in both themes, at every text size, and never lies under the system buttons.
3. **Problem being solved.** Focus marks and switches are lime on white. Three mechanisms handle the system bars, so buttons can be covered. Large text hides the buttons of a question. Some colour names mean something else than on the desktop.
   - M-100 · UIUX-023 · P2: In the light theme, focus marks and switches are drawn in lime on white
   - M-121 · UIUX-010 · P2: System buttons and the keyboard can cover the end of sheets, Settings and Explore's bar
   - M-125 · UIUX-028 · P2: With the largest text size, labels collide and a question can lose its buttons
   - M-279 · UIUX-049 · P3: Placeholders and small labels are slightly below the contrast limit
   - M-281 · UIUX-058 · P3: Android has its own colours, and some names mean something else than on the desktop
   - M-297 · MOD-021 · P3: Three mechanisms handle system bars and the keyboard
   - M-300 · UIUX-055 · P3: On tablets and sideways, messages in Explore are hidden behind the web page
   - M-301 · UIUX-056 · P3: System bars and browser-drawn parts follow the phone's theme, not the app's
   - M-302 · UIUX-061 · P3: Small breaks of the Android design rules, collected
4. **Evidence supporting the task.** Report `07` calculated the contrast; the covered ends and large text are `LIKELY` and need a phone (VB-082, VB-083).
   - Report `07`, UIUX-023, for example `apps/android/src/ui/androidPrototype.css:550`: VERIFIED (measured)
   - Report `07`, UIUX-010, for example `dev-docs/android-design.md:94`: LIKELY
   - Report `07`, UIUX-028, for example `dev-docs/android-design.md:230`: LIKELY
   - Report `07`, UIUX-049, for example `apps/android/src/ui/androidPrototype.css:67`: VERIFIED (measured)
   - Report `07`, UIUX-058, for example `dev-docs/android-design.md:57`: VERIFIED (measured)
   - Report `04`, MOD-021, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxInsetsPlugin.kt:31`: VERIFIED (code)
   - Report `07`, UIUX-055, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:68`: LIKELY
   - Report `07`, UIUX-056, for example `apps/android/src/bridge/capacitorRuntime.ts:29`: LIKELY
   - Report `07`, UIUX-061, for example `dev-docs/android-design.md:225`: VERIFIED (code)
   - Checks tied to these entries: VB-048, VB-082, VB-083, VB-085, VB-086
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/`: `capacitor.config.ts`, `index.html`; `apps/android/android/app/src/main/java/com/creelbox/app/`: `CreelboxExplorePlugin.kt`, `CreelboxInsetsPlugin.kt`; `apps/android/src/AndroidApp.tsx`; `apps/android/src/bridge/capacitorRuntime.ts`; `apps/android/src/ui/`: `BottomSheet.tsx`, `DownloadsScreen.tsx`, `ErrorNotice.tsx`, `PullScreen.tsx`, `SettingsScreen.tsx`, `androidPrototype.css`; `dev-docs/android-design.md`; `src/renderer/src/styles.css`
   - New: `changelog.d/android-readable-everywhere.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-009 (M-297 needs M-074); IMP-044 (same file `capacitor.config.ts`); IMP-051 (the contrast check reads the Android style sheet)
   - Decisions:
     - OD-031 (waits), default (a): Take the desktop values and add the icons
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-281, commit 1: write down the wanted differences, take all other values from the desktop, and rename four misleading names (OD-031).
   2. M-100, commit 2: use `--border-acc` for focus and for a switch that is on.
   3. M-279, commit 3: use `#567067` for placeholders and small labels in the light theme.
   4. M-297, commit 4: set `SystemBars.insetsHandling` to `disable`, so that today's behaviour is a choice; keep the larger change for the next redesign.
   5. M-121, commit 5: add the missing spaces for sheets, Settings, Explore's bar and the keyboard.
   6. M-125, commit 6: let dialogs scroll and rows wrap at large text sizes.
   7. M-301, commit 7: set `color-scheme` in both themes, and the style of the navigation bar with the status bar.
   8. M-300, commit 8: show messages in Explore above its bar and shrink the page meanwhile.
   9. M-302, commit 9: repair the collected small breaks of the design rules.
8. **Alternative approaches considered.** *Limit the text size to 130 %:* quick, but breaks the accessibility rule. *Move to Capacitor's own spaces now:* the variables have other names; do it with a redesign. *Hide the page during a message:* flickers.
9. **Security implications.** In Explore, the app’s own messages must stay outside the web page, so that a page can neither cover nor copy them.
10. **Compatibility implications.** Android 8 and later, phone and tablet. No data changes.
11. **Regression risks.** A wrong space hides buttons behind the system bar, and a double one leaves a gap. IMP-009 removed `captureInput`, so test the keyboard again.
12. **Acceptance criteria.**
    - [ ] The contrast test covers `androidPrototype.css` in both themes.
    - [ ] With three-button navigation, the last button of each sheet can be pressed.
    - [ ] At 360 × 640 px with doubled text, no navigation label overlaps and each question can be answered.
    - [ ] Phone light with app dark, and the reverse, show readable system bars.
13. **Required tests.**
    - `apps/android/tests/style-contract.test.ts` with `postcss`, component tests for headings and badges. Device: VB-048, VB-082, VB-083, VB-085, VB-086, screenshots on Android 8, 14 and 16.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 4): VB-048, VB-082, VB-083, VB-085, VB-086
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-057.md`. `dev-docs/android-design.md` (colours, spaces, badges). Changelog: new `changelog.d/android-readable-everywhere.fix.md`.

### IMP-058: Android states, focus and messages for everyone

1. **Task ID & title.** IMP-058, Android states, focus and messages for everyone. Wave 4 UI/UX & Accessibility · `Code/Repo` · Lane H · Size L (21 points) · Risk Medium · RC-15
2. **Objective.** TalkBack says what is chosen, what is running and what went wrong, and messages stay long enough to be used.
3. **Problem being solved.** Chosen filters, formats and profiles are not announced. Sheets do not take the focus. Progress and errors are silent or vanish after 2.6 seconds. Explore shows neither loading nor errors.
   - M-119 · UIUX-003 · P2: TalkBack does not say which filter, format, profile or tab is chosen
   - M-120 · UIUX-004 · P2: Sheets and dialogs do not take the focus, and the page behind them stays reachable
   - M-122 · UIUX-014 · P2: Progress, loading and results are not announced
   - M-123 · UIUX-015 · P2: Explore shows neither loading nor errors, and has no reload button
   - M-124 · UIUX-016 · P2: Explore's address field shows a few letters and stops following the input after "Go"
   - M-126 · UIUX-030 · P2: "Quick Pull" looks idle while a playlist is being read
   - M-127 · UIUX-031 · P2: Why a download waits is not read aloud, not in its details, and cut with larger text
   - M-128 · UIUX-032 · P2: Error messages disappear after 2.6 seconds
   - M-129 · UIUX-033 · P2: The main button of Explore is about 29 dp high instead of 48
   - M-298 · UIUX-039 · P3: In the playlist sheet, "All" ignores the filter, and a filter without result shows nothing
   - M-299 · UIUX-040 · P3: Three gaps in questions and Undo
4. **Evidence supporting the task.** Report `07` measured roles and focus in the real screens; the spoken result needs TalkBack (VB-093, VB-094).
   - Report `07`, UIUX-003, for example `apps/android/src/ui/InteractiveSheet.tsx:312`: VERIFIED (code)
   - Report `07`, UIUX-004, for example `apps/android/src/ui/BottomSheet.tsx:50`: VERIFIED (measured)
   - Report `07`, UIUX-014, for example `apps/android/src/ui/InteractiveSheet.tsx:213`: VERIFIED (measured)
   - Report `07`, UIUX-015, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:259`: VERIFIED (code)
   - Report `07`, UIUX-016, for example `apps/android/src/ui/ExploreScreen.tsx:80`: VERIFIED (measured)
   - Report `07`, UIUX-030, for example `apps/android/src/AndroidApp.tsx:471`: VERIFIED (measured)
   - Report `07`, UIUX-031, for example `apps/android/src/ui/DownloadsScreen.tsx:132`: VERIFIED (measured)
   - Report `07`, UIUX-032, for example `apps/android/src/AndroidApp.tsx:303`: VERIFIED (code)
   - Report `07`, UIUX-033, for example `apps/android/src/ui/androidPrototype.css:783`: VERIFIED (measured)
   - Report `07`, UIUX-039, for example `apps/android/src/ui/InteractiveSheet.tsx:251`: VERIFIED (measured)
   - Report `07`, UIUX-040, for example `apps/android/src/ui/SettingsScreen.tsx:240`: VERIFIED (measured)
   - Checks tied to these entries: VB-091, VB-093, VB-094
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt`; `apps/android/src/`: `AndroidApp.tsx`, `main.tsx`; `apps/android/src/bridge/queueHolds.ts`; `apps/android/src/ui/`: `BottomSheet.tsx`, `DownloadsScreen.tsx`, `EngineUpdateCard.tsx`, `ErrorNotice.tsx`, `ExploreScreen.tsx`, `InteractiveSheet.tsx`, `PullScreen.tsx`, `SettingsScreen.tsx`, `androidPrototype.css`; `apps/android/tests/android-smoke.test.tsx`; `dev-docs/android-design.md`; `src/renderer/src/components/explore/ExploreViewport.tsx`
   - New: `changelog.d/android-talkback-and-messages.fix.md`
6. **Prerequisites.**
   - Tasks: IMP-041 (after the split of `AndroidApp.tsx`); IMP-046 (same screens after the repairs); IMP-051 (the harness first); IMP-057 (same style sheet)
   - Decisions:
     - OD-015 (waits), default (a): Clear only finished rows; Undo for removing; a question for “Cancel all” and for unsaved edits
     - OD-030 (waits), default (a): Errors stay until closed; other times follow the setting of the system
   - Owner or outside: OA-16, OA-18 (section 3.1)
7. **Proposed approach.**
   1. M-119, commit 1: add one component `ChoiceChip` that sets `aria-pressed` with the class, and radio groups for single choices.
   2. M-120, commit 2: move the focus into a sheet, give it back, and set `inert` on everything behind.
   3. M-122, commit 3: keep one empty status element in the shell for all messages, and add a role for progress.
   4. M-128, commit 4: keep errors until they are closed, stop the clock while the bar has the focus, and keep an open Undo (OD-030).
   5. M-126, commit 5: show "Loading playlist…" with Cancel while a list is read, and ignore further taps.
   6. M-127, commit 6: read the reason for waiting aloud, and show it in the details.
   7. M-123, commit 7: show loading, reload and errors in Explore.
   8. M-124, commit 8: show only the site name while the address field rests, and close the keyboard after "Go".
   9. M-129, commit 9: give the main button of Explore 48 dp and the same to small buttons.
   10. M-298, commit 10: let "All" follow the filter, and say when no video matches.
   11. M-299, commit 11: ask before deleting the cookies file and before closing a changed editor (OD-015).
8. **Alternative approaches considered.** *The native `dialog` element:* brings focus for free, but changes the layering with messages. *Announce each percent:* noise. *A second row for the address:* costs 48 px of the page. *Fixed five seconds for all messages:* too short for errors.
9. **Security implications.** M-124 makes the real site name visible while the address rests, which helps against look-alike sites. Page titles stay plain text in announcements.
10. **Compatibility implications.** Android 8 and later. The rule of five seconds for Undo in the design document changes; new texts in English only.
11. **Regression risks.** Lasting messages can cover Explore's bar; IMP-057 moves them above it. Focus moves must not open the keyboard.
12. **Acceptance criteria.**
    - [ ] After a tap on a filter, the button "Failed" reports that it is pressed.
    - [ ] With a sheet open, no element behind it can be reached.
    - [ ] An error is still visible after 10 seconds.
    - [ ] Every button has at least 48 px or a listed exception.
13. **Required tests.**
    - Component tests with real screens and `user-event` in `apps/android/tests`.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: at CP-4 (Phase 6): VB-091; with this task (Phase 4): VB-093, VB-094
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-058.md`. `dev-docs/android-design.md` (messages, sheets, sizes). Changelog: new `changelog.d/android-talkback-and-messages.fix.md`.

**Wave 5 Testing & CI Hardening** (9 tasks)

### IMP-059: One policy test for all workflows, then the sweep

1. **Task ID & title.** IMP-059, One policy test for all workflows, then the sweep. Wave 5 Testing & CI Hardening · `Code/Repo` · Lane A · Size L (10 points) · Risk Medium · RC-17
2. **Objective.** Every workflow follows written rules that a test checks, with the same tools and a time limit.
3. **Problem being solved.** No check looks at the workflow files as a whole. 39 of 53 jobs have no time limit, action versions are not named, and published apps are built with whatever Node the machine has.
   - M-161 · CICD-010 · P2: 39 of 53 jobs have no time limit, including the Windows installer test and most of the release
   - M-163 · CICD-014 · P2: No check looks at the workflow files as a whole, and one of the few tests checks an empty list
   - M-319 · CICD-016 · P3: The published apps are built with whatever Node the machine brings along
   - M-320 · CICD-017 · P3: Scheduled jobs can fail for months without anyone noticing
   - M-322 · CICD-021 · P3: Most fixed action versions do not say which version they are
   - M-323 · CICD-023 · P3: The workflows that run most often download everything again each time
4. **Evidence supporting the task.** Report `09` ran a prototype of these rules; the time limit rule named exactly the 39 jobs.
   - Report `09`, CICD-010, for example `.github/workflows/installer-smoke.yml:196`: VERIFIED (measured)
   - Report `09`, CICD-014, for example `tests/scripts/workflow-concurrency.test.ts:50`: VERIFIED (code)
   - Report `09`, CICD-016, for example `.github/workflows/release.yml:226`: VERIFIED (measured); part POSSIBLE
   - Report `09`, CICD-017, for example `.github/workflows/ytdlp-catalogue.yml:13`: VERIFIED (code); part LIKELY
   - Report `09`, CICD-021, for example `.github/workflows/release.yml:28`: VERIFIED (measured)
   - Report `09`, CICD-023, for example `.github/workflows/e2e-fixtures.yml:87`: VERIFIED (measured); part NOT VERIFIED
   - Checks tied to these entries: VB-010, VB-011
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `mise.toml`, `package.json`; `.github/workflows/`: `android-ci.yml`, `ci.yml`, `dev-smoke.yml`, `e2e-cold-start.yml`, `e2e-fixtures-nightly.yml`, `e2e-fixtures.yml`, `installer-smoke.yml`, `main-health.yml`, `release.yml`, `startup-nightly.yml`, `windows-ytdlp-probe-soak.yml`, `youtube-url-contract.yml`, `ytdlp-catalogue.yml`; `dev-docs/ci-cd-strategy.md`; `scripts/`: `check-shell.mjs`, `release.sh`; `scripts/ytdlp-catalogue/pin.ts`; `tests/scripts/`: `ci-node-version.test.ts`, `workflow-concurrency.test.ts`; `tests/unit/release-asset-names.test.ts`
   - New: `tests/scripts/workflow-policy.test.ts`, `.github/actions/setup/action.yml`, `.github/actions/report-issue/action.yml`
6. **Prerequisites.**
   - Tasks: IMP-018 (same workflow files); IMP-035 (M-320 needs M-044); IMP-038 (same file `android-ci.yml`)
   - Decisions:
     - OD-012 (waits), default (a): One named owner, offline with a backup, used only in a protected release step
   - Owner or outside: OA-15 (section 3.1)
7. **Proposed approach.**
   1. M-163, commit 1: add `tests/scripts/workflow-policy.test.ts`, which reads all workflows and composite actions with `js-yaml`. Give each rule one bad sample, and list today's faults as exceptions that may only shrink.
   2. M-161, commit 2: set `timeout-minutes` everywhere, at three times the usual duration.
   3. M-322, commit 3: add the full version as a comment to each fixed action, and use one version of `upload-artifact`.
   4. M-319, commit 4: add one composite action that installs Node and Bun from the project files, and name the machine images of the release exactly.
   5. M-323, commit 5: put the package store into that action, and leave `release.yml` without any cache.
   6. M-320, commit 6: let each scheduled workflow open or close one issue; switch off `ytdlp-catalogue.yml` unless the index of IMP-035 exists.
8. **Alternative approaches considered.** *`zizmor`:* finds more kinds of faults, but is one more tool to maintain. *No fixed images:* GitHub changes them without notice. *Rely on GitHub's mails for failed schedules:* they reach one person only.
9. **Security implications.** The rules cover fixed versions, rights per job and outside text in commands. A store that pull requests can write does not reach `main`.
10. **Compatibility implications.** CI only. Published files are built with fixed tools from now on.
11. **Regression risks.** Limits that are too short cause false failures. Land commit 1 alone; the later commits only remove exceptions.
12. **Acceptance criteria.**
    - [ ] Each rule reports its bad sample.
    - [ ] The exception list is empty for time limits, versions and Node.
    - [ ] A scheduled job that fails on purpose opens one issue.
13. **Required tests.**
    - `tests/scripts/workflow-policy.test.ts`, `tests/scripts/workflow-concurrency.test.ts` with a filled list, `tests/scripts/ci-node-version.test.ts`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: with this task (Phase 4): VB-010, VB-011
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-059.md`. `dev-docs/ci-cd-strategy.md` (rules, schedule of image changes). No changelog entry.

### IMP-060: Release jobs with the fewest rights and protected secrets

1. **Task ID & title.** IMP-060, Release jobs with the fewest rights and protected secrets. Wave 5 Testing & CI Hardening · `Hybrid (Repo + Owner Action)` · Lane A · Size L (10 points) · Risk Medium · RC-17
2. **Objective.** No job that runs outside code holds a signing key or a right to write, and each secret opens one door.
3. **Problem being solved.** The Flatpak key is used inside a container that others can change. Release builds run package scripts while a token with write access is present. One personal token writes to two repositories.
   - M-158 · CICD-007 · P2: The Flatpak signing key is used inside a container that others can change at any time
   - M-160 · CICD-009 · P2: One broad personal token writes to two outside repositories
   - M-162 · CICD-011 · P2: Release builds run outside code while a token with write access to the repository is present
   - M-317 · SEC-031 · P3: The release workflow keeps signing secrets without an approval step
4. **Evidence supporting the task.** SEC-031, CICD-007, CICD-009 and CICD-011, read from `release.yml`. Which secrets are stored is `NOT VERIFIED` (VB-006).
   - Report `09`, CICD-007, for example `.github/workflows/release.yml:691`: VERIFIED (code)
   - Report `09`, CICD-009, for example `dev-docs/release-pipeline.md:31`: VERIFIED (code); part NOT VERIFIED
   - Report `09`, CICD-011, for example `.github/workflows/release.yml:327`: VERIFIED (code)
   - Report `01`, SEC-031, for example `.github/workflows/release.yml:25`: VERIFIED (code); settings NOT VERIFIED
   - Checks tied to these entries: VB-006, VB-007, VB-010
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `package.json`; `.github/workflows/release.yml`; `dev-docs/`: `flatpak-repo.md`, `release-pipeline.md`, `release-runbook.md`; `tests/scripts/ci-workflow.test.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Tasks: IMP-059 (M-158 needs M-163; M-162 needs M-163)
   - Decisions:
     - OD-010 (waits), default (a): No: remove code, token name and texts
     - OD-035 (waits), default (a): Yes, one more click per release
   - Owner or outside: OA-10, OA-11, OA-15 (section 3.1)
7. **Proposed approach.**
   1. M-317, commit 1: move the signing secrets into a protected environment with a required reviewer (OD-035), and compare the APK's certificate with a stored fingerprint before upload.
   2. M-158, commit 2: fix the container image by `@sha256:`, build without the key, and sign in a second job on a normal machine.
   3. M-162, commit 3: build with `--publish never` and read-only rights, and upload in a short second job that runs no project code.
   4. M-160, commit 4: use two fine-grained tokens, one per repository, with an end date; the owner revokes the old one.
8. **Alternative approaches considered.** *Only fix the image:* one line, removes most of the risk; it may land earlier if the rest waits. *Only `persist-credentials: false`:* helps little while `GH_TOKEN` stays. *A GitHub App for the channels:* the cleanest way, with more setup.
9. **Security implications.** Main reason for this task: outside code no longer runs beside a signing key or a token with write access. Until then the build image can read the Flatpak key, so the owner decides afterwards whether to replace it; a new key needs a way for installed copies.
10. **Compatibility implications.** No change for users. One approval per release. Publishing an old tag again may need an exception.
11. **Regression risks.** A wrong hand-over between the jobs can publish incomplete files; the check of required files from IMP-018 catches that. Rehearse with a beta tag in a private copy.
12. **Acceptance criteria.**
    - [ ] No job that runs `bun install` has `contents: write`, apart from a short list with reasons.
    - [ ] No job with a `container` uses a secret other than `GITHUB_TOKEN`.
    - [ ] Each secret appears in one job group only; `WINGET_TOKEN` appears nowhere.
    - [ ] A wrong signing certificate stops the release before the upload.
13. **Required tests.**
    - New rules in `tests/scripts/workflow-policy.test.ts` and `tests/scripts/release-graph.test.ts`.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: answered at CP-1, confirm: VB-006, VB-007; with this task (Phase 4): VB-010
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-060.md`. `dev-docs/release-pipeline.md` (table of secrets), `dev-docs/flatpak-repo.md`, `dev-docs/release-runbook.md`. No changelog entry.

### IMP-061: One release graph, and channels that can be repeated

1. **Task ID & title.** IMP-061, One release graph, and channels that can be repeated. Wave 5 Testing & CI Hardening · `Hybrid (Repo + Owner Action)` · Lane A · Size L (15 points) · Risk Medium · RC-17
2. **Objective.** Every part of a release is known to one workflow, can be run again safely, and was tried before release day.
3. **Problem being solved.** Windows is built by a second workflow. The channel jobs can put an old version back or fail when repeated. The Flatpak is built for the first time on release day.
   - M-002 (step b) · CICD-002 · P1: Old Windows files can be published in a new release, and a failed Windows test then stops nothing
   - M-155 (step b) · CICD-005 · P2: The promise that published files never change depends on a setting nobody checks, and two paths break it
   - M-157 · CICD-006 · P2: The jobs for Scoop, Homebrew and Flatpak cannot be repeated safely and can put an old version back
   - M-159 · CICD-008 · P2: The Flatpak is built for the first time on release day and can stop the release for all systems
   - M-318 · TEST-037 · P3: Test versions are published without asking for the end-to-end result
   - M-321 · CICD-019 · P3: The release script trusts one kind of branch protection, and a test version pushes commits directly to `main`
   - M-324 · CICD-026 · P3: Checksums are made from files that were downloaded again, and there is no parts list for a release
4. **Evidence supporting the task.** CICD-002, CICD-005 and CICD-006; the state of both channel repositories is `NOT VERIFIED` (VB-003).
   - Report `09`, CICD-002, for example `.github/workflows/release.yml:511`: VERIFIED (code); part NOT VERIFIED
   - Report `09`, CICD-005, for example `dev-docs/release-pipeline.md:23`: VERIFIED (code); part NOT VERIFIED
   - Report `09`, CICD-006, for example `.github/workflows/release.yml:904`: VERIFIED (code); part NOT VERIFIED
   - Report `09`, CICD-008, for example `.github/actions/app-changes/action.yml:80`: VERIFIED (code); part LIKELY
   - Report `08`, TEST-037, for example `scripts/release.sh:124`: VERIFIED (code)
   - Report `09`, CICD-019, for example `scripts/release-gate.ts:73`: VERIFIED (code); part NOT VERIFIED
   - Report `09`, CICD-026, for example `.github/workflows/release.yml:587`: VERIFIED (code)
   - Checks tied to these entries: VB-002, VB-003, VB-004, VB-007, VB-008
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `FORK_SETUP.md`, `THIRD_PARTY_NOTICES.txt`, `bun.lock`, `electron-builder.json5`; `.github/actions/app-changes/action.yml`; `.github/workflows/`: `installer-smoke.yml`, `release.yml`; `dev-docs/`: `ci-cd-strategy.md`, `flatpak-repo.md`, `release-pipeline.md`, `release-runbook.md`; `scripts/`: `release-gate.ts`, `release.sh`, `render-flatpak-manifest.py`; `tests/scripts/`: `release-gate.test.ts`, `release-script.test.ts`; `tests/unit/release-asset-names.test.ts`
   - New: `scripts/publish-channel.ts`, `tests/scripts/publish-channel.test.ts`, `.github/workflows/flatpak.yml`
6. **Prerequisites.**
   - Tasks: IMP-001 (M-324 needs M-002; M-002 continues step a; M-155 continues step a); IMP-002 (the Flatpak has its new home); IMP-060 (same jobs, after the rights are split)
   - Decisions: none
   - Owner or outside: OA-01, OA-02, OA-10, OA-13 (section 3.1)
7. **Proposed approach.**
   1. M-002 (step b), commit 1: turn the Windows build into a reusable workflow that `release.yml` calls, and remove the wait and the marker file of IMP-001.
   2. M-155 (step b), commit 2: after publishing, read the release and fail when it is not marked as immutable.
   3. M-157, commit 3: add one script for all three channels that reads the present version, stops when it is equal, and refuses to go back; check the targets at the start of the release.
   4. M-159, commit 4: build the Flatpak weekly and for pull requests that touch its files.
   5. M-318, commit 5: ask for the required checks on every tag, also for test versions.
   6. M-321, commit 6: read rulesets as well as classic protection, and push only the tag for test versions.
   7. M-324, commit 7: compare hashes from the build jobs with the downloaded files, and add a parts list in CycloneDX form.
8. **Alternative approaches considered.** *Ask the API for the result of the Windows run:* a smaller change, but keeps two pipelines. *`git commit --allow-empty`:* hides only one of the cases. *Publish without the Flatpak when it fails:* leaves its users behind without a word.
9. **Security implications.** M-324 proves that published files are the built ones. The token of the early check can only read.
10. **Compatibility implications.** No change for users. Test versions wait for the checks and take longer.
11. **Regression risks.** This replaces the quick version of IMP-001; keep its tests and change only how they are met. Do not start it shortly before a tag.
12. **Acceptance criteria.**
    - [ ] `publish-release` depends on a job that calls the Windows workflow, and only one workflow starts on `v*` tags.
    - [ ] Running a channel job twice changes nothing the second time.
    - [ ] A tag on a commit with a red required check stays a draft.
    - [ ] A replaced file in the draft turns the release red.
13. **Required tests.**
    - `tests/scripts/release-graph.test.ts`, `tests/scripts/release-script.test.ts`, `tests/scripts/release-gate.test.ts`, a new test for the channel script.
    - Commands: `bun run check`; `bun run test`
    - Runtime and device checks: answered at CP-1, confirm: VB-002, VB-003, VB-004, VB-007, VB-008
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-061.md`. `dev-docs/release-pipeline.md`, `dev-docs/release-runbook.md`, `dev-docs/flatpak-repo.md`. No changelog entry.

### IMP-062: Dependencies: watch all of them, keep only useful overrides, generate the notices

1. **Task ID & title.** IMP-062, Dependencies: watch all of them, keep only useful overrides, generate the notices. Wave 5 Testing & CI Hardening · `Hybrid (Repo + Owner Action)` · Lane B · Size L (19 points) · Risk Medium · RC-18
2. **Objective.** A known hole or an old pin in any shipped part opens an issue, and the notices always match what is shipped.
3. **Problem being solved.** The check for known holes treats Electron as a tool and blocks nothing. Nobody watches native parts. yt-dlp is pinned by hand in four places, and most overrides have no use.
   - M-165 (step b) · DEBT-002 · P2: The notices name 16 of 189 shipped npm packages, and three statements in them are wrong
   - M-172 · MOD-004 · P2: yt-dlp versions are pinned by hand in four places
   - M-173 · CICD-012 · P2: The check for known security holes counts Electron as a tool, runs only when two files change, and blocks nothing
   - M-174 · DEBT-006 · P2: No check looks at the native parts that Creelbox ships
   - M-175 · DEBT-008 · P2: The `brace-expansion` override breaks three installed versions of `minimatch`
   - M-176 · DEBT-010 · P2: 46 published holes in build and test tools, two of them critical; 22 can be closed now
   - M-327 · MOD-009 · P3: Node type definitions are two major versions ahead
   - M-328 · CICD-018 · P3: Dependabot does not see several things that the project ships or builds with
   - M-329 · DEBT-011 · P3: Eleven overrides do nothing useful, and one does not do what it says
4. **Evidence supporting the task.** Report `10` counted 46 published holes in build tools; 22 of them can be closed now. It also measured 173 missing names in the notices.
   - Report `10`, DEBT-002, for example `THIRD_PARTY_NOTICES.txt:8`: VERIFIED (measured)
   - Report `04`, MOD-004, for example `src/main/services/binary/UpstreamYtDlpIndex.ts:85`: VERIFIED (code)
   - Report `09`, CICD-012, for example `package.json:219`: VERIFIED (code); part NOT VERIFIED
   - Report `10`, DEBT-006, for example `scripts/depsVuln.ts:4`: VERIFIED (measured)
   - Report `10`, DEBT-008, for example `package.json:250`: VERIFIED (measured); part POSSIBLE
   - Report `10`, DEBT-010, for example `electron.vite.config.ts:148`: VERIFIED (measured)
   - Report `04`, MOD-009, for example `package.json:209`: VERIFIED (code); no harm today
   - Report `09`, CICD-018, for example `.github/dependabot.yml:37`: VERIFIED (code)
   - Report `10`, DEBT-011, for example `package.json:258`: VERIFIED (measured)
   - Checks tied to these entries: VB-009, VB-106, VB-107, VB-109
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `AGENTS.md`, `THIRD_PARTY_NOTICES.txt`, `bun.lock`, `electron.vite.config.ts`, `package.json`, `vite.config.ts`; `.github/dependabot.yml`; `.github/workflows/`: `deps-vuln-gate.yml`, `main-health.yml`, `release.yml`; `apps/android/`: `bun.lock`, `package.json`; `apps/android/android/app/build.gradle`; `apps/android/android/gradle/wrapper/gradle-wrapper.properties`; `dev-docs/`: `ci-cd-strategy.md`, `dependabot-triage.md`, `runtime-binaries.md`; `packages/creelbox-mcp/package.json`; `scripts/`: `check-filename-parity.ts`, `check-selection-parity.ts`, `dependencyAuditScope.ts`, `depsVuln.ts`; `src/main/services/binary/`: `BundledRuntimeBinaryIndex.ts`, `UpstreamYtDlpIndex.ts`; `src/shared/cleanUrl.ts`; `tests/scripts/`: `dependency-pins.test.ts`, `deps-vuln-gate-workflow.test.ts`, `deps-vuln-gate.test.ts`
   - New: `src/main/services/binary/YtDlpPin.ts`, `scripts/check-native-versions.ts`, `scripts/check-overrides.ts`, `scripts/check-licences.ts`, `tests/scripts/check-native-versions.test.ts`, `tests/scripts/check-overrides.test.ts`, `tests/scripts/check-licences.test.ts`, `tests/scripts/dependabot.test.ts`
6. **Prerequisites.**
   - Tasks: IMP-003 (M-329 needs M-168); IMP-005 (M-165 continues step a); IMP-019 (Android follows the waiting rule first); IMP-035 (the pin file joins the runtime pins); IMP-051 (one open lockfile change at a time)
   - Decisions:
     - OD-021 (waits), default (a): Yes: required gate, one named owner, one recorded phone test per release
     - OD-046 (does not hold up), default (a): Accept for good
   - Owner or outside: OA-14 (section 3.1)
7. **Proposed approach.**
   1. M-172, commit 1: raise the two parity pins, then create one pin file with version and hashes that the desktop fallback and both checks read; add a contract test for the Gradle pin.
   2. M-173, commit 2: count `electron` as shipped, run the check daily and in the release, include `apps/android` (Ruling 5), and open or close one issue.
   3. M-174, commit 3: add a daily job that compares Electron, Node, FFmpeg, QuickJS-ng, yt-dlp and Chaquopy with their newest repair versions.
   4. M-328, commit 4: add `gradle` and `bun` for `apps/android` to Dependabot.
   5. M-175, commit 5: remove the overrides for `brace-expansion`, `undici` and `nanoid`.
   6. M-329, commit 6: remove the eleven useless overrides and the squirrel entry, and write down the reason for each one that stays.
   7. M-176, commit 7: refresh the listed tool packages in the order of report `10`, and print the number of open tool entries.
   8. M-327, commit 8: pin `@types/node` to the Node version that Electron ships.
   9. M-165 (step b), commit 9: generate the npm part of the notices from the lockfile, one file for desktop and one for Android, with a list of permitted licences (OD-046).
8. **Alternative approaches considered.** *Renovate:* covers most of this in one tool, but replaces a working setup. *Always test the newest yt-dlp:* good for a nightly job, but unrelated pull requests would fail. *A longer list of notices by hand:* out of date after the next update.
9. **Security implications.** Main reason for this task: a hole in a shipped part becomes visible within a day.
10. **Compatibility implications.** No change for users, apart from longer notices. One lockfile change per commit.
11. **Regression risks.** Removing overrides moves packages; compare the lockfile and accept only the expected ones. The new parity pins may show real differences in format sorting; repair these in their own commit.
12. **Acceptance criteria.**
    - [ ] A serious hole in `electron` blocks a release.
    - [ ] Changing the Gradle pin alone fails the contract test.
    - [ ] Each remaining override has a written reason, and every installed `minimatch` version loads.
    - [ ] A package with an unknown licence fails the check, and no shipped package is missing in the notices.
13. **Required tests.**
    - `tests/scripts/deps-vuln-gate.test.ts`, `tests/scripts/deps-vuln-gate-workflow.test.ts`, `tests/scripts/dependency-pins.test.ts`, new tests for native versions, overrides, licences and Dependabot.
    - Commands: `bun run deps:vuln`; `bun run check:selection-parity`; `bun run check:filename-parity`; `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: answered at CP-1, confirm: VB-009; with this task (Phase 4): VB-106, VB-107, VB-109
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-062.md`. `dev-docs/dependabot-triage.md`, `dev-docs/runtime-binaries.md`, `THIRD_PARTY_NOTICES.txt` (generated part), `AGENTS.md`. No changelog entry.

### IMP-063: End-to-end downloads on Windows and macOS, with the version users get

1. **Task ID & title.** IMP-063, End-to-end downloads on Windows and macOS, with the version users get. Wave 5 Testing & CI Hardening · `Hybrid (Repo + Owner Action)` · Lane T · Size L (12 points) · Risk Medium · RC-16
2. **Objective.** Real downloads, stops and retries are proven on all three systems, against the pinned yt-dlp and realistic media.
3. **Problem being solved.** Real downloads are tested on Linux only, with one simple kind of video, other retry rules than the app's, and any yt-dlp that the machine finds.
   - M-017 · TEST-002 · P1: Real downloads are tested end to end on Linux only
   - M-148 · TEST-017 · P2: The end-to-end tests know one kind of video and other retry rules than users get
   - M-149 · TEST-018 · P2: The tests use any yt-dlp they find, not the version the app installs
   - M-150 · TEST-019 · P2: On Windows, CI leaves out the package tests and the logic of finding tools
   - M-303 · PLAT-038 · P3: No unit test ever runs on macOS
   - M-304 · TEST-029 · P3: A failed end-to-end test leaves almost nothing to look at
4. **Evidence supporting the task.** Report `08` counted 95 skipped root tests on Windows; about 22 of them can run after this change.
   - Report `08`, TEST-002, for example `.github/workflows/e2e-fixtures.yml:107`: VERIFIED (code); effect LIKELY
   - Report `08`, TEST-017, for example `tests/e2e/yt-dlp-plugins/yt_dlp_plugins/extractor/creelbox_fixture.py:124`: VERIFIED (code)
   - Report `08`, TEST-018, for example `tests/e2e/fixtureHarness.ts:756`: VERIFIED (code); effect LIKELY
   - Report `08`, TEST-019, for example `.github/workflows/ci.yml:91`: VERIFIED (measured)
   - Report `06`, PLAT-038, for example `.github/workflows/ci.yml:57`: VERIFIED (code)
   - Report `08`, TEST-029, for example `tests/e2e/fixtureProductE2E.ts:252`: VERIFIED (code)
   - Checks tied to these entries: VB-098
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `package.json`; `.github/workflows/`: `ci.yml`, `e2e-fixtures.yml`, `ffmpeg-remux-matrix.yml`, `release.yml`, `startup-nightly.yml`; `dev-docs/`: `ci-cd-strategy.md`, `fixture-e2e.md`; `packages/yt-dlp-bridge/src/filesystem.ts`; `packages/yt-dlp-bridge/tests/`: `output-target.test.ts`, `process-tree-kill.test.ts`; `src/main/e2eHarness.ts`; `src/main/services/binary/BundledRuntimeBinaryIndex.ts`; `src/main/services/download/processControl.ts`; `tests/e2e/`: `fixture-queue-controls.spec.ts`, `fixture-resilience.spec.ts`, `fixture-workflows.spec.ts`, `fixtureHarness.ts`, `fixtureProductE2E.ts`, `profile-embed-subtitles.spec.ts`; `tests/e2e/yt-dlp-plugins/yt_dlp_plugins/extractor/creelbox_fixture.py`; `tests/unit/`: `binary-manager-inflight.test.ts`, `binary-manager-probe-memo.test.ts`, `binary-probe-environment-fatal.test.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Tasks: IMP-062 (M-149 needs M-172)
   - Decisions:
     - OD-034 (waits), default (a): Windows for each pull request, macOS every night
   - Owner or outside: OA-23 (section 3.1)
7. **Proposed approach.**
   1. M-149, commit 1: take version and checksum of yt-dlp from the shared pin of IMP-062, and print both at the start; run the newest version in a nightly job that only reports.
   2. M-148, commit 2: add a video in parts to the local server, one part that fails once and one that stays silent; add one test with the app's own retry rules and one with SponsorBlock.
   3. M-304, commit 3: on failure, keep the log, the queue file, the server's list of requests and one picture.
   4. M-017, commit 4: mark 8 to 10 core tests, run them on Windows for each pull request and on macOS every night (OD-034); two weeks as information, then required.
   5. M-150, commit 5: add the package tests to the Windows job, and one test that stops a real child with a grandchild.
   6. M-303, commit 6: add the unit tests to the nightly macOS job.
8. **Alternative approaches considered.** *The whole suite every night on all systems:* cheaper per change, but reports a day later. *Tests against real sites:* not repeatable. *Full recordings of failures:* large.
9. **Security implications.** Remove cookies from the kept files; the test data hold only invented ones.
10. **Compatibility implications.** CI only. Longer checks for each pull request on Windows.
11. **Regression risks.** Windows machines are slower, so limits need room. Three tests need a visible window and skip themselves.
12. **Acceptance criteria.**
    - [ ] Replacing the stop of a process tree by a simple end turns the Windows job red.
    - [ ] A chosen test that loses its mark fails a small check.
    - [ ] The log names yt-dlp's version, and it equals the pin.
    - [ ] A test that fails on purpose uploads its files.
13. **Required tests.**
    - `tests/e2e/fixture-resilience.spec.ts`, `tests/e2e/fixture-queue-controls.spec.ts`, `tests/e2e/fixture-workflows.spec.ts`, `tests/e2e/profile-embed-subtitles.spec.ts`, `packages/yt-dlp-bridge/tests/process-tree-kill.test.ts`.
    - Commands: `bun run test:e2e:fixtures`; `bun run check`; `bun run test`
    - Runtime and device checks: with this task (Phase 4): VB-098
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-063.md`. `dev-docs/fixture-e2e.md`, `dev-docs/ci-cd-strategy.md` (new required job). No changelog entry.

### IMP-064: Start-up and upgrade tests without excuses

1. **Task ID & title.** IMP-064, Start-up and upgrade tests without excuses. Wave 5 Testing & CI Hardening · `Code/Repo` · Lane T · Size L (14 points) · Risk Medium · RC-16
2. **Objective.** An upgrade from every published version and a broken start are caught before users see them.
3. **Problem being solved.** Upgrades are tested with one old file. The start of the app is tested by searching its source text. The start check forgives two errors and reads the log too early.
   - M-143 · TEST-012 · P2: Upgrades are tested with one old file and an empty profile
   - M-144 · TEST-013 · P2: The start of the app (787 lines) is tested by searching its source text
   - M-145 · TEST-014 · P2: The start check still forgives two errors that were allowed only until the first release
   - M-146 · TEST-015 · P2: The start check reads the log before the interesting lines are written
   - M-147 · TEST-016 · P2: Tests for "reaches the main screen" pass while the start screen still covers it
4. **Evidence supporting the task.** Report `08` counted 787 lines of start code without a running test.
   - Report `08`, TEST-012, for example `tests/unit/queue-store.test.ts:325`: VERIFIED (measured)
   - Report `08`, TEST-013, for example `tests/unit/main-window-startup.test.ts:6`: VERIFIED (measured)
   - Report `08`, TEST-014, for example `scripts/startup/journeys.ts:54`: VERIFIED (code); today's log NOT VERIFIED
   - Report `08`, TEST-015, for example `scripts/startup/runJourney.ts:70`: VERIFIED (code); race LIKELY
   - Report `08`, TEST-016, for example `tests/e2e/startup-resilience.spec.ts:24`: VERIFIED (code); effect LIKELY
   - Checks tied to these entries: VB-100, VB-101
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/`: `release-runbook.md`, `startup-verification.md`; `scripts/startup/`: `fetchPreviousRelease.ts`, `journeys.ts`, `runJourney.ts`; `src/main/`: `index.ts`, `quitGate.ts`, `warmupReporting.ts`, `windowLifecycle.ts`; `src/main/ipc/registerUpdaterHandlers.ts`; `src/main/services/WarmupService.ts`; `tests/e2e/`: `fixtureWorkflow.ts`, `smoke.spec.ts`, `startup-journeys.spec.ts`, `startup-resilience.spec.ts`; `tests/unit/`: `main-window-startup.test.ts`, `queue-store.test.ts`, `settings-store.test.ts`, `startup-journeys.test.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Tasks: IMP-014 (M-143 needs M-056); IMP-035 (M-145 needs M-044); IMP-036 (same start-up code); IMP-037 (M-143 needs M-060)
   - Decisions:
     - OD-012 (waits), default (a): One named owner, offline with a backup, used only in a protected release step
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-143, commit 1: add one test that fills every field, saves, opens and compares; add one set of data files per published version.
   2. M-146, commit 2: wait, with a limit, for the token step and the first update result, close the app, then read the log.
   3. M-145, commit 3: remove the excuse for the first line now, and tie the second to the existence of the signed index (IMP-035).
   4. M-147, commit 4: use `waitForStartupSplashToLeave` in all shell tests.
   5. M-144, commits 5 to 8: move window creation, crash handlers and start order into functions with real tests, one block per change; then delete the text test.
8. **Alternative approaches considered.** *Load `index.ts` with a complete stand-in for Electron:* breaks with every new import. *A fixed wait of ten seconds:* only moves the problem. *Random settings from the schema:* finds more, but is harder to read.
9. **Security implications.** Stored data files must come from a fresh profile without private data.
10. **Compatibility implications.** No change for users. Each release adds one folder of sample files; add this to the release checklist.
11. **Regression risks.** Moving start code can change its order. One block per commit, with the end-to-end start tests in between.
12. **Acceptance criteria.**
    - [ ] The test over all fields fails when one field is left out of a store.
    - [ ] `src/main/index.ts` holds only calls, and creating the window with `show: false` fails a test.
    - [ ] The stored log of each start check contains the result of the update check.
    - [ ] With a start screen that stays, both shell tests fail.
13. **Required tests.**
    - `tests/unit/settings-store.test.ts`, `tests/unit/queue-store.test.ts`, `tests/unit/startup-journeys.test.ts`, `tests/unit/main-window-startup.test.ts`, `tests/e2e/startup-journeys.spec.ts`, `tests/e2e/startup-resilience.spec.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`; `bun run verify:startup`
    - Runtime and device checks: with this task (Phase 4): VB-100, VB-101
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-064.md`. `dev-docs/startup-verification.md`, `dev-docs/release-runbook.md` (new sample files per release). No changelog entry.

### IMP-065: Stand-ins that follow the same rules as the app

1. **Task ID & title.** IMP-065, Stand-ins that follow the same rules as the app. Wave 5 Testing & CI Hardening · `Code/Repo` · Lane T · Size L (18 points) · Risk Medium · RC-16
2. **Objective.** No test and no preview approves behaviour that the real app does not have.
3. **Problem being solved.** "Integration" tests run a simulation that is built into the app. The download service is faked 24 times by hand. The preview follows other queue rules, and the stand-in for the main process accepts everything.
   - M-141 · TEST-008 · P2: The "integration" tests of the download service run a simulation that is built into the app
   - M-142 · TEST-009 · P2: The download service is faked 24 times by hand, each copy without type checks
   - M-151 · TEST-020 · P2: The preview's stand-in follows other queue rules than the app, and a browser test approves them
   - M-152 · TEST-022 · P2: The stand-in for the main process accepts everything and saves nothing
   - M-310 · TEST-036 · P3: The shared setup does not stop real network calls or error messages from React
4. **Evidence supporting the task.** Report `08` counted 24 hand-made copies and 52 hand-written answers.
   - Report `08`, TEST-008, for example `tests/integration/download-service.test.ts:21`: VERIFIED (code)
   - Report `08`, TEST-009, for example `tests/integration/queue-lifecycle.test.ts:30`: VERIFIED (measured)
   - Report `08`, TEST-020, for example `src/renderer/src/browserMock.ts:574`: VERIFIED (code)
   - Report `08`, TEST-022, for example `tests/shared/mockAppApi.ts:62`: VERIFIED (measured)
   - Report `08`, TEST-036, for example `tests/setup.ts:14`: VERIFIED (code)
   - Checks tied to these entries: VB-103
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `vite.config.ts`; `dev-docs/fixture-e2e.md`; `src/main/ipc/settingsHandlers.ts`; `src/main/services/`: `DownloadService.ts`, `QueueService.ts`; `src/renderer/src/browserMock.ts`; `src/renderer/src/store/systemSlice.ts`; `tests/setup.ts`; `tests/browser/queue-manager-workbench.spec.ts`; `tests/helpers/controlServiceHarness.ts`; `tests/integration/`: `download-service.test.ts`, `queue-lifecycle.test.ts`, `queue-pause-resume.test.ts`; `tests/renderer/`: `auto-remove-completed-setting.test.tsx`, `save-edits-after-download.test.tsx`; `tests/shared/mockAppApi.ts`; `tests/unit/`: `explore-signed-in-spawn-control.test.ts`, `queue-service-auth.test.ts`, `queue-service-exit.test.ts`
   - New: `tests/helpers/fakeDownloadService.ts`, `tests/helpers/fake-yt-dlp.mjs`, `src/shared/queueCommandTargets.ts`
6. **Prerequisites.**
   - Tasks: IMP-024 (M-151 needs M-023); IMP-027 (the queue rules are final)
   - Decisions:
     - OD-015 (waits), default (a): Clear only finished rows; Undo for removing; a question for “Cancel all” and for unsaved edits
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-142, commit 1: add one typed `makeFakeDownloadService()` and a contract test that runs the same steps against the fake and the real service.
   2. M-141, commit 2: replace the simulation by a small fake `yt-dlp` program that runs as a real child process; then remove `mockMode` from the app.
   3. M-151, commit 3: move the decision "which rows does this command touch" into one pure function in `src/shared`, used by app, Android and preview.
   4. M-152, commit 4: give the shared stand-in a small memory and the real schemas.
   5. M-310, commit 5: refuse network calls to other computers in the test setup, and fail on error messages of React, with a list that may only shrink.
8. **Alternative approaches considered.** *Move these cases to end-to-end tests:* one full app start per case. *Keep the copies and add only the contract test:* each copy would need it. *Run the real settings store in window tests:* pulls Electron into the test environment.
9. **Security implications.** Removing `mockMode` takes a switch out of the released app.
10. **Compatibility implications.** No change for users. Android uses the shared decision function; its rules must not change.
11. **Regression risks.** A real child process needs care on Windows. Some tests will fail at first because they save values that the app refuses; that is the purpose.
12. **Acceptance criteria.**
    - [ ] A search for `mockMode` in `src` finds nothing.
    - [ ] Making `stopActiveProcesses` do nothing fails the new tests.
    - [ ] The contract test covers every command of the queue and fails on today's preview.
    - [ ] `fetch('https://example.com')` in a test fails with a clear text.
13. **Required tests.**
    - `tests/integration/download-service.test.ts`, `tests/integration/queue-pause-resume.test.ts`, `tests/integration/queue-lifecycle.test.ts`, `tests/browser/queue-manager-workbench.spec.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`; `bun run typecheck` and `bun run test` in `apps/android`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-103
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-065.md`. `dev-docs/fixture-e2e.md` (what each level of tests stands for). No changelog entry.

### IMP-066: Tests that prove something, at a known cost

1. **Task ID & title.** IMP-066, Tests that prove something, at a known cost. Wave 5 Testing & CI Hardening · `Code/Repo` · Lane T · Size M (9 points) · Risk Low · RC-16
2. **Objective.** The team sees which critical code is untested, and slow, random or empty tests disappear.
3. **Problem being solved.** Nobody can see what the tests cover. 26 tests wait a few milliseconds to prove that nothing happened. Every file loads the window's tools.
   - M-153 · TEST-024 · P2: Nobody can see which code the tests run
   - M-305 · TEST-031 · P3: Tests count the saves of single commands, but not of a whole download, a batch or a network change
   - M-306 · TEST-032 · P3: 26 tests wait a few milliseconds and then check that nothing happened
   - M-307 · TEST-033 · P3: Nothing notices when YouTube changes
   - M-308 · TEST-034 · P3: Android queue tests can influence each other
   - M-309 · TEST-035 · P3: Every test file loads the window's tools, and nothing limits the number of workers
   - M-311 · TEST-038 · P3: Some tests and documents promise more than they check
4. **Evidence supporting the task.** Report `08` measured memory and duration of the suite and listed the 26 places.
   - Report `08`, TEST-024, for example `vite.config.ts:59`: VERIFIED (code)
   - Report `08`, TEST-031, for example `tests/unit/queue-service-events.test.ts:695`: VERIFIED (code)
   - Report `08`, TEST-032, for example `tests/unit/queue-title-backfill-runner.test.ts:100`: VERIFIED (measured)
   - Report `08`, TEST-033, for example `package.json:121`: VERIFIED (code)
   - Report `08`, TEST-034, for example `apps/android/tests/multi-item-post.test.tsx:95`: VERIFIED (code); more cases LIKELY
   - Report `08`, TEST-035, for example `tests/setup.ts:1`: VERIFIED (measured)
   - Report `08`, TEST-038, for example `tests/browser/ui-kit.spec.ts:29`: VERIFIED (code)
   - Checks tied to these entries: VB-097, VB-102, VB-104
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `package.json`, `vite.config.ts`; `.github/workflows/`: `dev-smoke.yml`, `release.yml`, `startup-nightly.yml`; `apps/android/tests/`: `multi-item-post.test.tsx`, `queue-runs.test.tsx`, `result-continuity.test.tsx`; `dev-docs/`: `ci-cd-strategy.md`, `fixture-e2e.md`; `packages/creelbox-mcp/tests/client.test.ts`; `packages/ytdlp-errors/tests/upstream-coverage.test.ts`; `tests/setup.ts`; `tests/browser/`: `feedback-nudge.spec.ts`, `queue-manager-workbench.spec.ts`, `scenario-gallery.spec.ts`, `ui-kit.spec.ts`; `tests/renderer/store-subscription-renders.test.tsx`; `tests/unit/`: `clipboard-lock.test.ts`, `queue-service-events.test.ts`, `queue-title-backfill-runner.test.ts`, `release-asset-names.test.ts`, `start-agent-control.test.ts`, `ytdlp-signed-in-runs.test.ts`
   - New: `tests/setup.node.ts`
6. **Prerequisites.**
   - Tasks: IMP-026 (M-305 needs M-019); IMP-040 (M-308 needs M-136); IMP-043 (M-305 needs M-264); IMP-065 (the shared stand-ins first)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-153, commit 1: collect coverage in the Linux shards and publish it as a summary, first without a limit; then one rule for changed lines in a short list of critical folders.
   2. M-306, commit 2: use the fake clock or an "idle" promise in place of short waits, and forbid `setTimeout` in promises by a lint rule.
   3. M-308, commit 3: let `installAndroidBridge` return a function that ends it, and call it after each test.
   4. M-309, commit 4: give the `node` project its own small setup file, and limit the number of workers by memory.
   5. M-305, commit 5: add three tests that count saves (5 per merged download, 10 for 100 titles, 1 per network change on Android), and one for the number of rows in a long list.
   6. M-311, commit 6: compare a small fixed set of pictures on Linux, rename the other tests, and run `verify:options` when the yt-dlp version changes.
   7. M-307, commit 7: try a daily job against YouTube for two weeks, outside all required checks.
8. **Alternative approaches considered.** *One percentage for the whole project:* invites empty tests. *Mutation tests:* stronger, but far slower; try them later on the queue. *Share workers between files:* fastest, but 90 unit files replace modules.
9. **Security implications.** Coverage files and failure pictures must hold no cookies or private links. The daily job against YouTube runs without an account and without secrets.
10. **Compatibility implications.** No change for users. The suite should need less memory on a computer with 16 GB.
11. **Regression risks.** A fake clock does not mix well with real files. Limits that are too tight fail at random; take round numbers.
12. **Acceptance criteria.**
    - [ ] The summary of a pull request lists changed lines without a test for each critical folder.
    - [ ] The Android queue tests pass 20 times in random order.
    - [ ] `bun run test` finishes without sharding on a 16 GB computer; memory and time are noted before and after.
    - [ ] Changing the colour of the main button fails one picture test.
13. **Required tests.**
    - The tests named in the steps; `tests/browser/ui-kit.spec.ts`, `tests/unit/queue-service-events.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`; `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: with this task (Phase 4): VB-097, VB-102, VB-104
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-066.md`. `dev-docs/ci-cd-strategy.md`, `dev-docs/fixture-e2e.md`. No changelog entry.

### IMP-067: Gates that contributors can run and trust

1. **Task ID & title.** IMP-067, Gates that contributors can run and trust. Wave 5 Testing & CI Hardening · `Code/Repo` · Lane T · Size M (5 points) · Risk Low · RC-19, RC-20
2. **Objective.** The local gate gives the same answer on every computer, and written architecture rules are checked.
3. **Problem being solved.** The layer rule of ADR 0005 is not checked. Ten tests need the right to create links. The shell check fails in a normal Windows shell. The check for unused code can never report anything.
   - M-181 · ARCH-012 · P2: The layer rule of ADR 0005 is neither built nor checked
   - M-337 · PLAT-039 · P3: Ten unit tests need the right to create symbolic links, which a standard Windows account does not have
   - M-338 · PLAT-040 · P3: In a normal Windows shell, `check:shell` fails and other scripts start the wrong `bash`
   - M-339 · CICD-024 · P3: The guard against undoing merged work exists only on the computer of each developer
   - M-346 · ARCH-023, MOD-011 · P3: The test-only check can never report anything (broken copy of a Knip feature); dead code remains
4. **Evidence supporting the task.** MOD-011 and ARCH-023 show that the path comparison never matches; PLAT-040 was reproduced.
   - Report `02`, ARCH-012, for example `docs/adr/0005-core-shell-boundary-three-ports-and-an-inward-dependency-rule.md:8`: VERIFIED (code)
   - Report `06`, PLAT-039, for example `tests/unit/agents-sync.test.ts:68`: VERIFIED (code)
   - Report `06`, PLAT-040, for example `scripts/check-shell.mjs:46`: VERIFIED (reproduced)
   - Report `09`, CICD-024, for example `scripts/check-push.ts:14`: VERIFIED (code)
   - Report `02`, ARCH-023, for example `scripts/find-test-only-exports.mjs:32`; Report `04`, MOD-011, for example `scripts/find-test-only-exports.mjs:32`: VERIFIED (code)
   - Checks tied to these entries: VB-096
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `CONTRIBUTING.md`, `knip.json`, `package.json`, `tsconfig.json`, `vite.config.ts`; `.github/workflows/pr-policy.yml`; `.vite-hooks/pre-push`; `dev-docs/`: `in-app-browser-spec.md`, `tooling-contract.md`; `docs/adr/`: `0005-core-shell-boundary-three-ports-and-an-inward-dependency-rule.md`, `0019-one-control-api-for-outside-callers.md`; `scripts/`: `agents-sync.ts`, `check-commit-fallout.ts`, `check-push.ts`, `check-shell.mjs`, `find-test-only-exports.mjs`, `with-runtime-manifest.sh`; `scripts/build/`: `build-windows.ps1`, `fetchEmbeddedHost.ts`; `src/main/services/`: `BinaryManager.ts`, `JobLifecycle.ts`, `playlistScanPath.ts`; `src/main/services/binary/FfmpegPackageMaterializer.ts`; `src/main/stores/RecentJobsStore.ts`; `src/renderer/src/components/shared/useOverflowCollapse.ts`; `src/renderer/src/components/wizard/QuickProfileControl.tsx`; `tests/scripts/`: `pr-policy-workflow.test.ts`, `readme-relative-links.test.ts`, `tooling-contract.test.ts`; `tests/unit/`: `agents-sync.test.ts`, `ffmpeg-package-materializer.test.ts`, `push-guard.test.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Tasks: IMP-012 (same Windows checks); IMP-066 (same test configuration in `vite.config.ts`)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-181, commit 1: add the lint rule for what is true today (shared code imports no main, page or Electron code), with today's exceptions as a list that may only shrink; correct ADR 0005.
   2. M-346, commit 2: let `knip:test-only` run `knip --production`, mark the entry points, remove the old script and `madge`, and delete the dead files it names.
   3. M-337, commit 3: add the helper `canCreateSymlinks()`, and build the sample archive on Windows without a link.
   4. M-338, commit 4: find `sh` beside Git, or say "needs Git Bash" in one sentence.
   5. M-339, commit 5: run the guard against undoing merged work in `pr-policy.yml` too, with a line that allows a wanted revert.
8. **Alternative approaches considered.** *Build the folders of ADR 0005:* moves about 200 files for nobody. *Require Developer Mode on Windows:* not possible on managed computers. *Skip the shell check on Windows:* acceptable only if it prints `SKIPPED`.
9. **Security implications.** The guard also finds a silent removal of a security repair.
10. **Compatibility implications.** Development only: Windows, macOS and Linux computers of contributors. No change for users.
11. **Regression risks.** The first correct run of the unused-code check lists real files. Knip needed more than 6 GB of memory, so run it in CI.
12. **Acceptance criteria.**
    - [ ] A shared file that imports Electron fails the lint run.
    - [ ] A file that only a test uses is reported, and the report ends when it is gone.
    - [ ] On a standard Windows account, the three link test files show no failure.
    - [ ] `bun run check:shell` from PowerShell ends with 0 or one clear sentence.
13. **Required tests.**
    - `tests/scripts/pr-policy-workflow.test.ts`, `tests/unit/push-guard.test.ts`, `tests/scripts/tooling-contract.test.ts`, a sample file for the lint rule.
    - Commands: `bun run check`; `bun run test`; `bun run knip`; `bun run knip:test-only`
    - Runtime and device checks: at CP-5 (Phase 6): VB-096
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-067.md`. `docs/adr/0005-core-shell-boundary-three-ports-and-an-inward-dependency-rule.md`, `CONTRIBUTING.md`, `dev-docs/tooling-contract.md`. No changelog entry.

**Wave 6 Post-Release & Trigger-Gated** (14 tasks)

Nothing here starts by itself. "Trigger" in field 6 names the event. When it fires, check the evidence again, because the code will have changed.

### IMP-068: Signed desktop builds

1. **Task ID & title.** IMP-068, Signed desktop builds. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane B · Size L (19 points) · Risk High · RC-05, RC-06
2. **Objective.** Windows and macOS users install updates whose publisher the system can check.
3. **Problem being solved.** Desktop updates carry no publisher signature. The own macOS updater and the open Node fuse exist only because builds are unsigned.
   - M-048 · SEC-003 · P2: Desktop updates carry no publisher signature
   - M-208 · MOD-018 · P3: Own macOS updater, needed only while builds are unsigned
   - M-216 · MOD-017 · P3: Electron doubles as yt-dlp's Node, which keeps the `runAsNode` fuse open
4. **Evidence supporting the task.** SEC-003, MOD-017 and MOD-018. How much slower QuickJS solves the player script is `NOT VERIFIED` (VB-074).
   - Report `01`, SEC-003, for example `PRODUCT.md:30`: VERIFIED (code)
   - Report `04`, MOD-018, for example `src/main/services/updater/MacSelfUpdater.ts:211`: VERIFIED (code)
   - Report `04`, MOD-017, for example `src/main/services/ytDlpJsRuntime.ts:36`: VERIFIED (code); speed NOT VERIFIED
   - Checks tied to these entries: VB-005, VB-007, VB-074
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `PRODUCT.md`, `electron-builder.json5`; `dev-docs/`: `in-app-updates.md`, `release-pipeline.md`; `docs/adr/0008-explore-signs-in-without-impersonating.md`; `src/main/updateFeed.ts`; `src/main/services/ytDlpJsRuntime.ts`; `src/main/services/updater/MacSelfUpdater.ts`; `tests/unit/`: `mac-self-updater.test.ts`, `updater-handlers.test.ts`
   - New: `changelog.d/signed-desktop-builds.highlight.md`
6. **Prerequisites.**
   - Trigger: The owner has the certificates (OD-036). M-208: macOS builds are signed and notarized. M-216: desktop builds are signed **and** the speed test passed (report `04`, section 8.3)
   - Tasks: IMP-034 (M-216 needs M-211); IMP-035 (the interim step signs with the key of the runtime index); IMP-061 (signing belongs into the finished release graph)
   - Decisions:
     - OD-012 (waits), default (a): One named owner, offline with a backup, used only in a protected release step
     - OD-036 (waits), default (a): Buy both before a wide launch
   - Owner or outside: OA-19 (section 3.1)
7. **Proposed approach.**
   1. M-048, step 1 (possible without certificates): sign the update metadata with the offline key, and refuse a change from `https:` to `http:`.
   2. M-048, step 2: sign Windows builds and set `publisherName`; sign and notarize macOS builds.
   3. M-208, step 3: one release after the first signed macOS version, change to `electron-updater` and delete the own updater.
   4. M-216, step 4: measure both script engines on a slow computer; move to QuickJS-ng only when it adds less than two seconds, then close `runAsNode`.
8. **Alternative approaches considered.** *Build attestations alone:* useful for auditors, but the app does not check them. *Close the fuse before signing:* gains little, because an unsigned file can be changed back. *Keep the own updater for ever:* the project keeps maintaining download and swap code.
9. **Security implications.** Main reason for this task. Certificates and keys stay in the protected environment of IMP-060.
10. **Compatibility implications.** The first signed macOS version is still installed by the old updater. After `publisherName` ships, a changed or expired certificate blocks updates, so plan the renewal.
11. **Regression risks.** High at the change-over: a mistake leaves users without updates. Each step ships in its own release.
12. **Acceptance criteria.**
    - [ ] An update with missing or wrong signed metadata is refused before the download.
    - [ ] On a Mac with Apple silicon, both updates work: from the last unsigned to the first signed version, and to the next one.
    - [ ] The packaged smoke test names the new script engine, and a YouTube download works.
13. **Required tests.**
    - `tests/unit/mac-self-updater.test.ts`, `tests/unit/updater-handlers.test.ts`, `installer-smoke.yml`.
    - Commands: `bun run check`; `bun run test`; `bun run smoke`
    - Runtime and device checks: answered at CP-1, confirm: VB-005, VB-007; with this task (desktop part): VB-074
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-068.md`. `dev-docs/in-app-updates.md`, `dev-docs/release-pipeline.md`; ADR 0008, because signing opens the way to cookie encryption. Changelog: new `changelog.d/signed-desktop-builds.highlight.md`.

### IMP-069: Remove the Cloudflare Workers, or own them

1. **Task ID & title.** IMP-069, Remove the Cloudflare Workers, or own them. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane A · Size S (2 points) · Risk Low · RC-16, RC-20
2. **Objective.** No unowned server code with foreign addresses stays in the repository.
3. **Problem being solved.** Two Workers come from the original project, still name its domain, have loose limits and are built by nobody.
   - M-312 · TEST-030 · P3: The access check of the feedback viewer is tested only without a token
   - M-348 · SEC-033, DEBT-015, CICD-022 · P3: The Cloudflare Workers are unowned leftovers: upstream's address, loose limits, no own package, no CI build
4. **Evidence supporting the task.** SEC-033, DEBT-015 and CICD-022 describe one cause from three sides. Whether they are deployed is `NOT VERIFIED` (VB-012).
   - Report `08`, TEST-030, for example `workers/feedback-viewer/src/feedbackLog.ts:206`: VERIFIED (code)
   - Report `01`, SEC-033, for example `workers/feedback-upload/wrangler.jsonc:12`; Report `10`, DEBT-015, for example `workers/feedback-upload/src/tallyWebhook.ts:1`; Report `09`, CICD-022, for example `workers/feedback-upload/README.md:52`: VERIFIED (code); latent
   - Checks tied to these entries: VB-012
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `FORK_SETUP.md`, `README.md`, `bunfig.toml`, `knip.json`, `package.json`; `.github/actions/app-changes/action.yml`; `.github/workflows/ci.yml`; `src/shared/constants.ts`; `tests/unit/tally-webhook-worker.test.ts`; `workers/feedback-upload/`: `README.md`, `wrangler.jsonc`; `workers/feedback-upload/src/`: `index.ts`, `tallyWebhook.ts`; `workers/feedback-viewer/`: `README.md`, `wrangler.jsonc`; `workers/feedback-viewer/src/`: `feedbackLog.ts`, `viewer.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Trigger: The owner answers OD-037
   - Tasks: none
   - Decisions:
     - OD-037 (waits), default (a): Remove them, feedback through GitHub issues
   - Owner or outside: OA-20 (section 3.1)
7. **Proposed approach.**
   1. M-348 with the default: delete `workers/`, its tests, the package `jose` and the entries in `knip.json`; point the feedback button to GitHub issues.
   2. M-348 if they stay: own addresses, empty values until they are set up, a package file with fixed `wrangler`, a dry run in CI, limits per `/64` network and write-once keys.
   3. M-312 only if they stay: test the access check with a wrong audience, wrong issuer, expired and foreign token, and the size limit by one byte.
8. **Alternative approaches considered.** *Leave them as they are:* the code names a domain that the fork does not own. *Deploy from CI:* needs a new secret for little gain.
9. **Security implications.** Removing the code removes the risk. If it stays, the second lock behind Cloudflare's own check must be tested.
10. **Compatibility implications.** The app sends no feedback to them today. No change for users.
11. **Regression risks.** Very low for removal. If a form is planned later, Git keeps the code.
12. **Acceptance criteria.**
    - [ ] Removed: `git ls-files workers` is empty, and Knip reports no unused package.
    - [ ] Kept: no file names `orionus.dev`, and each bad token gets the answer 403.
13. **Required tests.**
    - Removed: the gate stays green without the Workers. Kept: `tests/unit/tally-webhook-worker.test.ts` with the new cases.
    - Commands: `bun run check`; `bun run test`; `bun run knip`
    - Runtime and device checks: with this task (Phase 4): VB-012
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-069.md`. `FORK_SETUP.md`, `README.md` if it names feedback. No changelog entry.

### IMP-070: Agent control: ship it by a date or remove it

1. **Task ID & title.** IMP-070, Agent control: ship it by a date or remove it. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane E · Size M (4 points) · Risk Medium · RC-20
2. **Objective.** The sleeping agent control is either released safely or gone.
3. **Problem being solved.** About 12,800 lines wait behind a switch, cost upkeep in every change, and have five open security points.
   - M-347 · SEC-032 · P3: Hardening points in the unreleased control API
   - M-355 · DEBT-017 · P3: The switched-off agent control costs about 12,800 lines of upkeep
4. **Evidence supporting the task.** DEBT-017 counted the lines; SEC-032 lists the points.
   - Report `01`, SEC-032, for example `packages/creelbox-control/src/requests.ts:25`: VERIFIED (code); latent
   - Report `10`, DEBT-017, for example `src/shared/releaseFlags.ts:25`: VERIFIED (measured)
   - Checks tied to these entries: VB-020
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/release-flags.md`; `docs/adr/0019-one-control-api-for-outside-callers.md`; `packages/creelbox-control/src/requests.ts`; `packages/creelbox-mcp/src/tools.ts`; `src/main/control/ControlIntakes.ts`; `src/main/control/clients/LocalClientRegistry.ts`; `src/shared/releaseFlags.ts`; `tests/e2e/fixture-agent-control.spec.ts`; `tests/unit/start-agent-control.test.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Trigger: The owner sets a date or lets it go (OD-038)
   - Tasks: IMP-021 (both change `src/main/control`)
   - Decisions:
     - OD-038 (waits), default: Set a date now; without one, (a)
   - Owner or outside: OA-21 (section 3.1)
7. **Proposed approach.**
   1. M-355: write an "until" date for each switch into `releaseFlags.ts`, with a test that fails after the date. Without a plan, remove the four parts; Git keeps them.
   2. M-347 only if it ships: refuse control characters in names, wait after a refusal, pass links through `handedOverLink`, ask before a local address, mark titles as untrusted, and fail the packaging when the switch is on by mistake.
8. **Alternative approaches considered.** *Move it to a branch:* loses the protection of the tests. *Leave it switched off without a date:* the cost stays. *Refuse local addresses completely:* some users want to reach a media server at home.
9. **Security implications.** The feature opens the app to other programs, so the five points come before the switch.
10. **Compatibility implications.** No change for users until the switch is on. Removal makes later merges from the original project harder.
11. **Regression risks.** Low. Removal touches many files; do it in one change without other edits.
12. **Acceptance criteria.**
    - [ ] A switch that is off longer than its date fails a test.
    - [ ] Removed: no file under `packages/creelbox-control`, and the gate is green.
    - [ ] Shipped: one test for each of the five points.
13. **Required tests.**
    - `tests/e2e/fixture-agent-control.spec.ts`, `tests/unit/start-agent-control.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run control:check`; `bun run mcp:check`
    - Runtime and device checks: only if the feature stays: VB-020
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-070.md`. `dev-docs/release-flags.md`, `docs/adr/0019-one-control-api-for-outside-callers.md`. No changelog entry.

### IMP-071: Keep Android's queue and settings in app files

1. **Task ID & title.** IMP-071, Keep Android's queue and settings in app files. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane H · Size M (8 points) · Risk High · RC-12
2. **Objective.** Android can no longer clear the queue or the settings when space is low.
3. **Problem being solved.** Queue and settings live in web storage that the system may clear, and the native part cannot read them without the page.
   - M-093 · MOD-007 · P2: Queue and settings live in storage that Android may clear
4. **Evidence supporting the task.** MOD-007, read from the code; Android's rule for clearing web storage comes from its documentation.
   - Report `04`, MOD-007, for example `apps/android/src/bridge/queueStorage.ts:40`: VERIFIED (code)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/java/com/creelbox/app/DownloadJournal.kt`; `apps/android/src/bridge/`: `installAndroidBridge.ts`, `queueStorage.ts`; `dev-docs/android-design.md`
   - New: `apps/android/android/app/src/test/java/com/creelbox/app/QueueFileTest.kt`, `changelog.d/android-queue-in-files.note.md`
6. **Prerequisites.**
   - Trigger: ARCH-003 and ARCH-006 are done (report `04`, section 8.3), which means IMP-008 and IMP-040 are merged and released (OD-022)
   - Tasks: IMP-008 (M-093 needs M-007); IMP-040 (M-093 needs M-083); IMP-042 (M-093 needs M-262)
   - Decisions:
     - OD-022 (waits), default (a): In the page for now, limits written down; native files after M-083 (ARCH-006)
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-093, commit 1: store both as versioned JSON in app-private files, written by the native part with "temporary file, then replace", and checked with the desktop's schemas.
   2. M-093, commit 2: at the first start, read the old keys, write the files, and keep the old keys until the next release.
8. **Alternative approaches considered.** *Room:* worth its cost only when the app searches or pages in the list. *Stay in the page:* acceptable while queues are short, with the limits written down.
9. **Security implications.** Website data and app data no longer share one store. Files stay in the app's private folder.
10. **Compatibility implications.** Android 8 and later, with a one-time move of user data. A downgrade reads the old keys.
11. **Regression risks.** High: a mistake loses the user's queue. Test the move with 300 rows and with a kill in the middle.
12. **Acceptance criteria.**
    - [ ] An upgrade with 300 rows keeps all of them.
    - [ ] Ending the app during a write leaves the previous file readable.
    - [ ] Clearing web data in the system settings leaves queue and settings in place.
13. **Required tests.**
    - A new `QueueFileTest.kt`, `apps/android/tests/queue-storage.test.ts`. Device: upgrade from the last public version.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: none in the register; repeat the points of section 2.8 that belong to the lane
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-071.md`. ADR of IMP-040 (state "native files"), `dev-docs/android-design.md`. Changelog: new `changelog.d/android-queue-in-files.note.md`.

### IMP-072: Android's Python 3.13 and a watched runtime

1. **Task ID & title.** IMP-072, Android's Python 3.13 and a watched runtime. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane B · Size M (4 points) · Risk Medium · RC-18
2. **Objective.** Android runs a supported Python, and somebody notices when its parts age.
3. **Problem being solved.** Python 3.11 ends in October 2027. After that, installed apps can no longer update yt-dlp. Python, OpenSSL and SQLite change only together with Chaquopy.
   - M-177 · MOD-006 · P2: Python 3.11 reaches end of life in October 2027
   - M-333 · DEBT-013 · P3: Python, OpenSSL and SQLite in the Android app can be updated only when Chaquopy is
4. **Evidence supporting the task.** yt-dlp drops old Python versions soon after their end; the date is `LIKELY`.
   - Report `04`, MOD-006, for example `apps/android/android/app/build.gradle:68`: VERIFIED (code); drop date LIKELY
   - Report `10`, DEBT-013, for example `apps/android/android/build.gradle:12`: VERIFIED (measured); part POSSIBLE
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `.github/workflows/`: `android-ci.yml`, `release.yml`; `apps/android/android/build.gradle`; `apps/android/android/app/build.gradle`; `apps/android/android/app/src/main/python/creelbox_updates.py`; `apps/android/tests/engine/test_creelbox_updates.py`; `dev-docs/android-plan.md`
   - New: `changelog.d/android-python-update.note.md`
6. **Prerequisites.**
   - Trigger: MOD-006: in the first half of 2027, before 2027-10-31 at the latest (report `04`, section 8.3)
   - Tasks: IMP-038 (the release build and emulator checks protect this change); IMP-062 (M-333 needs M-174)
   - Decisions: none
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-333, commit 1: write the four versions into the Android document, print them from the finished APK and compare; decide what happens when a serious hole is open.
   2. M-177, commit 2: move to Python 3.13 in `build.gradle` and both workflows, and keep the rollback of yt-dlp working.
8. **Alternative approaches considered.** *Python 3.14:* too new at the time of the audit. *Own Python builds:* possible, but need upkeep. *Wait for the end date:* leaves no time for tests on phones.
9. **Security implications.** Keeps the way open for security repairs of Python and OpenSSL.
10. **Compatibility implications.** Android, 64-bit only as today. An installed yt-dlp update must survive the app update or be replaced.
11. **Regression risks.** Threads, TLS and certificates behave slightly differently between versions.
12. **Acceptance criteria.**
    - [ ] The engine tests pass under 3.13.
    - [ ] On Android 8 and 16: one download, one cancel, one join, one yt-dlp update and one rollback.
    - [ ] The versions printed from the APK equal the documented ones.
13. **Required tests.**
    - The engine tests under the new version. Device: the two phones of the acceptance criteria.
    - Commands: `python -m unittest discover -s apps/android/tests/engine -v`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`; `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: none in the register; repeat the points of section 2.8 that belong to the lane
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-072.md`. `dev-docs/android-plan.md` (versions, rule for open holes). Changelog: new `changelog.d/android-python-update.note.md`.

### IMP-073: Android downloads beyond six hours

1. **Task ID & title.** IMP-073, Android downloads beyond six hours. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane G · Size S (3 points) · Risk High · RC-11
2. **Objective.** A long playlist finishes overnight without the user.
3. **Problem being solved.** Android stops this type of service after six hours a day.
   - M-261 · MOD-019 · P3: Downloads run under a service type limited to six hours
4. **Evidence supporting the task.** MOD-019. IMP-043 makes the stop visible and lets the user go on.
   - Report `04`, MOD-019, for example `apps/android/android/app/src/main/AndroidManifest.xml:49`: VERIFIED (code)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/AndroidManifest.xml`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxDownloadService.kt`; `dev-docs/android-plan.md`
   - New: `changelog.d/android-long-downloads.note.md`
6. **Prerequisites.**
   - Trigger: MOD-019: users report stopped downloads, or Google ends `dataSync` (report `04`, section 8.3)
   - Tasks: IMP-043 (the background work of today first)
   - Decisions:
     - OD-024 (waits), default (a): Wait for the user, with a visible “Resume” line
     - OD-043 (waits), default (a): Not now
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-261, commit 1: on Android 14 and later, move the part that keeps the app alive to a user-started transfer job; keep the engine and `DownloadSession`.
   2. M-261, commit 2: keep the present service on older versions.
8. **Alternative approaches considered.** *Change now:* no user has reported it, and the limit is handled. *Another type of service:* does not fit the purpose and can be refused by the store (OD-043).
9. **Security implications.** No new permission beyond the one for user-started transfer jobs. The notification shows a title, so keep it private on the lock screen.
10. **Compatibility implications.** Two ways of working from Android 14 on. The app must be visible when a job is planned.
11. **Regression risks.** High: phone makers treat background work differently. Release it to test users first.
12. **Acceptance criteria.**
    - [ ] Android 14 and 16: a download of more than six hours finishes with the screen off.
    - [ ] Android 10: the present way still works.
13. **Required tests.**
    - `DownloadSessionTest.kt`. Device: the long download above; Android offers an `adb` command that shortens the limit for a test.
    - Commands: `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`; `bun run typecheck` and `bun run test` in `apps/android`
    - Runtime and device checks: none in the register; repeat the points of section 2.8 that belong to the lane
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-073.md`. `dev-docs/android-plan.md`, ADR of IMP-040 if the background design changes. Changelog: new `changelog.d/android-long-downloads.note.md`.

### IMP-074: AV1 in MP4 on Android 8 to 13

1. **Task ID & title.** IMP-074, AV1 in MP4 on Android 8 to 13. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane G · Size S (3 points) · Risk Medium · RC-12
2. **Objective.** Older phones that can play AV1 also get it in an MP4 file.
3. **Problem being solved.** The system's joiner refuses AV1 in MP4 before Android 14, so the app takes another codec or a lower quality.
   - M-277 · MOD-020 · P3: The platform muxer blocks AV1 in MP4 before Android 14
4. **Evidence supporting the task.** MOD-020; the gain for users is `LIKELY`.
   - Report `04`, MOD-020: VERIFIED (code); gain LIKELY
   - Checks tied to these entries: VB-060
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `THIRD_PARTY_NOTICES.txt`; `apps/android/android/app/src/main/java/com/creelbox/app/`: `AndroidMediaMuxer.kt`, `MuxScheduler.kt`; `apps/android/android/app/src/test/java/com/creelbox/app/MuxSchedulerTest.kt`; `dev-docs/android-plan.md`
   - New: `changelog.d/android-av1.note.md`
6. **Prerequisites.**
   - Trigger: MOD-020: Media3 1.12.0 is stable (report `04`, section 8.3)
   - Tasks: IMP-039 (the save path is under test)
   - Decisions: none
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-277, commit 1: try `MediaMuxerCompat` behind the existing `AndroidMediaMuxer.kt`, with the same tests.
   2. M-277, commit 2: if it proves equal, remove the version rules in `MuxScheduler.kt`.
8. **Alternative approaches considered.** *FFmpegKit:* no longer maintained. *Media3 Transformer:* not needed, because the app never converts video. *Keep the rule:* works, with lower quality on older phones.
9. **Security implications.** One new library from Google; the notices and the watch list of IMP-062 must name it.
10. **Compatibility implications.** Android 8 to 13. A phone that cannot play AV1 must still not get it.
11. **Regression risks.** A file that joins without an error may still not play in some players.
12. **Acceptance criteria.**
    - [ ] H.264, HEVC, VP9 and AV1 with AAC and Opus join on Android 8, 10, 13 and 16, and play with sound and seeking in two players.
    - [ ] A video filmed upright stays upright.
    - [ ] The size of the app before and after is noted.
13. **Required tests.**
    - `MuxSchedulerTest.kt`.
    - Commands: `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 6 part): VB-060
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-074.md`. `THIRD_PARTY_NOTICES.txt`, `dev-docs/android-plan.md`. Changelog: new `changelog.d/android-av1.note.md`.

### IMP-075: Android list, tab and start costs, after measuring

1. **Task ID & title.** IMP-075, Android list, tab and start costs, after measuring. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane H · Size M (7 points) · Risk Medium · RC-12
2. **Objective.** Scrolling, tabs and start are smooth on a phone with 3 to 4 GB, where a measurement shows a need.
3. **Problem being solved.** Each progress report draws every row, Explore keeps every tab in memory, and the start loads more than it needs.
   - M-274 · PERF-026 · P3: Android: each progress report draws every row of the Downloads list again
   - M-275 · PERF-029 · P3: Explore tabs have no limit and ignore low memory
   - M-276 · PERF-031 · P3: Android: small costs at start and in memory, collected
4. **Evidence supporting the task.** PERF-026 measured the drawing on a desktop; the effects on phones are `NOT VERIFIED`.
   - Report `03`, PERF-026, for example `apps/android/src/AndroidApp.tsx:616`: VERIFIED (measured)
   - Report `03`, PERF-029, for example `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:81`: VERIFIED (code); effect LIKELY
   - Report `03`, PERF-031, for example `apps/android/src/main.tsx:31`: VERIFIED (code); effect NOT VERIFIED
   - Checks tied to these entries: VB-071, VB-072, VB-073
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt`; `apps/android/src/`: `AndroidApp.tsx`, `main.tsx`; `apps/android/src/bridge/installAndroidBridge.ts`; `apps/android/src/ui/`: `DownloadsScreen.tsx`, `InteractiveSheet.tsx`; `dev-docs/android-plan.md`
   - New: `changelog.d/android-smoother-lists.fix.md`
6. **Prerequisites.**
   - Trigger: VB-071, VB-072 or VB-073 shows a cost above its target on the slowest supported phone (OD-042)
   - Tasks: IMP-040 (M-276 needs M-083); IMP-041 (M-274 needs M-084); IMP-042 (M-275 needs M-263); IMP-058 (same list screen)
   - Decisions:
     - OD-042 (waits), default (a): 3 to 4 GB of memory, Android 10
   - Owner or outside: OA-16 (section 3.1)
7. **Proposed approach.**
   1. M-274: make the row its own component with unchanging functions, when VB-072 shows more than 3 ms per report at 200 rows.
   2. M-275: keep the active tab and the last two, and remember only the address of the others, when VB-073 shows growth per tab.
   3. M-276: draw first and call the native part afterwards; load pictures late; delete log lines with their row.
8. **Alternative approaches considered.** *Keep progress outside the list:* saves more, but is a larger change. *A fixed number of tabs:* gives the user a message and no solution. *Do it without measuring:* adds risk without a known gain.
9. **Security implications.** Released tabs keep only their address in memory. Log lines that are deleted with their row also remove links from the phone.
10. **Compatibility implications.** Android 8 and later. No data changes.
11. **Regression risks.** A row must still react to changed settings. Text typed into a released page is lost. Back and shared links must be connected before the user can act.
12. **Acceptance criteria.**
    - [ ] One progress report draws one row.
    - [ ] From the fourth tab on, memory grows by less than 10 MB per tab.
    - [ ] Values before and after are in the task report, 10 cold starts each.
13. **Required tests.**
    - A test that counts drawings.
    - Commands: `bun run typecheck` and `bun run test` in `apps/android`; `./gradlew :app:testDebugUnitTest --no-daemon` in `apps/android/android`
    - Runtime and device checks: with this task (Phase 6 part): VB-071, VB-073; answered at CP-3, confirm: VB-072
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-075.md`. No other document. Changelog: new `changelog.d/android-smoother-lists.fix.md`.

### IMP-076: Desktop start and diagnostics cost, after measuring

1. **Task ID & title.** IMP-076, Desktop start and diagnostics cost, after measuring. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane E · Size M (5 points) · Risk High · RC-08
2. **Objective.** The window appears without waiting for the queue, and nothing is loaded that this user does not need.
3. **Problem being solved.** The window waits for the queue and three other steps. Every start loads YouTube in a hidden window. "Save diagnostics" blocks the app for about a second.
   - M-237 · PERF-018 · P3: The window waits for the queue and three other steps
   - M-238 · PERF-019 · P3: Every start loads the YouTube home page in a hidden window, also for people who do not use YouTube
   - M-239 · PERF-022 · P3: "Save diagnostics" blocks the app for about a second
4. **Evidence supporting the task.** PERF-018 and PERF-022 are measured; the cost of the hidden window is `NOT VERIFIED`.
   - Report `03`, PERF-018, for example `src/main/index.ts:293`: VERIFIED (measured)
   - Report `03`, PERF-019, for example `src/main/services/WarmupService.ts:207`: VERIFIED (code); cost NOT VERIFIED
   - Report `03`, PERF-022, for example `src/main/services/DiagnosticsFile.ts:39`: VERIFIED (measured)
   - Checks tied to these entries: VB-065, VB-067
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `README.md`; `dev-docs/startup-performance.md`; `src/main/index.ts`; `src/main/services/`: `DiagnosticsFile.ts`, `WarmupService.ts`, `diagnosticRedaction.ts`; `src/main/token/providers/HiddenWindowTokenProvider.ts`; `src/main/utils/logFile.ts`; `tests/unit/diagnostic-redaction.test.ts`
   - New: `changelog.d/faster-start.fix.md`
6. **Prerequisites.**
   - Trigger: VB-065 shows more than 30 ms difference between 0 and 2,000 rows, or VB-067 shows a clear cost of the hidden YouTube window (OD-017, OD-041)
   - Tasks: IMP-028 (M-238 needs M-030); IMP-036 (M-237 needs M-059); IMP-064 (the start functions are under test)
   - Decisions:
     - OD-017 (waits), default (a): 500 rows, joined saving, no history file
     - OD-041 (waits), default (a): Only if YouTube was used lately
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-237: create the window after the settings are read, and load the queue while the page loads. The cookie clean-up stays before the first download.
   2. M-238: warm up only when YouTube was used in the last days; otherwise start with the first YouTube link.
   3. M-239 (needs no trigger): work through the log in blocks of 256 KB that end at a line break.
8. **Alternative approaches considered.** *Leave the start as it is:* acceptable below 500 rows. *A worker for the diagnostics:* cleaner, but needs its own bundle. *Wait until the app is idle:* spreads the load, keeps the traffic.
9. **Security implications.** A block must never end inside a line, or half a secret could be missed. With M-238, fewer users contact YouTube without asking for it.
10. **Compatibility implications.** Desktop. The first YouTube link after a break takes some seconds longer.
11. **Regression risks.** High for M-237: the order protects the cookie clean-up. Handlers must be registered before the page can call them.
12. **Acceptance criteria.**
    - [ ] The line `theme:startup` differs by less than 30 ms between 0 and 2,000 rows, median of 10 cold starts.
    - [ ] Without a recent YouTube link, no request goes to YouTube at start.
    - [ ] The result in blocks equals the result in one piece for 10 MB, and no block takes longer than 50 ms.
13. **Required tests.**
    - `tests/unit/diagnostic-redaction.test.ts`, the start tests of IMP-064.
    - Commands: `bun run check`; `bun run test`; `bun run verify:startup`
    - Runtime and device checks: with this task (Phase 6 part): VB-065, VB-067
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-076.md`. `dev-docs/startup-performance.md`, `README.md` (request at start, see IMP-006). Changelog: new `changelog.d/faster-start.fix.md`.

### IMP-077: Background tabs and block lists in the desktop's Explore

1. **Task ID & title.** IMP-077, Background tabs and block lists in the desktop's Explore. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane I · Size M (7 points) · Risk Medium · RC-06, RC-09
2. **Objective.** Explore needs memory only for tabs in use, and users know whose block lists run.
3. **Problem being solved.** Explore keeps every tab loaded. A tab can stay blank after a proxy correction. Block lists from others run in pages without a signature.
   - M-215 · SEC-021 · P3: Ad-block lists are trusted without a signature
   - M-245 · PERF-020 · P3: Explore tabs have no limit and are rarely released
   - M-246 · FUNC-048 · P3: Background tabs in Explore: blank after a proxy correction, and a wrong ad-block count
4. **Evidence supporting the task.** FUNC-048 was reproduced; the memory of many tabs is `NOT VERIFIED`.
   - Report `01`, SEC-021, for example `src/main/services/explore/exploreAdBlockEngine.ts:52`: VERIFIED (code)
   - Report `03`, PERF-020, for example `src/main/services/explore/ExploreViewHost.ts:371`: VERIFIED (code); memory NOT VERIFIED
   - Report `05`, FUNC-048, for example `src/main/services/explore/ExploreViewHost.ts:167`: VERIFIED (reproduced)
   - Checks tied to these entries: VB-066
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/`: `explore-memory.md`, `in-app-browser-spec.md`; `src/main/services/explore/`: `ExploreAdBlocker.ts`, `ExploreViewHost.ts`, `exploreAdBlockEngine.ts`, `exploreTabWiring.ts`; `src/shared/exploreIdleUnload.ts`; `src/shared/sites/youtube.ts`; `tests/e2e/fixture-explore-idle-unload.spec.ts`; `tests/unit/`: `explore-view-host-proxy-refusal.test.ts`, `explore-view-host-tabs.test.ts`
   - New: `changelog.d/explore-tabs-memory.fix.md`
6. **Prerequisites.**
   - Trigger: M-245: VB-066 shows more than six loaded pages after 20 minutes. M-215 and M-246: the next change of Explore's tabs or ad-blocker
   - Tasks: IMP-049 (same menu and tab code); IMP-054 (same Explore layout)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-245: release tabs that were unused for 15 minutes and play nothing, once more than six are loaded.
   2. M-246: load the stored address when a refused tab is selected, and count blocked requests per page.
   3. M-215: say next to the switch where the lists come from; look at a fixed list that is updated with the app, or turn off its scripts.
8. **Alternative approaches considered.** *A fixed limit with a message:* simple, but annoying. *Turn the existing option on by default:* helps little. *Fixed lists only:* age quickly and block less.
9. **Security implications.** A changed list could run scripts in signed-in pages; M-215 makes this visible and smaller.
10. **Compatibility implications.** Desktop. Text typed into a released page is lost.
11. **Regression risks.** The reload after a change of the theme must stay as it is. Requests that belong to no page need a rule for the count.
12. **Acceptance criteria.**
    - [ ] After 20 minutes with 12 tabs, no more than six pages are loaded.
    - [ ] A tab that was refused by a wrong proxy loads after the correction.
    - [ ] With scripts switched off, a list that contains one injects nothing.
13. **Required tests.**
    - `tests/unit/explore-view-host-tabs.test.ts`, `tests/unit/explore-view-host-proxy-refusal.test.ts`, `tests/e2e/fixture-explore-idle-unload.spec.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 6 part): VB-066
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-077.md`. `dev-docs/explore-memory.md`, `dev-docs/in-app-browser-spec.md` (lists). Changelog: new `changelog.d/explore-tabs-memory.fix.md`.

### IMP-078: Clean up stored tools and saved lists

1. **Task ID & title.** IMP-078, Clean up stored tools and saved lists. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane B · Size M (7 points) · Risk Medium · RC-08
2. **Objective.** The profile stops growing, a damaged tool repairs itself, and tool downloads follow the proxy.
3. **Problem being solved.** Old yt-dlp versions, link details and playlist lists are never deleted. A damaged FFmpeg of the right size stays for ever. The download of tools ignores the proxy.
   - M-233 · PERF-009 · P3: Old yt-dlp versions are never deleted, and each is stored twice
   - M-234 · PERF-014 · P3: Saved link details are cleaned up only when the app starts
   - M-235 · PERF-015 · P3: Saved playlist lists are never deleted, and the whole file is read after each finished video
   - M-236 · PERF-016 · P3: A damaged FFmpeg with the right size is never replaced
   - M-240 · MOD-016 · P3: The download client ignores the system and app proxy
4. **Evidence supporting the task.** PERF-015 is measured, the others are read from the code. How `net.fetch` handles redirects is `NOT VERIFIED` (VB-045).
   - Report `03`, PERF-009, for example `src/main/services/binary/RuntimeBinaryMaterializer.ts:109`: VERIFIED (code)
   - Report `03`, PERF-014, for example `src/main/services/ProbeInfoJsonCache.ts:26`: VERIFIED (code)
   - Report `03`, PERF-015, for example `src/main/stores/PlaylistManifestStore.ts:21`: VERIFIED (measured)
   - Report `03`, PERF-016, for example `src/main/services/binary/FfmpegPackageMaterializer.ts:192`: VERIFIED (code); trigger POSSIBLE
   - Report `04`, MOD-016, for example `src/main/services/binary/BinaryDownloader.ts:7`: VERIFIED (code); effect LIKELY
   - Checks tied to these entries: VB-045, VB-070
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `dev-docs/runtime-binaries.md`; `src/main/index.ts`; `src/main/services/`: `BinaryManager.ts`, `ProbeInfoJsonCache.ts`, `WarmupService.ts`, `vhxTitleRecovery.ts`; `src/main/services/binary/`: `BinaryDownloader.ts`, `BundledRuntimeBinaryIndex.ts`, `FfmpegPackageMaterializer.ts`, `RuntimeBinaryMaterializer.ts`; `src/main/services/download/`: `QueuePlaylistM3u.ts`, `queueArtifactCleanup.ts`; `src/main/stores/PlaylistManifestStore.ts`; `tests/unit/`: `ffmpeg-package-materializer.test.ts`, `runtime-binary-index-service.test.ts`
   - New: `changelog.d/smaller-profile-folder.fix.md`
6. **Prerequisites.**
   - Trigger: MOD-016: runtime downloads are next changed (report `04`, section 8.3). The four clean-up entries: after v1.0.1, with the next change in the same folder
   - Tasks: IMP-028 (M-234 needs M-186); IMP-035 (M-240 needs M-044); IMP-050 (same installation code)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-233: keep the active and one earlier version, and remove the download copy; offline, check files one by one until one works.
   2. M-234: run the clean-up of link details every six hours, with a limit of 500 files, and skip files that a row names.
   3. M-235: delete a saved playlist list when its last row leaves the queue.
   4. M-236: when a tool fails its version check, compare its hash once and install it again, at most once per start.
   5. M-240: download tools through an own Electron session with the app's proxy; keep resuming, stall detection and the hash check.
8. **Alternative approaches considered.** *Links instead of copies:* saves half, but still grows. *Hash at every start:* about one second per 170 MB. *Delete when leaving the link page:* misses crashes.
9. **Security implications.** The app's own hash check must stay, because Electron ignores the `integrity` option.
10. **Compatibility implications.** Desktop. Less space used. Behind a company proxy, the first start works.
11. **Regression risks.** Medium for M-240: this code decides whether a new installation works at all. Another running copy may use an old version; deleting then fails without harm.
12. **Acceptance criteria.**
    - [ ] After five versions, two folders and no download copies are left.
    - [ ] 25 hours without a restart leave only files of queued rows.
    - [ ] FFmpeg replaced by zeros of the same size is installed again with exactly one download.
    - [ ] A first start behind a test proxy downloads all tools.
13. **Required tests.**
    - `tests/unit/ffmpeg-package-materializer.test.ts`, `tests/unit/runtime-binary-index-service.test.ts`, new tests for the clean-up.
    - Commands: `bun run check`; `bun run test`; `bun run test:e2e:fixtures`
    - Runtime and device checks: with this task (Phase 4): VB-045; with this task (Phase 6 part): VB-070
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-078.md`. `dev-docs/runtime-binaries.md`. Changelog: new `changelog.d/smaller-profile-folder.fix.md`.

### IMP-079: Rare queue and playlist faults on the desktop

1. **Task ID & title.** IMP-079, Rare queue and playlist faults on the desktop. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane C · Size M (4 points) · Risk Medium · RC-02, RC-07
2. **Objective.** Four rare faults with a known cause are gone without a change of their own in the busy waves.
3. **Problem being solved.** A retry storm saves too often, "Set location" on a starting row changes only the label, large playlist answers are read slowly, and a loaded range counts from 1.
   - M-190 · PERF-023 · P3: Three small reliability faults, collected
   - M-191 · FUNC-043 · P3: "Set location" on a row that is just starting changes the label, not the download
   - M-222 · PERF-021 · P3: Reading a large playlist answer costs more than it should
   - M-223 · FUNC-037 · P3: A loaded range of a playlist is numbered from 1
4. **Evidence supporting the task.** PERF-021 measured 1,119 ms against 30 ms for an answer of 5.5 MB; the other three were reproduced at least in part.
   - Report `03`, PERF-023, for example `src/main/services/download/QueueAutoRetry.ts:129`: VERIFIED (reproduced); one part POSSIBLE
   - Report `05`, FUNC-043, for example `src/shared/queueActions.ts:65`: VERIFIED (reproduced)
   - Report `03`, PERF-021, for example `packages/yt-dlp-bridge/src/runner.ts:83`: VERIFIED (measured)
   - Report `05`, FUNC-037, for example `src/main/services/probePlaylistEntries.ts:78`: VERIFIED (reproduced)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `packages/yt-dlp-bridge/src/runner.ts`; `src/main/services/`: `probePlaylistEntries.ts`, `queueOutputTargetMove.ts`, `ytDlpOutputBuffer.ts`; `src/main/services/download/`: `QueueAutoRetry.ts`, `queueArtifactDiskCheck.ts`; `src/renderer/src/components/wizard/PlaylistItemRow.tsx`; `src/shared/queueActions.ts`; `tests/unit/`: `queue-output-target-move.test.ts`, `queue-service-auto-retry.test.ts`
   - New: `changelog.d/rare-queue-faults.fix.md`
6. **Prerequisites.**
   - Trigger: After v1.0.1, with the next change in queue or playlist code, or after a user report
   - Tasks: IMP-026 (M-190 needs M-019); IMP-065 (the shared decision for queue commands)
   - Decisions:
     - OD-017 (waits), default (a): 500 rows, joined saving, no history file
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-190: fire all overdue retries in one step, report "answer too large", and run at most two disk checks at once.
   2. M-191: refuse "Set location" for rows that are starting, and bind the file name again after a change of folder.
   3. M-222: collect the pieces of an answer in a list, search only the new piece, and join once.
   4. M-223: use `requested_entries[i]` for the number, else the start of the range plus the position.
8. **Alternative approaches considered.** *Move the file afterwards:* hides the race and adds failure cases. *Add the range start only:* wrong when yt-dlp skips entries.
9. **Security implications.** M-222 keeps the present limit for the size of one answer; without it, a site could fill the memory.
10. **Compatibility implications.** Desktop. Row numbers in newly loaded ranges change; saved rows stay.
11. **Regression risks.** A line end can be split between two pieces. Row ids are built from the number, so another range must still clear the selection.
12. **Acceptance criteria.**
    - [ ] 200 overdue rows cause at most 3 saves.
    - [ ] 5 MB are read in under 50 ms, with the same result for random piece sizes.
    - [ ] A range 5 to 8 shows the numbers 5 to 8.
    - [ ] A row that is starting is skipped by "Set location".
13. **Required tests.**
    - `tests/unit/queue-output-target-move.test.ts`, `tests/unit/queue-service-auto-retry.test.ts`, the reader tests in `packages/yt-dlp-bridge/tests`.
    - Commands: `bun run check`; `bun run test`; `bun run bridge:check`
    - Runtime and device checks: none in the register; repeat the points of section 2.8 that belong to the lane
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-079.md`. No other document. Changelog: new `changelog.d/rare-queue-faults.fix.md`.

### IMP-080: Build and package upkeep

1. **Task ID & title.** IMP-080, Build and package upkeep. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane B · Size M (8 points) · Risk Medium · RC-16, RC-17, RC-18
2. **Objective.** Builds start clean, carry no useless files and packages, and the lockfile is refreshed on purpose.
3. **Problem being solved.** Small leftovers make builds larger or hide faults: fonts in two formats, a switch that hides old options, large packages for tiny jobs, and nested old copies.
   - M-313 · TEST-039 · P3: Small points in the root tests
   - M-325 · CICD-027 · P3: Two leftovers in the build scripts invite mistakes
   - M-330 · PERF-032 · P3: Every font is shipped twice, in a format that no supported browser needs
   - M-331 · MOD-012 · P3: A leftover switch hides TypeScript 7 blockers
   - M-332 · DEBT-012 · P3: Updating a direct package leaves old nested copies behind, also in shipped code
   - M-334 · DEBT-016 · P3: A few large, old or broken packages are kept for very small jobs
4. **Evidence supporting the task.** Report `10` counted the packages; PERF-032 measured the double fonts.
   - Report `08`, TEST-039, for example `vite.config.ts:59`: VERIFIED (measured)
   - Report `09`, CICD-027, for example `package.json:64`: VERIFIED (code)
   - Report `03`, PERF-032, for example `src/renderer/src/styles.css:2`: VERIFIED (measured)
   - Report `04`, MOD-012, for example `packages/creelbox-control/tsconfig.json:6`: VERIFIED (code)
   - Report `10`, DEBT-012, for example `bun.lock:2155`: VERIFIED (measured)
   - Report `10`, DEBT-016, for example `src/renderer/src/styles.css:10`: VERIFIED (measured)
   - Checks tied to these entries: VB-105
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `THIRD_PARTY_NOTICES.txt`, `bun.lock`, `package.json`, `tsconfig.json`, `vite.config.ts`; `apps/android/src/main.tsx`; `dev-docs/dependabot-triage.md`; `packages/creelbox-control/tsconfig.json`; `packages/creelbox-mcp/tsconfig.json`; `packages/yt-dlp-bridge/tsconfig.json`; `packages/ytdlp-errors/tsconfig.json`; `scripts/`: `alias-latest-release-assets.sh`, `check-tooling-parity.mjs`, `check-ts-max-loc.mjs`, `deps-vuln-accepted.json`, `find-test-only-exports.mjs`; `src/renderer/src/styles.css`; `tests/renderer/explore-tab.test.tsx`; `tests/scripts/`: `dev-env-preinstall.test.ts`, `package-scripts.test.ts`; `tests/unit/`: `binary-manager-probe-memo.test.ts`, `no-native-title.test.ts`, `renderer-bootstrap.test.ts`, `settings-store.test.ts`
   - New: `tests/helpers/tempDir.ts`, `tests/helpers/resetAppStore.ts`
6. **Prerequisites.**
   - Trigger: M-332: once per quarter. The others: after v1.0.1, when no other lockfile change is open
   - Tasks: IMP-003 (M-332 needs M-168); IMP-062 (M-332 needs M-175); IMP-067 (M-334 needs M-346)
   - Decisions: none
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-325: start every `dist*` command with `bun run clean &&`, and delete the unused helper script.
   2. M-330: leave out the WOFF files of the fonts with a small build step in both apps.
   3. M-331: delete the leftover switch in the four package configurations. Stay on TypeScript 6.
   4. M-334: copy the one style file from `shadcn` with its MIT note, and remove the package.
   5. M-332: refresh the whole lockfile in its own change, with the full test run and a size comparison.
   6. M-313: add `tempDir()` and `resetAppStore()` to the test helpers, run or remove the 16 rule tests, and apply the size limit to tests.
8. **Alternative approaches considered.** *Own font rules by hand:* full control, but more upkeep. *TypeScript 7 now:* three tests use the old compiler interface. *A `semver` override for the updater:* becomes the next hidden pin.
9. **Security implications.** The quarterly refresh closes nested old copies that no direct update reaches.
10. **Compatibility implications.** Smaller packages. Chromium has read WOFF2 for more than ten years.
11. **Regression risks.** A copied style file must be compared by hand after larger design updates. The refresh can move many packages at once, so nothing else goes into that change.
12. **Acceptance criteria.**
    - [ ] No `*.woff` file is in `out/renderer` or `apps/android/dist` after a build.
    - [ ] `tsc --noEmit` passes in all four packages without the switch.
    - [ ] `bun.lock` holds at least 200 package versions fewer.
    - [ ] The number of folders in the temporary directory is the same before and after a test run.
13. **Required tests.**
    - `tests/scripts/package-scripts.test.ts`, the rule tests under `tools/`.
    - Commands: `bun run check`; `bun run test`; `bun run test:browser`; `bun run deps:vuln:strict`; `bun run knip`
    - Runtime and device checks: with this task (Phase 4): VB-105
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-080.md`. `dev-docs/dependabot-triage.md` (quarterly refresh), `THIRD_PARTY_NOTICES.txt` (copied style file). No changelog entry.

### IMP-081: Structure upkeep in shared code, bridge and IPC

1. **Task ID & title.** IMP-081, Structure upkeep in shared code, bridge and IPC. Wave 6 Post-Release & Trigger-Gated · `Trigger-Gated Deferred` · Lane E · Size L (16 points) · Risk Medium · RC-20
2. **Objective.** The largest shared files and three loose conventions get a clear shape, without a change for users.
3. **Problem being solved.** Two shared files collect everything, recovery decisions live in several places, IPC handlers report errors in three ways, and half of the bridge planner is unused.
   - M-349 · ARCH-016 · P3: `types.ts` and `schemas.ts` are catch-alls, pinned at the size limit
   - M-350 · ARCH-017 · P3: Recovery decisions live in several places
   - M-351 · ARCH-021 · P3: IPC handlers follow three error conventions
   - M-352 · ARCH-022 · P3: Half of the bridge planner is unused, and its publishing notes are wrong
   - M-353 · ARCH-026 · P3: Type strictness differs between packages and app
   - M-354 · MOD-022 · P3: Window position relies on a library last released in 2018
4. **Evidence supporting the task.** ARCH-016, ARCH-017, ARCH-021, ARCH-022 and ARCH-026, read from the code.
   - Report `02`, ARCH-016, for example `src/main/services/download/queueJobSpawn.ts:3`: VERIFIED (code)
   - Report `02`, ARCH-017, for example `docs/adr/0018-one-recovery-policy-for-yt-dlp-runs.md:3`: VERIFIED (code)
   - Report `02`, ARCH-021, for example `src/main/ipc/appHandlers.ts:31`: VERIFIED (code)
   - Report `02`, ARCH-022, for example `AGENTS.md:16`: VERIFIED (code)
   - Report `02`, ARCH-026, for example `packages/yt-dlp-bridge/tsconfig.json:11`: VERIFIED (code)
   - Report `04`, MOD-022, for example `src/main/index.ts:224`: VERIFIED (code)
5. **Files or modules likely affected.**
   - Existing, to change or to read first: `AGENTS.md`, `vite.config.ts`; `docs/adr/`: `0018-one-recovery-policy-for-yt-dlp-runs.md`, `0021-warmup-reports-go-to-their-own-counterscale-site.md`; `packages/yt-dlp-bridge/`: `package.json`, `tsconfig.json`; `packages/yt-dlp-bridge/src/`: `option-catalog.ts`, `workflow.ts`; `packages/yt-dlp-bridge/tests/command-planner.test.ts`; `packages/ytdlp-errors/package.json`; `src/main/index.ts`; `src/main/ipc/`: `appHandlers.ts`, `queueHandlers.ts`, `registerIpcHandlers.ts`, `settingsHandlers.ts`, `utils.ts`; `src/main/services/`: `ProbeService.ts`, `YtDlp.ts`, `exploreEscalation.ts`, `probeDegradation.ts`; `src/main/services/download/`: `QueueAutoRetry.ts`, `cookielessRetry.ts`, `queueJobSpawn.ts`; `src/main/services/phases/`: `VideoPhase.ts`, `signedInFlow.ts`; `src/shared/`: `autoRetry.ts`, `runtimeInfo.ts`, `schemas.ts`, `types.ts`; `tests/unit/`: `ipc-handlers.test.ts`, `main-window-startup.test.ts`, `settings-store.test.ts`
   - New: none besides the report
6. **Prerequisites.**
   - Trigger: M-354: Electron removes the "experimental" mark (report `04`, section 8.3). M-350: OD-040. M-352: OD-039. The others: the next larger change in the same files
   - Tasks: IMP-033 (M-351 needs M-049); IMP-036 (same start-up and updater code); IMP-065 (`mockMode` is gone from the shared services)
   - Decisions:
     - OD-039 (waits), default (a): No: remove the unused half
     - OD-040 (waits), default (a): Build only the shared sign-in decision and close 0018; correct 0021 to match the code
     - OD-045 (waits), default (a): Remove
   - Owner or outside: nothing
7. **Proposed approach.**
   1. M-349: split `types.ts` and `schemas.ts` by subject, keep the old files as re-exports, and remove the three settings that nothing reads (OD-045).
   2. M-350: extract the shared decision for signed-in sites as one pure function, after tests for both present behaviours; then close ADR 0018 (OD-040).
   3. M-351: let `handleRaw()` catch errors like `handle()`, and create services in `index.ts` only.
   4. M-352: with the default, remove the unused half of the planner; correct the publishing notes in either case.
   5. M-353: switch on the rule against `!` now, and try `noUncheckedIndexedAccess` in `src/shared` first.
   6. M-354: change to Electron's own window position when it is no longer experimental, and remove the old library.
8. **Alternative approaches considered.** *Raise the size limit:* moves the wall. *Build all of ADR 0018:* high risk in the most sensitive code without a known fault. *Strict rules everywhere at once:* hundreds of edits without a gain.
9. **Security implications.** One error path in IPC means fewer places where private details can leak into a message.
10. **Compatibility implications.** No change for users, except that the window position is lost once with M-354.
11. **Regression risks.** Type-only moves are low risk; watch for import cycles. Removing the planner half makes later merges from the original project harder.
12. **Acceptance criteria.**
    - [ ] The type check and the cycle rule pass after the split.
    - [ ] One table of failure cases gives the same decision for both callers.
    - [ ] A raw handler that throws gives a `Result`.
    - [ ] Move, resize and maximise the window, restart: the place is the same.
13. **Required tests.**
    - `tests/unit/ipc-handlers.test.ts`, `packages/yt-dlp-bridge/tests/command-planner.test.ts`, `tests/unit/main-window-startup.test.ts`.
    - Commands: `bun run check`; `bun run test`; `bun run bridge:check`; `bun run test:e2e:fixtures`
    - Runtime and device checks: none in the register; repeat the points of section 2.8 that belong to the lane
14. **Expected documentation.** Report `docs/engineering-audit/implementation-reports/IMP-081.md`. `docs/adr/0018-one-recovery-policy-for-yt-dlp-runs.md`, `docs/adr/0021-warmup-reports-go-to-their-own-counterscale-site.md`, `AGENTS.md`. No changelog entry.

---

## 8. Complete Master-to-Task Traceability Index (`M-001`..`M-355` -> `IMP-NNN`, including exact notes for any split multi-phase findings)

### 8.1 Split entries

Four entries have a step before the tag and a later step. Each step has its own acceptance criteria. An entry is closed in the register only after its second step.

| Entry | Step a | Step b | Why split |
|---|---|---|---|
| M-002 (CICD-002) | IMP-001: empty old drafts, compare the commit of the Windows files | IMP-061: the Windows build becomes a reusable workflow; the wait and the marker file go away | The register calls the quick version enough for the tag; the full one is too large a change just before it |
| M-005 (TEST-001) | IMP-001: the three Android suites run in the release job | IMP-038: "Android gate" as a required check for each pull request, set by the owner (OA-09) | Step a protects users at once; step b needs the new form of `android-ci.yml` |
| M-155 (CICD-005) | IMP-001: check the setting, stop uploads to a published release | IMP-061: read the release after publishing and fail when it is not immutable | Step b belongs to the new release graph |
| M-165 (DEBT-002) | IMP-005: correct three wrong statements | IMP-062: generate the list from the lockfile, with a licence check | Wrong statements must not ship again; the full list needs a script |

**One step taken earlier or later than its register gate:** none. Every entry starts in the gate that the register names.

### 8.2 All entries

| Entry | Source | Task | Entry | Source | Task | Entry | Source | Task | Entry | Source | Task |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M-001 | CICD-001 | IMP-002 | M-002 | CICD-002 | IMP-001 (a), IMP-061 (b) | M-003 | CICD-003 | IMP-001 | M-004 | DEBT-001 | IMP-005 |
| M-005 | TEST-001 | IMP-001 (a), IMP-038 (b) | M-006 | ARCH-001 | IMP-007 | M-007 | ARCH-003 | IMP-008 | M-008 | UIUX-001 | IMP-010 |
| M-009 | TEST-004 | IMP-011 | M-010 | FUNC-001 | IMP-022 | M-011 | FUNC-002 | IMP-025 | M-012 | FUNC-004 | IMP-023 |
| M-013 | FUNC-003 | IMP-023 | M-014 | SEC-001 | IMP-034 | M-015 | ARCH-002 | IMP-029 | M-016 | TEST-003 | IMP-039 |
| M-017 | TEST-002 | IMP-063 | M-018 | PERF-001 | IMP-022 | M-019 | PERF-002 | IMP-026 | M-020 | PERF-007 | IMP-025 |
| M-021 | FUNC-013 | IMP-022 | M-022 | FUNC-029 | IMP-025 | M-023 | UIUX-006 | IMP-024 | M-024 | PERF-005 | IMP-013 |
| M-025 | FUNC-010 | IMP-013 | M-026 | ARCH-011 | IMP-024 | M-027 | PERF-004 | IMP-027 | M-028 | PERF-006 | IMP-027 |
| M-029 | FUNC-012 | IMP-027 | M-030 | FUNC-014 | IMP-028 | M-031 | FUNC-019 | IMP-028 | M-032 | FUNC-005 | IMP-023 |
| M-033 | FUNC-009 | IMP-023 | M-034 | FUNC-011 | IMP-023 | M-035 | PLAT-001 | IMP-006 | M-036 | SEC-008 | IMP-016 |
| M-037 | SEC-006 | IMP-031 | M-038 | SEC-007 | IMP-032 | M-039 | FUNC-015 | IMP-031 | M-040 | FUNC-016 | IMP-031 |
| M-041 | FUNC-017 | IMP-031 | M-042 | FUNC-018 | IMP-031 | M-043 | PLAT-012 | IMP-015 | M-044 | SEC-002 | IMP-035 |
| M-045 | FUNC-022 | IMP-036 | M-046 | SEC-011 | IMP-045 | M-047 | PLAT-011 | IMP-048 | M-048 | SEC-003 | IMP-068 |
| M-049 | SEC-004 | IMP-033 | M-050 | SEC-005 | IMP-033 | M-051 | FUNC-008 | IMP-014 | M-052 | ARCH-009 | IMP-028 |
| M-053 | PERF-003 | IMP-030 | M-054 | FUNC-006 | IMP-029 | M-055 | FUNC-007 | IMP-029 | M-056 | FUNC-020 | IMP-014 |
| M-057 | FUNC-024 | IMP-014 | M-058 | FUNC-026 | IMP-014 | M-059 | ARCH-004 | IMP-036 | M-060 | ARCH-005 | IMP-037 |
| M-061 | ARCH-008 | IMP-036 | M-062 | ARCH-010 | IMP-037 | M-063 | FUNC-021 | IMP-037 | M-064 | FUNC-025 | IMP-037 |
| M-065 | FUNC-027 | IMP-033 | M-066 | PLAT-007 | IMP-050 | M-067 | FUNC-023 | IMP-015 | M-068 | PLAT-006 | IMP-015 |
| M-069 | PLAT-009 | IMP-015 | M-070 | PLAT-005 | IMP-049 | M-071 | PLAT-008 | IMP-049 | M-072 | PLAT-010 | IMP-049 |
| M-073 | SEC-009 | IMP-009 | M-074 | PLAT-002 | IMP-009 | M-075 | SEC-010 | IMP-044 | M-076 | SEC-028 | IMP-044 |
| M-077 | MOD-005 | IMP-044 | M-078 | ARCH-007 | IMP-042 | M-079 | PERF-008 | IMP-043 | M-080 | FUNC-061 (item 9) | IMP-039 |
| M-081 | PLAT-003 | IMP-043 | M-082 | PLAT-004 | IMP-043 | M-083 | ARCH-006, SEC-029 | IMP-040 | M-084 | ARCH-014 | IMP-041 |
| M-085 | MOD-003 | IMP-044 | M-086 | FUNC-028 | IMP-043 | M-087 | FUNC-030 | IMP-047 | M-088 | FUNC-032 | IMP-046 |
| M-089 | FUNC-033 | IMP-046 | M-090 | FUNC-034 | IMP-047 | M-091 | FUNC-035 | IMP-047 | M-092 | FUNC-036 | IMP-047 |
| M-093 | MOD-007 | IMP-071 | M-094 | UIUX-017 | IMP-017 | M-095 | UIUX-018 | IMP-052 | M-096 | UIUX-019 | IMP-052 |
| M-097 | UIUX-020 | IMP-052 | M-098 | UIUX-021 | IMP-052 | M-099 | UIUX-022 | IMP-052 | M-100 | UIUX-023 | IMP-057 |
| M-101 | UIUX-037 | IMP-013 | M-102 | UIUX-002 | IMP-053 | M-103 | UIUX-005 | IMP-054 | M-104 | UIUX-007 | IMP-056 |
| M-105 | UIUX-008 | IMP-056 | M-106 | UIUX-009 | IMP-053 | M-107 | UIUX-011 | IMP-055 | M-108 | UIUX-012 | IMP-055 |
| M-109 | UIUX-013 | IMP-053 | M-110 | UIUX-024 | IMP-054 | M-111 | UIUX-025 | IMP-054 | M-112 | UIUX-026 | IMP-054 |
| M-113 | UIUX-027 | IMP-054 | M-114 | UIUX-029 | IMP-055 | M-115 | UIUX-034 | IMP-055 | M-116 | UIUX-035 | IMP-055 |
| M-117 | UIUX-036 | IMP-055 | M-118 | FUNC-031 | IMP-041 | M-119 | UIUX-003 | IMP-058 | M-120 | UIUX-004 | IMP-058 |
| M-121 | UIUX-010 | IMP-057 | M-122 | UIUX-014 | IMP-058 | M-123 | UIUX-015 | IMP-058 | M-124 | UIUX-016 | IMP-058 |
| M-125 | UIUX-028 | IMP-057 | M-126 | UIUX-030 | IMP-058 | M-127 | UIUX-031 | IMP-058 | M-128 | UIUX-032 | IMP-058 |
| M-129 | UIUX-033 | IMP-058 | M-130 | TEST-005 | IMP-022 | M-131 | TEST-006 | IMP-022 | M-132 | TEST-007 | IMP-022 |
| M-133 | TEST-010 | IMP-033 | M-134 | TEST-011 | IMP-034 | M-135 | TEST-025 | IMP-041 | M-136 | TEST-026 | IMP-040 |
| M-137 | TEST-027 | IMP-047 | M-138 | TEST-028 | IMP-045 | M-139 | TEST-021 | IMP-051 | M-140 | TEST-023 | IMP-051 |
| M-141 | TEST-008 | IMP-065 | M-142 | TEST-009 | IMP-065 | M-143 | TEST-012 | IMP-064 | M-144 | TEST-013 | IMP-064 |
| M-145 | TEST-014 | IMP-064 | M-146 | TEST-015 | IMP-064 | M-147 | TEST-016 | IMP-064 | M-148 | TEST-017 | IMP-063 |
| M-149 | TEST-018 | IMP-063 | M-150 | TEST-019 | IMP-063 | M-151 | TEST-020 | IMP-065 | M-152 | TEST-022 | IMP-065 |
| M-153 | TEST-024 | IMP-066 | M-154 | CICD-004 | IMP-001 | M-155 | CICD-005 | IMP-001 (a), IMP-061 (b) | M-156 | CICD-013 | IMP-018 |
| M-157 | CICD-006 | IMP-061 | M-158 | CICD-007 | IMP-060 | M-159 | CICD-008 | IMP-061 | M-160 | CICD-009 | IMP-060 |
| M-161 | CICD-010 | IMP-059 | M-162 | CICD-011 | IMP-060 | M-163 | CICD-014 | IMP-059 | M-164 | MOD-001 | IMP-003 |
| M-165 | DEBT-002 | IMP-005 (a), IMP-062 (b) | M-166 | DEBT-003 | IMP-005 | M-167 | DEBT-004 | IMP-004 | M-168 | DEBT-007, MOD-008 | IMP-003 |
| M-169 | DEBT-005 | IMP-019 | M-170 | DEBT-009 | IMP-019 | M-171 | MOD-002 | IMP-021 | M-172 | MOD-004 | IMP-062 |
| M-173 | CICD-012 | IMP-062 | M-174 | DEBT-006 | IMP-062 | M-175 | DEBT-008 | IMP-062 | M-176 | DEBT-010 | IMP-062 |
| M-177 | MOD-006 | IMP-072 | M-178 | PLAT-014 | IMP-012 | M-179 | ARCH-013 | IMP-038 | M-180 | PLAT-013 | IMP-038 |
| M-181 | ARCH-012 | IMP-067 | M-182 | PERF-011 | IMP-026 | M-183 | FUNC-042 | IMP-013 | M-184 | ARCH-019 | IMP-024 |
| M-185 | PERF-012 | IMP-028 | M-186 | PERF-013 | IMP-028 | M-187 | FUNC-044 | IMP-024 | M-188 | FUNC-046 | IMP-028 |
| M-189 | PLAT-015 | IMP-050 | M-190 | PERF-023 | IMP-079 | M-191 | FUNC-043 | IMP-079 | M-192 | FUNC-045 | IMP-028 |
| M-193 | PLAT-024 | IMP-050 | M-194 | SEC-022 | IMP-006 | M-195 | SEC-023 | IMP-016 | M-196 | SEC-016 | IMP-032 |
| M-197 | SEC-017 | IMP-032 | M-198 | FUNC-047 | IMP-031 | M-199 | PLAT-023 | IMP-050 | M-200 | SEC-019 | IMP-035 |
| M-201 | SEC-030 | IMP-045 | M-202 | PLAT-016 | IMP-048 | M-203 | PLAT-017 | IMP-048 | M-204 | PLAT-018 | IMP-048 |
| M-205 | PLAT-019 | IMP-048 | M-206 | PLAT-020 | IMP-048 | M-207 | PLAT-021 | IMP-048 | M-208 | MOD-018 | IMP-068 |
| M-209 | SEC-015 | IMP-016 | M-210 | SEC-012 | IMP-034 | M-211 | SEC-013 | IMP-034 | M-212 | SEC-014 | IMP-033 |
| M-213 | SEC-018 | IMP-032 | M-214 | SEC-020 | IMP-034 | M-215 | SEC-021 | IMP-077 | M-216 | MOD-017 | IMP-068 |
| M-217 | PERF-017 | IMP-030 | M-218 | FUNC-040 | IMP-030 | M-219 | FUNC-041 | IMP-030 | M-220 | FUNC-038 | IMP-053 |
| M-221 | FUNC-039 | IMP-053 | M-222 | PERF-021 | IMP-079 | M-223 | FUNC-037 | IMP-079 | M-224 | PERF-010 | IMP-013 |
| M-225 | ARCH-018 | IMP-036 | M-226 | ARCH-020 | IMP-037 | M-227 | FUNC-053 | IMP-035 | M-228 | FUNC-054 | IMP-036 |
| M-229 | PLAT-022 | IMP-050 | M-230 | FUNC-049 | IMP-056 | M-231 | FUNC-050 | IMP-056 | M-232 | FUNC-052 | IMP-056 |
| M-233 | PERF-009 | IMP-078 | M-234 | PERF-014 | IMP-078 | M-235 | PERF-015 | IMP-078 | M-236 | PERF-016 | IMP-078 |
| M-237 | PERF-018 | IMP-076 | M-238 | PERF-019 | IMP-076 | M-239 | PERF-022 | IMP-076 | M-240 | MOD-016 | IMP-078 |
| M-241 | PLAT-025 | IMP-049 | M-242 | PLAT-030 | IMP-049 | M-243 | FUNC-051 | IMP-056 | M-244 | PLAT-026 | IMP-056 |
| M-245 | PERF-020 | IMP-077 | M-246 | FUNC-048 | IMP-077 | M-247 | SEC-024 | IMP-045 | M-248 | SEC-025 | IMP-044 |
| M-249 | SEC-026 | IMP-045 | M-250 | SEC-027 | IMP-046 | M-251 | FUNC-058 | IMP-046 | M-252 | PERF-024 | IMP-043 |
| M-253 | PERF-027 | IMP-039 | M-254 | PERF-028 | IMP-042 | M-255 | PERF-030 | IMP-042 | M-256 | MOD-013 | IMP-042 |
| M-257 | PLAT-031 | IMP-043 | M-258 | PLAT-032 | IMP-039 | M-259 | PLAT-033 | IMP-039 | M-260 | PLAT-034 | IMP-039 |
| M-261 | MOD-019 | IMP-073 | M-262 | ARCH-015 | IMP-042 | M-263 | ARCH-024 | IMP-042 | M-264 | PERF-025 | IMP-043 |
| M-265 | MOD-014 | IMP-047 | M-266 | FUNC-055 | IMP-047 | M-267 | FUNC-056 | IMP-042 | M-268 | FUNC-057 | IMP-043 |
| M-269 | FUNC-059 | IMP-046 | M-270 | FUNC-060 | IMP-046 | M-271 | FUNC-061 (items 1–8) | IMP-042 | M-272 | PLAT-036 | IMP-046 |
| M-273 | PLAT-037 | IMP-046 | M-274 | PERF-026 | IMP-075 | M-275 | PERF-029 | IMP-075 | M-276 | PERF-031 | IMP-075 |
| M-277 | MOD-020 | IMP-074 | M-278 | UIUX-048 | IMP-052 | M-279 | UIUX-049 | IMP-057 | M-280 | UIUX-053 | IMP-052 |
| M-281 | UIUX-058 | IMP-057 | M-282 | UIUX-059 | IMP-052 | M-283 | UIUX-041 | IMP-056 | M-284 | UIUX-042 | IMP-056 |
| M-285 | UIUX-043 | IMP-056 | M-286 | UIUX-044 | IMP-055 | M-287 | UIUX-045 | IMP-055 | M-288 | UIUX-046 | IMP-053 |
| M-289 | UIUX-047 | IMP-053 | M-290 | UIUX-051 | IMP-054 | M-291 | UIUX-052 | IMP-054 | M-292 | UIUX-054 | IMP-055 |
| M-293 | UIUX-060 | IMP-053 | M-294 | UIUX-038 | IMP-017 | M-295 | UIUX-050 | IMP-017 | M-296 | PLAT-035 | IMP-041 |
| M-297 | MOD-021 | IMP-057 | M-298 | UIUX-039 | IMP-058 | M-299 | UIUX-040 | IMP-058 | M-300 | UIUX-055 | IMP-057 |
| M-301 | UIUX-056 | IMP-057 | M-302 | UIUX-061 | IMP-057 | M-303 | PLAT-038 | IMP-063 | M-304 | TEST-029 | IMP-063 |
| M-305 | TEST-031 | IMP-066 | M-306 | TEST-032 | IMP-066 | M-307 | TEST-033 | IMP-066 | M-308 | TEST-034 | IMP-066 |
| M-309 | TEST-035 | IMP-066 | M-310 | TEST-036 | IMP-065 | M-311 | TEST-038 | IMP-066 | M-312 | TEST-030 | IMP-069 |
| M-313 | TEST-039 | IMP-080 | M-314 | PLAT-029 | IMP-018 | M-315 | CICD-015 | IMP-018 | M-316 | CICD-020 | IMP-018 |
| M-317 | SEC-031 | IMP-060 | M-318 | TEST-037 | IMP-061 | M-319 | CICD-016 | IMP-059 | M-320 | CICD-017 | IMP-059 |
| M-321 | CICD-019 | IMP-061 | M-322 | CICD-021 | IMP-059 | M-323 | CICD-023 | IMP-059 | M-324 | CICD-026 | IMP-061 |
| M-325 | CICD-027 | IMP-080 | M-326 | DEBT-014 | IMP-020 | M-327 | MOD-009 | IMP-062 | M-328 | CICD-018 | IMP-062 |
| M-329 | DEBT-011 | IMP-062 | M-330 | PERF-032 | IMP-080 | M-331 | MOD-012 | IMP-080 | M-332 | DEBT-012 | IMP-080 |
| M-333 | DEBT-013 | IMP-072 | M-334 | DEBT-016 | IMP-080 | M-335 | MOD-010 | IMP-012 | M-336 | PLAT-041 | IMP-012 |
| M-337 | PLAT-039 | IMP-067 | M-338 | PLAT-040 | IMP-067 | M-339 | CICD-024 | IMP-067 | M-340 | CICD-025, DEBT-018 | IMP-020 |
| M-341 | ARCH-025 | IMP-040 | M-342 | ARCH-027, MOD-015 | IMP-038 | M-343 | PLAT-027 | IMP-048 | M-344 | PLAT-028 | IMP-048 |
| M-345 | UIUX-057 | IMP-052 | M-346 | ARCH-023, MOD-011 | IMP-067 | M-347 | SEC-032 | IMP-070 | M-348 | SEC-033, DEBT-015, CICD-022 | IMP-069 |
| M-349 | ARCH-016 | IMP-081 | M-350 | ARCH-017 | IMP-081 | M-351 | ARCH-021 | IMP-081 | M-352 | ARCH-022 | IMP-081 |
| M-353 | ARCH-026 | IMP-081 | M-354 | MOD-022 | IMP-081 | M-355 | DEBT-017 | IMP-070 |  | |  |

### 8.3 Count per task group

| Gate | First steps | Second steps | Together |
|---|---|---|---|
| Gate 0 | 14 | 0 | 14 |
| Wave 1 | 36 | 0 | 36 |
| Wave 2 | 71 | 0 | 71 |
| Wave 3 | 76 | 1 | 77 |
| Wave 4 | 65 | 0 | 65 |
| Wave 5 | 51 | 3 | 54 |
| Wave 6 | 42 | 0 | 42 |
| **Total** | **355** | **4** | **359** |
