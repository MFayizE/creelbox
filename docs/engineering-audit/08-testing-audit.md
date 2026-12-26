# Creelbox Engineering Audit 08: Testing and Quality Assurance

| | |
| --- | --- |
| Task | AUD-008 (Phase 1, Wave 5, Part 1) |
| Commit | `39e722d1`, branch `main` |
| Date | 2026-12-24 |
| Method | Read-only: reading the code, and small scripts that count and compare. No test, build, app, browser or Gradle run; no network |
| Earlier reports | `00` to `07`; their findings are referenced, not repeated |

**Evidence classes.** `VERIFIED (measured)`: counted by a script. `VERIFIED`: read in the code. `LIKELY` and `POSSIBLE`: a conclusion, not seen. `NOT VERIFIED`: needs a run or a person. `NOT APPLICABLE`: does not exist here. Every sentence of the kind "this change would stay green" is a conclusion from reading the test, because no test was run or changed.

**Severity.** `P0`: users are harmed now. `P1`: a serious kind of fault can reach users unnoticed. `P2`: a clear blind spot, or false confidence, on an important path. `P3`: small.

## 1. Executive Testing & QA Summary & Severity Breakdown

### 1.1 Result in short

The project has about 8,200 written test cases, far more than most projects of this size. The rules inside the code are tested very well: yt-dlp arguments, data checks, state changes, the control server, link safety. No test is switched off to hide a fault. All 113 skipped tests depend on the operating system; at least 22 of them could run on Windows with a better stand-in.

The weakness is not the number of tests but where they stand. Three things are poorly protected:

1. **Android as a whole.** Its tests cannot stop a merge or a release. The code that saves the user's file has no test. Its engine was never run against a real yt-dlp in any test. The app is never started. Taken together, no automatic step shows that the Android app can download one video.
2. **Real downloads on Windows and macOS.** The tests that download, pause, cancel and resume with a real yt-dlp run on Linux only.
3. **The seams between parts.** The middle layer has 25 tests, and none of them runs the real download code: 18 use a simulation that is built into the app, 7 a stand-in. A failed save of the queue, a crash of the app and a refused call from a foreign page are tested nowhere.

This explains the earlier audits. ARCH-001, FUNC-003, FUNC-020 and FUNC-021 all lie in code that has many tests. Either the stand-in was kinder than reality, or the tests did not ask the question that matters.

### 1.2 Severity breakdown

| Severity | Count | Findings |
| --- | --- | --- |
| `P0` Critical | 0 | – |
| `P1` High | 4 | TEST-001 to TEST-004 |
| `P2` Medium | 24 | TEST-005 to TEST-028 |
| `P3` Low | 11 | TEST-029 to TEST-039 |
| **Total** | **39** | |

### 1.3 Index of findings

| ID | Severity | Evidence | Layer and platform | Finding |
| --- | --- | --- | --- | --- |
| TEST-001 | `P1` | `VERIFIED` | Android, CI | Failing Android tests stop neither a merge nor a release |
| TEST-002 | `P1` | `VERIFIED` (gap); `LIKELY` (effect) | Desktop, end-to-end | Real downloads are tested end to end on Linux only |
| TEST-003 | `P1` | `VERIFIED (measured)` | Android, Kotlin | The Android code that saves the user's file has no test |
| TEST-004 | `P1` | `VERIFIED` | Android, Python | The Android engine is never tested with a real yt-dlp |
| TEST-005 | `P2` | `VERIFIED (measured)` | Desktop, unit and integration | No test lets the queue file fail to save or load |
| TEST-006 | `P2` | `VERIFIED` | Desktop, integration and end-to-end | No test ends the app the hard way |
| TEST-007 | `P2` | `VERIFIED` | Desktop, end-to-end | The tests cannot tell "continued" from "downloaded again" |
| TEST-008 | `P2` | `VERIFIED` | Desktop, integration | The "integration" tests of the download service run a simulation that is built into the app |
| TEST-009 | `P2` | `VERIFIED (measured)` | Desktop, unit | The download service is faked 24 times by hand, each copy without type checks |
| TEST-010 | `P2` | `VERIFIED (measured)` | Desktop, unit | Half of the IPC handlers have no test, and no test sends a refused caller through one |
| TEST-011 | `P2` | `VERIFIED (measured)` | Desktop, unit | The locked-down window settings are checked for Explore only; for two other windows the test stand-in hides them |
| TEST-012 | `P2` | `VERIFIED (measured)` | Desktop, unit and release | Upgrades are tested with one old file and an empty profile |
| TEST-013 | `P2` | `VERIFIED (measured)` | Desktop, unit | The start of the app (787 lines) is tested by searching its source text |
| TEST-014 | `P2` | `VERIFIED` (code); `NOT VERIFIED` (lines in today's log) | Desktop, startup checks | The start check still forgives two errors that were allowed only until the first release |
| TEST-015 | `P2` | `VERIFIED` (code); `LIKELY` (race) | Desktop, startup checks | The start check reads the log before the interesting lines are written |
| TEST-016 | `P2` | `VERIFIED` (code); `LIKELY` (effect) | Desktop, end-to-end | Tests for "reaches the main screen" pass while the start screen still covers it |
| TEST-017 | `P2` | `VERIFIED` | Desktop, end-to-end | The end-to-end tests know one kind of video and other retry rules than users get |
| TEST-018 | `P2` | `VERIFIED` (choice); `LIKELY` (effect) | Desktop, end-to-end | The tests use any yt-dlp they find, not the version the app installs |
| TEST-019 | `P2` | `VERIFIED (measured)` | Packages and Desktop, Windows | On Windows, CI leaves out the package tests and the logic of finding tools |
| TEST-020 | `P2` | `VERIFIED` | Desktop, browser | The preview's stand-in follows other queue rules than the app, and a browser test approves them |
| TEST-021 | `P2` | `VERIFIED (measured)` | Desktop, renderer | Window tests set text and clicks directly, never like a user |
| TEST-022 | `P2` | `VERIFIED (measured)` | Desktop, renderer | The stand-in for the main process accepts everything and saves nothing |
| TEST-023 | `P2` | `VERIFIED (measured)` | Desktop and Android | No automatic accessibility check runs on a rendered screen |
| TEST-024 | `P2` | `VERIFIED` | All suites | Nobody can see which code the tests run |
| TEST-025 | `P2` | `VERIFIED` | Android, TypeScript | Start, Back button, shared links and Explore's native side are run by no test |
| TEST-026 | `P2` | `VERIFIED` | Android, all languages | The Android stand-ins have drifted from the real app parts, and nothing can notice |
| TEST-027 | `P2` | `VERIFIED (measured)` | Android, Python and TypeScript | The format list, subtitles and progress are untested on both sides |
| TEST-028 | `P2` | `VERIFIED` | Android, updater | The test "matches ABI-specific APK assets" does not check which file is chosen |
| TEST-029 | `P3` | `VERIFIED` (configuration) | Desktop, end-to-end | A failed end-to-end test leaves almost nothing to look at |
| TEST-030 | `P3` | `VERIFIED` | Cloudflare Workers | The access check of the feedback viewer is tested only without a token |
| TEST-031 | `P3` | `VERIFIED` | Desktop and Android | Tests count the saves of single commands, but not of a whole download, a batch or a network change |
| TEST-032 | `P3` | `VERIFIED (measured)` | Desktop, unit | 26 tests wait a few milliseconds and then check that nothing happened |
| TEST-033 | `P3` | `VERIFIED` | Desktop and Android, live sites | Nothing notices when YouTube changes |
| TEST-034 | `P3` | `VERIFIED` (pattern, one past failure); `LIKELY` (more) | Android, TypeScript | Android queue tests can influence each other |
| TEST-035 | `P3` | `VERIFIED (measured)` | Desktop, unit | Every test file loads the window's tools, and nothing limits the number of workers |
| TEST-036 | `P3` | `VERIFIED` | Desktop, unit and renderer | The shared setup does not stop real network calls or error messages from React |
| TEST-037 | `P3` | `VERIFIED` | Desktop, release | Test versions are published without asking for the end-to-end result |
| TEST-038 | `P3` | `VERIFIED` | All suites | Some tests and documents promise more than they check |
| TEST-039 | `P3` | `VERIFIED (measured)` | Desktop, unit and scripts | Small points in the root tests |

### 1.4 What to do first (for Phase 3 and 4)

Ordered by protection gained for the work spent.

| Step | Work | Findings | Size | Protects against |
| --- | --- | --- | --- | --- |
| 1 | Run the Android tests in the release job; then a real Android gate | TEST-001 | Small | Broken Android releases |
| 2 | Check the Android engine against its real yt-dlp, without network | TEST-004 | Small | Every Android download failing |
| 3 | Run package tests on Windows; tag core end-to-end tests and run them on Windows | TEST-019, TEST-002 | Small, then medium | Faults only Windows users see |
| 4 | One shared, strict stand-in each for queue store, download service, app interface and Android engine | TEST-005, TEST-009, TEST-022, TEST-026 | Medium | The pattern behind ARCH-001 |
| 5 | Crash test and proof of real resuming, together with PERF-001 and FUNC-001 | TEST-006, TEST-007 | Medium | Lost downloads |
| 6 | Table test over all IPC channels, together with SEC-004 | TEST-010, TEST-011 | Small | Weakened security line |
| 7 | Remove the expired excuse; read the start log at the right time | TEST-014, TEST-015, TEST-016 | Small | Silent update failures |
| 8 | Separate the Android file saving and test it; emulator job with PLAT-013 | TEST-003, TEST-025 | Large | Lost files on phones |
| 9 | `axe` and contrast over the existing scenes; typing tests | TEST-023, TEST-021 | Medium | Return of the UIUX findings |
| 10 | Coverage as a report, then a rule for changed lines in critical folders | TEST-024 | Small | New gaps |

**Quality gates to add, in this order:** Android gate (required); package tests on Windows (required); core end-to-end tests on Windows (first as information, then required); contract tests for stand-ins (part of `check`); list of known accessibility faults that may only shrink (part of `dev-smoke`); changed-line coverage for critical folders (information).

**Rule for Phase 3:** every fix lands with a test that fails without it. Section 2.2 lists seven existing tests that demand today's fault and must change together with the fix.

## 2. Prior-Audit Testing Blind Spots Cross-Reference

### 2.1 Known gaps and why the tests did not notice them

These faults are already recorded in reports `01` to `07`. They are not counted again. The last column names the new finding that handles the cause, or the earlier finding whose own test is enough.

| ID | What the earlier audit found | Why the tests did not notice | Where the test gap is handled |
| --- | --- | --- | --- |
| SEC-001 | The Linux AppImage and tar.gz builds run without Chromium's OS sandbox | A test demands the fault: `tests/unit/release-asset-names.test.ts:94` — `expect(afterPack).toContain('--no-sandbox')` | Change the test with the fix; TEST-013 covers tests on source text |
| SEC-004 | IPC trust is decided by URL rather than by window, and three updater handlers skip it (R-05) | Only the checking function is tested, never a handler with a foreign caller | TEST-010 |
| SEC-006 | A download from one site gives yt-dlp the sign-ins of every other site (desktop) | Tests cover the cookie file, not which sites it holds | Verification in SEC-006 |
| SEC-010, SEC-011 | Two "clear" actions on Android leave the data behind; the Android updater does not check what it is about to install (R-03) | The Kotlin parts that do this have no test | TEST-003 |
| SEC-012 | Packaged builds honour development and test switches from the environment (R-06) | The tests need these switches, and no test starts a packaged build with them set | TEST-008 |
| ARCH-001 | Pausing a download that waits for its retry can stop all queue saving | `tests/unit/queue-service-scheduler.test.ts:580` runs the critical path, but with a stand-in store that accepts every row | TEST-005 |
| ARCH-005 | One invalid value resets all 68 common settings | The test confirms the total reset as intended: `tests/unit/settings-store.test.ts:225` | TEST-012 |
| ARCH-016 | `types.ts` and `schemas.ts` are catch-alls, pinned at the size limit (R-13) | Types and schemas are compared for settings only, not for a queue row | Verification in ARCH-016 |
| ARCH-024 | The Kotlin–Python–TypeScript contract is loose text; small Android defects | Each language tests its own side with its own examples | TEST-026 |
| ARCH-027 | Template leftovers, undeclared dependencies, unreferenced scripts (R-18) | Two template tests on Android check nothing of this app | ARCH-027 |
| PERF-002, PERF-025 | Every change to the queue rewrites the whole queue file, and the main process stands still while it does; on Android each change of the network saves the whole queue once for every row | Saves are counted for single commands, not for a whole download, a batch or a network change | TEST-031 |
| PERF-011 | On Windows, a queue file held by another program freezes the app for one second per save, and that save is lost | No test lets a queue save fail | TEST-005 |
| MOD-010, PLAT-039 | Profile copy needs administrator rights on Windows; ten unit tests need the right to create symbolic links, which a standard Windows account does not have | They do notice: these are all 12 failures of DISC-001 (2 and 10). `LIKELY`: CI does not show them, because its Windows account has both rights | MOD-010, PLAT-039 |
| FUNC-001 | A resume or retry that fails early deletes everything already downloaded | A test demands the fault: `tests/unit/download-service-disk-full.test.ts:122` — `it('cleans a supplied retry temp dir when preflight fails before VideoPhase owns it', async () => {` | Change the test with the fix |
| FUNC-003 | With SponsorBlock on, a failed download can be shown as "Done" with no file | The case at `tests/unit/video-phase.test.ts:389` contains no other error and does not ask whether a file exists | Verification in FUNC-003 |
| FUNC-020 | Pinned profiles are lost at every restart | No round trip over all fields | TEST-012 |
| FUNC-021 | The file name field in Settings swallows spaces and cannot be cleared | The test sets the whole text at once: `tests/renderer/wizard-cookies-config.test.tsx:132` | TEST-021 |
| FUNC-022 | "Check for updates" says "Up to date" although an update exists | `tests/unit/updater-handlers.test.ts` tests the message and the button separately, never the state after a dismissed notice | Verification in FUNC-022 |
| PLAT-005 | The smallest allowed window is taller than the screen of many laptops | `tests/unit/window-constants.test.ts:6` compares with 768 px of screen, not with the space that is left at 125 % or 150 % scaling | PLAT-005 |
| PLAT-011 | Installs from Scoop are never recognised, so the update notice sends their users around Scoop | `tests/unit/install-channel.test.ts:68` uses the path with `current`, which the running program never sees | PLAT-011; same pattern as TEST-012 |
| PLAT-013 | No automatic check ever starts the Android app, and the release version is first built on release day | No test starts the app | PLAT-013, TEST-003 |
| PLAT-014 | `check:filename-parity` can never pass on Windows, so neither can `bun run check` | The script reads text in the wrong encoding | PLAT-014 |
| PLAT-038 | No unit test ever runs on macOS | CI has Linux and Windows only | PLAT-038, TEST-019 |
| UIUX-001, UIUX-017 to UIUX-023, UIUX-048 | Unreadable colour pairs, mostly in the light theme | `tests/unit/style-contract.test.ts` checks ten pairs, and not these | TEST-023 |
| UIUX-002, UIUX-007, UIUX-011 | Lost focus, Escape that discards edits, a dead space bar | Clicks and keys are sent straight to the element | TEST-021 |
| UIUX-003, UIUX-037 | Choices and a button without a state or name | Elements are found by test id | TEST-023 |
| UIUX-005 | Explore: below about 960 px the list of found videos opens behind the web page | `tests/browser/explore-layout.spec.ts:302` names the panel but never opens it, and the browser suite has no real web page on top | TEST-020 |

### 2.2 Tests that will turn red when a known fault is repaired

These tests are correct descriptions of today's behaviour. A red result here after a fix is expected and is not a regression.

| Test | Demands | Fault |
| --- | --- | --- |
| `tests/unit/release-asset-names.test.ts:94` | The Linux start file contains `--no-sandbox` | SEC-001 |
| `tests/unit/download-service-disk-full.test.ts:122` | The partial folder is deleted when a retry fails early | FUNC-001 |
| `tests/unit/settings-store.test.ts:225` | A damaged settings file gives all defaults | ARCH-005 |
| `tests/unit/ytdlp-args.test.ts:560` | yt-dlp gets the user's own cookies file | FUNC-015 |
| `apps/android/tests/storage-permission.test.tsx:188` | A file is opened without its type | FUNC-056 |
| `apps/android/tests/engine/test_creelbox_engine.py:482` | At most 200 entries are read | FUNC-036 |
| `apps/android/tests/engine/test_creelbox_engine.py:583` | H.264 wins at the same height | FUNC-055 |

### 2.3 What the known gaps have in common

| Pattern | Examples | New finding |
| --- | --- | --- |
| The stand-in is kinder than the real part | ARCH-001, PERF-011, MOD-014, UIUX-006 | TEST-005, TEST-009, TEST-004, TEST-020 |
| The test takes a short cut that a person cannot take | FUNC-021, UIUX-002, UIUX-011 | TEST-021 |
| The example is what the author imagined, not what was recorded | PLAT-011, FUNC-020 | TEST-012 |
| The test repeats the code instead of the promise | SEC-001, FUNC-001, ARCH-005 | Section 2.2 |
| The test runs on one system only | PLAT-038, PLAT-013 | TEST-002, TEST-019, TEST-001 |

## 3. Complete Test Suite Inventory & Test Pyramid Analysis

### 3.1 How to read the counts

"Written cases" are `it`, `test`, `@Test` and `def test_` in the source, counted by a script that reads the syntax tree. A table test counts once. "Run" is the number of tests in the run of DISC-001, where known; no test was run for this audit. Coverage of lines and branches is `NOT VERIFIED` for every suite, because nothing measures it (TEST-024).

### 3.2 Inventory and risk coverage

| Suite | Files | Written cases | Run (DISC-001) | Runner and environment | Strengths | Blind spots |
| --- | --- | --- | --- | --- | --- | --- |
| `tests/unit` | 439 | 5,343 | 9,765 for all root suites (9,753 passed, 12 failed), 95 skipped | Vitest, project `node` | Schemas, yt-dlp arguments, state changes, control server, parity | IPC wiring, failed saves of the queue, real downloads |
| `tests/renderer` | 118 | 1,364 | in the row above | Vitest, project `jsdom` (104 files) and `node` (14 pure logic files) | State, wizard paths, texts | Typing, focus, answers of the main process, accessibility |
| `tests/scripts` | 43 | 430 | in the row above | Vitest, `node` | Release scripts, CI rules, documents | 32 tests skipped on Windows |
| `tests/integration` | 3 | 25 | in the row above | Vitest, `node` | Real queue file, real folders | Download is a simulation or a stand-in (TEST-008) |
| `tests/main` | 1 | 17 | in the row above | Vitest, `node` | One module | – |
| `tests/i18n-complete` | 5 | 10 | release only | Vitest, project `i18n-complete` | Every language complete | Not in `bun run test`, on purpose |
| `tests/e2e` | 34 | 128 | not run | Playwright, real Electron, real yt-dlp, local video server | Real files, queue, playlists, subtitles, sign-in | Windows, macOS, crash, live, long lists |
| `tests/browser` | 17 | 87 | not run | Playwright, Chromium, stand-in for the main process | Layout in many sizes and languages | Behaviour is that of the stand-in (TEST-020) |
| `tests/screenshots` | 1 | 2 (in loops) | not run | Playwright | Makes the pictures of the README | Checks nothing; not a test |
| `packages/yt-dlp-bridge` | 15 | 225 | 425, 1 skipped | Vitest, `node` | Argument planner, real child processes | Windows in CI |
| `packages/creelbox-mcp` | 6 | 99 | 84, 17 skipped | Vitest, `node`, real sockets | Locks, handshake, secrets | Windows in CI |
| `packages/creelbox-control` | 9 | 79 | 98 | Vitest, `node` | Schemas, protocol | – |
| `packages/ytdlp-errors` | 4 | 47 | 119 | Vitest, `node` | Classifies real messages | Does not see new yt-dlp texts (TEST-038) |
| `apps/android/tests` | 10 | 127 | 208 | Vitest, `jsdom` | Queue, late results, error help | Start, updater, formats, Explore |
| `apps/android/tests/engine` | 3 | 151 | 151 | Python `unittest` | Resume, link safety, yt-dlp update | Real yt-dlp (TEST-004) |
| Kotlin unit tests | 9 | 87 | not run | JUnit on the computer | Session, journal, cookies, joining order | Saving, service, plugins (TEST-003) |
| Android templates | 2 | 2 | not run | JUnit, one needs a phone | None | Leftovers (ARCH-027) |
| `workers/*` (tests in `tests/unit`) | 4 | 30 | part of `tests/unit` | Vitest, `node` | Signatures, compressed bombs | Tokens, real size limit (TEST-030) |
| `tools/oxlint/anti-slop` | 16 | – | never | None | – | Run by nothing (TEST-039) |

The three Vitest projects include files by their ending: `node` takes `tests/**/*.test.ts` (500 files, 5,968 cases), `jsdom` takes `tests/**/*.test.tsx` (104 files, 1,211 cases). Files ending in `.ts` that need a browser environment say so in their first line.

### 3.3 The shape of the pyramid

| Layer | Written cases | Share |
| --- | --- | --- |
| Unit and window tests, all platforms and packages | 7,979 | 97 % |
| Integration, really joined parts | 25 | under 1 % |
| Browser, on a stand-in | 87 | 1 % |
| End-to-end, real app | 128 | 2 % |

The base is wide and mostly good. The middle is almost missing: 3 files, and none of them runs the real download code. So every question of the kind "do these parts work together?" falls to the end-to-end tests, which are slow and run on Linux only. A small real middle layer (TEST-008) would relieve both sides, and it could run on Windows.

### 3.4 What each automatic check runs, and what it can stop

| Workflow | Runs | Systems | Can stop |
| --- | --- | --- | --- |
| `ci.yml` | Root tests in 3 and 2 parts; package tests in `gates` | Linux, Windows; packages Linux only | Merge, stable release |
| `e2e-fixtures.yml` | 33 end-to-end files, one repeat | Linux; one test on Windows | Merge, stable release |
| `e2e-cold-start.yml` | First and second start of a built app | Linux | Merge, stable release |
| `dev-smoke.yml` | One browser test; full browser suite | Windows and Linux; Linux | Merge, stable release |
| `installer-smoke.yml` | Install, self-test, remove | Windows | Merge, stable release |
| `ffmpeg-remux-matrix.yml` | FFmpeg versions, when related files change | One runner per target system | Merge, stable release |
| `android-ci.yml` | TypeScript, Python, Kotlin, debug build | Linux | **Nothing** (TEST-001) |
| `e2e-fixtures-nightly.yml` | Same as `e2e-fixtures.yml`, no repeat | Linux | Nothing; opens an issue |
| `startup-nightly.yml` | Five start checks | Linux, macOS, Windows | Nothing; opens an issue |
| `release.yml` | `bun run check`, translations, three start checks | Linux, macOS, Windows | Publishing. No end-to-end, no browser, no Android tests |

`release.sh` waits for the six required checks before it tags a stable version. That closes the gap for the desktop, except for betas (TEST-037).

### 3.5 Settings that shape every run

| Setting | Value | Comment |
| --- | --- | --- |
| Time limit per test | 20 seconds (`vite.config.ts:37`) | Hides slow tests; nothing reports them |
| Workers | Not limited | TEST-035 |
| Isolation | Vitest default: each file apart | Good; keep |
| Setup file | One for all root tests | TEST-035, TEST-036 |
| Repeats | None in Vitest; one in end-to-end for pull requests, none at night | Good: repeats are reported |
| Coverage | None | TEST-024 |

## 4. Skipped Tests, Assertion Quality & Flakiness Scan Summary

### 4.1 Skipped and conditional tests

DISC-001 counted 113 skipped tests on this Windows computer. All 113 are accounted for. Every one is skipped because of the operating system or a missing right; none is a switched-off broken test. The scan found no `.only`, no `.todo`, no commented-out test, and no `@Ignore`, `assumeTrue` or `unittest.skip` on Android and in Python.

| Place | Tests skipped on Windows | Reason | Judgement |
| --- | --- | --- | --- |
| `tests/unit/binary-manager-inflight.test.ts:77` | 9 | The stand-in program is a shell script | Avoidable (TEST-019) |
| `tests/unit/binary-manager-probe-memo.test.ts:46` | 7 | Same | Avoidable (TEST-019) |
| `tests/unit/binary-probe-environment-fatal.test.ts:70` | 6 | Same | Avoidable (TEST-019) |
| `tests/unit/ytdlp-signed-in-runs.test.ts:195` | 3 | POSIX process groups | Justified; `tests/unit/ytdlp-stop-windows.test.ts` covers the Windows way |
| `tests/unit/process-terminate.test.ts:36` | 6 | POSIX process groups | Justified; the file tests `taskkill` separately |
| `tests/unit/process-control.test.ts:33` | 1 | POSIX process groups | Justified; line 52 covers Windows |
| `tests/unit/ffmpeg-package-materializer.test.ts` (8 places marked `posixOnly`) | 8 | Shell scripts and file rights | Partly avoidable |
| `tests/unit/control-discovery-file.test.ts:38`, `:67` | 6 | File rights (owner only) | Justified; on Windows the folder protects the file |
| `tests/unit/control-socket-start.test.ts:54`, `:75`, `:88`, `:99` | 4 | Socket files | Justified; line 49 covers the Windows pipe |
| `tests/unit/start-agent-control.test.ts:218`, `:235`, `:258`, `:270`, `:441` | 5 | Socket files | Partly avoidable |
| `tests/unit/control-local-client-store.test.ts:78` | 1 | File rights | Justified |
| `tests/unit/explore-session-service.test.ts:333`, `:346` | 2 | File rights | Justified |
| `tests/unit/binary-path-lookup.test.ts:59`, `:166` | 2 | POSIX paths | Justified; line 129 covers Windows |
| `tests/unit/artifact-lock.test.ts:48` | 1 | File rights | Justified |
| `tests/unit/writable-directory.test.ts:33`, `:43` | 2 | Needs a folder that refuses writing | Justified; Windows case missing |
| `tests/scripts/release-script.test.ts:146`, `:391` | 20 | Runs `release.sh` | Justified |
| `tests/scripts/release-notes-gate.test.ts:48` | 5 | Runs a shell script | Justified |
| `tests/scripts/dev-env.test.ts:269`, `tests/scripts/install-script.test.ts:25`, `tests/scripts/embedded-payload.test.ts:94` | 7 | Shell scripts, file rights | Justified |
| **Root tests** | **95** | | at least 22 of them avoidable |
| `packages/creelbox-mcp/tests/client.test.ts`, `store.test.ts`, `cli.test.ts`, `tools.test.ts` | 17 | Socket files instead of a pipe | Partly avoidable |
| `packages/yt-dlp-bridge/tests/run-command.test.ts:82` | 1 | POSIX process groups | Justified; `process-tree-kill.test.ts` covers Windows |
| **Packages** | **18** | | Never run on Windows in CI (TEST-019) |

Other conditions:

| Place | Condition | Effect |
| --- | --- | --- |
| `tests/unit/binary-path-lookup.test.ts:129`, `tests/unit/control-socket-start.test.ts:49` | Only on Windows | 2 tests skipped on Linux |
| `tests/unit/i18n.test.ts:152`, `:159` | Only when the Russian text exists | 2 tests can switch themselves off if the key is renamed |
| `tests/unit/ytdlp-catalogue-build.test.ts:19`, `tests/unit/ytdlp-catalogue-extract.test.ts:16` | Only when Python is missing outside CI | 81 tests; in CI a missing Python fails the run, which is right |

### 4.2 Quality of the checks inside tests

| Pattern | Count | Judgement |
| --- | --- | --- |
| Tests without a direct `expect` | 9 | 8 check through a helper that fails; one (`tests/browser/scenario-gallery.spec.ts:320`) only waits for the page and saves pictures |
| Tests with only weak checks (`toBeTruthy`, `toBeDefined`, `not.toThrow`) | 32 | Read one by one: most are fair, because the helper returns an error text or nothing. Weak: `tests/unit/download-service-cancel.test.ts:118` and `:143` (any error status will do), `apps/android/tests/android-smoke.test.tsx:47` (parts exist) |
| Tests that only compare a snapshot | 1 | `probe-sources`; fair, because the text is written to be read |
| Tests that leave early on a condition | 50 places | Mostly narrowing of types; none found that skips its checks silently |
| Tests that read source text | about 21 files | Fair for rules about the whole code, wrong for behaviour (TEST-013) |
| Tests that demand a known fault | 7 | See section 2.2 |

### 4.3 End-to-end and browser tests that do not run everywhere

| Place | Condition | Effect in CI |
| --- | --- | --- |
| `tests/e2e/fixture-clipboard-watch.spec.ts:26`, `:82` and `tests/e2e/fixture-hotkey.spec.ts:95` | Hidden window | Run on Linux; would skip on Windows and macOS |
| `tests/e2e/fixture-resilience.spec.ts:105` | Windows or administrator | Runs on Linux |
| `tests/e2e/smoke.spec.ts:102` | Windows | Two tests run on Linux |
| `tests/browser/feedback-nudge.spec.ts:8` | No feedback form set up | Four tests never run (TEST-038) |
| `.github/workflows/e2e-fixtures.yml:160` | Tag `@path-limit` | Windows runs one test (TEST-002) |
| `tests/e2e/startup-journeys.spec.ts:74` | No earlier stable release | The update check is left out with a log line |

### 4.4 Flakiness and hygiene scan

| Pattern | Root unit and window tests | End-to-end and browser | Android and packages |
| --- | --- | --- | --- |
| `waitForTimeout` | – | 6 places: `tests/e2e/fixture-explore-idle-unload.spec.ts:124`, `tests/e2e/fixture-rate-limit.spec.ts:55`, `:86`, `:122`, `tests/browser/feedback-nudge.spec.ts:73` (never runs), `tests/screenshots/readme-screenshots.spec.ts:167` | – |
| Real pauses | 68: 19 of 0 ms, 49 of 5 to 300 ms | 7 | Android 3 helpers used 24 times; `creelbox-mcp` 7 |
| Pause followed by "nothing happened" | 26 (TEST-032) | 3 of 8 seconds each, on purpose | Part of the 24 |
| Checks of measured time | 5 | 0 | 7 |
| Fixed network ports | 0 | Port 5173 for the browser suite, and it takes over a server that is already running (`playwright.browser.config.ts:23`) | 0 |
| Fake clock not restored | 0 | – | 0 |
| `process.platform` changed and not restored | 0 of 12 files | – | 0 |
| Environment changed and not restored | 1 file | 0 | 0 |
| Temporary folders never removed | 25 of 96 files | 10 tests | 0 found |
| State shared between tests | about 56 window test files reset it only in part | System clipboard, guarded by a lock | 2 files without clean-up (TEST-034) |
| `.only`, `.todo`, `fixme`, commented-out tests | 0 | 0 | 0 |
| Forced clicks, `networkidle`, soft checks | – | 0 | – |
| Production files that no unit test reaches | 9 in `src/main` (1,199 lines), of which `index.ts` 787, `downloadSmoke.ts` 168, `localClientApprovals.ts` 58 | – | 6 Kotlin files (2,176 lines) |

How often tests really fail at random is `NOT VERIFIED`. The nightly run without repeats and the list of repeated tests would answer it (section 9).

## 5. Detailed Testing & QA Findings (`TEST-001` through `TEST-039`, ordered by severity)

### Severity P1: High

#### TEST-001: Failing Android tests stop neither a merge nor a release

1. **Finding / Testing Weakness.** The Android tests run in their own workflow. Its result is on no list of required checks. The watch over the main branch does not read it, and the release builds and publishes the Android app without running a single Android test.
2. **Evidence.** `VERIFIED` in the repository. `NOT VERIFIED`: the branch-protection setting on GitHub itself. DISC-001 states the missing entry as a fact without a finding; ARCH-013 covers lint and the path filter.
   - `scripts/mainHealth.ts:15` — `export const MAIN_REQUIRED_CHECKS = [` (six entries, none for Android)
   - `dev-docs/ci-cd-strategy.md:48` — ``Required checks: `check`, `FFmpeg remux gate`, `E2E fixtures gate`, `Cold start gate`, `Windows installer gate`, `Dev smoke gate`.``
   - `.github/workflows/main-health.yml:17` — `workflows: [CI, FFmpeg Remux Matrix, E2E Fixtures, E2E Cold Start, Windows Installer, Dev Smoke]`
   - `.github/workflows/release.yml:75` — `run: bun run check` (`package.json:94` shows that this runs the desktop tests only)
   - `.github/workflows/release.yml:278` — `./gradlew assembleRelease --no-daemon` (no test step in this job)
   - `.github/workflows/release.yml:189` — `if: ${{ !cancelled() && (github.event_name == 'workflow_dispatch' || needs.prepare-release.result == 'success') }}` (started by hand, even the desktop checks are skipped)
   - `.github/actions/app-changes/action.yml:76` — `- '!apps/android/**'` (a change to Android alone skips the desktop suites, so all required checks turn green without having looked at it)
3. **Affected suite / layer / platform.** All Android tests: 127 in TypeScript, 87 in Kotlin and 151 in Python. Android.
4. **Risk scenario.** A change breaks the Android queue. The Android check is red, the six required checks are green, and the change is merged. Nothing reports it later. The next release signs and publishes the app.
5. **Technical explanation.** The workflow uses a `paths:` filter, so it does not run for every change. A check that sometimes does not run cannot be made mandatory, because GitHub would wait for it forever; `dev-docs/ci-cd-strategy.md:44` explains this. The other suites solve it with a small gate job that always reports. Android never got one.
6. **Impact.** 365 test cases are advice. Together with PLAT-013 (nothing starts the app) an Android release has no automatic check at all that can stop it.
7. **Severity.** `P1` High.
8. **Recommended improvement.** (a) Before `assembleRelease`, run the three Android suites in `release.yml`, also when it is started by hand. This is the smallest step and protects users at once. (b) Give `android-ci.yml` the pattern of the other suites: always start, decide in a `changes` job, report through an "Android gate". (c) Add the gate to `MAIN_REQUIRED_CHECKS`, the document and `main-health.yml`; `tests/scripts/main-health.test.ts` keeps the three equal. The owner must then add it on GitHub.
9. **Alternatives considered and risks.** Making today's check mandatory without (b) would block every change that does not touch Android. Risk of (a): releases take a few minutes longer.
10. **Objective verification method.** A pull request with one failing Android test cannot be merged. A release started by hand on a branch with a failing Kotlin test uploads no APK.

#### TEST-002: Real downloads are tested end to end on Linux only

1. **Finding / Testing Weakness.** The end-to-end suite is the project's proof that paste, queue, download, pause, resume, cancel and retry work. It runs on Linux. On Windows one test runs (long paths), on macOS none. The release does not run the suite at all.
2. **Evidence.** `VERIFIED` for what runs. Table 8.3 of `06-platform-audit.md` lists the fact; no earlier finding covers it (PLAT-038 is about unit tests).
   - `.github/workflows/e2e-fixtures.yml:107` — `run: bun run test:e2e:fixtures:ci --shard="$SHARD"` (Ubuntu, four parts)
   - `.github/workflows/e2e-fixtures.yml:160` — `run: bun run test:e2e:fixtures:ci --grep "@path-limit"` (Windows)
   - `.github/workflows/e2e-fixtures.yml:125` — `Only that scenario: the shards run the rest.`
   - `dev-docs/fixture-e2e.md:14` — `Fixture Product E2E is the **acceptance owner for real user workflows**`
   - `src/main/services/download/processControl.ts:27` — ``never a bare `proc.kill`: on Windows that`` and `src/main/services/download/processControl.ts:28` — `ends only a PyInstaller yt-dlp's leader while its Python child keeps`
   - Measured: `win32` or `darwin` occurs on 69 lines in 26 files of `src/main`.
3. **Affected suite / layer / platform.** `tests/e2e` (34 files, 128 written cases). Windows and macOS.
4. **Risk scenario.** A change to stopping processes, to renaming finished files or to file locks breaks pause or cancel on Windows. All required checks are green. Windows users get the fault with the release.
5. **Technical explanation.** Outside Linux, automation proves that the app is built, installed, removed and "reaches the main screen". Unit tests on Windows replace the process functions by stand-ins. So no automatic check ever stops a real yt-dlp on Windows and looks at the files afterwards. The required check is called "E2E fixtures gate" and reads as if it covered the product.
6. **Impact.** The systems with the most special cases have the weakest proof. PERF-011 and several PLAT findings are faults of this kind.
7. **Severity.** `P1` High.
8. **Recommended improvement.** Mark 8 to 10 core tests with a tag and run them on Windows for each pull request and on macOS every night. Suggested: from `tests/e2e/fixture-resilience.spec.ts` lines 15, 147, 300 and 326; `tests/e2e/fixture-queue-controls.spec.ts:65`; one playlist test from `tests/e2e/fixture-workflows.spec.ts`; `tests/e2e/profile-embed-subtitles.spec.ts`. Start without blocking for two weeks, then make it part of the gate.
9. **Alternatives considered and risks.** Running the whole suite every night on both systems costs less per change but reports a day later. Windows runners are slower. Three tests need a visible window and skip themselves there.
10. **Objective verification method.** The job runs under the required gate. A small test fails when one of the chosen tests loses its tag. Replacing the process-tree stop by a plain `kill` turns the Windows job red.

#### TEST-003: The Android code that saves the user's file has no test

1. **Finding / Testing Weakness.** Six Kotlin files with 2,176 of 2,742 lines have no test. They hold everything that touches the phone: saving to the chosen folder, permissions, the background service, joining video and sound, the installer, Explore and shared links.
2. **Evidence.** `VERIFIED (measured)`: 79 % of the lines are in files that no test names, apart from one text search. This is a share of lines, not a coverage figure. Untested: `CreelboxEnginePlugin.kt` 1,068 lines, `CreelboxExplorePlugin.kt` 662, `CreelboxDownloadService.kt` 218, `CreelboxInsetsPlugin.kt` 109, `AndroidMediaMuxer.kt` 95, `MainActivity.kt` 24.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:903` — `Log.w(TAG, "SAF write failed for $treeUri, falling back to Downloads/Creelbox", e)`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1005` — `put(MediaStore.Downloads.IS_PENDING, 0)` (without this line the finished file stays invisible)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:418` — `if (failed) session.haltOf(runId)?.let { result.put("code", it.code) }` (keeps "you stopped it" apart from "it failed")
   - `.github/workflows/android-ci.yml:139` — `run: ./gradlew :app:testDebugUnitTest --no-daemon` (the only Kotlin tests that run; none on a phone or emulator)
3. **Affected suite / layer / platform.** `apps/android/android/app/src/test`. Android.
4. **Risk scenario.** Someone changes the order of the last steps of a download or drops the line that makes the file visible. All 87 Kotlin tests stay green. Users see "Done" and find no file.
5. **Technical explanation.** The small helper classes were separated well and are tested strongly. The long functions that join them were not. Many known faults lie in exactly this code: PLAT-003, PLAT-032 to PLAT-036, PERF-027, SEC-010, SEC-011, FUNC-059 and MOD-020.
6. **Impact.** The step that gives the user the file is the least protected one of the Android app.
7. **Severity.** `P1` High.
8. **Recommended improvement.** (a) Take two plain classes out of the plugin: one that builds the result and keeps the order of the last steps, and one that saves a file through a small `Destination` interface. Test both with the existing setup, including a folder that is gone, a full disk and a break in the middle. (b) One emulator job on Android 8, Android 10 and the current version: save to Downloads, save to a chosen folder, join a two-second H.264 and AAC pair, receive a shared link. Run it nightly and before each release, together with the start test of PLAT-013.
9. **Alternatives considered and risks.** Robolectric is cheaper than an emulator, but it imitates exactly the parts in question. Risk: emulator jobs are slow and sometimes fail for no reason; let them report first and block later.
10. **Objective verification method.** Removing line 1005, removing line 418, or swapping the stored result and the clean-up each turns a test red.

#### TEST-004: The Android engine is never tested with a real yt-dlp

1. **Finding / Testing Weakness.** All 85 engine tests replace yt-dlp by a stand-in that accepts every option and understands neither format choices nor file-name patterns. Nothing in CI proves that a download request of the Android app is valid.
2. **Evidence.** `VERIFIED` in the code.
   - `.github/workflows/android-ci.yml:49` — `# Offline: the suite fakes yt-dlp, so there is nothing to install.`
   - `apps/android/tests/engine/test_creelbox_engine.py:186` — `fake = types.ModuleType("yt_dlp")`
   - `apps/android/tests/engine/test_creelbox_engine.py:92` — `self.params = params` (any name, any value)
   - `apps/android/tests/engine/test_creelbox_engine.py:161` — `wanted = re.search(r'format_id="([^"]+)"', str(self.params.get("format")))` (searched for one pattern, never read as yt-dlp would)
   - `apps/android/android/app/src/main/python/creelbox_engine.py:457` — `"yes_playlist": want_playlist,` (yt-dlp has no such option, MOD-014; no test noticed)
3. **Affected suite / layer / platform.** `apps/android/tests/engine`. Android.
4. **Risk scenario.** A bracket is missing in a format choice, or a newer yt-dlp renames an option. All 151 Python tests pass. Every download fails on every phone.
5. **Technical explanation.** A stand-in is right for the order of steps, and these tests are good at that. It cannot check the language spoken to yt-dlp. The app can also load a newer yt-dlp while it is in use, so the partner can change without a new app version. The desktop already solves this: `scripts/check-selection-parity.ts` runs the real yt-dlp on stored examples, without any website.
6. **Impact.** With PLAT-013 and TEST-001, no automatic step anywhere shows that Android can download one video.
7. **Severity.** `P1` High.
8. **Recommended improvement.** Repeat the desktop method with Android's own version. Check that every option name exists in yt-dlp, every format choice the app can build is read without error and picks the expected format from stored lists, every file-name pattern gives the expected name, and every fallback client exists. Keep the fast stand-in for the order of steps.
9. **Alternatives considered and risks.** A download test against a real site is not repeatable. Risk: CI must load yt-dlp once; fix version and checksum, as the bridge already does.
10. **Objective verification method.** The new check fails on today's code because of `yes_playlist`, and again when a bracket is removed from a format choice.

### Severity P2: Medium

#### TEST-005: No test lets the queue file fail to save or load

1. **Finding / Testing Weakness.** The queue service has a path for a failed save and one for a failed load. No test reaches either. Twenty-four test files give the queue service a home-made store whose `save` always succeeds.
2. **Evidence.** `VERIFIED (measured)`: a search for a rejecting `save` or a failing `load` in all test folders finds only the store of the control clients, not the queue.
   - `src/main/services/QueueService.ts:782` — `logger.error('Queue persist failed', {error: err instanceof Error ? err.message : String(err)})`
   - `src/main/services/QueueService.ts:161` — `logger.error('Queue load failed — starting empty', {error: result.error.message})`
   - `src/main/stores/QueueStore.ts:180` — ``throw new Error(`QueueStore.save: invalid queue payload``
   - `tests/unit/queue-service-exit.test.ts:22` — `const store = {load: vi.fn().mockResolvedValue(ok({items, schedulerPaused})), save} as unknown as QueueStore`
   - Counter-example that shows the pattern exists: `tests/unit/quit-gate.test.ts:160` — `it('still quits when saving the queue fails', async () => {`
3. **Affected suite / layer / platform.** All `queue-service-*.test.ts`, `tests/integration/queue-pause-resume.test.ts`. Desktop.
4. **Risk scenario.** A save is refused, by the schema (ARCH-001) or by Windows because another program holds the file (PERF-011). The app only writes a log line. The user restarts and finds an old queue. Both faults were found by reading, not by a test.
5. **Technical explanation.** The fake answers every `save` with success and accepts any row. The real store validates the whole list and throws. The two therefore differ exactly where the risk is. The service with the real store runs in four test files only.
6. **Impact.** Silent loss of the user's download list is the worst failure of the queue, and it is not covered from either side.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** One shared fake in `tests/helpers/` that uses the real preparation and the real schema in memory and can be told to fail. Then add: a save that fails once and works the next time, a save refused by the schema, a load that fails, and a load that drops rows. State what the user should see in each case.
9. **Alternatives considered and risks.** Using the real store with a temporary folder everywhere is closer to reality, but adds file work to 24 files. The in-memory version with the real schema catches the same class of faults. Risk: some existing tests may turn out to use rows the real store refuses; each of these is a finding, not a nuisance.
10. **Objective verification method.** Undo the fix for ARCH-001 on a branch: at least one test must fail. `grep "as unknown as QueueStore" tests` returns nothing.

#### TEST-006: No test ends the app the hard way

1. **Finding / Testing Weakness.** A download manager must survive a crash, a power cut and "End task". No test at any level does this. All restarts in the tests are polite, and the one test that comes close checks too little.
2. **Evidence.** `VERIFIED`: a search for killing or crashing in `tests/e2e`, `tests/integration` and `scripts/startup` finds only the time limit of a helper program.
   - `tests/e2e/fixtureProductE2E.ts:237` — `if (app) await quitApp(app)` (every restart uses this)
   - `tests/integration/queue-lifecycle.test.ts:155` — `it('add 4 → quit without pausing → reload demotes running → auto-spawns the head', async () => {` (really a crash: the first queue is simply dropped)
   - `tests/integration/queue-lifecycle.test.ts:168` — `await vi.waitFor(() => expect(second.ds.start).toHaveBeenCalledOnce())` (does not ask whether the partial file is reused)
   - `tests/integration/queue-lifecycle.test.ts:112` — `expect(second.ds.start.mock.calls[0]?.[0]).toMatchObject({tempDir: '/tmp/.creelbox-temp/keep-me'})` (the paused case does ask)
   - `docs/adr/0001-two-state-pause-and-partial-file-resume.md:3` — `A paused or interrupted job must be able to continue rather than restart, even`
3. **Affected suite / layer / platform.** `tests/integration`, `tests/e2e`. All systems.
4. **Risk scenario.** The computer loses power at 90 %. The download starts again from zero (PERF-001), or FFmpeg keeps running without the app (PLAT-015). Both faults exist and no test showed them.
5. **Technical explanation.** A polite quit pauses the running jobs and saves the queue before the end. A crash does neither. The two paths share little code.
6. **Impact.** The promise of ADR 0001 is unprotected for its hardest case.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** (a) Rename the integration test and also expect the folder; it will fail until PERF-001 is fixed, so land both together. (b) One end-to-end test on Linux: hold a download, kill the main process, start again. Expect all rows, no left-over yt-dlp or FFmpeg, and a request that continues in the middle (TEST-007). (c) A second one that kills only the window.
9. **Alternatives considered and risks.** Testing only the queue file is faster but does not show left-over processes. Risk: a left-over process can disturb later tests; end the whole process group in the clean-up.
10. **Objective verification method.** Both tests exist. Taking back the fix for PERF-001 makes them fail.

#### TEST-007: The tests cannot tell "continued" from "downloaded again"

1. **Finding / Testing Weakness.** Two end-to-end tests promise that a download continues after a restart. They check only that one finished file exists. A download that starts again from zero passes both.
2. **Evidence.** `VERIFIED` in the code.
   - `tests/e2e/fixture-resilience.spec.ts:300` — `test('Electron paused active fixture download resumes after app relaunch', async () => {`
   - `tests/e2e/fixture-resilience.spec.ts:318` — `files.expectMp4Count(1)`
   - `tests/e2e/fixture-queue-controls.spec.ts:88` — `files.expectMp4Count(FIXTURE_PLAYLIST_VIDEO_IDS.length)`
   - `tests/e2e/fixtureHarness.ts:334` — `res.writeHead(206, headers)` (the test server can continue in the middle)
   - `tests/e2e/fixtureHarness.ts:534` — `record({kind: 'media', videoId, formatId, method, status: 200, at: Date.now()})` (but always writes down 200, without the position)
3. **Affected suite / layer / platform.** `tests/e2e`. Linux in CI.
4. **Risk scenario.** The folder of the partial file is lost on the way (as in PERF-001 and FUNC-001). Large downloads begin again after every pause. The tests named "resumes" stay green.
5. **Technical explanation.** The server already sends all but the last 4 KB before it holds a download, so a real partial file is there. Only the proof is missing. One neighbouring test shows the right way: `tests/e2e/fixture-resilience.spec.ts:147` counts requests and proves that a finished half is not fetched again.
6. **Impact.** The feature users notice most, resuming, has a green test without proof.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Record the real status and the start position of each request. In both tests, and in the pause and resume part of the test at line 15, expect a position above zero.
9. **Alternatives considered and risks.** Comparing file times is less exact. Risk: yt-dlp may restart some kinds of files for good reasons; ask only for this simple file.
10. **Objective verification method.** Removing the hand-over of `tempDir` turns both tests red.

#### TEST-008: The "integration" tests of the download service run a simulation that is built into the app

1. **Finding / Testing Weakness.** All tests in `download-service.test.ts` and `queue-pause-resume.test.ts` start the service with `mockMode = true`. In that mode the service replaces the whole download with a timer. These 18 of the 25 integration tests never run the code that downloads.
2. **Evidence.** `VERIFIED` in the code.
   - `tests/integration/download-service.test.ts:21` — `const service = new DownloadService(ytDlp, recentJobsStore as never, true, 4)`
   - `tests/integration/download-service.test.ts:56` — `describe('DownloadService (mock mode)', () => {`
   - `tests/integration/queue-pause-resume.test.ts:39` — `const downloads = new DownloadService(ytDlp, recentJobsStore as never, true)`
   - `src/main/services/DownloadService.ts:279` — `if (this.mockMode) {`
   - `src/main/services/DownloadService.ts:432` — `this.pausedJobs.set(active.job.id, {job: active.job, input: withoutReservation(active.input)})`
3. **Affected suite / layer / platform.** `tests/integration`. Desktop.
4. **Risk scenario.** A change breaks pausing while FFmpeg joins the file. The integration tests stay green, because in their world there is no FFmpeg and no partial file.
5. **Technical explanation.** The simulated pause differs from the real one in two ways. It parks the job at once, while the real one waits until the process has ended. And it stores no temporary folder, so "resume continues the partial file" is not what is tested. The remaining 7 integration tests use the real queue file with a fake download service. No integration test joins the real queue, the real store and the real download service, and none starts a process. `explore-signed-in-spawn-control.test.ts` and `queue-service-auth.test.ts` come closest: real queue and real service with a stubbed process, but only for signed-in jobs.
6. **Impact.** The middle layer of the pyramid is thin (3 files, 25 tests) and mostly tests a stand-in. Everything between a single unit and a full Electron run rests on the slow end-to-end tests.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Replace the simulation by a small fake `yt-dlp` program, started as a real child process, that prints recorded progress lines and writes a partial file. Run queue, store and download service together over it: start, pause, resume, cancel, failure, retry, and restart in the middle. Then remove `mockMode` from production code; this also removes one of the switches of SEC-012.
9. **Alternatives considered and risks.** Moving these cases to end-to-end tests costs a full app start per case. Risk: a real child process needs care on Windows; `packages/yt-dlp-bridge/tests` already start small scripts through Node.
10. **Objective verification method.** `grep mockMode src` returns nothing, and the new tests fail when `stopActiveProcesses` is made a no-op.

#### TEST-009: The download service is faked 24 times by hand, each copy without type checks

1. **Finding / Testing Weakness.** Twenty-four test files contain their own class `FakeDownloadService`. It is forced into the real type with `as unknown as DownloadService`, 66 times in 26 files. No shared version exists and nothing compares a fake with the real service.
2. **Evidence.** `VERIFIED (measured)`: 24 class definitions, 66 casts to `DownloadService`, 29 to `QueueStore`; 242 double casts in all test files.
   - `tests/integration/queue-lifecycle.test.ts:30` — `class FakeDownloadService extends EventEmitter {`
   - `tests/integration/queue-lifecycle.test.ts:31` — `start = vi.fn()`
   - `tests/integration/queue-lifecycle.test.ts:66` — `await qs.init()`
   - `tests/unit/queue-service-exit.test.ts:15` — `pause = vi.fn((jobId: string) => Promise.resolve(ok({paused: true`
   - `vite.config.ts:340` — `'anti-slop/no-chained-type-assertions': 'off'` (the lint rule against double casts is an error in the app, line 199, and switched off for tests)
3. **Affected suite / layer / platform.** All tests of the queue, the intake and the control service. Desktop.
4. **Risk scenario.** `pause()` changes: it answers before the job has stopped, or it no longer returns the folder. The compiler checks the app but not the 24 copies. The tests stay green and the queue loses the partial file.
5. **Technical explanation.** `vi.fn()` without a type accepts and returns anything, and the double cast switches off the rest. The copies already differ: some return a folder for `pause`, some return nothing, most return nothing for `resume`. Real order matters here: the real service reports a job as parked only after its process has ended.
6. **Impact.** The largest group of queue tests proves that the queue works with a service that does not exist.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** One typed `makeFakeDownloadService()` in `tests/helpers/`, built with `satisfies Pick<DownloadService, …>`, as `tests/helpers/controlServiceHarness.ts` already does for the control queue. Add one contract test that runs the same steps (start, pause, resume, cancel, and cancel during start) against the fake and the real service with a stubbed process.
9. **Alternatives considered and risks.** Leaving the copies and adding only the contract test does not help, because each copy would need it. Risk: a large mechanical change; do it file by file.
10. **Objective verification method.** The number of `class FakeDownloadService` is 1 or 0, the casts to `DownloadService` are gone, and the contract test runs both versions.

#### TEST-010: Half of the IPC handlers have no test, and no test sends a refused caller through one

1. **Finding / Testing Weakness.** Of 78 IPC channels with a handler in the main process, 39 are named in no test that runs the handler. The check that refuses foreign callers is tested only as a separate function, never through a handler.
2. **Evidence.** `VERIFIED (measured)`: a script compared every key of `IPC_CHANNELS` with the handler registrations and with all files under `tests/unit`, `tests/main`, `tests/integration`, `tests/renderer` and `tests/shared`. The list of the 39 channels is in section 6.3.
   - `src/main/ipc/utils.ts:33` — `if (!event || typeof event !== 'object' || !('sender' in event)) return true`
   - `src/main/ipc/utils.ts:46` — `return toIpcFailure('Untrusted IPC sender')` (the text `Untrusted IPC` occurs in no test)
   - `tests/unit/ipc-handlers.test.ts:191` — `await handler(null, {common: {concurrentProbes: 3}})`
   - `tests/unit/security-hardening.test.ts:45` — `it('rejects IPC senders that are not mainFrame or originate outside app UI origins', () => {`
3. **Affected suite / layer / platform.** `tests/unit/ipc-handlers.test.ts` and its neighbours. Desktop, all systems.
4. **Risk scenario.** Someone registers a new handler with plain `ipcMain.handle`, or swaps the item id and the lane in `queue:cmd:setLane`. All unit tests stay green. Three updater handlers already skip the check today (SEC-004).
5. **Technical explanation.** The handler tests pass `null` as the event. The first line of the check accepts a call without a sender, so every handler test takes the exception and none takes the real path. Queue pause, resume, cancel, retry, remove, lane and log, folder and file dialogs, window buttons and the playlist folder scan have no handler test at all. End-to-end tests press some of these buttons, but they cannot send a foreign caller.
6. **Impact.** The boundary between the window and the main process is the most important security line of the desktop app, and its wiring is not protected against regressions.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** (a) A table test over all registered channels: call each handler with a foreign sender and expect a refusal, and with an invalid payload and expect a refusal. (b) A static rule: `ipcMain.handle` and `ipcMain.on` may appear only in `src/main/ipc/utils.ts` and in a short, named list of exceptions. (c) Give the tests a helper `trustedEvent()` and remove the "no sender" exception from production code together with SEC-004.
9. **Alternatives considered and risks.** One test file per handler is more work and misses new channels. Risk of (c): about 40 existing calls pass `null` and must change; that is mechanical.
10. **Objective verification method.** The table test fails when a new channel is registered without the wrapper. A script like the one used here reports 0 channels without a test.

#### TEST-011: The locked-down window settings are checked for Explore only; for two other windows the test stand-in hides them

1. **Finding / Testing Weakness.** No test checks the protection settings of the main window or of the hidden YouTube window: sandbox, context isolation, no Node, blocked pop-ups, blocked navigation, refused permissions, blocked downloads. For the hidden window the production code was even loosened so that the stand-in works.
2. **Evidence.** `VERIFIED (measured)`: `contextIsolation` occurs in two test files, both for Explore.
   - `tests/unit/explore-view-host.test.ts:36` — `expect(view.options.webPreferences).toEqual({session: h.session.getSession(), sandbox: true, contextIsolation: true, nodeIntegration: false`
   - `src/main/index.ts:255` — `webPreferences: {preload: preloadPath, contextIsolation: true, nodeIntegration: false,`
   - `src/main/index.ts:266` — `mainWindow.webContents.on('will-navigate', event => {`
   - `src/main/token/providers/HiddenWindowTokenProvider.ts:61` — `partition.setPermissionRequestHandler?.((_webContents, _permission, callback) => callback(false))`
   - `src/main/token/providers/HiddenWindowTokenProvider.ts:71` — `this.hiddenWindow.webContents.setWindowOpenHandler?.(() => ({action: 'deny'}))`
   - `tests/unit/hidden-window-token-provider.test.ts:100` — `session: {fromPartition: () => partitionSession},` (the stand-in has none of the four functions)
3. **Affected suite / layer / platform.** `hidden-window-token-provider.test.ts`, `main-window-startup.test.ts`. Desktop.
4. **Risk scenario.** A refactoring drops `sandbox: true` or the navigation block of the hidden window, which loads a page from the internet. Every test stays green.
5. **Technical explanation.** In Electron these four functions always exist, so the `?.` in production serves only the stand-in. If a future Electron renames one, the code would skip the protection silently instead of failing. The stand-in receives the window options but the test never looks at them. The main window is created inside `src/main/index.ts`, which no unit test can run (see TEST-013).
6. **Impact.** These settings are the second line of defence for every web page the app loads. A regression would not be noticed.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Move the options of all windows into one small module and assert them exactly, as the Explore test does. Remove the `?.` and give the stand-in the four functions. Assert that a pop-up is denied, a foreign navigation is stopped and a permission is refused.
9. **Alternatives considered and risks.** A check in the running app proves more, but needs an end-to-end run; one such check for the main window (no `require` in the page) is a useful addition. Risk: none for users.
10. **Objective verification method.** Remove `sandbox: true` or one handler on a branch: a unit test fails for each of the three windows.

#### TEST-012: Upgrades are tested with one old file and an empty profile

1. **Finding / Testing Weakness.** Reading old data is tested with one real file, a queue from version 0.7.2. For settings, saved playlists, recent jobs and site sign-ins all "old" data is written by hand inside the tests. The one check that starts the new app on a profile of the old release uses a profile nobody ever used, and runs only after the release tag is pushed.
2. **Evidence.** `VERIFIED (measured)`: `tests/fixtures/queue/` holds one file, and no other fixture folder holds app data.
   - `tests/unit/queue-store.test.ts:325` — `await fs.copyFile(path.join(import.meta.dirname, '../fixtures/queue/queue-0.7.2.json'), path.join(dir, 'queue.json'))`
   - `tests/unit/settings-store.test.ts:359` — `it('migrates legacy flat shape to nested on first read', async () => {`
   - `tests/unit/settings-store.test.ts:697` — `it('keeps the saved profile order across a restart', async () => {` (the neighbouring field `pinned` has no such test and is lost, FUNC-020)
   - 38 of the 68 general settings are named in none of the five settings-store tests.
   - `scripts/startup/journeys.ts:83` — `profile: {kind: 'inherited'}, env: {}, expect: 'main-screen', logPolicy: WITH_UPDATER_META_404, tiers: ['release']}`
   - `scripts/startup/fetchPreviousRelease.ts:159` — `const observed = await awaitWarmupSettled(page, PROFILE_WRITE_TIMEOUT_MS)` (the old release is only started and closed: no queue row, no own profile, no changed setting)
3. **Affected suite / layer / platform.** `tests/unit/settings-store.test.ts` and the other stores. Desktop; Android has the same gap for its stored rows (ARCH-015).
4. **Risk scenario.** A field is renamed or rebuilt by hand and left out. Users lose that setting with the next update, and the tests know nothing of the field.
5. **Technical explanation.** Hand-written examples hold the shapes the author remembered. The settings test compares schema and type completely (`tests/unit/settings-store.test.ts:15`), but no test writes a full settings object, starts again and compares the whole.
6. **Impact.** Lost settings after an update, for every user at once. The queue is well protected; the rest less.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** One round-trip test: fill every field with a value that is not the default, save, open again, compare everything. Add one complete set of data files per published version to `tests/fixtures/`, written by that version, and open all of them in one table test. Fill the profile of the release check from the same files, and run it for each pull request too.
9. **Alternatives considered and risks.** Generating random settings from the schema finds more but is harder to read. Risk: the files must hold no private data; create them with a fresh profile.
10. **Objective verification method.** The round-trip test fails today because of `pinned`. Each release adds one folder, and the release checklist names it.

#### TEST-013: The start of the app (787 lines) is tested by searching its source text

1. **Finding / Testing Weakness.** `src/main/index.ts` connects everything: window, services, IPC, second start, quitting, crash handling. No unit test can run it. The one test named after it reads the file as text and looks for certain words.
2. **Evidence.** `VERIFIED (measured)`: 787 lines, the largest production file that no unit test reaches.
   - `tests/unit/main-window-startup.test.ts:6` — `const mainSource = readFileSync(path.resolve('src/main/index.ts'), 'utf8')`
   - `tests/unit/main-window-startup.test.ts:11` — `expect(mainSource).toContain('backgroundColor,')`
   - `tests/unit/main-window-startup.test.ts:12` — `expect(mainSource).not.toContain('show: false')`
   - `src/main/index.ts:254` — `show: !headless,`
   - `src/main/index.ts:745` — `app.on('render-process-gone', (_event, webContents, details) => {`
3. **Affected suite / layer / platform.** `tests/unit`. Desktop.
4. **Risk scenario.** The window is created hidden through a variable (`show: visible`). The text test stays green and users see no window. Or the order of "load the queue" and "register the handlers" changes, and the first snapshot is empty.
5. **Technical explanation.** A text search passes for code that is never reached and fails for a harmless renaming. End-to-end tests run this file, but mostly on Linux (see section 3.4), and none of them lets the window's process crash.
6. **Impact.** Faults in the wiring are found late: at the earliest in the end-to-end run, for Windows and macOS only at night or before a release.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Continue what the project already does with `quitGate.ts`, `windowLifecycle.ts` and `warmupReporting.ts`: move window creation, the crash handlers and the start order into functions with passed-in dependencies, each with a real test. Then delete the text test.
9. **Alternatives considered and risks.** Loading `index.ts` with a complete Electron stand-in is possible but breaks with every new import. Risk: moving start code can change the order; do one block per change with the end-to-end tests as a net.
10. **Objective verification method.** `index.ts` holds only calls. The window test fails when the window is created with `show: false`, however that is written.

#### TEST-014: The start check still forgives two errors that were allowed only until the first release

1. **Finding / Testing Weakness.** The start check reads the app's log and fails on unexpected errors. Two errors were excused "until the first release". Version 1.0.0 is tagged and the excuses are still there, for every start check and with a test that demands them.
2. **Evidence.** `VERIFIED` in the code. The tag `v1.0.0` exists in this repository.
   - `scripts/startup/journeys.ts:54` — `TEMPORARY, AND TIED TO THIS FORK'S AGE — delete both patterns and`
   - `scripts/startup/journeys.ts:73` — `const FORK_HAS_NO_RELEASES_YET = /No published versions on GitHub/i`
   - `scripts/startup/journeys.ts:74` — `const FORK_RUNTIME_INDEX_NOT_PUBLISHED_YET = /Remote runtime binary index unavailable/i`
   - `tests/unit/startup-journeys.test.ts:85` — `it('waives the updater finding no releases at all — this fork has published none yet', () => {`
3. **Affected suite / layer / platform.** Cold start (required), nightly start checks, release check. All desktop systems.
4. **Risk scenario.** After a release the app finds no update, or it silently uses the built-in tool list because the online list cannot be read (SEC-002). The check that exists for exactly this passes.
5. **Technical explanation.** The excuse has no end date in code, only in a comment. Nothing reminds anyone.
6. **Impact.** Installed copies could stop receiving updates or a new yt-dlp, and no check would say so.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Remove the first excuse and its test now. Tie the second to a condition: a test that fails once a release tag exists and the online list is still excused. Plan SEC-002 first, because this check will then be red until the list is published.
9. **Alternatives considered and risks.** Keeping the excuse but printing a warning is ignored quickly. Risk: the check turns red. That is the truth, but it needs a decision about SEC-002.
10. **Objective verification method.** `tests/unit/startup-journeys.test.ts` expects both lines to be violations.

#### TEST-015: The start check reads the log before the interesting lines are written

1. **Finding / Testing Weakness.** The check reads the log as soon as the main screen appears and closes the app afterwards. The update check starts five seconds later, and the YouTube token step runs on in the background. Errors in either, and all errors while quitting, are usually not seen.
2. **Evidence.** `VERIFIED` in the code; `LIKELY` for the race, because no log was examined.
   - `scripts/startup/runJourney.ts:70` — `const logText = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : ''`
   - `scripts/startup/runJourney.ts:78` — `if (app) await app.close()`
   - `src/main/ipc/registerUpdaterHandlers.ts:27` — `const FIRST_CHECK_DELAY_MS = 5_000`
   - `src/main/services/WarmupService.ts:195` — `// Deliberately not awaited. A missing token is already soft`
3. **Affected suite / layer / platform.** `scripts/startup`, `tests/e2e/startup-journeys.spec.ts`. All desktop systems.
4. **Risk scenario.** The app logs an error on every quit, or the updater is broken. A quick second start passes. In the slow first start, the result depends on whether YouTube answers before or after the log is read, so a required check fails now and then without a fault in the change.
5. **Technical explanation.** One moment is used for two questions: "is the window ready?" and "is the start finished?".
6. **Impact.** A blind spot in a required check, and a possible source of random failures.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Wait, with a limit, for the token step and the first update result. Close the app. Then read the log. Report failures of the live site in their own category that does not block.
9. **Alternatives considered and risks.** A fixed wait of ten seconds is simpler but only moves the problem. Risk: each start check takes some seconds longer.
10. **Objective verification method.** The stored log of every start check contains the result of the update check and the lines of quitting.

#### TEST-016: Tests for "reaches the main screen" pass while the start screen still covers it

1. **Finding / Testing Weakness.** After damaging the settings or queue file, two tests check that the link field "is visible". The field is already there behind the start screen, so an app that is stuck on that screen passes.
2. **Evidence.** `VERIFIED` in the code.
   - `tests/e2e/startup-resilience.spec.ts:24` — `test('corrupted settings.json → app still reaches shell', async () => {`
   - `tests/e2e/startup-resilience.spec.ts:33` — `await expect(page.locator('[data-testid="profiles-main-input"]')).toBeVisible()`
   - `tests/e2e/fixtureWorkflow.ts:94` — `// The home renders under the startup splash before the saved settings reach`
   - The third test in the same file does it right: `tests/e2e/startup-resilience.spec.ts:87` — `await waitForStartupSplashToLeave(page, 30_000)`
   - `tests/e2e/smoke.spec.ts:69` — `await input.fill('https://www.youtube.com/watch?v=test')` (filling does not notice a covered field)
3. **Affected suite / layer / platform.** `startup-resilience.spec.ts`, `smoke.spec.ts`. Linux in CI.
4. **Risk scenario.** A damaged settings file leaves the app on the repair screen for ever. Both tests stay green. The start check that would notice (`corrupt-profile`) runs only at night and blocks nothing.
5. **Technical explanation.** "Visible" in Playwright means drawn and not hidden. It does not mean "nothing is in front of it". A click would test that. `smoke.spec.ts` also passes no yt-dlp path, so its seven starts probably download one, which its neighbour avoids on purpose (`LIKELY`).
6. **Impact.** The test for the most important recovery case proves little.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Use the existing helper `waitForStartupSplashToLeave` in all shell tests. Click the field before typing. Pass the yt-dlp path in `smoke.spec.ts`. Run `corrupt-profile` for each pull request. Remove the profile folders after the test.
9. **Alternatives considered and risks.** None needed; the helper exists.
10. **Objective verification method.** With the start screen forced to stay, both tests fail.

#### TEST-017: The end-to-end tests know one kind of video and other retry rules than users get

1. **Finding / Testing Weakness.** Every test video is a small file fetched in one piece, one or eight seconds long. Videos delivered in many small parts, live streams and large files never occur. The tests also replace the retry and time-out rules of the app.
2. **Evidence.** `VERIFIED`: `m3u8`, `dash` and `fragment` do not occur in `tests/e2e` or `tests/integration`.
   - `tests/e2e/yt-dlp-plugins/yt_dlp_plugins/extractor/creelbox_fixture.py:124` — `'protocol': 'http',`
   - `src/main/e2eHarness.ts:180` — `downloadRetryPolicy: {retries: 1, fragmentRetries: 1, retrySleep: 'fragment:0', socketTimeout: 5},`
   - `tests/e2e/fixtureHarness.ts:857` — `settings.common.embedChapters = false` (default tags are switched off as well)
3. **Affected suite / layer / platform.** `tests/e2e`. Desktop.
4. **Risk scenario.** Most of YouTube and nearly all live streams arrive in parts. One part fails or never answers. The faults of this kind found earlier (PERF-005, PERF-006) could not have appeared in these tests.
5. **Technical explanation.** The short retry rules keep the tests fast, which is sensible. But then no test starts a real yt-dlp with the options users get.
6. **Impact.** The most common way of downloading has no end-to-end proof.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Add one video in parts to the local server: a list and six segments, one that fails once and one that stays silent. Add one test that uses the app's own retry rules. Add one test with SponsorBlock on (FUNC-003), with the answer coming from the local server.
9. **Alternatives considered and risks.** Tests against real sites are not repeatable. Risk: the silent part makes the test slow; use a short but real time limit.
10. **Objective verification method.** The server's list of requests shows the parts, and one test expects the retry options of the app in yt-dlp's arguments.

#### TEST-018: The tests use any yt-dlp they find, not the version the app installs

1. **Finding / Testing Weakness.** The suite takes yt-dlp from an environment variable, from the search path, from an installed Creelbox, or else the newest release from the internet. It never asks for the version the app ships.
2. **Evidence.** `VERIFIED` in the code. MOD-004 lists four places with a fixed version; this is a fifth place without one.
   - `tests/e2e/fixtureHarness.ts:756` — `const candidates = [...envCandidates, ...(pathFromPath ? [pathFromPath] : []), ...appCacheCandidates()]`
   - `tests/e2e/fixtureHarness.ts:691` — `const baseUrl = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download'`
   - `src/main/services/binary/BundledRuntimeBinaryIndex.ts:4` — `const YT_DLP_VERSION = '2026.12.06'`
3. **Affected suite / layer / platform.** `tests/e2e`, on CI and on developer computers.
4. **Risk scenario.** yt-dlp publishes a new version in the morning, and a required check fails for a change that has nothing to do with it. Or the new version hides a fault that users of the built-in version still have.
5. **Technical explanation.** CI sets none of the variables, so it always takes the newest version. On a developer's computer the result depends on what is installed, and the output does not name it.
6. **Impact.** Results cannot be repeated, and the tested engine is not the shipped one.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Take the version and its checksum from the shared place proposed in MOD-004. Print path and version at the start. Run the newest version in a separate nightly job that only reports.
9. **Alternatives considered and risks.** Staying with the newest version finds changes early, but belongs in that nightly job. Risk: the fixed version must be raised regularly.
10. **Objective verification method.** The log of a pull request names the version, and a test compares it with `YT_DLP_VERSION`.

#### TEST-019: On Windows, CI leaves out the package tests and the logic of finding tools

1. **Finding / Testing Weakness.** The tests of the four workspace packages run on Linux only. On Windows, 95 root tests are skipped as well, among them all tests for several calls at once and for remembering the result when the app looks for yt-dlp and FFmpeg.
2. **Evidence.** `VERIFIED (measured)`: the package tests are part of `packages:check`, which only the Linux job `gates` runs. The Windows job runs the root tests alone.
   - `.github/workflows/ci.yml:91` — `runs-on: windows-latest`
   - `.github/workflows/ci.yml:114` — `run: bun run test --shard=${{ matrix.shard }}`
   - `.github/workflows/ci.yml:87` — `the gate (formatting, tooling parity, i18n catalogs, package packing) is` and `.github/workflows/ci.yml:88` — `platform-independent and already covered above.` (true for formatting, not for packages that open Windows pipes and end Windows processes)
   - `package.json:92` — `"packages:check": "bun run errors:check && bun run bridge:check && bun run control:check && bun run mcp:check`
   - `tests/unit/binary-manager-inflight.test.ts:77` — `describe.skipIf(process.platform === 'win32')('BinaryManager concurrent resolution', () => {` (9 tests)
   - `tests/unit/binary-manager-probe-memo.test.ts:46` — `describe.skipIf(process.platform === 'win32')('BinaryManager probe memo wiring', () => {` (7 tests)
   - `tests/unit/binary-probe-environment-fatal.test.ts:70` — `describe.skipIf(process.platform === 'win32')('probeBinary failure classification', () => {` (6 tests)
   - `packages/yt-dlp-bridge/src/filesystem.ts:37` — `const VARIABLE = process.platform === 'win32' ?` (a rule only for Windows; its cases, `packages/yt-dlp-bridge/tests/output-target.test.ts:179`, are left out silently on Linux)
   - `packages/yt-dlp-bridge/tests/process-tree-kill.test.ts:69` — `expect(spawn).toHaveBeenCalledWith('taskkill', ['/pid', '4242', '/T', '/F'], {windowsHide: true})` (stopping a process on Windows is checked as a call, never with a real process)
3. **Affected suite / layer / platform.** `packages/*`, `tests/unit/binary-*.test.ts`. Windows.
4. **Risk scenario.** The bridge builds a command line that is wrong only on Windows, or the agent client cannot open the Windows pipe. Pull requests stay green.
5. **Technical explanation.** The skipped root tests use small shell scripts as stand-in programs, and Windows cannot start those. The rules they test are the same on every system, so most of this is a gap in the test, not in the product. The local run of DISC-001 passed the package tests on Windows, so switching them on should cost little.
6. **Impact.** Windows has the most special cases in the code (31 lines in `src/main` compare the system with `win32`), and the least testing of the parts that start programs.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Add the four package test runs to the Windows job. Add one Windows test that starts a real child with a grandchild, stops it the way the app does, and expects both to be gone. Replace the shell scripts by one small Node script that is started through `process.execPath`, as `packages/yt-dlp-bridge/tests` does, and remove the skips from the 22 tests that are only skipped for this reason.
9. **Alternatives considered and risks.** Compiling a tiny `.exe` for the tests is closer to reality but adds a build step. Risk: `BinaryManager` takes a path without arguments, so the tests need a way to pass the script; a `.cmd` file will not start without a shell.
10. **Objective verification method.** The Windows job lists the package tests. The number of skipped root tests on Windows falls from 95 to about 73.

#### TEST-020: The preview's stand-in follows other queue rules than the app, and a browser test approves them

1. **Finding / Testing Weakness.** The browser suite and the design preview run on a stand-in for the main process. Seven queue commands behave differently there (section 7.2). One of the differences hides the data loss of UIUX-006.
2. **Evidence.** `VERIFIED` in the code.
   - "Clear completed" removes finished rows only: `src/renderer/src/browserMock.ts:574` — `if (item.status === QUEUE_STATUS.done) removeQueueItem(item.id)`. The app also removes failed and cancelled rows: `src/main/services/QueueService.ts:485` — `i.status === QUEUE_STATUS.done || i.status === QUEUE_STATUS.cancelled || i.status === QUEUE_STATUS.error`
   - "Cancel all" turns finished rows into cancelled ones: `src/renderer/src/browserMock.ts:559` — `const targets = itemId === null ? [...queueItems]`. The app leaves them alone (`src/main/services/QueueService.ts:395`).
   - "Retry" does nothing and reports success: `src/renderer/src/browserMock.ts:571` — `retry: () => Promise.resolve({ok: true, data: undefined} as const),`
   - "Start", "Remove" and "Set lane" accept rows the app refuses, and "Replace a waiting row" checks nothing (section 7.2).
   - The browser test uses a scene with one finished row, so it cannot see the difference: `tests/browser/queue-manager-workbench.spec.ts:80` — `test('"Clear completed" removes terminal scenario items and keeps queue manager open', async ({page}) => {`
3. **Affected suite / layer / platform.** `tests/browser` (17 files), the design preview. Desktop.
4. **Risk scenario.** A designer or reviewer tries "Clear completed" in the preview, sees that failed rows stay, and approves the wording. In the app the failed rows and their partial files are deleted.
5. **Technical explanation.** The stand-in has the right shape (`src/renderer/src/browserMock.ts:334` — `const mock: AppApi = {`), so the compiler is content. Nothing compares the behaviour. The project's own rule says so (`dev-docs/fixture-e2e.md:70`), but the test checks a rule of the stand-in anyway. Neither command has an end-to-end test.
6. **Impact.** False confidence in design review and in 12 tests of the queue workbench.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Move the decision "which rows does this command touch" into one pure function in `src/shared`, as is already done for state changes, and use it in the app, on Android and in the stand-in. Add a contract test that sends the same commands to the stand-in and to the real `QueueService`. Add one end-to-end test each for "Clear completed" and "Cancel all" with finished, failed and running rows.
9. **Alternatives considered and risks.** Removing behaviour from the browser suite and keeping it for layout only is cheaper, but leaves the preview wrong. Decide UIUX-006 first, because it changes the rule.
10. **Objective verification method.** The contract test covers every command of `queue.cmd` and fails on today's stand-in.

#### TEST-021: Window tests set text and clicks directly, never like a user

1. **Finding / Testing Weakness.** All 788 interactions in the window tests use `fireEvent`. The library that types letter by letter and moves the focus is not installed. Only 15 checks look at where the focus is.
2. **Evidence.** `VERIFIED (measured)`: `fireEvent` 788 times in 54 files, of these 565 clicks, 66 text changes and 70 key presses; `userEvent` 0; `toHaveFocus` 8 and `document.activeElement` 7; a press of the Tab key once.
   - `tests/renderer/wizard-cookies-config.test.tsx:132` — `fireEvent.change(screen.getByTestId('filename-template-input'), {target: {value: '{uploader} - {title}'}})`
   - `package.json:203` — `"@testing-library/react": "16.3.3",` (no `@testing-library/user-event` beside it)
3. **Affected suite / layer / platform.** `tests/renderer` (118 files) and `apps/android/tests`.
4. **Risk scenario.** This has already happened. The test above puts the whole pattern `{uploader} - {title}` into the field at once and passes. A person types it key by key and loses the spaces (FUNC-021).
5. **Technical explanation.** `fireEvent.change` skips every step between two letters: saving, trimming, writing back. `fireEvent.click` works on an element that is covered, not reachable or not focused, and it does not move the focus. So lost focus after each wizard step (UIUX-002), a check box that ignores the space bar (UIUX-011) and Escape throwing away edits (UIUX-007) cannot show up.
6. **Impact.** A whole class of faults, everything about typing, focus and keyboard, passes 1,364 window tests.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Add `@testing-library/user-event`. Use it in new tests by rule, and convert first: the text fields that save while typing (file name, proxy, waiting times), the wizard path from link to queue with the keyboard only, dialogs, and the selection tables. After each wizard step assert where the focus is.
9. **Alternatives considered and risks.** The browser suite presses real keys, but it runs in full only on Linux and covers few forms. Converting everything at once is not worth it. Risk: such tests are slower; use them where typing or focus matters.
10. **Objective verification method.** The converted file-name test fails on today's code (FUNC-021) and passes after the fix. A ratchet counts `fireEvent.change` and only lets it fall.

#### TEST-022: The stand-in for the main process accepts everything and saves nothing

1. **Finding / Testing Weakness.** 67 test files share one stand-in for the app interface. It is well typed, but it never checks what it is sent. Its answer to "save settings" is always success with the old settings.
2. **Evidence.** `VERIFIED (measured)`: of the 67 files, one runs the schema the main process uses for this call (`updateSettingsSchema`, in `tests/renderer/save-edits-after-download.test.tsx`). 52 places in 29 files give their own answer instead, many with a simple merge.
   - `tests/shared/mockAppApi.ts:62` — `settings: {get: vi.fn().mockResolvedValue(ok(settings)), update: vi.fn().mockResolvedValue(ok(settings))},`
   - `tests/renderer/auto-remove-completed-setting.test.tsx:24` — `mockApi.settings.update = vi.fn(async (patch: {common?: Partial<AppSettings['common']>}) => ok({...settings, common: {...settings.common, ...patch.common}}))`
   - `src/main/ipc/settingsHandlers.ts:62` — `handle(IPC_CHANNELS.settingsUpdate, updateSettingsSchema, async data => {`
   - `src/renderer/src/store/systemSlice.ts:106` — `set({settings: result.data})`
3. **Affected suite / layer / platform.** `tests/renderer`. Desktop.
4. **Risk scenario.** The window sends a value the main process refuses or changes: a waiting time out of range (UIUX-043), an empty file name, a pattern with a space at the end. In the test the save succeeds. In the app it fails or comes back different.
5. **Technical explanation.** The window writes the answer of the main process into its own state. With the default stand-in every saved setting jumps back to the start value, so each test that needs a saved value invents its own answer. None of these inventions trims, limits or refuses like the real schema.
6. **Impact.** The contract between window and main process is checked by the compiler for its shape, but by nothing for its behaviour.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Give the shared stand-in a small working memory: run the real `updateSettingsSchema`, merge as `SettingsStore` does, return the result, and answer a refusal as the real handler does. Do the same for `queue.cmd.add` with `queueArraySchema`. The schemas already live in `src/shared`, so no main-process code is needed.
9. **Alternatives considered and risks.** Running the real `SettingsStore` in window tests pulls Electron code into jsdom. Risk: some tests will fail at first, because they save values the app would refuse; that is the purpose.
10. **Objective verification method.** A test that saves an invalid waiting time receives a refusal. The 52 hand-written answers fall to those that test failures or order.

#### TEST-023: No automatic accessibility check runs on a rendered screen

1. **Finding / Testing Weakness.** The lint rules check the source for simple accessibility mistakes. No test examines a rendered screen for names, roles, states, announcements or focus.
2. **Evidence.** `VERIFIED (measured)`: `axe` appears in no `package.json`. Window tests find elements 1,632 times by test id and 424 times by role. Android is excluded from the lint rules.
   - `vite.config.ts:119` — `plugins: ['eslint', 'typescript', 'react', 'jsx-a11y', 'import'],`
   - `vite.config.ts:142` — `'apps/android/**'`
   - `tests/unit/style-contract.test.ts:177` — `it.each(cases)('$style $scheme: $text on $surface is at least 4.5:1', ({style, scheme, text, surface}) => {` (ten pairs; the gaps are UIUX-001 and UIUX-017 to UIUX-023)
3. **Affected suite / layer / platform.** `tests/renderer`, `tests/browser`, `apps/android/tests`.
4. **Risk scenario.** 23 choice buttons on Android do not say which one is chosen (UIUX-003). One desktop button has no name (UIUX-037). A new screen repeats the mistake and nothing objects.
5. **Technical explanation.** An element found by its test id is found whether or not it has a name or a role. A lint rule reads one component at a time and cannot see the finished page.
6. **Impact.** All 61 findings of the design audit had to be found by hand and can come back after they are fixed.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** (a) Run `axe-core` over the existing scenarios of the browser suite in both themes; this also measures real contrast. Start with a list of known faults that may only get shorter, as `ui-consistency-ratchet.test.ts` does. (b) Extend the contrast test to the token pairs of `07-ui-ux-audit.md`, for text and for controls, and to the Android style sheet. (c) A small test for Android: every choice button has `aria-pressed`, `aria-checked` or `aria-selected`.
9. **Alternatives considered and risks.** `axe` in jsdom is faster but cannot measure contrast or overlap. Automatic tools find only part of the problems, so the manual checks of the design audit remain. The licence of `axe-core` (MPL-2.0) must be accepted for a development tool.
10. **Objective verification method.** Remove the label of one icon button on a branch: the check fails. The list of known faults shrinks with each UIUX fix.

#### TEST-024: Nobody can see which code the tests run

1. **Finding / Testing Weakness.** No suite measures coverage. No tool for it is installed, no report is written, and no check compares the code with its tests.
2. **Evidence.** `VERIFIED`: no `package.json`, test configuration or test workflow mentions code coverage (the "coverage report" of the yt-dlp message catalogue is something else). DISC-001 noted the missing configuration in its section 9.1; this finding covers the effect.
   - `vite.config.ts:59` — `test: {name: 'node', globals: true, include: ['tests/**/*.test.ts']` (no `coverage` block in this file)
   - `package.json:94` — `"test": "vp test run --project node --project jsdom",`
   - `package.json:278` — `"vitest": "5.0.3",` (the matching coverage package is not listed)
3. **Affected suite / layer / platform.** Desktop, packages, Android web layer and Python. `NOT VERIFIED`: every percentage; this report states none.
4. **Risk scenario.** A new service arrives with a test for its good case only. The review sees "tests added". Nothing shows that its three error paths never ran.
5. **Technical explanation.** With about 10,000 tests, a gap is invisible by eye. For this audit an import graph had to be built by hand. It shows which modules a test loads, not which lines it runs: 46 modules in `src/main` and 212 in the window are only ever loaded through another module.
6. **Impact.** Test work goes where tests are easy to write. Several gaps in this report would have been visible in a first coverage report.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Install the Vitest coverage package in the same version. Collect coverage in the Linux shards, merge it, and publish it as a job summary, first without any limit. Then add one rule for a short list of critical folders (`src/main/ipc`, `src/main/stores`, `src/main/services/download`, `src/main/services/phases`, `src/shared` schemas): changed lines there must be run by a test. Use `coverage.py` for the Python engine.
9. **Alternatives considered and risks.** A single percentage for the whole project invites meaningless tests; do not add one. Mutation testing is stronger evidence but far slower; try it later on the queue only. Risk: collecting coverage makes the shards slower, so measure before making it part of the required check.
10. **Objective verification method.** The job summary of a pull request shows covered and uncovered changed lines per critical folder. A deliberately untested branch in `src/main/stores` is listed.

#### TEST-025: Start, Back button, shared links and Explore's native side are run by no test

1. **Finding / Testing Weakness.** No Android test loads the file that starts the app. The Back button, links shared from other apps, the space around the camera and the whole native part of Explore are never executed.
2. **Evidence.** `VERIFIED`: a search over all Android tests finds none of these names: `capacitorRuntime`, `insetsPlugin`, `backButton`, `sharedUrlReceived`, `setVisible`, `tabsChanged`.
   - `apps/android/src/main.tsx:31` — `await startCapacitorRuntime({`
   - `apps/android/src/main.tsx:18` — `const openOverlay = document.querySelector('[role="dialog"], [role="alertdialog"], .cb-settings-overlay')` (Back depends on the name of a style class)
   - `apps/android/src/bridge/capacitorRuntime.ts:52` — `await CapApp.addListener('backButton', () => {`
   - `apps/android/src/bridge/insetsPlugin.ts:48` — `handles.push(await CreelboxInsets.addListener('sharedUrlReceived', onSharedUrl))`
   - `apps/android/tests/queue-runs.test.tsx:13` — `isPluginAvailable: (name: string) => name === 'CreelboxEngine'` (Explore is switched off, here and in seven other files)
3. **Affected suite / layer / platform.** `apps/android/tests`. Android.
4. **Risk scenario.** The style class is renamed: Back closes the app from the settings. An event is renamed: sharing a link to the app does nothing. Both changes stay green.
5. **Technical explanation.** `incoming-links.test.ts` tests what happens with a link after it arrived, not that it can arrive. The start file runs its work when it is loaded, so a test cannot use its parts. FUNC-031, FUNC-058, FUNC-059, PLAT-031 and PLAT-035 are faults in this area.
6. **Impact.** The ways into the app are unprotected.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Move the Back rule and the start steps into modules that can be loaded by a test. Add one test file with all three plugins switched on: Back with a dialog, with settings and with nothing open; a shared link at start and while running; Explore's events up to the visible tab list.
9. **Alternatives considered and risks.** An emulator test covers the whole chain including Kotlin but is slower; the job of TEST-003 should include one shared link. Risk: none for users.
10. **Objective verification method.** Renaming `cb-settings-overlay` or `sharedUrlReceived` on one side fails a test.

#### TEST-026: The Android stand-ins have drifted from the real app parts, and nothing can notice

1. **Finding / Testing Weakness.** Nine test files each write their own stand-in for the native part. None is typed after the real interface. The one in the smoke test no longer resembles it.
2. **Evidence.** `VERIFIED` in the code. ARCH-024 asks for a shared list of error codes; this finding is about the stand-ins and the data.
   - `apps/android/tests/android-smoke.test.tsx:14` — `probe: vi.fn().mockResolvedValue({ok: true, title: 'Sample Video', thumbnail: '', duration: 120}),` (the real call answers with one text field, `json`)
   - `apps/android/tests/android-smoke.test.tsx:16` — `cancelDownload: vi.fn().mockResolvedValue({ok: true}),` (the real name is `cancelJob`; `cancelDownload` and `getEngineVersion` exist nowhere in the app)
   - `apps/android/tests/android-smoke.test.tsx:38` — `localStorage.setItem('creelbox.android.onboarded.v1', '1')`, but `apps/android/src/AndroidApp.tsx:36` — `const ONBOARDED_KEY = 'creelbox:android:onboarded:v1'`. The tests run with the welcome screen still open, unlike they intend.
   - `apps/android/src/bridge/downloadResults.ts:67` — `return {activeRuns: [], results: []}` (a missing function is swallowed; six of the nine stand-ins lack `getPendingResults`)
3. **Affected suite / layer / platform.** `apps/android/tests` and the Kotlin and Python tests. Android.
4. **Risk scenario.** Kotlin renames `savedUri`. The TypeScript tests stay green with their own old name. On the phone every finished download loses its file.
5. **Technical explanation.** Three languages exchange data as free text. Each tests its own side with its own examples. Section 7.3 compares the fields. The 18 values that Kotlin hands to Python by position are correct today, but nothing checks their order.
6. **Impact.** The seams of the Android app are its weakest point, and the tests hide it.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** (a) One helper `apps/android/tests/support/fakeEngine.ts`, typed as the real interface, that throws when a function was not set up. (b) A small folder of JSON examples per call and event. Python proves that it produces them, Kotlin that it passes them on, TypeScript that it reads them.
9. **Alternatives considered and risks.** Types alone catch only the TypeScript side. Generating code from Kotlin is too much for this size.
10. **Objective verification method.** Removing one field from an example breaks a test in each language. `getEngineVersion` in a stand-in is a type error.

#### TEST-027: The format list, subtitles and progress are untested on both sides

1. **Finding / Testing Weakness.** The code that turns yt-dlp's answer into the list of formats, subtitles and chapters has no test, neither where the list is made nor where it is read. The same holds for speed, size and remaining time.
2. **Evidence.** `VERIFIED (measured)`: `hasVideo`, `hasAudio`, `automaticCaptions`, `speedBps`, `etaSeconds`, `downloadedBytes` and `_map_formats` occur in no Android test.
   - `apps/android/android/app/src/main/python/creelbox_engine.py:137` — `def _map_formats(raw_formats: Any) -> list[dict[str, Any]]:`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:157` — `has_video = vcodec != "none"`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:821` — `scaled = min(97.0, max(1.0, pct_offset + raw_pct * pct_scale))`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:194` — `opts: dict[str, Any] = {"remote_components": ["ejs:github"]}` (the JavaScript helper YouTube needs; if it were no longer passed on, no test would fail)
3. **Affected suite / layer / platform.** `test_creelbox_engine.py`, `apps/android/tests`. Android.
4. **Risk scenario.** For some sites yt-dlp does not know the video codec. The code turns "unknown" into "none". The file disappears from the list or counts as sound only. No test says which behaviour is wanted.
5. **Technical explanation.** The stand-in of TEST-004 delivers no formats and reports no progress on its own, so this code is never reached with real data. The only test that opens the format list gives it an empty one.
6. **Impact.** What the user chooses from, and the progress shown, can change unnoticed.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Table tests with a few real, shortened answers of yt-dlp: YouTube, a video in parts without sizes, one file without codec details, sound only, live, protected. Compare the result, then give the same result to the TypeScript reader. One progress test over picture and sound: the number never falls and never passes 97.
9. **Alternatives considered and risks.** The recorded answers in `src/renderer/src/dev/probeSources/` can be reused, so no new recording is needed.
10. **Objective verification method.** Changing the "none" rule, the limit of 97 or the option name fails a test.

#### TEST-028: The test "matches ABI-specific APK assets" does not check which file is chosen

1. **Finding / Testing Weakness.** The Android updater picks the installation file for the phone's processor. The test named after this looks only at the version number. Installing is not tested at all.
2. **Evidence.** `VERIFIED` in the code.
   - `apps/android/tests/android-smoke.test.tsx:67` — `it('matches ABI-specific APK assets and compares v* semver in androidUpdater', async () => {`
   - `apps/android/tests/android-smoke.test.tsx:88` — `expect(state.info.version).toBe('1.1.0')` (the strongest check)
   - `apps/android/src/bridge/androidUpdater.ts:47` — `return apks.find(a => a.name.toLowerCase().includes(abiLower)) ?? apks.find(a => a.name.toLowerCase().includes('universal')) ?? apks[0]`
   - `apps/android/src/bridge/androidUpdater.ts:102` — `const res = await CreelboxEngine.installApkFromUrl({url: latestApkUrl})` (`installApkFromUrl` and `needsPermission` occur in no test)
3. **Affected suite / layer / platform.** `android-smoke.test.tsx`. Android.
4. **Risk scenario.** A file is renamed in the release. The rule falls through to "the first file", which is for another processor. The update fails for everyone, and the test with this title is green.
5. **Technical explanation.** The chosen address is stored inside the module and becomes visible only when `install()` is called, which the test does not do.
6. **Impact.** A broken updater cannot repair itself: users must install by hand.
7. **Severity.** `P2` Medium.
8. **Recommended improvement.** Call `install()` in the test and check the address for `arm64-v8a`, `x86_64`, an unknown processor with a universal file, and an unknown one without. The last case should open the release page, not take the first file. Add tests for a missing permission, a refused request and an answer without files. Take the file names from one list that the release also uses.
9. **Alternatives considered and risks.** None simpler. SEC-011 (checking the file) should come with its own tests.
10. **Objective verification method.** Replacing the rule by `return apks[0]` fails a test.

### Severity P3: Low

#### TEST-029: A failed end-to-end test leaves almost nothing to look at

1. **Finding / Testing Weakness.** After a failure there is no picture, no recording and no app log. The folder with the log and the queue file is deleted, also when the test failed.
2. **Evidence.** `VERIFIED`: `trace`, `video` and `attach(` are not used in `tests/e2e` or in any Playwright configuration.
   - `tests/e2e/fixtureProductE2E.ts:252` — `await attemptCleanup(() => fs.rmSync(userDataDir, {recursive: true, force: true}))`
   - `.github/workflows/e2e-fixtures.yml:119` — `path: test-results` (the report with the retries is written to another folder and not uploaded)
   - `dev-docs/fixture-e2e.md:64` — `Capture screenshots/traces for complex scenario failures`
3. **Affected suite / layer / platform.** `tests/e2e`. CI.
4. **Risk scenario.** A test fails once a week at night. Nobody can say why, so it is run again until it is green.
5. **Technical explanation.** The start checks already keep their logs. The larger suite was never given the same treatment.
6. **Impact.** Rare faults stay unexplained.
7. **Severity.** `P3` Low, but cheap and useful.
8. **Recommended improvement.** On failure copy `main.log`, `queue.json`, the server's list of requests and one picture of the window into the test's output folder. Upload the JSON report too.
9. **Alternatives considered and risks.** Full recordings are large. Risk: remove cookies from the copies; the test data contain only invented ones.
10. **Objective verification method.** A test that fails on purpose uploads these files.

#### TEST-030: The access check of the feedback viewer is tested only without a token

1. **Finding / Testing Weakness.** Tests cover "no token" and "no configuration". No test sends a wrong token, an expired one or a good one. The size limit of the upload is tested only by a header that an attacker simply leaves out.
2. **Evidence.** `VERIFIED` in the code: `jwtVerify` and `invalid_access_token` occur in no test. SEC-033 asks for the token tests; the size limit and the search are new.
   - `workers/feedback-viewer/src/feedbackLog.ts:206` — `const {payload} = await jwtVerify(token, jwksFor(teamDomain), {`
   - `workers/feedback-upload/src/index.ts:151` — `if (received > maxBytes) {`
   - `tests/unit/tally-webhook-worker.test.ts:190` — `'content-length': '262145'`
   - `workers/feedback-viewer/src/viewer.ts:82` — ``const response = await fetch(`${API}?report_id=${encodeURIComponent(reportId)}`, {`` (the page never sends a date, but the tests always do)
3. **Affected suite / layer / platform.** `tests/unit/feedback-*.test.ts`, `tests/unit/tally-webhook-worker.test.ts`.
4. **Risk scenario.** The check of the audience is lost in a refactoring. Any signed-in visitor of another project could read users' logs. The tests stay green.
5. **Technical explanation.** A good token needs a key pair in the test, which nobody has set up yet.
6. **Impact.** Low today, because the app does not use the Workers yet. It rises on the day they are switched on.
7. **Severity.** `P3` Low now; `P2` before the Workers go live.
8. **Recommended improvement.** Create a key pair in the test and serve the public part through a replaced `fetch`. Expect 200 for a good token and 403 for a wrong audience, wrong issuer, expired and foreign key. Send a body one byte over the limit in pieces and without the header; expect 413 and nothing stored. Search once without a date.
9. **Alternatives considered and risks.** Relying on Cloudflare's own check in front of the Worker is not enough, because the code exists as the second lock.
10. **Objective verification method.** Removing `audience` or line 151 fails a test.

#### TEST-031: Tests count the saves of single commands, but not of a whole download, a batch or a network change

1. **Finding / Testing Weakness.** The project already counts instead of measuring time, which is the right way. But it counts only single commands. The places where the performance audit found the work to grow with the queue are not counted.
2. **Evidence.** `VERIFIED` in the code. What exists, and should stay:
   - `tests/unit/queue-service-events.test.ts:695` — `it('cancelAll persists once regardless of item count', async () => {` (50 rows; the same for "Clear completed" with 30 rows)
   - `tests/unit/queue-service-events.test.ts:151` — `it('does not rewrite queue.json on progress updates', () => {`
   - `tests/browser/queue-manager-workbench.spec.ts:167` — `expect(layout.renderedRows).toBeLessThan(60)` (with 5,000 rows)
   - `tests/renderer/store-subscription-renders.test.tsx` counts how often screens are drawn again.

   What no test counts: the 13 saves of one normal download and the 101 saves while 100 titles load (PERF-002), the save per row when the network of a phone changes (PERF-025), and the rows drawn for a long playlist: `tests/browser/scenario-gallery.spec.ts:293` — `await expect(page.getByTestId('playlist-profile-summary')).toContainText('500')` is the only check with 500 entries, and it reads a number.
3. **Affected suite / layer / platform.** Queue, playlist and Android tests.
4. **Risk scenario.** PERF-002 is repaired by joining saves. Later a new step saves by itself again. All tests stay green, and with 500 rows the app hangs as before.
5. **Technical explanation.** Each command is tested alone. The cost arises from the sum over one download or one batch.
6. **Impact.** The repairs of the performance findings are not protected.
7. **Severity.** `P3` Low now; the tests belong to the repairs of PERF-002 and PERF-025.
8. **Recommended improvement.** Three counting tests with the limits from `03-performance-audit.md`: one merged download causes at most 5 saves, 100 loaded titles at most 10, one network change on Android exactly one. One browser test: a playlist of 500 entries keeps fewer than 60 rows in the page and reaches the last one by scrolling.
9. **Alternatives considered and risks.** Measuring time on shared CI machines fails at random. Risk: limits set too tightly; take round numbers.
10. **Objective verification method.** Removing the joining of saves on a branch turns the first two tests red.

#### TEST-032: 26 tests wait a few milliseconds and then check that nothing happened

1. **Finding / Testing Weakness.** These tests pause for 10 to 100 real milliseconds and then expect an empty list or no call. If the unwanted thing takes a little longer, the test passes.
2. **Evidence.** `VERIFIED (measured)`: 68 pauses in unit and window tests; 19 only let waiting work finish (0 ms). Of the 49 others, 26 are followed directly by such a check.
   - `tests/unit/queue-title-backfill-runner.test.ts:100` — `await new Promise(resolve => setTimeout(resolve, 30))`
   - `tests/unit/queue-title-backfill-runner.test.ts:101` — `expect(harness.probeTitle).not.toHaveBeenCalled()`
   - `tests/unit/start-agent-control.test.ts:121` — `await new Promise(resolve => setTimeout(resolve, 20))`
   - `tests/unit/ytdlp-signed-in-runs.test.ts:138` — `await new Promise(resolve => setTimeout(resolve, 100))`
   - Android has the same pattern: `apps/android/tests/queue-runs.test.tsx:79` — `const settle = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 30))`. Three such helpers are used 24 times.
   - `packages/creelbox-mcp/tests/client.test.ts:374` — `expect(Date.now() - started).toBeLessThan(1000)` (measures real time; seven checks of this kind in the packages, five in the root tests)
3. **Affected suite / layer / platform.** `queue-title-backfill-runner` (7), `start-agent-control` (6), `explore-signed-in-spawn-control` (6), others; three Android files; `creelbox-mcp`. Desktop and Android.
4. **Risk scenario.** A row without the flag is checked after all, but 40 ms later because the machine is busy. The test is green exactly on the slow CI machine.
5. **Technical explanation.** Such a test cannot fail for the wrong reason, so it never looks unreliable. It fails to fail, which nobody notices.
6. **Impact.** Weak proof for "must not happen" rules, for example that a signed-in download does not start twice.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** Use Vitest's fake clock and move it past the longest delay in the code, or let the code under test return a promise that ends when it is idle and wait for that.
9. **Alternatives considered and risks.** Longer pauses make the suite slower and the proof only a little better. Risk: a fake clock does not mix well with real files; for those tests use the idle promise.
10. **Objective verification method.** The scan of section 4.4 reports 0 pauses above 0 ms followed by a "nothing happened" check, and a lint rule forbids `setTimeout` inside `new Promise` in tests outside a helper.

#### TEST-033: Nothing notices when YouTube changes

1. **Finding / Testing Weakness.** A script for a short test against the real YouTube exists. No workflow runs it. Whether downloads work today is known only when users complain.
2. **Evidence.** `VERIFIED`: no file under `.github` names the script.
   - `package.json:121` — `"smoke": "bun scripts/smoke-youtube.ts",`
   - `dev-docs/fixture-e2e.md:23` — `**Live smoke tests**: only to detect real YouTube/yt-dlp drift.`
   - `tests/unit/release-asset-names.test.ts:204` — `it('blocks release on packaged runtime smoke and runs no live YouTube canary', () => {` (keeping it out of the release is a deliberate and good decision)
3. **Affected suite / layer / platform.** None today. All platforms.
4. **Risk scenario.** YouTube changes something on a Friday. The built-in yt-dlp fails for every user. The project hears of it on Monday.
5. **Technical explanation.** The document plans this layer and the script is ready. Only the timer is missing.
6. **Impact.** Days without knowing about a fault that affects everyone.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** A daily job outside all required checks. It opens one issue after two failures in a row and reports "asked to sign in" separately.
9. **Alternatives considered and risks.** YouTube often blocks the addresses of CI machines, so the job may be of little use there. Try it for two weeks; if it is noisy, run it on an own computer.
10. **Objective verification method.** The job's history shows daily results, and a wrong version of yt-dlp set on purpose opens an issue.

#### TEST-034: Android queue tests can influence each other

1. **Finding / Testing Weakness.** The bridge that a test installs keeps running after the test. A row that is still waiting can start in the next test. CI has already failed because of this once, and only one file was repaired.
2. **Evidence.** `VERIFIED` in the code and in commit `b8b94865` ("stop one test's downloads from starting in the next").
   - `apps/android/tests/multi-item-post.test.tsx:95` — `// A bridge outlives its test, and a row still waiting there would start in the next one, on that test's engine.`
   - `apps/android/tests/queue-runs.test.tsx:246` — `// The setting also reaches the queues of the tests before this one, so these rows have names of their own.` (known, and worked around)
   - `queue-runs.test.tsx` and `result-continuity.test.tsx` contain no `afterEach`.
3. **Affected suite / layer / platform.** `apps/android/tests`. Android.
4. **Risk scenario.** On a busy CI machine a test fails that has nothing to do with the change.
5. **Technical explanation.** `installAndroidBridge` returns nothing that could switch it off again. Listeners and stored module values stay.
6. **Impact.** Random failures, and tests that pass only in this order.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** Let `installAndroidBridge` return a function that removes its listeners and stops the queue. Call it after every test through the shared helper of TEST-026.
9. **Alternatives considered and risks.** Loading the modules afresh for every test also works but hides the missing off-switch.
10. **Objective verification method.** Both files pass 20 times in random order.

#### TEST-035: Every test file loads the window's tools, and nothing limits the number of workers

1. **Finding / Testing Weakness.** One setup file runs before all 604 files. It loads the React translation layer and the two DOM test libraries also for the 500 files that test plain logic. The configuration sets no limit for parallel workers.
2. **Evidence.** `VERIFIED (measured)` for the counts; `LIKELY` for the share in memory use, which was not measured.
   - `tests/setup.ts:1` — `import '@testing-library/jest-dom/vitest'`
   - `tests/setup.ts:2` — `import {configure} from '@testing-library/dom'`
   - `tests/setup.ts:6` — `await initI18n('en')`
   - `vite.config.ts:59` — `environment: 'node', setupFiles: ['tests/setup.ts']`
   - 26 of the 500 plain-logic files mention translations or these libraries. `maxWorkers`, `pool` and `isolate` appear nowhere in `vite.config.ts`.
3. **Affected suite / layer / platform.** `bun run test` on developer computers.
4. **Risk scenario.** On a computer with 16 GB and many cores, Vitest starts about one worker per core. DISC-001 had to split the suite into 40 parts with one worker each. Developers then run only "their" file and leave the rest to CI.
5. **Technical explanation.** Each worker loads its own copy of the app. The English texts are bundled and the other 49 languages are loaded only on demand, so the languages are not the cause. CI solves the time with three Linux and two Windows shards; a local run has no such help.
6. **Impact.** Slower feedback on normal computers; no effect on users.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** Give the `node` project its own small setup file without DOM libraries. Set a worker limit that respects memory, for example half the cores and at most one per 2 GB. Measure both before and after.
9. **Alternatives considered and risks.** Sharing workers between files (`isolate: false`) saves the most, but 90 unit files replace modules with `vi.mock` and would influence each other. Try it only for `src/shared` tests.
10. **Objective verification method.** Peak memory and duration of `bun run test` before and after, on one 16 GB computer; the suite finishes without sharding.

#### TEST-036: The shared setup does not stop real network calls or error messages from React

1. **Finding / Testing Weakness.** A test that forgets to replace a network call will make it. A test during which React prints an error stays green.
2. **Evidence.** `VERIFIED`: `tests/setup.ts` holds no network block and no check of `console.error`. `NOT VERIFIED`: whether any test does either today.
   - `tests/setup.ts:14` — `if (typeof window !== 'undefined') {` (the file sets app version, screen query and storage, and nothing else)
   - `dev-docs/fixture-e2e.md:62` — `Deterministic fixture tests must fail if yt-dlp reaches non-local network.` (the rule exists for the end-to-end layer only)
3. **Affected suite / layer / platform.** All root unit and window tests.
4. **Risk scenario.** A unit test asks GitHub for a release list. It passes for months and fails on the day GitHub limits the CI address.
5. **Technical explanation.** Unhandled errors do fail the run, which is Vitest's default and is not switched off. Network calls and console errors are different: nothing watches them.
6. **Impact.** Rare, hard-to-explain failures, and hidden React warnings about lost updates.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** In the setup file, replace `fetch` and socket connections by a version that refuses every address except the local machine and names the test. Collect `console.error` calls and fail the test unless it allowed them.
9. **Alternatives considered and risks.** Blocking the network on the CI machine catches the same but not locally. Risk: the console check may show a first wave of existing messages; start with a list that may only shrink.
10. **Objective verification method.** A test that calls `fetch('https://example.com')` fails with a clear text, without leaving the computer.

#### TEST-037: Test versions are published without asking for the end-to-end result

1. **Finding / Testing Weakness.** For a stable release the script waits for all required checks. For a beta, and for a tag pushed by hand, it does not. The release workflow does not ask either.
2. **Evidence.** `VERIFIED` in the code.
   - `scripts/release.sh:124` — `if [[ "$MODE" == "stable" ]]; then`
   - `scripts/release.sh:135` — `bun "$SCRIPT_DIR/release-gate.ts" checks --commit "$TARGET" --timeout-minutes "$TIMEOUT"`
   - `.github/workflows/release.yml:431` — `needs: [build, build-android, upload-flatpak, startup-gate]`
3. **Affected suite / layer / platform.** Release. Desktop.
4. **Risk scenario.** A beta is tagged on a commit whose end-to-end tests are red.
5. **Technical explanation.** The rule lives in the script on the developer's computer, not in the workflow that publishes.
6. **Impact.** Small: betas are rare and reach no package manager.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** Call `release-gate.ts checks` in the `quality-gate` job for every tag.
9. **Alternatives considered and risks.** Running the suites again in the release costs more time. Risk: the release waits up to an hour, as it does today for stable versions.
10. **Objective verification method.** A tag on a commit with a red required check stays a draft.

#### TEST-038: Some tests and documents promise more than they check

1. **Finding / Testing Weakness.** Six places name a proof that is not there.
2. **Evidence.** `VERIFIED` in the code.
   - Seven screenshots in `tests/browser` are saved and compared with nothing; `toHaveScreenshot` is used nowhere. Example: `tests/browser/ui-kit.spec.ts:29` — ``await page.screenshot({path: `tests/browser/screenshots/ui-kit-${variant.name}.png`})``
   - Four browser tests never run: `tests/browser/feedback-nudge.spec.ts:8` — `test.skip(!FEEDBACK_CONFIGURED, 'no feedback form is configured in this fork')`
   - A comment says the tests fail when yt-dlp changes its messages: `packages/ytdlp-errors/tests/upstream-coverage.test.ts:4` — `Whenever upstream changes wording, these tests fail`. They compare two lists kept by hand and never read yt-dlp.
   - The CI overview describes a check that is elsewhere: `dev-docs/ci-cd-strategy.md:16` — ``packaged-app boot smoke (`MOCK_BACKEND`), preload/context isolation``. The workflow runs `.github/workflows/dev-smoke.yml:108` — `run: bun run test:browser:smoke`
   - A nightly notice says the start check is not connected: `.github/workflows/startup-nightly.yml:122` — `is unwired, so a red nightly is a real gap, not noise.` It is connected (`.github/workflows/release.yml:431`).
   - `tests/unit/clipboard-lock.test.ts:38` promises an order and never compares it: `tests/unit/clipboard-lock.test.ts:48` — `expect(order).toHaveLength(4)`
3. **Affected suite / layer / platform.** Browser suite, `ytdlp-errors`, documents.
4. **Risk scenario.** Someone relies on "visual screenshot" tests and changes a colour. No test looks at the picture.
5. **Technical explanation.** Names were chosen for the plan, not for what was built.
6. **Impact.** Wrong confidence, mostly for new contributors.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** Compare a small fixed set of pictures (light, dark, right-to-left; UI kit and queue) on the Linux runner only, and rename the others. Correct the two documents and the comment. Run the option check of the bridge (`verify:options`, started by nothing today) whenever the yt-dlp version changes. Record start and end of each holder in the lock test.
9. **Alternatives considered and risks.** Comparing many pictures creates work with every font change; keep the set small.
10. **Objective verification method.** Changing the main button's colour fails one picture test. The lock test fails when the lock is removed.

#### TEST-039: Small points in the root tests

1. **Finding / Testing Weakness.** Five small points, each harmless alone.
2. **Evidence.** `VERIFIED (measured)`.
   - 16 test files for the copied lint rules under `tools/oxlint/anti-slop/` are run by nothing: `vite.config.ts:59` includes only `tests/**`. Ten of them cover rules that are switched off. `scripts/check-tooling-parity.mjs` softens this, because it proves that the six active rules react to a sample.
   - 25 files create folders in the system's temporary directory and never remove them; `settings-store.test.ts` does so in 58 places: `tests/unit/settings-store.test.ts:226` — `const userData = await fs.mkdtemp(path.join(os.tmpdir(), 'settings-store-corrupt-'))`
   - One test changes the environment without restoring it: `tests/unit/binary-manager-probe-memo.test.ts:43` — `process.env.CREELBOX_YT_DLP_PATH = binaryPath`
   - The size limit for source files leaves out the tests: `scripts/check-ts-max-loc.mjs:9` — `const ROOT = 'src'`. 14 files under `tests/` have more than 800 lines, the largest 1,443 (`tests/renderer/explore-tab.test.tsx`).
   - About 56 of the 84 window test files that use the app's central state set only some of its fields before each test. `POSSIBLE`: one test can influence the next in the same file. Across files Vitest keeps them apart.
3. **Affected suite / layer / platform.** Root tests. Desktop.
4. **Risk scenario.** Temporary folders pile up on developer computers. A test passes only because the one before it left a value.
5. **Technical explanation.** There is no shared helper for a temporary folder that cleans up after itself, and none that puts the state back to its start.
6. **Impact.** Disk space and occasional confusion.
7. **Severity.** `P3` Low.
8. **Recommended improvement.** Two helpers in `tests/helpers/`: `tempDir()` with automatic removal, and `resetAppStore()` with the state's start value. Run the 16 rule tests, or remove the ten unused rules with their tests. Apply the size limit to tests with a list of today's exceptions.
9. **Alternatives considered and risks.** Clearing the whole temporary directory before a run is dangerous, because other programs use it.
10. **Objective verification method.** The number of folders in the temporary directory is the same before and after a run. Breaking one active lint rule fails a named test.

## 6. Risk-Based Coverage Gap Matrix

### 6.1 Modules and their tests

Measured with the import graph of all unit, window, package and Android tests. "Direct" means a test imports the module itself. "Through others" means it is only loaded by another module. End-to-end and browser tests are not counted here. This shows what a test **can** reach, not which lines it runs.

| Area | Files | Direct | Through others | Not reached | Remarks |
| --- | --- | --- | --- | --- | --- |
| `src/main` | 241 | 186 | 46 | 9 | `index.ts`, `downloadSmoke.ts`, `installAppMenu.ts` and small files |
| `src/preload` | 2 | 1 | 0 | 1 | The file that is not reached has 13 lines |
| `src/renderer` | 380 | 166 | 212 | 2 | 101 of 262 components directly |
| `src/shared` | 114 | 87 | 21 | 6 | The six hold mostly types |
| `apps/android/src` | 33 | 7 | 24 | 2 | `main.tsx` starts the app |
| `packages/*` | 48 | 21 | 25 | 2 | Tested through their public entry, which is right |
| `workers/*` | 5 | 4 | 1 | 0 | TEST-030 |
| Kotlin | 14 | 8 | – | 6 | 2,176 of 2,742 lines |
| Python engine | 3 | 3 | – | 0 | Parts of the largest file untested (TEST-027) |

### 6.2 Risk matrix

| Subsystem | Harm if it fails | Good case | Error paths | Interruption and races | Real system | Gap | Finding |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Queue: saving and loading | High | Strong | **None** | Weak | Real file in 4 files | High | TEST-005 |
| Queue: order and state | High | Strong | Strong | Fair | Stand-in | Medium | TEST-009, TEST-031 |
| Download: steps and retry | High | Strong | Strong on units | Fair | Linux end-to-end | High on Windows | TEST-002, TEST-008 |
| Pause, resume, crash | High | Strong | Fair | **None for a crash** | Linux, without proof | High | TEST-006, TEST-007 |
| Stopping processes | High | Strong | Strong | Strong for Linux | Windows only as a call | High on Windows | TEST-019 |
| Finding yt-dlp and FFmpeg | High | Strong | Strong on Linux | Linux only | Start checks | Medium | TEST-019 |
| Settings and profiles | High | Fair | Fair | None | Real file | Medium | TEST-012 |
| IPC and window protection | High | Half of the channels | Checking data: strong; refusing callers: **none** | – | Linux | High | TEST-010, TEST-011 |
| App start and quit | High | Text search | Fair | Quit: strong | Start checks on 3 systems | Medium | TEST-013, TEST-015, TEST-016 |
| Updates, desktop | High | Strong on units | Strong on units | – | **None** | Medium | TEST-014, PLAT-017, PLAT-019 |
| Sign-ins and cookies | High | Strong | Strong | Strong | Linux end-to-end | Low | SEC-006 |
| Link check | Medium | Strong | Strong | Strong | Linux, one kind of media | Medium | TEST-017 |
| Explore, desktop | Medium | Strong | Strong | Strong | Linux end-to-end | Low | – |
| Wizard and queue screens | Medium | Strong | Fair | – | Stand-in | Medium | TEST-021, TEST-022 |
| Accessibility | Medium | Ten colour pairs | – | – | None | High | TEST-023 |
| Languages | Medium | Strong | Strong | – | Browser suite | Low | – |
| Control server and MCP | Medium | Strong | Strong | Strong | Real sockets; pipe not in CI for the package | Low | TEST-019 |
| Android: saving files | High | **None** | **None** | **None** | None | Very high | TEST-003 |
| Android: engine | High | Strong for the order of steps | Strong | Strong | **None** | High | TEST-004, TEST-027 |
| Android: queue and results | High | Strong | Strong | Strong | Stand-in | Low | TEST-026 |
| Android: start, Back, sharing | Medium | **None** | **None** | – | None | High | TEST-025 |
| Android: updater | High | Weak | None | – | None | High | TEST-028 |
| Android: background service | High | Rules strong | Rules strong | Rules strong | None | High | TEST-003 |
| Workers | Low today | Fair | Fair | – | – | Medium | TEST-030 |

### 6.3 IPC channels whose handler no test runs

39 of 78 handled channels (TEST-010):

- **Queue (11):** start, pause, resume, cancel, retry, remove, clear completed, replace a waiting row, set lane, get log, get snapshot.
- **Downloads (5):** cancel, pause, resume, cancel a link check, cancel an owned link check.
- **Files and folders (3):** choose folder, choose file, choose program.
- **Window (4):** minimise, maximise, close, is maximised.
- **Start and settings (4):** warm up, cancel warm-up, read settings, updater state.
- **Playlist (2):** scan folder, register list file.
- **Hotkey (3):** state, test press, window ready.
- **Site limits and sign-ins (4):** cooldowns, try now, not working, use again.
- **Other (3):** mute Explore, record a wizard step, set the intake's window context.

### 6.4 User journeys without any end-to-end test

| Journey | Lower tests | Finding |
| --- | --- | --- |
| Crash, power cut, killed window | None | TEST-006 |
| Automatic retry of a failed download | Units | TEST-017 (the tests set the count to 0) |
| Disk full in the middle | Units | FUNC-001 |
| "Clear completed" and "Cancel all" | Units, and the wrong rule in the browser suite | TEST-020 |
| Update check and update | Units | TEST-012, TEST-015 |
| Cookies taken from a browser | Units | `NOT VERIFIED` how well this works in practice |
| Proxy set by the user | Units | SEC-007 names one leak |
| SponsorBlock switched on | Units | FUNC-003, TEST-017 |
| Video in parts, live, large files | Units | TEST-017 |
| Closing to the tray | Units | – |
| Everything on Android | Units | TEST-003 |

## 7. Mock Fidelity, Contract Tests & Test-Infrastructure Review

### 7.1 Stand-ins and how close they are to the real part

| Stand-in | Where | Shape checked | Behaviour checked | Judgement |
| --- | --- | --- | --- | --- |
| App interface for window tests | `tests/shared/mockAppApi.ts` | Yes, by type | No | Good shape, too kind (TEST-022) |
| App interface for browser suite and preview | `src/renderer/src/browserMock.ts` | Yes, by type | No, and wrong in places | TEST-020 |
| Queue store | 24 hand-made copies | No | No | TEST-005 |
| Download service | 24 classes, 66 forced types | No | No | TEST-009 |
| Built-in simulation | `src/main/services/DownloadService.ts:279` | – | Differs in pausing | TEST-008 |
| Electron | 29 files | No | Lacks four functions of the hidden window | TEST-011 |
| Control server test kit | `tests/helpers/controlServiceHarness.ts` | Yes | Yes, results pass the real schemas | **Model for the others** |
| Test video site | `tests/e2e/fixtureHarness.ts` with a yt-dlp plugin | – | Real yt-dlp, real files | Very good; one kind of media (TEST-017) |
| End-to-end switches in the app | `src/main/e2eHarness.ts` | – | Turns off size lookup, share-link resolving, updater, statistics and the real token window | Documented; know the list when reading results |
| Android engine for TypeScript | 9 copies | No | No | TEST-026 |
| yt-dlp for the Android engine | `test_creelbox_engine.py` | No | Order of steps yes, language no | TEST-004 |

### 7.2 Differences between the browser stand-in and the app

| Command | Stand-in (`src/renderer/src/browserMock.ts`) | App |
| --- | --- | --- |
| Clear completed | Finished rows (`:574`) | Finished, failed and cancelled rows (`src/main/services/QueueService.ts:485`) |
| Cancel all | Also finished rows (`:562`) | Only open rows (`src/main/services/QueueService.ts:395`) |
| Retry | Nothing, answers "ok" (`:571`) | Resets the row or refuses (`src/main/services/QueueService.ts:445`) |
| Start | Failed and running rows too (`:538`) | Refuses all but waiting rows (`src/main/services/QueueService.ts:235`) |
| Remove | Any row (`:579`) | Refuses a running row (`src/main/services/QueueService.ts:514`) |
| Set lane | Any row (`:602`) | Refuses finished rows (`src/main/services/QueueService.ts:477`) |
| Replace a waiting row | No check for duplicates (`:598`) | Checks, limits, keeps the date (`src/main/services/download/QueueProbeLifecycle.ts:128`) |
| Save settings | Merges, never refuses (`:434`) | Checks and can refuse (`src/main/ipc/settingsHandlers.ts:62`) |
| Scan playlist folder | Always empty (`:757`) | Real scan |
| Choose folder | A random folder, never cancelled (`:478`) | The user may cancel |
| Events that never arrive | Opened link (`:513`), menu (`:515`), update progress (`:741`), update state (`:742`), window maximised (`:398`) | All are sent |

No command is missing; the type takes care of that. Adding rows, state changes and selection rules already use the real shared code.

### 7.3 Differences between the Android stand-ins and the real parts

| Call or event | Really sent | In the stand-ins | What the tests cannot see |
| --- | --- | --- | --- |
| `startDownload`, success | 15 fields | Mostly 3 | Loss of any other field |
| End of a run | The call answers, then the event `downloadFinished` arrives for the same run | One or the other | Both in this order |
| `downloadProgress` | 10 fields | 4 | Speed, size, remaining time |
| `getPendingResults` | Running jobs and results | Right in 3 files, missing in 6 | A missing function is swallowed |
| `probe` | One text field | Right, except in the smoke test | – |
| `requestNotificationPermission` | Yes, or no with a reason | Always yes | A refusal |
| `installApkFromUrl` | May ask for a permission | Not present | Everything (TEST-028) |
| `clearTempCache` | `ok` and a message | `clearedBytes` in the smoke test | Wrong field |

### 7.4 Contract, parity and special suites

| Kind | Present | Missing |
| --- | --- | --- |
| Window to main process | Channel names for each call (`tests/unit/preload-contract.test.ts`); type for both stand-ins | Every channel has a handler; foreign callers; behaviour (TEST-010, TEST-020) |
| Schemas and types | Settings complete (`tests/unit/settings-store.test.ts:15`) | Queue row (ARCH-016) |
| Desktop and yt-dlp | Format choice, subtitles and file names against the real yt-dlp | The same for Android (TEST-004) |
| Messages of yt-dlp | Classifier with real messages; daily list of new messages | An alarm when a known message disappears (TEST-038) |
| MCP client and app | Real client against real server (`tests/unit/control-socket-mcp-interop.test.ts`) | Eight of the commands; not released yet (SEC-032) |
| Kotlin, Python, TypeScript | None | Shared examples (TEST-026, ARCH-024) |
| Security | Link safety, cookies, sign-in, compressed bombs, signatures | Window settings, callers, tokens (TEST-011, TEST-010, TEST-030); content security policy has no test |
| Accessibility | Lint rules, ten colour pairs | Rendered screens (TEST-023) |
| Performance | Saves per command, renders after a state change, 5,000 rows in the browser suite | Saves per download, per batch and per network change (TEST-031) |
| Translations | Complete, strict before a release | – |
| Release flags | Six test files check that the ways in stay closed with the flag off | – |

### 7.5 Speed, memory and upkeep

- **Speed.** The CI file says the root tests took about 6.5 minutes on one machine (`.github/workflows/ci.yml:27`). They are now split into three parts on Linux and two on Windows. Times per file are `NOT VERIFIED`.
- **Memory.** The number of workers is not limited (TEST-035).
- **Large test files.** 14 files have more than 800 lines; the size limit covers `src` only (TEST-039). ARCH-013 names the same limit for Android and packages.
- **Repeated helpers.** 215 small builder functions, 29 names defined in more than one file. Examples: `makeService` 18 times, `makeCtx` 11, `makeYtDlp` 11. The shared folder `tests/helpers/` exists and is used too little.
- **Forced types.** 242 in tests. The lint rule against them is switched off for tests (TEST-009).
- **Module replacement.** 90 of 439 unit files use `vi.mock`. The most replaced own module is `src/main/utils/process.ts` (19 files).

## 8. Testing & QA Strengths Worth Preserving

1. **Clear rules for test layers.** `dev-docs/fixture-e2e.md` says what each layer proves and what it must not claim. Most findings here are places where practice has not caught up with that document.
2. **End-to-end tests with real parts.** Real Electron, real yt-dlp, real FFmpeg, real files. Only the video site is local. A test fails if anything tries to leave the computer.
3. **Nothing is hidden.** No `.only`, no `.todo`, no commented-out tests. Skips have reasons. End-to-end repeats are reported, and the nightly run has none.
4. **Specs cannot be forgotten.** End-to-end files are chosen by listing the folder, and `tests/scripts/e2e-specs.test.ts` checks it, because a name filter once lost some.
5. **Tests wait for events, not for time.** The local video server holds and releases downloads on command. There are no forced clicks and no "network is quiet" waits.
6. **Truth from outside.** Format choice, subtitles and file names are compared with the real yt-dlp. Real answers of many sites are stored and replayed. Rules in `scripts/probe-intent/rules.ts` judge results from the raw data, so "both wrong in the same way" is caught.
7. **A known bad case.** The FFmpeg matrix also runs a version that is known to fail, to prove that the check works.
8. **The control server test kit** (`tests/helpers/controlServiceHarness.ts`) uses the real registry, a real socket and the real schemas. It is the model for the other stand-ins.
9. **Tests that guard the project itself.** Workflows, documents and required checks are compared (`tests/scripts/main-health.test.ts`); one-off styles may only decrease (`tests/unit/ui-consistency-ratchet.test.ts`); no component may subscribe to the whole state (`tests/unit/store-selector-guard.test.ts`).
10. **Counting instead of timing.** Tests expect exactly one save for "Cancel all" (`tests/unit/queue-service-events.test.ts:695`) and fewer than 60 drawn rows for a queue of 5,000 (`tests/browser/queue-manager-workbench.spec.ts:167`). TEST-031 extends this.
11. **Clean fake clocks and environments.** All fake clocks are restored. 12 of 12 files that change the platform put it back.
12. **Android logic was moved into small classes and tested hard,** for example the session with 8 threads and 200 rounds. The Android queue tests cover a killed process, late results and changes of network.
13. **Old queue file kept as a test example** (`tests/fixtures/queue/queue-0.7.2.json`). TEST-012 proposes the same for the rest.

## 9. Open Testing Questions & Runtime Verification Items

### 9.1 Questions for the owner

1. Which checks are really required on GitHub, and is Android CI among them? This decides how urgent TEST-001 is.
2. Is every Android version tried on a phone before release? Nothing in the workflows records it.
3. May the end-to-end tests cost more CI time for Windows and macOS (TEST-002)?
4. Does "Clear completed" keep failed rows or not (UIUX-006)? TEST-020 depends on the answer.
5. Is `axe-core` with the licence MPL-2.0 acceptable as a development tool (TEST-023)?
6. When will the online tool list be published (SEC-002)? TEST-014 depends on it.

### 9.2 Items that need a run

| Item | How | Finding |
| --- | --- | --- |
| Coverage of lines and branches | Vitest coverage, `coverage.py`, JaCoCo | TEST-024 |
| Which core end-to-end tests pass on Windows and macOS, and how long they take | One run started by hand | TEST-002 |
| Whether yt-dlp or FFmpeg survive a cancel on Windows | One end-to-end test on Windows | TEST-002, TEST-019 |
| Which options and format choices the real yt-dlp refuses | The check of TEST-004, once | TEST-004 |
| Whether the two excused lines appear in today's start log | Read a stored log of CI | TEST-014 |
| Whether the update check appears in the stored logs | Same | TEST-015 |
| Whether both tests for damaged files pass with a start screen that stays | One local run | TEST-016 |
| How often tests fail at random | History of the nightly run and the list of repeats | Section 4.4 |
| Whether any unit test uses the network or prints React errors | One run with the guard of TEST-036 | TEST-036 |
| Peak memory and time of `bun run test` | Task manager, before and after | TEST-035 |
| Whether Android's queue tests pass in random order | Vitest option for a random order | TEST-034 |
| Whether the 16 rule tests under `tools/` pass | One run | TEST-039 |

### 9.3 Limits of this audit

- No test was run. Numbers of passed and skipped tests come from DISC-001, on one Windows computer.
- The import graph shows which modules a test loads, not which lines it executes.
- "Strong", "fair" and "weak" are judgements from reading, not measurements.
- Real devices, real sites, the settings on GitHub and stored CI logs were not looked at.
