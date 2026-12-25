# 02: Architecture and Code Quality Audit

| | |
|---|---|
| **Task** | AUD-002 |
| **Project** | Creelbox (fork of Arroxy): desktop app, Android app, shared core, four internal packages, two Cloudflare Workers |
| **Commit** | `39e722d1`, branch `main` |
| **Method** | Reading source, tests, configuration and installed library code; counting with read-only scripts kept outside the repository. Two findings were reproduced by running the project's own pure modules. The app was not started, and nothing in it was changed |
| **Input** | `00-project-discovery.md` (DISC-001) and `01-security-audit.md` (AUD-001) |

---

## 1. Executive Architecture Summary & Severity Breakdown

### 1.1 Verdict

**The desktop architecture is strong and should be kept.** No import cycle exists in the whole codebase. No layer imports a layer it should not. There is no `as any`, no `@ts-ignore` and no `@ts-expect-error` in any product code. The queue has one writer and an explicit state table.

**Android is a good engine under a weak shell.** The Kotlin and Python parts are careful. The TypeScript in between borrows the desktop's development mock as its base, keeps its own copy of rules the desktop already solved, and sits outside most of the project's quality gates.

No critical (`P0`) issue was found. Three findings are rated high because a normal user action loses work or blocks the app:

- **Desktop:** pausing a download that is waiting to be retried can stop the queue from being saved at all (ARCH-001).
- **Android:** pasting a YouTube channel link can block the whole queue (ARCH-002).
- **Android:** once the list is longer than 150 rows, the newest rows are not saved (ARCH-003).

The medium findings fall into three groups:

- **Failures that nobody sees.** Startup errors, settings resets, refused commands, drawing errors and Android fallbacks end in a log line or in nothing.
- **State with more than one writer.** Settings writes that go around the queue, and link checks that land after the user has left.
- **Rules that are written down but not checked.** The layer rule of ADR 0005, and the gates that stop at the edge of `src/`.

### 1.2 Severity scale

| Severity | Meaning in this report |
|---|---|
| `P0` | The app cannot be used, or data is destroyed for everyone |
| `P1` | A normal action loses the user's work or blocks a main function |
| `P2` | A concrete defect or missing guard in ordinary use, or a structure that already causes defects |
| `P3` | Small or rare defect, or a maintenance cost |

### 1.3 Severity breakdown

| Severity | Count | Findings |
|---|---|---|
| `P0` Critical | 0 | None |
| `P1` High | 3 | ARCH-001 to ARCH-003 |
| `P2` Medium | 11 | ARCH-004 to ARCH-014 |
| `P3` Low | 13 | ARCH-015 to ARCH-027 |

| ID | Severity | Classification | Title | Surface |
|---|---|---|---|---|
| ARCH-001 | `P1` | `VERIFIED` (reproduced) | Pausing a download that waits for its retry can stop all queue saving | Desktop |
| ARCH-002 | `P1` | `VERIFIED` code; delay `NOT VERIFIED` | A channel link blocks the Android queue, because link rules are copied | Android |
| ARCH-003 | `P1` | `VERIFIED` | Android saves only the oldest 150 rows | Android |
| ARCH-004 | `P2` | `VERIFIED` code; trigger `LIKELY` | A startup error leaves an invisible app that blocks the next launch | Desktop |
| ARCH-005 | `P2` | `VERIFIED` (reproduced) | One invalid value resets all 68 common settings | Desktop |
| ARCH-006 | `P2` | `VERIFIED` | The production Android app is built on the development mock | Android |
| ARCH-007 | `P2` | `VERIFIED` | The Android bridge reports failures and fallbacks as plain success | Android |
| ARCH-008 | `P2` | `VERIFIED` absence | One drawing error blanks the whole window | Both |
| ARCH-009 | `P2` | `VERIFIED` code | A late link check pulls the user back into the wizard | Desktop |
| ARCH-010 | `P2` | `VERIFIED` code | Six settings writes go around the queue, and an old folder comes back | Desktop |
| ARCH-011 | `P2` | `VERIFIED` | The interface discards refused commands, and one Retry button does nothing | Desktop |
| ARCH-012 | `P2` | `VERIFIED` | The layer rule of ADR 0005 is neither built nor checked | Desktop |
| ARCH-013 | `P2` | `VERIFIED` | Quality gates stop at the edge of `src/` | Android, packages |
| ARCH-014 | `P2` | `VERIFIED` | `AndroidApp.tsx` is one 1,346-line component | Android |
| ARCH-015 | `P3` | `VERIFIED` | Android's stored data has no version and little validation | Android |
| ARCH-016 | `P3` | `VERIFIED` | `types.ts` and `schemas.ts` are catch-alls, pinned at the size limit | Shared |
| ARCH-017 | `P3` | `VERIFIED` | Recovery decisions live in several places | Desktop |
| ARCH-018 | `P3` | `VERIFIED` code | Two copies of "the tools are ready" can disagree | Desktop |
| ARCH-019 | `P3` | mixed, see finding | Four narrow races | Desktop |
| ARCH-020 | `P3` | `VERIFIED` | Window and main process can disagree about settings | Desktop |
| ARCH-021 | `P3` | `VERIFIED` | IPC handlers follow three error conventions | Desktop |
| ARCH-022 | `P3` | `VERIFIED` | Half of the bridge planner is unused, and its publishing notes are wrong | Packages |
| ARCH-023 | `P3` | `VERIFIED` | The test-only check can never report anything; dead code remains | Tooling |
| ARCH-024 | `P3` | mixed, see finding | The Kotlin–Python–TypeScript contract is loose text; small Android defects | Android |
| ARCH-025 | `P3` | `VERIFIED` | Android's architecture is not recorded, and its plan contradicts the code | Docs |
| ARCH-026 | `P3` | `VERIFIED` | Type strictness differs between packages and app | All |
| ARCH-027 | `P3` | `VERIFIED` | Template leftovers, undeclared dependencies, unreferenced scripts | Android, scripts |

### 1.4 Resolution of the DISC-001 risks

| Risk | Outcome | Result |
|---|---|---|
| **R-02** Android on the browser mock | **Resolved: structural, latent** | The 40 methods are listed one by one in section 6.3. None is called today. The mock still supplies the warm-up answer, default settings and the intake object in production. Android's interface uses only 36 methods, so the recommended boundary is a narrow Android contract, not 40 stubs. ARCH-006, ARCH-007. Security view: SEC-029 |
| **R-07** Android stored state | **Resolved: split** | The 150-row limit is a data-loss defect (`P1`, ARCH-003). Missing validation is a robustness gap (`P3`, ARCH-015). Security view: SEC-029 |
| **R-13** Large files | **Resolved: split** | The desktop files at the limit are mostly cohesive, and their extractions are honest. Real problems are `types.ts` and `schemas.ts` (ARCH-016) and the files the gate does not see: `AndroidApp.tsx` (ARCH-014) and `workflow.ts` (ARCH-022). The gate's scope is ARCH-013 |
| **R-18** Template leftovers | **Resolved: harmless** | Two example tests, an unused Google Services plugin and a broad keep rule. ARCH-027 |

### 1.5 Recommended order of work

| Step | Findings | Why |
|---|---|---|
| 1. Stop losing work | ARCH-001, ARCH-003, ARCH-002 | Few lines each; users lose data today |
| 2. Make failures visible | ARCH-004, ARCH-008, ARCH-005, ARCH-007, ARCH-011 | Small, independent changes |
| 3. One owner per piece of state | ARCH-010, ARCH-009, ARCH-020, ARCH-019 | Follows patterns the code already has |
| 4. Turn rules into checks | ARCH-013, ARCH-012, ARCH-023 | Protects everything after it; do it before large Android work |
| 5. Android structure | ARCH-006, ARCH-014, ARCH-015, ARCH-024, ARCH-025 | Largest effort; safest after step 4 |
| 6. Maintenance | ARCH-016, ARCH-017, ARCH-018, ARCH-021, ARCH-022, ARCH-026, ARCH-027 | When the files are touched anyway |

---

## 2. System Architecture Map & ADR Compliance Audit

### 2.1 Layers and size

Tests are not counted. Sizes are lines of TypeScript unless stated.

| Layer | Path | Files | Lines | Role |
|---|---|---|---|---|
| Main process | `src/main` | 241 | 29,209 | Electron, child processes, queue, stores, Explore views |
| Preload | `src/preload` | 3 | 344 | Exposes `window.appApi` |
| Renderer | `src/renderer/src` | 355 | 33,241 | React and Zustand interface |
| Renderer, development | `browserMock.ts` and `src/renderer/src/dev` | 26 | 5,161 | Fake backend and design workbench |
| Shared core | `src/shared` | 115 | 10,620 | Types, schemas, pure rules, translations |
| Packages | `packages/*/src` | 52 | 5,762 | yt-dlp planner, error classifier, Control API, MCP client |
| Android, TypeScript | `apps/android` | 36 | 5,513 | Own interface and native bridge |
| Android, Kotlin | `…/java/com/creelbox/app` | 14 | 2,742 | Plugins, service, cookies, muxing |
| Android, Python | `…/main/python` | 3 | 1,773 | yt-dlp engine, link checks, updates |
| Workers | `workers` | 5 | 871 | Feedback upload and viewer, dormant |
| Scripts | `scripts` | 76 | 11,103 | Build, gates, data capture |

### 2.2 Who imports whom

Measured with the TypeScript parser over all non-test files, with path aliases resolved.

| From → to | Value imports | Type imports | Assessment |
|---|---|---|---|
| main → shared | 266 | 208 | Intended |
| renderer → shared | 317 | 205 | Intended |
| preload → shared | 3 | 8 | Intended |
| main → `yt-dlp-bridge` / `ytdlp-errors` / `creelbox-control` | 15 / 9 / 5 | 6 / 5 / 10 | Intended |
| shared → `yt-dlp-bridge` / `ytdlp-errors` | 4 / 1 | 5 / 0 | Acceptable; shared rules reuse the planner's schemas |
| android → shared | 18 | 25 | Intended |
| **android → renderer development code** | **2** | 0 | **Violation of intent, ARCH-006** |
| android → renderer | 2 | 0 | `bootstrapBridge.ts` and `exploreSignInSite.ts`; small and fine |
| renderer → renderer development code | 4 | 0 | Loaded only in mock mode; verified not reachable in desktop production |
| scripts → main | 18 | 0 | Nine scripts reuse production logic on purpose, so gates test the real rules |
| shared → main, renderer, preload | **0** | **0** | Clean |
| renderer ↔ main, preload → main | **0** | **0** | Clean |
| packages → `src` | **0** | **0** | Clean |

**Import cycles: 0**, counting both value and type imports.

Inside the renderer, 355 files hold only **three** imports that point upwards: `src/renderer/src/store/updateStore.ts:4`, `src/renderer/src/store/wizard/downloadReviewProjection.ts:10` (both store → components) and `src/renderer/src/lib/changedAreaLabels.ts:1` (lib → store, type only).

### 2.3 Platform assumptions in `src/shared`

Few, and none is a defect today:

| Location | Assumption | Used by |
|---|---|---|
| `src/shared/i18n/index.ts:2` | Imports `react-i18next` | Renderer only |
| `src/shared/runtimeBinaryManifest.ts:50` | Default value `process.platform` | Main only |
| `src/shared/releaseFlags.ts` | `import.meta.env` | Vite builds |

Fourteen shared modules are used only by the main process and eleven only by the renderer. They are pure and tested, so moving them would be cosmetic. **No action recommended.**

### 2.4 ADR compliance table

| ADR | Decision | Status in code | Evidence or gap |
|---|---|---|---|
| 0001 | Pause has two states; jobs resume from partial files | **Followed, with a defect** | `src/shared/queueTransition.ts:67`. The state table and the save schema disagree: ARCH-001 |
| 0002 | Subtitles are a separate, soft phase | **Desktop followed; Android partly** | `src/main/services/phases/SidecarSubsPhase.ts:14`. Android detects the failure but does not show it: ARCH-007 |
| 0003 | FFmpeg embedded, yt-dlp managed | Superseded for FFmpeg by 0010 | The yt-dlp half still holds |
| 0004 | Names are budgeted per platform | Followed | `src/shared/filenameTemplate.ts`; Android counts bytes, `ENGINE_PY:568` |
| 0005 | Core never imports shell; checked by lint | **Not implemented** | No `src/core`, no `src/shell`, no lint rule: ARCH-012 |
| 0006 | Pull-request start gate runs on Linux only | Followed | Required checks in `scripts/mainHealth.ts` |
| 0007 | A hotkey press never asks | Followed; Mix half superseded by 0020 | — |
| 0008 | Explore does not impersonate a browser | Followed | See AUD-001, section 6 |
| 0009 | Styles as token layers | Superseded by 0023 | — |
| 0010 | FFmpeg is a managed package | Followed | `extraResources` in `electron-builder.json5` holds only icons and notices |
| 0011 | Explore browses the open web; wide cookie scope for other sites | Followed on desktop; **Android differs** | Android limits cookies to the link's site. SEC-006 proposes that rule for desktop, which this ADR rejected. See section 10.2 |
| 0012 | App GPLv3, packages MIT | Followed | License fields |
| 0013 | The Format screen runs yt-dlp's own selection | Followed | `src/shared/ytdlp/formatSelector.ts`, gate `check:selection-parity` |
| 0014 | Manual and automatic subtitles together | Followed | `src/shared/schemas.ts:161` |
| 0015 | yt-dlp runs inside the output folder | Followed | `YtDlp.ts` run folder, gate `check:filename-parity` |
| 0016 | Subtitle tracks are planned once, at run time | Followed | `subtitle-listing` plan in the subtitle phases |
| 0017 | Pull requests change English only | Followed | Test `tests/i18n-complete` |
| 0018 | One recovery policy (**status: proposed**) | **Partly built** | Per-site state and launch gate exist; the single function does not: ARCH-017 |
| 0019 | One Control API for outside callers | Followed, switched off | `src/shared/releaseFlags.ts`. It relies on ADR 0005's missing rule |
| 0020 | A video in a list is asked about beside "This video" | **Desktop followed; Android not** | Android has no Mix kind and defaults to the list: ARCH-002 |
| 0021 | Warm-up reports go to their own site | **Followed, except the flag** | The ADR names a `warmupReport` release flag that does not exist. Reports follow the heartbeat's address instead (`src/main/warmupReporting.ts`) |
| 0022 | Some sites start signed in | Followed on desktop | `src/shared/sites/siteKeys.ts`, `LaunchGate`, `SignedInPacer` |
| 0023 | One look | Followed | No style picker remains |

**No ADR describes Android** (ARCH-025). Only three of the 23 ADRs carry a `Status:` line.

---

## 3. Detailed Architecture & Code Quality Findings

Every finding has the ten required fields. `VERIFIED` means the behaviour was read in code from end to end. "Reproduced" means the project's own modules were also run and gave the stated result. Paths are relative to the repository root. Three long Android paths are shortened: `ENGINE_PY` is `apps/android/android/app/src/main/python/creelbox_engine.py`, `ENGINE_KT` is `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt`, and `EXPLORE_KT` is `CreelboxExplorePlugin.kt` in the same folder.

---

### ARCH-001: Pausing a download that waits for its retry can stop all queue saving

1. **Finding.** The queue's state table allows two row states that the save schema rejects. One such row makes **every** queue save fail until the row changes. The user is not told.
2. **Classification and evidence.** `VERIFIED`, and reproduced.
   - `src/shared/queueTransition.ts:86` — `return {...item, status: QUEUE_STATUS.pending, error: null` keeps `resumeContext` (the pointer to the partial file)
   - `src/shared/queueTransition.ts:67` — `return {...item, status: QUEUE_STATUS.pausedHeld, progressDetail: null}` keeps it too
   - `src/shared/queueItemSchema.ts:123` — `resumeContext is only valid on error or pending queue items`
   - `src/main/services/download/queueJobSpawn.ts:59` — `error: {kind: 'unknown', raw: result.error.message}, resumeContext: item.resumeContext` is the second route
   - `src/shared/queueItemSchema.ts:128` — `item.error.kind !== item.resumeContext.failureKind` rejects it
   - `src/main/stores/QueueStore.ts:178` — `queueArraySchema.safeParse(toStore)` checks the whole list at once, and `src/main/stores/QueueStore.ts:180` throws
   - `src/main/services/QueueService.ts:782` — `logger.error('Queue persist failed'` is the only reaction
   - Reproduction with the real `transition()`, `illegalTransition()` and schema: failed → retry → paused gives an invalid row; so does "retry fails to start". Both steps are allowed by the state table. A list of one good row and one such row is rejected as a whole.
3. **Affected component.** Desktop queue: `src/shared` rules, `QueueService`, `QueueStore`.
4. **Technical explanation.** Two descriptions of a valid row exist: the state table and the schema. They were written separately, and nothing checks one against the other. Loading checks each row by itself; saving checks all rows together.
5. **Impact.** Steps a user can take:
   1. A download fails partway.
   2. The user (or automatic retry) retries it. It waits for a free slot.
   3. The user pauses it.
   4. From now on nothing in the queue is saved. The save on quit fails as well (`src/main/quitGate.ts:63` only writes a warning).
   5. After a restart, links added since then are gone, and finished rows can return as unfinished.

   In the second route the invalid row is an error row, which can stay in the list for days.
6. **Severity.** `P1`.
7. **Recommended solution.**
   - Allow `resumeContext` on paused rows in the schema. Clearing it instead would throw away partial downloads.
   - In `queueJobSpawn.ts`, set `failureKind` to match the new error.
   - Make `save()` check each row, as `load()` does, and save the last valid form of a bad row.
   - Tell the user when saving fails.
8. **Alternatives considered.** *Validate only on load:* simpler, but a bad row would reach the disk and be dropped there. *Move the invariants into the type:* stronger, but a large change to a type with 34 fields.
9. **Risks and migration.** Low. The schema change accepts more than before, so old files still load. An older build would drop such a row after a downgrade.
10. **Verification.** Property test: apply every event that `illegalTransition()` allows to every valid fixture row, and assert that the result passes `queueItemSchema`. The existing test at `tests/unit/queue-service-scheduler.test.ts:580` asserts a state the real store refuses, because it uses a fake store; run it against the real `QueueStore`.

---

### ARCH-002: A channel link blocks the Android queue, because link rules are copied

1. **Finding.** Android decides with its own function whether a link is a list. It treats a YouTube channel as one video. The engine then reads every upload of the channel before the first download starts.
2. **Classification and evidence.** Code path `VERIFIED`, including yt-dlp 2026.12.12. The length of the delay is `NOT VERIFIED` (no network).
   - `apps/android/src/ui/playlistUtils.ts:8` — `if (path.startsWith('/channel/') || path.startsWith('/@')) return path.endsWith('/playlists')`
   - `apps/android/src/AndroidApp.tsx:470` — `if (!override?.singleVideoOnly && isPurePlaylistUrl(rawUrl)) {` is the only guard before queueing
   - `ENGINE_PY:848` — `"noplaylist": True,` has no effect on a link that is only a list
   - `ENGINE_PY:880` — `info = probe_ydl.extract_info(url, download=False)` reads all entries in full
   - `ENGINE_PY:883` — `itertools.islice(info["entries"], _MAX_ENTRIES)` cuts to 200 only afterwards
   - `apps/android/src/bridge/installAndroidBridge.ts:259` — `if (!reconciled || activeItemId !== null) return` runs one download at a time
   - Desktop already solved this: `src/shared/urlIntent.ts:136` — `export function isCollectionUrl(url: string): boolean {`, used at `src/main/services/download/queueAdmission.ts:37`
3. **Affected component.** Android interface, bridge and Python engine.
4. **Technical explanation.** The comment above `isCollectionUrl` describes this exact trap. The module is plain TypeScript and Android could import it, as it imports other shared rules. Cancelling sets a flag that is read only after the inspection returns, so Cancel does not free the queue.
5. **Impact.**
   - The row stays on "preparing" while the channel is read, and nothing else in the queue starts.
   - With "audio only", the list is kept whole (`ENGINE_PY:926` — `if usable and (not audio_only or len(usable) == 1):`), so yt-dlp downloads every item.
   - A channel with several tabs gives lists inside a list; the code then lets yt-dlp go through the first tab by itself (`ENGINE_PY:949`).
   - Other links differ from desktop too: search results, `/c/` and `/user/` addresses, and Mix lists. For a Mix, Android rewrites the link to a playlist page (`ENGINE_PY:449`) and loses the video. Whether YouTube refuses that page is `LIKELY`, not tested.
6. **Severity.** `P1`.
7. **Recommended solution.**
   - Replace the detection in `playlistUtils.ts` with `classifyUrlIntent` from `src/shared/urlIntent.ts`. Send every collection to the existing list check, which reads titles only.
   - Refuse collection links in the bridge's `queue.cmd.add`, as desktop does.
   - Add a small `playlistend` in the engine as a second line of defence.
8. **Alternatives considered.** *Fix only the channel pattern:* one line, but the two copies would drift again. *Interrupt the Python thread:* unsafe in CPython.
9. **Risks and migration.** Low to medium. Some links that go straight to the queue today will open the list dialog. The engine tests at `apps/android/tests/engine/test_creelbox_engine.py:495` and `:504` describe the present fallback and need review.
10. **Verification.** One shared table of links and expected kinds, run against both desktop and Android entry points. Static check: `apps/android/src` may not define functions that parse `list=` or channel paths; allow only imports from `@shared/urlIntent.js`.

---

### ARCH-003: Android saves only the oldest 150 rows

1. **Finding.** When the Android list is stored, everything after row 150 is cut off. New rows are added at the end, so the **newest** rows are lost, including waiting and running ones.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/src/bridge/queueStorage.ts:40` — `JSON.stringify(snapshot.slice(0, 150))`
   - `apps/android/src/bridge/installAndroidBridge.ts:375` — `queueItems.push(...items)`
   - `ENGINE_PY:294` — `_MAX_ENTRIES = 200`: one playlist may add 200 rows
   - `apps/android/src/bridge/queueStorage.ts:42` — `// Ignore quota errors`
   - `apps/android/src/bridge/installAndroidBridge.ts:217` — `void acknowledgeResult(result)` runs even when no row matches the result
   - No interface code calls `clearCompleted`, and nothing removes old rows by itself.
3. **Affected component.** Android bridge.
4. **Technical explanation.** The cut protects the storage limit of the page, but it cuts from the wrong end and ignores status. The native side keeps a careful journal of finished downloads. The bridge confirms each entry even when it has no row for it, so the journal cannot repair the loss.
5. **Impact.** A user queues a 200-video playlist, and Android later ends the app: rows 151 to 200 are gone without a message. A user who has 150 old rows loses **every** new row at each restart. Finished files still exist on disk, but the app forgets them.
6. **Severity.** `P1`. DISC-001 recorded the limit as R-07, and SEC-029 rated it `P3` for security, which remains right. The higher level here is about lost work.
7. **Recommended solution.** Keep every unfinished row, plus the newest finished rows up to the limit. Report a failed write. Confirm a native result only after its row has been saved. Offer "Clear finished" in the interface, which the bridge already supports.
8. **Alternatives considered.** *Move the queue into a native database*, as the plan intended (ARCH-025): the right end state if the queue grows, but not needed to stop the loss. *Raise the limit:* only delays the problem.
9. **Risks and migration.** Low. The stored format does not change.
10. **Verification.** Unit test: 150 finished rows plus 60 waiting rows; after save and load all 60 waiting rows exist. Unit test: a write that throws leaves the native result unconfirmed.

---

### ARCH-004: A startup error leaves an invisible app that blocks the next launch

1. **Finding.** All desktop startup work runs in one asynchronous function without an error handler. If it fails before the window exists, the process stays alive without a window and keeps the single-instance lock.
2. **Classification and evidence.** Structure `VERIFIED`. A concrete trigger is `LIKELY`; it was not run.
   - `src/main/index.ts:288` — `void app.whenReady().then(async () => {` has no `.catch`
   - `src/main/index.ts:112` — `process.on('unhandledRejection', reason => {` only logs
   - `src/main/index.ts:292` — `const settingsStore = new SettingsStore(` and `src/main/index.ts:384` — `await queueService.init()` run before `src/main/index.ts:450` — `const mainWindow = createMainWindow(`
   - `src/main/index.ts:200` — `const hasSingleInstanceLock = app.requestSingleInstanceLock()`
   - `src/main/index.ts:783` — `app.on('window-all-closed', () => {` never fires, because no window was opened
   - `showErrorBox` appears nowhere in `src/main`.
3. **Affected component.** Desktop composition root.
4. **Technical explanation.** Logging and going on is a deliberate choice (`src/main/index.ts:104`) and a good one once the app is running. Before the window exists, going on leaves nothing to go on with. The settings library (`conf` 16.0.0) recovers from unreadable content, but passes on other errors, for example a file locked by a virus scanner or a sync tool, or missing rights.
5. **Impact.** The user clicks the icon and nothing happens. Every further click starts a second process, which finds the lock and quits. Only the task manager helps.
6. **Severity.** `P2`: unlikely, but there is no way out for a normal user.
7. **Recommended solution.** Add a `.catch` that logs, shows `dialog.showErrorBox` with the log's location, and calls `app.exit(1)`. About ten lines.
8. **Alternatives considered.** *Treat every unhandled rejection as fatal:* would crash a working app over small faults. *Wrap each step:* more code, and new steps would be missed.
9. **Risks and migration.** Very low. Smoke modes exit through their own path and must keep doing so.
10. **Verification.** Test on the extracted startup function: a store constructor that throws leads to one error dialog and exit code 1. Lint rule or text check: no `void app.whenReady().then(` without `.catch`.

---

### ARCH-005: One invalid value resets all 68 common settings

1. **Finding.** The `common` settings are checked as one block. If one value is not accepted, the whole block is replaced with defaults and written back at once. No copy of the old file is kept.
2. **Classification and evidence.** `VERIFIED`, and reproduced: an unknown theme, an unknown language, an unknown close behaviour or an out-of-range download count each fail the block. An unknown *key* does not.
   - `src/main/stores/SettingsStore.ts:171` — `const common = appSettingsSchema.shape.common.safeParse(`
   - `src/main/stores/SettingsStore.ts:181` — `common.success ? common.data : defaults.common`
   - `src/main/stores/SettingsStore.ts:382` — `Invalid persisted settings section; using defaults` names the block, not the value
   - `src/shared/schemas.ts:672` — `a strict check here would reset the whole common section` shows that the risk is known and avoided field by field
   - `clearInvalidConfig: true` is set in all six stores, for example `src/main/stores/QueueStore.ts:164`. A damaged file is replaced with defaults, with no copy and no message.
3. **Affected component.** `SettingsStore`, and all six stores for damaged files.
4. **Technical explanation.** Download profiles in the same file are repaired entry by entry, and old profile formats are backed up once (`src/main/stores/SettingsStore.ts:399` — `flag: 'wx'`). The common block has neither protection.
5. **Impact.** Proxy, cookie mode, download folder, hotkey and the analytics choice are lost together. **A user who relies on a proxy then connects directly.** The app's own writes are checked, so the triggers are a downgrade after a newer version stored a new choice, a tightened rule, or a hand edit.
6. **Severity.** `P2`.
7. **Recommended solution.** When the block fails, take each field that passes by itself and use the default only for the others. Log the field names. Before any file is replaced, save it once under another name with the existing `wx` helper.
8. **Alternatives considered.** *Make each field lenient in the schema:* works, but must be remembered for each new field. *Refuse to start:* worse for the user.
9. **Risks and migration.** Low. Fields that depend on each other must be checked together after the merge.
10. **Verification.** Table test: for each of the 68 fields, store an invalid value and assert that the other 67 survive. Test: a damaged `settings.json` leaves a copy beside it.

---

### ARCH-006: The production Android app is built on the development mock (R-02)

1. **Finding.** On Android, `window.appApi` starts as the browser mock that developers use for screens without a backend. Native functions are laid over it. What has no native version silently answers with fake data.
2. **Classification and evidence.** `VERIFIED`; counted twice, independently, with the TypeScript parser.
   - `apps/android/src/bridge/installAndroidBridge.ts:642` — `installBrowserMock()`
   - `apps/android/src/bridge/installAndroidBridge.ts:649` — `isNativeAndroidEngineAvailable() ? createNativeAndroidOverrides(baseApi) : baseApi`
   - `apps/android/src/bridge/installAndroidBridge.ts:8` — `import {createIntakeMock} from '@renderer/dev/intakeMock.js'`
   - `AppApi` has 104 required functions: 64 have a native version, **40 do not** (section 6.3).
   - **None of the 40 is called** by `apps/android/src`. The Android interface calls 36 functions in total.
   - The start file pulls in 20 modules from `src/renderer/src/dev` (2,962 lines) and `browserMock.ts` (765 lines). Fixture files beside them add up to 400 KB in the repository.
   - Default settings come from the mock: `src/renderer/src/dev/browserMockScenarios.ts:629` — `defaultAppSettings('/home/user/Downloads')`
3. **Affected component.** `apps/android/src/bridge`, and through it `src/renderer/src/dev`.
4. **Technical explanation.** The mock is declared as a complete `AppApi`. That is right for development: a missing method is a type error. On Android the same completeness hides gaps, because a new method compiles and "succeeds" with invented data. If the native plugin is not registered, the whole simulated downloader runs in the user's hands.
5. **Impact.** Today it is mostly latent, with one live effect (ARCH-007, engine start). The cost is drift: a change to a design fixture can change the shipped Android app, and nobody working on fixtures would expect that.
6. **Severity.** `P2`. SEC-029 covers the security side.
7. **Recommended solution.** A **narrow Android contract**, in steps:
   1. Define `AndroidAppApi` as a `Pick` of the functions Android really offers, and use it as the type of `window.appApi` in the Android project. Calling anything else becomes a type error.
   2. Build that object from native code only. Take defaults from `defaultAppSettings` in `src/shared/constants.ts` directly.
   3. Drop the intake object, which Android's interface never calls. If it is needed later, move its logic from `src/renderer/src/dev` to `src/shared`.
   4. Show an error page when the native plugin is missing.
8. **Alternatives considered.** The three options are compared in section 6.4.
9. **Risks and migration.** Medium. Tests that rely on mock behaviour need their own fakes. Steps 1 and 2 can land separately.
10. **Verification.** Import rule: `apps/android/src/**` may not reach `src/renderer/src/dev/**` or `browserMock.ts`. Bundle check in Android CI: the built file must not contain the text `mock-diagnostic-sha256`. A type test keeps the contract equal to the functions the interface calls.

---

### ARCH-007: The Android bridge reports failures and fallbacks as plain success

1. **Finding.** The native side knows when something went wrong or went elsewhere. The TypeScript bridge drops that information in several places and shows success.
2. **Classification and evidence.** `VERIFIED`.

   | What happens | What the user sees | Evidence |
   |---|---|---|
   | Python or yt-dlp cannot start | "Ready" | `apps/android/src/bridge/installAndroidBridge.ts:531` — `return baseApi.app.warmUp(input)` inside `catch`; the mock answers `src/renderer/src/dev/scenarios/diagnosticScenarios.ts:40` — `return {completed: true, dependencies` |
   | The chosen folder cannot be written; the file goes to Downloads | The chosen folder | `ENGINE_KT:903` — `falling back to Downloads/Creelbox`; the bridge ignores `ENGINE_KT:399` — `put("savedPath", saved.second)` and writes `apps/android/src/bridge/downloadResults.ts:139` — `outputDir: folder,` |
   | Subtitles could not be loaded | Nothing | `ENGINE_KT:407` — `put("subtitlesFailed"`; no file in `apps/android/src` reads it |
   | The user refuses notifications | "Notifications enabled" | `apps/android/src/AndroidApp.tsx:936` — `.then(() => setNotifGranted(true))`; Kotlin answers `ENGINE_KT:126` — `put("granted", false); put("requested", true)` |

   Two bridge functions also claim success without acting: `changeOutputTarget` (`apps/android/src/bridge/installAndroidBridge.ts:500`) and the selection actions `pull-now` and `change-output-target` (`apps/android/src/bridge/installAndroidBridge.ts:477`). The interface does not call them today.
3. **Affected component.** Android bridge and interface.
4. **Technical explanation.** The result type in TypeScript does not list the fields that Kotlin sends, so the compiler cannot point out that they are ignored. The warm-up case comes from the mock base (ARCH-006). The interface also moves on without looking at the result (`apps/android/src/AndroidApp.tsx:583`).
5. **Impact.** A broken engine shows up only when the first download fails. After an SD card is removed, "Open folder" leads to the wrong place. Missing subtitles go unnoticed, although ADR 0002 says the user is told.
6. **Severity.** `P2`.
7. **Recommended solution.** Add `subtitlesFailed`, `savedPath` and a `fellBack` flag to the bridge's result type and use them. Return a failure from the warm-up `catch` and show it on the start screen. Read the real permission state after the dialog. Return "not supported" from the two empty functions. Delete the partial file that `copyToSafFolder` leaves behind on failure.
8. **Alternatives considered.** *Fail the download when the folder cannot be written:* honest, but loses a finished file.
9. **Risks and migration.** Low. New texts are English only, like the rest of the Android interface.
10. **Verification.** Contract test: a fixture result written by the Kotlin test, read by the TypeScript parser, with every key either used or listed as ignored on purpose. Unit tests: warm-up rejection gives `ok: false`; a fallback result shows the Downloads folder.

---

### ARCH-008: One drawing error blanks the whole window

1. **Finding.** Neither interface has a React error boundary or a handler for uncaught errors.
2. **Classification and evidence.** `VERIFIED` absence. A search of `src` and `apps/android/src` for `ErrorBoundary`, `componentDidCatch`, `getDerivedStateFromError`, `onUncaughtError`, `onCaughtError`, `unhandledrejection` and `window.onerror` finds nothing.
   - `src/renderer/src/main.tsx:43` — `createRoot(rootElement).render(`
   - `apps/android/src/main.tsx:46` — `createRoot(rootElement).render(`
   - `src/main/index.ts:745` — `app.on('render-process-gone'` covers a crashed process, not a React error
3. **Affected component.** Desktop renderer and Android interface.
4. **Technical explanation.** When a component throws while drawing and no boundary exists, React removes the whole page. A part of the desktop app that loads on demand and fails has the same effect.
5. **Impact.** A blank window while downloads go on in the background, with no message and no reload button. On Android a stored value that the interface cannot draw would repeat the fault at every start (`POSSIBLE`; no such value was built).
6. **Severity.** `P2`: no such error is known today, but any future one is total.
7. **Recommended solution.** One boundary around the app with "Reload" and "Save diagnostics", and one per main tab so the others keep working. Send errors to the existing log through `createRoot`'s `onUncaughtError` and `onCaughtError`.
8. **Alternatives considered.** *Only a root boundary:* most of the gain for the least work; a good first step.
9. **Risks and migration.** Very low.
10. **Verification.** Component test in both apps: a tab that throws shows the fallback, and the navigation still works. Static check: every `createRoot(` call passes `onUncaughtError`.

---

### ARCH-009: A late link check pulls the user back into the wizard

1. **Finding.** The wizard protects itself against late answers with a counter. Several ways out of the wizard do not raise that counter, so the answer still arrives and changes the screen.
2. **Classification and evidence.** Code `VERIFIED`; not seen in a running app.
   - The promise: `src/renderer/src/store/wizard/probeOrchestrator.ts:74` — `lands nowhere (no error step, no yank back)`
   - The check: `src/renderer/src/store/wizard/probeOrchestrator.ts:199` — `if (run !== wizardProbeRun) return`
   - The gaps:
     - `src/renderer/src/store/wizard/wizardDialogs.ts:35` — `openHomeTab: tab => {`, called by every button of the side rail (`src/renderer/src/components/layout/ConsoleRail.tsx:168`)
     - `src/renderer/src/store/wizard/probeOrchestrator.ts:723` — `openCookiesSettings: () => {` stops the check but does not raise the counter, so the stopped check is shown as an error
     - `src/renderer/src/store/wizard/probeOrchestrator.ts:231` — `async function reloadPlaylistWithScope(` has no counter at all
   - The effect: `src/renderer/src/store/wizard/probeResultProjection.ts:132` — `wizardStep: 'formats',`
3. **Affected component.** Renderer store.
4. **Technical explanation.** "Leave the wizard" has at least four implementations. The counter must be raised in each of them, and two forget it.
5. **Impact.** The user pastes a link, opens Downloads while it loads, and seconds later the wizard replaces the Downloads screen. A comment (`src/renderer/src/store/wizard/wizardDialogs.ts:12`) says that leaving should keep what was already fetched. Keeping the data is compatible with not changing the screen; if the jump itself is wanted, the owner should say so (section 10.2).
6. **Severity.** `P2`: ordinary use, no data loss.
7. **Recommended solution.** One function that ends the current run, called by every exit. Give the list reload the same counter. When a check finishes after the user left, store the result without changing the step.
8. **Alternatives considered.** *Look at the current screen when the answer arrives:* fewer changes, but fails when the user has already started another link.
9. **Risks and migration.** Low.
10. **Verification.** Store test, one case per exit: start a check, leave, then let the check answer; the step must not change. The list of exits comes from the store type, so a new exit must be added to the test.

---

### ARCH-010: Six settings writes go around the queue, and an old folder comes back

1. **Finding.** The renderer has one ordered path for settings writes. Six places write directly. Three of them do not update the renderer's copy of the settings, which later overwrites the user's new folder.
2. **Classification and evidence.** Chain `VERIFIED` in code.
   - The rule: `src/renderer/src/store/systemSlice.ts:44` — `// Every settings write goes through one queue.`
   - The exceptions: `src/renderer/src/store/wizard/outputConfig.ts:31`, `src/renderer/src/store/wizard/outputConfig.ts:39`, `src/renderer/src/store/wizard/outputConfig.ts:57`, `src/renderer/src/store/uiSlice.ts:23`, `src/renderer/src/store/uiSlice.ts:31`, `src/renderer/src/store/wizard/persistFormatPrefs.ts:26`
   - The stale value returns: `src/renderer/src/store/wizard/wizardProfileState.ts:74` — `baseOutputDir: globalDir ?? state.wizardOutputDir,` and `src/renderer/src/store/wizard/probeOrchestrator.ts:94` — `const dir = state.settings?.common?.defaultOutputDir`
   - It then wins in the main process: `src/shared/downloadProfiles.ts:285` — `nonBlank(context.currentOutputDir) ?? nonBlank(context.defaultOutputDir)`
3. **Affected component.** Renderer store.
4. **Technical explanation.** The main process holds the truth. The renderer keeps a copy and refreshes it from each reply. The six writes ignore the reply or never look at it.
5. **Impact.** The user edits a profile, changes the general download folder there, then cancels the editor. The main process has the new folder, the renderer the old one. The next download goes to the **old** folder. The next normal settings change repairs the copy, which makes the fault hard to reproduce. If one of these writes fails, the interface shows a value that was never saved.
6. **Severity.** `P2`.
7. **Recommended solution.** Send all six through the existing queued writer. No new abstraction is needed.
8. **Alternatives considered.** *Let the main process push every settings change:* also fixes ARCH-020 and is worth doing there, but the ordering problem would remain.
9. **Risks and migration.** Low. Zoom changes come in quick succession, so keep them combined into one write.
10. **Verification.** Store test: change the folder in the editor, cancel, start a download, and expect the new folder. Lint rule: `appApi.settings.update` may appear only in `systemSlice.ts`.

---

### ARCH-011: The interface discards refused commands, and one Retry button does nothing

1. **Finding.** The main process answers each command with success or a reason. The queue part of the interface throws most answers away.
2. **Classification and evidence.** `VERIFIED`.
   - Eleven queue and folder commands in `src/renderer/src/store/queueSlice.ts` ignore the answer, for example `src/renderer/src/store/queueSlice.ts:129` — `await window.appApi.queue.cmd.resume({itemId})` and `src/renderer/src/store/queueSlice.ts:177` — `await window.appApi.shell.openFolder(item.outputDir)`
   - A message written for the user that nobody sees: `src/main/services/QueueService.ts:377` — `The download is still pausing; resume it again in a moment`
   - `src/main/ipc/fileHandlers.ts:62` — `Folder path does not exist or is not a directory`
   - `src/renderer/src/components/queue/QueueManagerTab.tsx:127` — `await changeQueueOutputTarget(` ignores rows that were skipped and folders that cannot be written
   - The button: `src/renderer/src/store/queueSlice.ts:75` sets `wizardErrorOrigin: null`, but `src/renderer/src/store/wizard/probeOrchestrator.ts:699` — `if (wizardErrorOrigin === 'formats') {` is the only case in which Retry acts. `src/renderer/src/components/wizard/StepError.tsx:66` shows the button anyway.
3. **Affected component.** Renderer store and queue screen.
4. **Technical explanation.** The rows themselves stay right, because they change only through events from the main process. What is missing is the explanation. `systemSlice.ts` does this well for settings: it restores the true value and shows a message.
5. **Impact.** Buttons appear dead: Resume during a pause, Open folder after a drive was unplugged, Change folder to a read-only place. After a failed "Add to queue", Retry does nothing. The other button starts over, so a large playlist selection is lost.
6. **Severity.** `P2`.
7. **Recommended solution.** One helper that runs a command and shows its error through the existing `notify` module; use it at every call. For the failed submission, record its own origin and let Retry return to the confirm step.
8. **Alternatives considered.** *Handle errors in each component:* repeats code and will be forgotten again.
9. **Risks and migration.** Low. Avoid double messages where an event already shows the failure.
10. **Verification.** Type-aware lint rule: a `Result` from `window.appApi` may not be discarded. Tests: a refused resume shows its message; Retry after a failed submission returns to the confirm step with the selection intact.

---

### ARCH-012: The layer rule of ADR 0005 is neither built nor checked

1. **Finding.** ADR 0005 says that core code never imports Electron code and that a lint rule enforces it. Neither the folders nor the rule exist. Later decisions rely on them.
2. **Classification and evidence.** `VERIFIED`.
   - `docs/adr/0005-core-shell-boundary-three-ports-and-an-inward-dependency-rule.md:8` — "enforced by an oxlint `no-restricted-imports` glob, not by convention"
   - `no-restricted-imports` occurs nowhere else in the repository. The only import rule is `vite.config.ts:210` — `'import/no-cycle'`.
   - There is no `src/core` and no `src/shell`.
   - Relying on it: `docs/adr/0019-one-control-api-for-outside-callers.md:54` and `dev-docs/in-app-browser-spec.md:221`
   - All layers share one type environment: `tsconfig.json:5` gives every file browser types, and `tsconfig.json:19` — `"types": ["node", "vite/client", "electron"],` gives every file Node and Electron types.
   - Actual state of the 241 files in `src/main`:

     | | Files |
     |---|---|
     | Use Electron at run time | 19 (the ADR counted 11 of 87) |
     | Import only Electron types | 19 |
     | Import `electron-log` | 74 |
     | Import `electron-store` | 6 |

3. **Affected component.** `src/main`, and the boundary between all desktop layers.
4. **Technical explanation.** The direction between the big folders is clean today (section 2.2). It is clean because people were careful. A renderer file could read `process.env`, or a shared file could use `window`, and every check would still pass.
5. **Impact.** A reader of the ADRs believes in a guarantee that does not exist. New code can break the direction without notice. Small leaks have begun: `src/main/services/playlistScanPath.ts:4` — `import {buildCommonPaths} from '@main/ipc/utils.js'` (service → IPC layer) and `src/main/services/BinaryManager.ts:4` — `import {app} from 'electron'`.
6. **Severity.** `P2` for the false guarantee; the code itself needs little.
7. **Recommended solution.**
   - **Do not build `core/` and `shell/` folders now.** The ADR was written for a planned server version, and no such version exists in this repository.
   - Add the lint rule for what is true today: shared may not import main, renderer, preload, Electron or Node modules; the renderer may not import main or Electron; in main, only today's 38 files may import Electron.
   - Amend the ADR to say what is enforced, and correct the two documents that rely on it.
8. **Alternatives considered.** *Carry out the ADR:* moving about 200 files for no present user. *Delete the ADR:* loses good reasoning. *Separate TypeScript projects per layer:* the strongest check; worth doing later, starting with `src/shared`.
9. **Risks and migration.** Very low. The rule passes on today's code apart from the two leaks, which can be fixed or listed.
10. **Verification.** The rule itself, plus one test fixture that imports Electron from a shared file and must fail. The gate count of files allowed to import Electron may only go down.

---

### ARCH-013: Quality gates stop at the edge of `src/` (R-13)

1. **Finding.** Android, and partly the packages, are outside checks that the project treats as mandatory. One configuration comment claims a check that does not exist. Android's own CI does not start when code it depends on changes.
2. **Classification and evidence.** `VERIFIED`.

   | Check | `src/` | `packages/` | `apps/android` TypeScript | Kotlin | Python |
   |---|---|---|---|---|---|
   | Lint | Yes | Yes | **No** | No | No |
   | Import cycles | Yes | Yes | **No** | — | — |
   | 800-line limit | Yes | **No** | **No** | No | No |
   | Unused code (`knip`) | Yes | Yes | **No** | — | — |
   | Pinned dependencies | Yes | — | **No** | No | No |
   | Dependabot | Yes | Yes | **No** | No | No |
   | Typecheck and tests | Yes | Yes | Yes | Yes | Yes |

   - `vite.config.ts:141` — `Android app owns its own Capacitor dependencies and typecheck/lint gate in android-ci.yml`. That workflow has no lint step.
   - `scripts/check-ts-max-loc.mjs:9` — `const ROOT = 'src'`
   - `.github/workflows/android-ci.yml:6` to `:12` lists `apps/android`, `src/shared`, `src/renderer` and the lock files. It does **not** list `packages/**`, `tsconfig.json` or `src/preload/global.d.ts`, all of which the Android build uses.
   - Android really imports packages: `apps/android/src/bridge/errorClassification.ts:1` — `import {classifyYtDlpStderr, type ClassifierKind} from 'ytdlp-errors'`
3. **Affected component.** Build and CI configuration.
4. **Technical explanation.** `dev-docs/android-plan.md:399` says the gates should be scoped "deliberately" for Android and that a Kotlin linter should be added (`dev-docs/android-plan.md:404`). The exclusions were made; the replacements were not.
5. **Impact.** The three largest product files outside the limit are exactly the ones the gates do not see: `AndroidApp.tsx` (1,569), `creelbox_engine.py` (1,122) and `CreelboxEnginePlugin.kt` (1,068). A change in the error classifier can break Android and be merged with green checks.
6. **Severity.** `P2`.
7. **Recommended solution.** In this order:
   1. Add the three missing paths to `android-ci.yml` (both triggers).
   2. Remove the lint exclusion for `apps/android/**` and fix or list what it reports. No type escape exists there today, so the list should be short.
   3. Extend the line limit to `packages/*/src` and `apps/android/src`, with today's two larger files as fixed exceptions that may only shrink.
   4. Add Android to `knip`, to the pin check and to Dependabot.
   5. Add a Kotlin linter and `ruff` for Python last; both need new tools.
8. **Alternatives considered.** *Correct only the comment:* honest, but keeps the gap.
9. **Risks and migration.** Low for steps 1 and 3. Step 2 may report many style points at first; do it in one change without behaviour edits.
10. **Verification.** A meta-test that compares the paths in `android-ci.yml` with the folders reachable from `apps/android/src/main.tsx`. A test that the lint ignore list contains no first-party source folder.

---

### ARCH-014: `AndroidApp.tsx` is one 1,346-line component (R-13)

1. **Finding.** Nearly the whole Android interface state lives in one React function. Its startup effect runs again whenever the profile or folder changes.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/src/AndroidApp.tsx:224` — `export function AndroidApp(): ReactNode {` runs to the end of the 1,569-line file. It holds 41 `useState`, 5 `useEffect` and 3 `useRef` calls.
   - It covers theme, first-run screens, splash, profiles, stored preferences, building queue rows, playlist expansion, the share sheet, the clipboard, Explore, the Back button and at least nine dialogs.
   - `apps/android/src/AndroidApp.tsx:658` — `}, [enqueueUrls])` ends the startup effect; `apps/android/src/AndroidApp.tsx:516` — `[activeProfile, saveFolderLabel, showToast]` are the reasons it runs again.
   - `apps/android/src/AndroidApp.tsx:609` — `// New rows go on top.` while the stored list is oldest first.
3. **Affected component.** Android interface.
4. **Technical explanation.** For comparison, the largest desktop component has 387 lines, and desktop state lives in a store of 12 slices. The scheduling logic is *not* here; it is in the bridge, where it is tested.
5. **Impact.** Choosing another profile repeats the warm-up, engine check, settings read and all event registrations. It also reloads the list, which **turns the order of Downloads upside down**. Each new feature adds to the same function, and no part can be tested alone.
6. **Severity.** `P2`.
7. **Recommended solution.** In small steps, no rewrite:
   1. Keep `enqueueUrls` in a ref and run the startup effect once. Sort the list in one place.
   2. Move preferences and profiles into a hook with its own storage module (ARCH-015 fits here).
   3. Move row building and list expansion into a plain module, together with ARCH-002.
   4. Move each dialog into its own file when it is next touched.
   5. In the same way, take the scheduler out of `installAndroidBridge.ts`, where one function has 587 lines.
8. **Alternatives considered.** *Reuse the desktop store:* attractive on paper, but its wizard and window concepts do not match the Android screens. *Rewrite with a new state library:* not justified.
9. **Risks and migration.** Medium. Steps 1 to 3 have test cover in `apps/android/tests`. Do them one per change.
10. **Verification.** Test: switching the profile triggers no second warm-up and keeps the list order. Line limit for `apps/android/src` (ARCH-013) with this file as an exception that may only shrink.

---

### ARCH-015: Android's stored data has no version and little validation (R-07)

1. **Finding.** Queue, settings and profiles are read from the page's storage with a type cast. One unreadable row empties the whole queue.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/src/bridge/queueStorage.ts:22` — `return (parsed as AndroidQueueRow[]).map(`
   - `apps/android/src/bridge/queueStorage.ts:9` — `if (!('sourceItem' in row)) return row` throws for a row that is `null`; the `catch` then returns an empty list, and the next save makes that permanent
   - `apps/android/src/bridge/installAndroidBridge.ts:37` — `return typeof parsed === 'object' && parsed !== null ? parsed : null`
   - `apps/android/src/AndroidApp.tsx:72` — `return parsed as AndroidProfileSummary[]`
3. **Affected component.** Android bridge and interface.
4. **Technical explanation.** The only version marker is `:v1` in the storage key. Desktop checks and converts each row and drops only bad ones (`src/main/stores/QueueStore.ts`, `load()`).
5. **Impact.** Damage is unlikely, because the app writes the data itself. The real cost comes with the next change to the row format: there is no place to convert old rows. SEC-029 found no security effect.
6. **Severity.** `P3`.
7. **Recommended solution.** Check each row with the shared `queueItemSchema`, keep the good ones, and store a version number beside the list. Do the same for profiles.
8. **Alternatives considered.** *Move everything to native storage:* see ARCH-025.
9. **Risks and migration.** Android rows carry extra fields for holds. Extend the schema for them first, or valid rows would be dropped.
10. **Verification.** Test: a list with one `null` row and two good rows loads two rows. Keep a stored sample from each release as a fixture.

---

### ARCH-016: `types.ts` and `schemas.ts` are catch-alls, pinned at the size limit (R-13)

1. **Finding.** Two shared files describe nearly every subject of the app and cannot take another line. Eight files in `src/` stand between 785 and 800 lines.
2. **Classification and evidence.** `VERIFIED`.
   - `src/shared/types.ts`: 800 lines, about ten subjects, imported by **315** files. `src/shared/schemas.ts`: 799 lines, about fourteen subjects, imported by **211** files and changed in 70 commits since 2026-09-24.
   - The limit shapes the code. Five modules name it as their reason, for example `src/main/services/download/queueJobSpawn.ts:3` — `so the scheduler class stays under the repo's LOC cap`
   - `src/shared/types.ts:777` — `export const INSTALL_CHANNELS: readonly InstallChannel[] = [` repeats a hand-written list. A channel missing here compiles, and `src/shared/runtimeInfo.ts` would then read it as "none".
   - `QueueItem` (`src/shared/types.ts:337`) and `queueItemSchema` match today, 34 of 34 fields, but nothing checks it. For settings such a check exists: `tests/unit/settings-store.test.ts:15` — `Assert<Equal<z.infer<typeof appSettingsSchema>, AppSettings>>`
3. **Affected component.** `src/shared`.
4. **Technical explanation.** The five extracted modules were read: they get what they need as parameters and do not reach into private state. **This is honest splitting, not cheating.** `types.ts` and `schemas.ts` are different: they are full because they have no subject.
5. **Impact.** Each new field forces an unrelated extraction, and unrelated work collides in the same file. An optional field added only to the `QueueItem` type would be silently removed on load.
6. **Severity.** `P3`.
7. **Recommended solution.** Split both files by the same subjects (settings, queue, link checks, tools and warm-up, updates) and keep the old files as re-exports. Add the `Equal` check for `QueueItem`. Derive the six hand-written lists from schemas, as `AGENTS.md` asks.
8. **Alternatives considered.** *Raise the limit:* moves the wall. *Generate all types from schemas:* cleaner in the end, but a large change for little gain today.
9. **Risks and migration.** Low; type-only moves. Watch for cycles; the lint rule will report them.
10. **Verification.** Typecheck and the cycle rule. The `Equal` assertion fails when a field exists on only one side.

---

### ARCH-017: Recovery decisions live in several places

1. **Finding.** What to do after yt-dlp fails is decided in at least eight modules. ADR 0018 proposes one function; it was not built. The rule for signed-in sites exists twice, and the copies differ.
2. **Classification and evidence.** `VERIFIED`.
   - `docs/adr/0018-one-recovery-policy-for-yt-dlp-runs.md:3` — `Status: proposed, 2026-10-19`
   - Decision places: the attempt ladder in `YtDlp.ts`, `ProbeService.ts`, `probeDegradation.ts`, `exploreEscalation.ts`, `VideoPhase.ts`, `signedInFlow.ts`, `cookielessRetry.ts`, and `QueueAutoRetry.ts` with `src/shared/autoRetry.ts`
   - The two copies: `src/main/services/ProbeService.ts:504` — `private async settleSiteDefault(` and `src/main/services/phases/signedInFlow.ts:122` — `async function settleSiteDefault`. After rejected cookies the download stops (`src/main/services/phases/signedInFlow.ts:148` — `|| rejected) return`), while the link check may go on without a sign-in.
   - Results are recognised by their text: `src/main/services/ProbeService.ts:711` — `rawError === 'Cancelled'`, `src/main/services/ProbeService.ts:131`, and `src/main/services/YtDlp.ts:146` — `keep the literal in sync`
3. **Affected component.** Main process.
4. **Technical explanation.** The two companion parts of the ADR do exist: one state per site, and one merged argument block per site extractor. They remove the worst effects, such as repeated requests during a block.
5. **Impact.** A change to recovery must be thought through in many files. Whether the difference between the two copies is intended could not be determined. No wrong result was found.
6. **Severity.** `P3`.
7. **Recommended solution.** Extract the shared decision for signed-in sites as one pure function used by both callers. Give run results a typed reason (`cancelled`, `timedOut`, `heldByCooldown`) instead of texts. Then decide whether the rest of the ADR is still wanted.
8. **Alternatives considered.** *Build the whole ADR now:* high risk in the most sensitive code, without a known defect.
9. **Risks and migration.** Medium for the shared function. Write tests for both present behaviours first.
10. **Verification.** One table of failure cases, run against both callers. No comparison with a literal message in `ProbeService.ts`.

---

### ARCH-018: Two copies of "the tools are ready" can disagree

1. **Finding.** `BinaryManager` knows where yt-dlp and FFmpeg are. `YtDlp` keeps its own copy, which can be half filled or out of date.
2. **Classification and evidence.** Code `VERIFIED`; effects not run.
   - `src/main/services/YtDlp.ts:612` — `this._ytDlpPath = await this.binaryManager.ensureYtDlp(onStatus)` is set first; the later steps may fail (`src/main/services/YtDlp.ts:627`)
   - `src/main/services/YtDlp.ts:682` — `if (!this._ytDlpPath) await this.prepare()` then takes the half-filled state as ready
   - `src/main/services/WarmupService.ts:81` — `this.deps.binaryManager.invalidateResolved()` clears only the first copy
   - `src/main/services/BinaryManager.ts:404` — `this.resolved[id] = candidatePath` is stored, but `src/main/services/BinaryManager.ts:678` — `delete resolved[id]` clears only a local list when a package is rejected
3. **Affected component.** Main process.
4. **Technical explanation.** After a failed preparation the first link check reports the error. Later ones run without the JavaScript runtime that YouTube needs. After "Check again", link checks keep the old program until the next download.
5. **Impact.** Confusing results after a repair: the same link works as a download and fails as a check.
6. **Severity.** `P3`.
7. **Recommended solution.** Store one complete object, only after every step succeeded, and clear it together with `BinaryManager`'s. `WarmupService` already offers an `onResolved` callback that nobody passes (`src/main/ipc/registerIpcHandlers.ts:74`).
8. **Alternatives considered.** *Ask `BinaryManager` every time:* simplest, and its answers are already remembered; check the cost first.
9. **Risks and migration.** Low.
10. **Verification.** Tests: a preparation that fails at its last step is repeated on the next call; "Check again" changes the path used by the next link check.

---

### ARCH-019: Four narrow races

1. **Finding.** Four places act on information that may have changed meanwhile.
2. **Classification and evidence.**

   | Case | Classification | Evidence |
   |---|---|---|
   | "Clear finished" collects row ids, waits for file cleanup, then removes by the old ids. An automatic retry that starts meanwhile loses its row but goes on downloading | `VERIFIED` code | `src/main/services/QueueService.ts:485` — `const idsToRemove = this.items.flatMap(` and `src/main/services/QueueService.ts:491`. The single remove does stop the retry (`src/main/services/QueueService.ts:521`) |
   | The hidden YouTube page treats the failure of any embedded frame as its own, and the run goes on without a token | Code `VERIFIED`, effect `LIKELY` | `src/main/token/providers/HiddenWindowTokenProvider.ts:138` — `did-fail-load`. Explore checks the main frame (`src/main/services/ExploreSessionService.ts:286`) |
   | Two quick profile edits can lose one | `POSSIBLE` | Each edit sends the whole profile object, built from the renderer's copy, in `src/renderer/src/store/systemSlice.ts` |
   | A row added while the first snapshot arrives can appear twice | `POSSIBLE` | `src/renderer/src/store/queueProjection.ts:55` — `next.splice(idx, 0, ...items)` does not look for the id |

3. **Affected component.** Main process and renderer store.
4. **Technical explanation.** Each window is one waiting step long.
5. **Impact.** Rare. The first case is the worst: a download without a visible row.
6. **Severity.** `P3`.
7. **Recommended solution.** Stop retries before the cleanup and skip rows that are no longer finished. Use the existing `pageLoadFailure` helper. Build the profile change inside the queued write. Skip ids that are already present.
8. **Alternatives considered.** A version number on every queue event: solid, but more than these cases need.
9. **Risks and migration.** Low.
10. **Verification.** One test per case with a controlled delay.

---

### ARCH-020: Window and main process can disagree about settings

1. **Finding.** The main process can change settings without telling the window, and a few reads around startup are unprotected.
2. **Classification and evidence.** `VERIFIED`.
   - `src/main/index.ts:577` — `await settingsStore.update({common: {closeBehavior: choice}})` after the close dialog; no event tells the window
   - `src/main/ipc/settingsHandlers.ts:56` adds the list of common folders to the first read, but `src/main/ipc/settingsHandlers.ts:107` — `return ok(updated)` does not. After the first change, folder names on several screens no longer shorten to `~`.
   - `src/main/stores/SettingsStore.ts:445` — `Settings update failed validation; keeping previous settings`; the caller still answers "saved"
   - `src/renderer/src/store/systemSlice.ts:323` — `const settingsResult = await settingsPromise` and `src/renderer/src/store/systemSlice.ts:348` are outside the `try` that protects the start screen (`src/renderer/src/store/systemSlice.ts:356`)
3. **Affected component.** Settings flow.
4. **Technical explanation.** Settings are the only shared state without a change event. Queue, Explore, cooldowns and sign-ins all have one.
5. **Impact.** Settings shows an old close behaviour until the next change; cosmetic folder labels. A failed first read would leave the start screen up for good, but only if the connection between window and main process itself fails (`POSSIBLE`).
6. **Severity.** `P3`.
7. **Recommended solution.** Add one `settings:changed` event. Take the common folders out of the settings object. Return a failure when the check fails. Put all three reads in the same `try`.
8. **Alternatives considered.** Re-read the settings when the window gets focus: simple, but still wrong in between.
9. **Risks and migration.** Low. The event must not overwrite a change that is still waiting in the renderer's queue.
10. **Verification.** Test: a change made in main arrives in the store. Test: an update that fails its check answers `ok: false`.

---

### ARCH-021: IPC handlers follow three error conventions

1. **Finding.** Wrapped handlers turn exceptions into a result, raw handlers do not, and some handlers do both or neither.
2. **Classification and evidence.** `VERIFIED`.
   - `handle()` in `src/main/ipc/utils.ts` already catches. `queueHandlers.ts` still has 14 `try` blocks for 12 wrapped and 4 raw handlers.
   - `handleRaw()` does not catch. `src/main/ipc/appHandlers.ts:31` — `throw createAppError('validation', issue)` throws where others return a failure.
   - Wiring happens in two places: `src/main/index.ts`, and `src/main/ipc/registerIpcHandlers.ts:74` — `const warmupService = new WarmupService(`. `src/main/ipc/queueHandlers.ts:25` — `queueService.setTitleBackfillProbe(` connects services from inside a handler file.
   - Defaults for retry, limits and similar settings are applied once at start (`src/main/index.ts:382`) and again on change (`src/main/ipc/settingsHandlers.ts:77`).
3. **Affected component.** `src/main/ipc`.
4. **Technical explanation.** AUD-001 checked all 36 raw handlers for safety (SEC-004, SEC-014). This finding is about their shape.
5. **Impact.** An error in a raw handler arrives in the window as a rejected promise with a different form. Service wiring hidden in handlers is silently missing in tests that do not register them.
6. **Severity.** `P3`.
7. **Recommended solution.** Let `handleRaw()` catch in the same way. Remove the redundant `try` blocks when a file is touched. Create services in `index.ts` only. Use one `applySettings()` function for start and change.
8. **Alternatives considered.** Convert all raw handlers to wrapped ones: good for new ones, unnecessary churn for the rest.
9. **Risks and migration.** Low. Handlers that return a bare value keep doing so.
10. **Verification.** Test: a raw handler that throws gives a `Result`. Lint rule: no `throw` in `src/main/ipc`.

---

### ARCH-022: Half of the bridge planner is unused, and its publishing notes are wrong

1. **Finding.** `yt-dlp-bridge` carries a second, complete way to plan downloads that no code in this repository uses. The documents say the package is published from here; it is not.
2. **Classification and evidence.** `VERIFIED`.
   - In `packages/yt-dlp-bridge/src/workflow.ts` (1,050 lines), 43 declarations with 429 lines can be reached only from the "managed", "inspect", "postprocess" and "expert" plans. The app uses the other 441 lines.
   - `environment.ts`, `errors.ts`, `option-catalog.ts` and its 118 KB data file have no importer.
   - `AGENTS.md:16` says that bridge and errors "are published to npmjs.com **from this repo**"
   - `packages/yt-dlp-bridge/package.json:4` — `"private": true,` and the same in `packages/ytdlp-errors/package.json:4`. No workflow publishes them.
3. **Affected component.** `packages/yt-dlp-bridge`, documentation.
4. **Technical explanation.** The managed half served `yt-dlp-mcp-server` in the upstream project. The package is otherwise clean: no import back into the app, strict types, own tests. `workflow.ts` is long but orderly; its longest function has 69 lines.
5. **Impact.** Every change to the planner must keep an unused half working. A reader is told that changing a package affects npm users.
6. **Severity.** `P3`.
7. **Recommended solution.** The owner decides whether the package will be published again (section 10.2). If not, remove the managed plans, the three modules and the data file, which also brings `workflow.ts` well under the limit. Correct `AGENTS.md` in either case.
8. **Alternatives considered.** Move the unused half to its own file: fits the limit but keeps the cost.
9. **Risks and migration.** Low. Removal makes later merges from upstream harder in this package.
10. **Verification.** `knip` with only the app's import paths as entries reports nothing unused. A documentation test compares the publishing statement with the `private` fields.

---

### ARCH-023: The test-only check can never report anything; dead code remains

1. **Finding.** A script should list source files that only tests use. It always says there are none. Such files exist.
2. **Classification and evidence.** `VERIFIED` by running it (it only reads).
   - `scripts/find-test-only-exports.mjs:32` — `if (!srcFile.startsWith('src/')) continue`. The import list it reads has paths relative to `src/`, so none starts with `src/` and every file is skipped.
   - `knip` does not find them either, because it counts tests as users.
   - Found by the audit's own scan:

     | Dead or test-only | Size |
     |---|---|
     | `src/renderer/src/components/wizard/QuickProfileControl.tsx`, replaced by the new URL screen | 372 lines |
     | `src/renderer/src/components/shared/useOverflowCollapse.ts` | 47 lines |
     | About 20 exports used only by tests, such as `isClearlyIndividualYouTubeUrl`, `planQueueAction`, `MemoryLocalClientStore` | small |
     | `RecentJobsStore`: written after each job (`src/main/services/JobLifecycle.ts:33`), never read by the app (`src/main/stores/RecentJobsStore.ts:42`) | keeps the last 30 links on disk |

3. **Affected component.** Tooling, renderer, main process.
4. **Technical explanation.** The check is documented (`dev-docs/tooling-contract.md:34`) but is not part of the required gates, so nobody noticed.
5. **Impact.** Small. The unread history also stores links without a purpose.
6. **Severity.** `P3`.
7. **Recommended solution.** Fix the path comparison and resolve the `@shared` style aliases. Delete the two unused files and the history store. Move test helpers to `tests/`.
8. **Alternatives considered.** Run `knip` in production mode, which leaves tests out; this may replace the script entirely.
9. **Risks and migration.** Very low.
10. **Verification.** Give the script a small sample folder with one test-only file and expect it to be reported.

---

### ARCH-024: The Kotlin–Python–TypeScript contract is loose text; small Android defects

1. **Finding.** Three languages agree on error codes by writing the same words. Several small defects follow from facts that do not cross the border.
2. **Classification and evidence.** Contract: `VERIFIED`.
   - Python sends codes such as `blocked_link`, `invalid_item`, `no_output` and `ytdlp`; Kotlin adds `storage_permission`, `busy`, `download` and the stop codes. TypeScript acts on `timeout`, `paused`, `cancelled`, `item_changed`, `multi_item` and `playlist_empty`, and guesses the rest from the English message.
   - No list of codes exists that a test could compare.

   Small defects:

   | Defect | Classification | Evidence |
   |---|---|---|
   | A beta counts as equal to its final release, so beta users are not offered it | `VERIFIED` | `apps/android/src/bridge/androidUpdater.ts:10` — `split('-')[0]` |
   | "Install update" without a file only opens a web page, but reports success | `VERIFIED` | `apps/android/src/bridge/androidUpdater.ts:106` |
   | The ad-blocker choice is lost at restart | `VERIFIED` | `EXPLORE_KT:54` — `private var adBlockEnabled = true` |
   | Two taps on "Install update" download into the same file | Code `VERIFIED`, damage `LIKELY` | `apps/android/src/ui/SettingsScreen.tsx`, `handleInstallAppUpdate` |
   | A crashed Explore page ends the whole app and its downloads | `LIKELY` | No `onRenderProcessGone` in the Kotlin code; Android's default then ends the app |

3. **Affected component.** Android bridge.
4. **Technical explanation.** Guessing from the message reuses the shared `ytdlp-errors` package and adds Android patterns, which is a good base. The codes are the part without a check.
5. **Impact.** A renamed code changes behaviour in another language without an error.
6. **Severity.** `P3`.
7. **Recommended solution.** One JSON file with all codes, read by the tests of all three languages. Compare versions with the `semver` package the root already uses. Store the ad-blocker choice with the other preferences. Handle the crashed page as desktop does.
8. **Alternatives considered.** Generated bindings: too much machinery for some fifteen codes.
9. **Risks and migration.** Low.
10. **Verification.** The three contract tests; an update test with `1.0.0-beta.5` against `1.0.0`; a device test for the crashed page (`chrome://crash`).

---

### ARCH-025: Android's architecture is not recorded, and its plan contradicts the code

1. **Finding.** The second platform of the product has no ADR and no entry in `GLOSSARY.md` or `AGENTS.md`. The only description is a plan, and important parts were built differently.
2. **Classification and evidence.** `VERIFIED`.

   | `dev-docs/android-plan.md` says | The code does |
   |---|---|
   | `:109` — "Kotlin `QueueService` + Room for persistence" | TypeScript scheduler, page storage |
   | Settings in Jetpack DataStore | Page storage |
   | `:123`, `:124`, `:127`, `:130` — desktop functions "**Deleted.**" | They remain and answer with mock data (ARCH-006) |
   | Site cooldowns, sign-in marks and folder scan are ported | Missing |
   | Phases 4 and 6 "**done**" and "**verified**" | True for the features, not for the design |

3. **Affected component.** Documentation.
4. **Technical explanation.** Building it differently may have been right: a TypeScript scheduler can share the desktop's state table, and does. The decision and its limits are just not written down.
5. **Impact.** A new contributor designs against storage that does not exist. The queue lives in the page, so its limits (ARCH-003) follow from an unrecorded choice.
6. **Severity.** `P3`.
7. **Recommended solution.** One ADR: "Android runs its own interface over a narrow contract; the queue lives in the page". State when the queue should move to native storage. Mark the plan as history. Add a `Status:` line to every ADR.
8. **Alternatives considered.** Build what the plan says: only if long queues become common.
9. **Risks and migration.** None.
10. **Verification.** Review; a small check that every ADR has a status line.

---

### ARCH-026: Type strictness differs between packages and app

1. **Finding.** The four packages use stricter compiler settings than the app, although the app holds the riskier code.
2. **Classification and evidence.** `VERIFIED`.
   - `packages/yt-dlp-bridge/tsconfig.json:11` — `"noUncheckedIndexedAccess": true,` and `packages/yt-dlp-bridge/tsconfig.json:12` — `"exactOptionalPropertyTypes": true,`; neither is set in the root or Android configuration
   - `vite.config.ts:177` — `'typescript/no-non-null-assertion': 'off'`, although product code holds only six `!`
   - Android has 20 empty `catch` blocks in 5,513 lines; `src/` has 22 in 78,575
3. **Affected component.** All TypeScript.
4. **Technical explanation.** With `noUncheckedIndexedAccess`, a list access may be missing and must be checked. The other counts are excellent (section 8).
5. **Impact.** Prevention only; no defect was traced to it.
6. **Severity.** `P3`.
7. **Recommended solution.** Switch on the rule against `!` now; it costs six edits. Try `noUncheckedIndexedAccess` for `src/shared` first. Give each empty Android `catch` a reason or a log line.
8. **Alternatives considered.** Switch it on everywhere at once: likely hundreds of edits without behaviour change.
9. **Risks and migration.** Low if done folder by folder.
10. **Verification.** The compiler and the lint rule.

---

### ARCH-027: Template leftovers, undeclared dependencies, unreferenced scripts (R-18)

1. **Finding.** Remains of the Capacitor template and small untidiness around the build.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java` expects a package name that is not this app's; it would fail if anyone ran it. `ExampleUnitTest.java` sits beside it under `src/test`.
   - `apps/android/android/build.gradle:11` — `classpath 'com.google.gms:google-services:4.5.0'` and `apps/android/android/app/build.gradle:93` serve Firebase, which the app does not use
   - `apps/android/package.json` lists only `@capacitor/*`. React, Zod and the build tools are found in the root folder. Versions therefore cannot differ, but Android cannot be built without the root installation, and nothing says so.
   - `scripts/clear-logs.mjs` and `scripts/alias-latest-release-assets.sh` are not referenced anywhere
   - `scripts/dev-env.ts` has 834 lines with 62 functions
3. **Affected component.** Android project, scripts.
4. **Technical explanation.** `apps/android` is outside the root `workspaces` on purpose, so that its Capacitor packages do not reach the desktop build. That is a sound choice. The shared modules reach it through path aliases.
5. **Impact.** Noise, and one build plugin more than needed.
6. **Severity.** `P3`.
7. **Recommended solution.** Delete the two tests, the plugin lines and the two scripts. State the dependency on the root installation in `apps/android/package.json` or its readme.
8. **Alternatives considered.** Make Android a workspace: pulls Capacitor into every desktop installation.
9. **Risks and migration.** Very low.
10. **Verification.** `assembleDebug` in CI. Search for `com.getcapacitor.myapp` and `google-services` finds nothing.

---

## 4. Module Size, Cohesion & Coupling Hotspots

### 4.1 Hotspot table

"Uses" is the number of first-party modules a file imports. "Used by" is the number of files that import it, where that matters. "Commits" counts changes since 2026-09-24, where measured.

| File | Lines | Longest function | Uses / used by | Commits | Assessment |
|---|---|---|---|---|---|
| `src/shared/types.ts` | 800 | — | — / **315** | 58 | **Catch-all.** Split by subject: ARCH-016 |
| `src/shared/schemas.ts` | 799 | — | — / **211** | 70 | **Catch-all.** Same |
| `apps/android/src/AndroidApp.tsx` | **1,569** | **1,346** | 23 / 1 | — | **True god component:** ARCH-014 |
| `apps/android/src/bridge/installAndroidBridge.ts` | 668 | **587** | 23 / 1 | — | Scheduler, storage and API in one closure. Split with ARCH-014 |
| `src/renderer/src/store/systemSlice.ts` | 786 | 593 | — | — | Mixed subjects: startup, settings, profiles. **Best next split on desktop** |
| `src/renderer/src/store/wizard/probeOrchestrator.ts` | 754 | 471 | — | — | One subject, but four ways out of it: ARCH-009 |
| `src/main/index.ts` | 787 | 493 | **79** / — | 46 | Healthy wiring in readable order; the one long function is startup. Move the close dialog out when touched |
| `src/main/services/QueueService.ts` | 797 | 66 | 37 / — | 20 | **Cohesive.** One writer, small methods |
| `src/main/services/BinaryManager.ts` | 798 | 76 | — | 8 | Cohesive. Imports Electron for one path |
| `src/main/services/YtDlp.ts` | 798 | 196 | 24 / — | 21 | Two subjects: run one process, and the attempt ladder. Split along that line if it grows |
| `src/main/services/explore/ExploreViewHost.ts` | 799 | 67 | — | 11 | Cohesive but dense: 17 changing fields and almost no comments |
| `src/main/services/ProbeService.ts` | 770 | 123 | 36 / — | — | Cohesive except for the copied sign-in rule: ARCH-017 |
| `packages/yt-dlp-bridge/src/workflow.ts` | **1,050** | 69 | — | — | Orderly; half is unused: ARCH-022 |
| `ENGINE_PY` | **1,122** | about 380 | — | — | `download()` holds nested functions that share variables. Split it when ARCH-002 is fixed |
| `ENGINE_KT` | **1,068** | — | — | — | Plugin entry points, storage, muxing and updates. Move the storage part out first |
| `src/renderer/src/browserMock.ts` | 765 | 704 | — | — | Acceptable for a development mock |
| `scripts/dev-env.ts` | 834 | 49 | 2 / — | — | Many small functions; fine |

### 4.2 Is the 800-line limit being gamed?

**Mostly not.** Eight files in `src/` stand between 785 and 800 lines, which shows real pressure. The question was whether people squeeze code or cut it badly.

- **Squeezing:** the average file in `src/` has 0.43 statements per line. The full files are between 0.36 and 0.66, except for `types.ts`, which is declarations. No file hides code in long lines.
- **Bad cuts:** five helpers say that they exist because of the limit. All five receive what they need as parameters, and none reaches into the class it came from. They are good modules with an odd reason.
- **The real effect** is on the two shared catch-alls, where each addition forces an unrelated move.

**Recommendation:** keep the limit and widen it to packages and Android (ARCH-013). Do not lower it.

### 4.3 Coupling

- The renderer store has 12 slices with about 131 fields and 194 actions. Slices share one `get()`, so each can read all others. This is normal for Zustand and causes no finding by itself.
- `src/main/services/download` is the best example of a well-cut subject: 35 files with 2,527 lines, small modules, no cycles.
- `QueueService` takes eight constructor parameters by position. A single options object would be safer; change it when the constructor is next touched.

---

## 5. Cross-Surface Duplication & Shared-Core Drift Matrix

"Justified" means the platforms really need different code. "Drift" means one rule was written twice and now differs.

| Rule | Desktop (TypeScript) | Android (TypeScript) | Kotlin | Python | Verdict |
|---|---|---|---|---|---|
| **Link and list detection** | `src/shared/urlIntent.ts`, `src/shared/sites/youtubeListKind.ts` | `apps/android/src/ui/playlistUtils.ts` | — | `ENGINE_PY` list handling | **Drift, harmful:** ARCH-002 |
| **Stored queue** | `src/main/stores/QueueStore.ts`, checked per row | `apps/android/src/bridge/queueStorage.ts`, cast | `DownloadJournal.kt` for results | — | **Drift, harmful:** ARCH-003, ARCH-015 |
| **Settings defaults and repair** | Schemas and migrations | Shallow merge over mock defaults | — | — | **Drift:** ARCH-006, ARCH-015 |
| **Redaction of logs** | `src/main/services/diagnosticRedaction.ts` | None | None | None | **Missing on Android:** SEC-026 |
| **Version comparison** | `semver` and electron-updater | `apps/android/src/bridge/androidUpdater.ts` | — | yt-dlp versions in the update module | **Drift, small:** ARCH-024 |
| **Error classification** | `ytdlp-errors` | `ytdlp-errors` plus Android patterns | — | Codes only | **Good reuse;** codes unchecked: ARCH-024 |
| **Queue state table** | `src/shared/queueTransition.ts` | Same module | Stop reasons only | — | **Good reuse** |
| **Queue actions, item origin, subtitle choice** | `src/shared` | Same modules | — | — | **Good reuse** |
| **Cookie scope** | `src/shared/sites/exploreCookieScope.ts` | — | `SiteCookies.kt` | — | Justified: different cookie stores. The *rule* differs, see section 10.2 and SEC-006 |
| **Private address check** | `src/main/services/privateHostname.ts` | — | — | `creelbox_links.py` | Justified: the check must sit where the request is made. Share the test table |
| **Format choice** | yt-dlp's own selection (ADR 0013) | — | — | Own choice | Justified: Android's muxer accepts fewer formats |
| **Download phases, progress** | `src/main/services/phases` | — | — | yt-dlp hooks with fixed shares | Justified: one process against an in-process library |
| **File names** | `src/shared/filenameTemplate.ts` | — | — | Fixed `Title [id]` | Justified for now; the byte budget follows ADR 0004 |
| **Subtitles** | Own phase, embedding possible | — | — | Separate file only | Justified |
| **Cancel** | Ends the process tree | — | `DownloadSession.kt` | Flag read between steps | Justified, but the flag is not read during inspection: ARCH-002 |

**Reading the matrix.** Where Android uses the shared module, no drift was found. Where it wrote its own TypeScript version of a rule desktop already had, all four cases drifted. Code in Kotlin and Python is nearly always justified. The lesson for new Android work is simple: **if the rule is in `src/shared`, import it.**

---

## 6. Android Architecture & 40-Method Mock-Fallthrough Inventory

### 6.1 Structure

| Part | Role | Assessment |
|---|---|---|
| `apps/android/src/AndroidApp.tsx` and `ui/` | Own interface, not the desktop screens | Works; one component is far too large (ARCH-014) |
| `apps/android/src/bridge` | Turns plugin calls into `AppApi`, runs the queue | Good reuse of shared state rules; wrong base (ARCH-006) |
| Kotlin plugins | Engine, Explore, insets, foreground service | Strong: run ids, clear stop priorities, journal of results written to disk before use |
| Python engine | yt-dlp, link safety, updates with trial load and rollback | Strong; one very long function |

### 6.2 What is replaced and what is not

`AppApi` has 104 required functions; five more, all in `localClients`, are optional and absent on Android. **64 have an Android version. 40 fall through to the mock. None of the 40 is called by the Android interface today.**

### 6.3 The 40 functions

**A. Only meaningful on a desktop: 17**

| Function | What Android would answer today |
|---|---|
| `app.cancelWarmup` | Does nothing |
| `app.installYtDlpWithHomebrew` | Success with an invented path, after 0.8 s |
| `app.installYtDlpWithWinget` | Success with an invented path, after 0.8 s |
| `app.installFfmpegWithHomebrew` | Success with invented paths, after 0.8 s |
| `app.installFfmpegWithWinget` | Success with invented paths, after 0.8 s |
| `window.minimize` | Does nothing |
| `window.maximize` | Does nothing |
| `window.close` | Does nothing |
| `window.isMaximized` | `false` |
| `window.onMaximizedChange` | Never fires |
| `hotkey.getState` | Success with an invented state |
| `hotkey.rendererReady` | Success |
| `hotkey.testPress` | Sends a sample YouTube link to the mock's own intake |
| `shell.openBinariesDir` | Success, nothing opens |
| `logs.openDir` | Success, nothing opens |
| `dialog.chooseBrowserProfileFolder` | An invented Linux folder |
| `dialog.chooseExecutable` | `/usr/local/bin/…` |

**B. A capability Android lacks or handles another way: 13**

| Function | What Android would answer today | Android situation |
|---|---|---|
| `app.setLanguage` | Does nothing | The interface is English only |
| `downloads.start` | **Starts a simulated download** | Covered by `queue.cmd.add` |
| `downloads.pause` | "Paused" | Covered by `queue.cmd.pause` |
| `downloads.resume` | "Not resumed" | Covered by `queue.cmd.resume` |
| `logs.uploadFeedbackDiagnostic` | **"Uploaded", with an invented checksum** | Missing |
| `siteRequests.getCooldowns` | Sample list | Missing: no rate-limit pause |
| `siteRequests.tryNow` | Success | Missing |
| `siteRequests.getHeldProbes` | Sample list | Missing |
| `signIns.getNotWorking` | Sample list | Missing |
| `signIns.useAgain` | Success | Missing |
| `diagnostics.logWizardStep` | Writes to the console | Android has no wizard |
| `playlist.scanFolder` | "Nothing found" | Missing: no check for files that already exist |
| `playlist.registerManifest` | Success, nothing stored | Missing |

**C. Events without an Android source: 10**

| Function | Android situation |
|---|---|
| `events.onStatus` | Covered by queue events |
| `events.onProgress` | Covered by queue events |
| `events.onProbeProgress` | Missing: no progress while a list is read |
| `events.onClipboardUrl` | Not possible in the background on Android |
| `events.onHotkeyOutcome` | Desktop only |
| `events.onMenuAction` | Desktop only |
| `events.onWarmupProgress` | Missing: the start screen shows no steps |
| `siteRequests.onCooldownsChanged` | Missing, belongs to group B |
| `siteRequests.onHeldProbesChanged` | Missing, belongs to group B |
| `signIns.onNotWorkingChanged` | Missing, belongs to group B |

**The one real product gap is per-site restraint.** Desktop slows down and pauses when a site limits it; Android does not. Whether Android needs it is a product decision (section 10.2).

### 6.4 Which boundary?

| Option | For | Against | Verdict |
|---|---|---|---|
| **1. Platform-neutral interface** shared by both apps, plus a desktop extension | Cleanest idea; shared screens could run on both | Android shares no screens with desktop, so a common interface has no common user. Touches 109 functions and many files | Not now |
| **2. Full `AppApi` with explicit "unsupported" answers** | Small change; honest at run time | 40 functions written only to say no. A wrong call still compiles | Acceptable as a short step |
| **3. Narrow Android contract** (`Pick` of what Android offers) | A wrong call does not compile; no stubs; a new desktop function needs no Android work | Shared renderer modules used by Android may not call `window.appApi` themselves | **Recommended** |

Option 3 fits the facts. The Android interface calls **36** functions, and the only renderer code it uses outside the mock is small: nine files, of which `browserMock.ts` is one. Today those are `bootstrapBridge.ts` and helpers for sign-in links.

---

## 7. State Management, Error Handling & Lifecycle Review

### 7.1 Who owns which state

| State | Owner | Copies | Assessment |
|---|---|---|---|
| Queue, desktop | `QueueService`, one `commit()` | `QueueStore` on disk, renderer list through events | **Strong.** Save rule mismatch: ARCH-001 |
| Settings, desktop | `SettingsStore` | Renderer copy | Good queue, six exceptions (ARCH-010), no change event (ARCH-020) |
| Link check | `ProbeService` | Wizard step in the renderer | Late answers: ARCH-009 |
| Intake window | `IntakeService` | Follows events | **Model for other services** |
| Tool locations | `BinaryManager` | `YtDlp` | Two truths: ARCH-018 |
| Site pauses, sign-in marks | Main process | Renderer; a pushed value wins over a late first read | **Strong** |
| Queue, Android | Bridge in the page | Page storage, React state | ARCH-003, ARCH-014 |
| Finished downloads, Android | Kotlin journal | Bridge confirms each entry | **Strong,** except that it also confirms unknown rows (ARCH-003) |

### 7.2 Error handling

| Layer | Convention | Assessment |
|---|---|---|
| Services, desktop | `Result` with a typed error | 45 uses of the common helper, 2 without. Good |
| IPC | Wrapped handlers catch, raw ones do not | ARCH-021 |
| Child processes | Exit, timeout and cancel are told apart; the process tree is ended with a time limit | Strong; outcomes named by text (ARCH-017) |
| Renderer store | Settings writes: strong. Queue commands: discarded | ARCH-011 |
| Drawing | No boundary | ARCH-008 |
| Startup | No end point for errors | ARCH-004 |
| Android bridge | Codes and guesses from messages | ARCH-007, ARCH-024 |

There are 103 `catch {` blocks without the error in `src/main`. A sample showed that most have a comment and a harmless fallback. **This is not a finding.**

### 7.3 Lifecycle

No concrete leak was found on desktop. Main has 119 places that add a listener and 46 that remove one; the difference is explained by objects that live as long as the app, and by `once`. Long timers are cleared or do not hold the process. The quit path is bounded to five seconds and tested.

Two points remain open:

- On Linux and macOS, a yt-dlp process that ignores the polite stop signal could outlive the app (`POSSIBLE`; section 10.1).
- On Android, cancelling a link check returns at once, but the Python thread goes on until yt-dlp comes back (`LIKELY`). Several cancelled checks in a row would add up.

---

## 8. Type Safety, Lint Hygiene & Dead-Code Signals

### 8.1 Type safety and suppression summary

Counted with the TypeScript parser. Tests are listed separately. `as const` is not counted.

| Area | Files | Lines | `as` | `as any` | `as unknown as` | `!` | `any` | `@ts-ignore` / `@ts-expect-error` | Lint disables | Empty `catch` | Files over 800 lines |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `src/` | 740 | 78,575 | 186 | **0** | **0** | 3 | 3 | **0** | 20 | 22 | 0 |
| `packages/` | 52 | 5,762 | 22 | **0** | **0** | 3 | 0 | **0** | 0 | 0 | 1 |
| `apps/android/` | 36 | 5,513 | 12 | **0** | **0** | 0 | 0 | **0** | 0 | 20 | 1 |
| `workers/` | 5 | 871 | 10 | **0** | **0** | 0 | 0 | **0** | 0 | 0 | 0 |
| `scripts/` | 76 | 11,103 | 18 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 1 |
| Tests: `tests/` | 698 | 110,108 | 1,310 | 4 | 242 | 159 | 20 | 0 | 0 | 6 | 14 |
| Tests: `packages/` | 36 | 5,611 | 13 | 0 | 2 | 3 | 0 | 4 | 0 | 0 | 0 |
| Tests: `apps/android/` | 10 | 2,389 | 24 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |

One generated declaration file in `workers/feedback-upload` (14,483 lines) is left out.

**This is an unusually clean result.** The three uses of `any` are in one place, the generic listener helper in `src/preload/createPreloadApi.ts`, each with a disable comment.

### 8.2 The 20 lint disables in `src/`

| Rule | Count | Where | Assessment |
|---|---|---|---|
| `no-control-regex` | 5 | File name and folder cleaning | Needed |
| `security/detect-non-literal-regexp` | 4 | Format and subtitle rules | Values are escaped or fixed |
| `react-hooks-js/incompatible-library` | 4 | Long lists with virtual scrolling | Needed by the library |
| `no-explicit-any` | 3 | Preload helper | Acceptable |
| `require-await` | 3 | Functions that must return a promise | Harmless |
| One accessibility rule | 1 | `src/renderer/src/components/ui/label.tsx` | Generated component |

No disable hides one of the project's own rules.

### 8.3 What the `anti-slop` rules check

The vendored plugin has 15 general rules. **Six are switched on:** no chained type assertions, no plain `object` parameters, no `Reflect.apply`, no `Reflect.get`, no type alias that means `unknown`, and no widening followed by an assertion. Nine are available but off, among them the rule that asks for a reason beside each type assertion. The six explain why `as unknown as` does not occur in product code. The chained-assertion rule is off in tests, where 242 uses follow from it.

`apps/android` is outside all of this (ARCH-013), and is clean without it.

### 8.4 Dead-code signals

| Signal | Result |
|---|---|
| Files used only by tests | 2 (ARCH-023) |
| Exports used only by tests | About 20 (ARCH-023) |
| Store that is written but never read | 1 (ARCH-023) |
| Unused planner half and modules in `yt-dlp-bridge` | About 430 lines, 3 modules, 118 KB of data (ARCH-022) |
| Unreferenced scripts | 2 (ARCH-027) |
| Template files | 2 tests, 1 plugin (ARCH-027) |
| Switched-off features | Control API (3,410 lines in `src/main/control`) and link scheme, behind flags. Deliberate, tested, small contact surface |
| Workers | Not imported by the app. Deliberate, see SEC-033 |

### 8.5 Packages and scripts

| Package | Assessment |
|---|---|
| `yt-dlp-bridge` | Clean border, strict types; half unused (ARCH-022) |
| `ytdlp-errors` | **Model package:** one job, no dependencies on the app, used by desktop and Android |
| `creelbox-control` | Schemas only; used by both ends of the Control API |
| `creelbox-mcp` | Clean; dormant with the Control API |

`scripts/` is large (76 files) but orderly. Nine scripts import production modules, so a gate tests the real rule instead of a copy. That is a strength: `check:filename-parity` and `check:selection-parity` compare the app with the real yt-dlp.

---

## 9. Architectural Strengths Worth Preserving

These should survive every refactoring that follows from this report.

**Structure**

- No import cycle, checked by lint, and no import against the layer direction.
- `src/shared` is nearly free of platform code. That is what makes the Android fixes cheap.
- Nearly no type escapes in 90,000 lines of product code.

**Queue and downloads**

- One `commit()` function changes the queue, guided by an explicit state table.
- `src/main/quitGate.ts` contains the quit rules without Electron, with a time budget and tests.
- Child processes are ended as a tree, with a limit on waiting.
- `IntakeService` receives its surroundings through small interfaces. It is the best example for new services.

**Renderer**

- Settings writes run one after another and restore the true value on failure.
- A pushed value beats a late first read. The reason is written beside the code.
- The order of queue events is documented where it matters.

**Android**

- Run ids and fixed priorities decide between pause, cancel and timeout.
- Finished downloads are written to a journal before they are reported.
- yt-dlp updates are checked, tried and rolled back if they fail.
- The shared state table and error package are really reused.

**Process**

- Checks compare the app with the real yt-dlp instead of with assumptions.
- Bundle checks keep development code out of the desktop build. ARCH-006 asks for the same on Android.
- ADRs give reasons and rejected options. That made this audit possible.

**Changes that are not recommended**

- Building `core/` and `shell/` folders (ARCH-012).
- Breaking up `QueueService`, `BinaryManager` or `ExploreViewHost` because of their length.
- Making Android use the desktop screens or store.
- Turning `apps/android` into a workspace (ARCH-027).
- Replacing Zustand, `electron-store` or the IPC layer.

---

## 10. Open Architectural Questions & Items Requiring Runtime / Owner Input

### 10.1 Needs a check outside this audit

| Question | Belongs to | How to check |
|---|---|---|
| How long does Android read a large channel before the first download? | ARCH-002 | Device test with a channel of over 500 videos |
| Does YouTube refuse a playlist page for a Mix list? | ARCH-002 | One link check with network |
| Does a locked `settings.json` really stop the start? | ARCH-004 | Lock the file on Windows, then start the app |
| Does the wizard jump as described? | ARCH-009 | Slow link check, then open Downloads |
| Does the old folder come back as described? | ARCH-010 | Steps in the finding |
| Does a crashed Explore page end the Android app? | ARCH-024 | `chrome://crash` in Explore on a device |
| Does an old shared link start again from the list of recent apps? | ARCH-024 | Share a link, close the app, reopen it from recent apps |
| Can yt-dlp outlive the app on Linux and macOS? | Section 7.3 | Quit during a run that ignores the stop signal |

### 10.2 Needs an owner decision

| Decision | Recommendation |
|---|---|
| Which cookies may a download take along? ADR 0011 chose a wide scope for other sites; Android and SEC-006 use a narrow one | Decide once for both platforms and amend the ADR |
| Should Android's queue stay in the page or move to native storage? | Stay for now; fix ARCH-003 and write down the limit |
| Does Android need site pauses like desktop? | Yes, if users queue long lists; reuse the shared rules |
| Should an unfinished link check bring the user back to the wizard? | No; keep the result and stay on the screen |
| Will `yt-dlp-bridge` be published again? | If not, remove the unused half (ARCH-022) |
| Is ADR 0018 still wanted? | Build only the shared sign-in decision, then set its status |
| Does the `warmupReport` flag from ADR 0021 still matter? | Correct the ADR if the present behaviour is intended |
| Who owns Android's quality gates? | Decide together with ARCH-013 |

### 10.3 Limits of this audit

- **The app was not started,** on desktop or Android. Findings marked "code" describe what the code does, not what was seen.
- Only ARCH-001 and ARCH-005 were reproduced, by running the project's pure modules in a script outside the repository.
- No test suite, build, lint, `knip` or network request was run, as the task required.
- Test-only exports and unused planner parts come from the audit's own scan. Confirm with `knip` before deleting.
- The list of ADR results rests on code reading; the visual rules (0023) were not compared on screen.
- Counts belong to commit `39e722d1` and will change.
