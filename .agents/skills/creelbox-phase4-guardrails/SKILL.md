---
name: creelbox-phase4-guardrails
description: Hard limits and checks for changing Creelbox code. Use before the first edit of every IMP-NNN roadmap task, and whenever a change touches Electron windows, IPC handlers, the preload bridge, yt-dlp or FFmpeg processes, the Capacitor Android app, Kotlin, the Python engine, cookies, dependencies, workflows or a pull request, even if the request does not mention rules. Also use when a test turns red and it is unclear whether that is a regression.
---

# Creelbox Phase 4 guardrails

Read these first; they win over this file and over every other skill:

1. `AGENTS.md`. On Windows `CLAUDE.md` may hold only the text "AGENTS.md", so open `AGENTS.md` itself.
2. The task in `docs/engineering-audit/12-engineering-roadmap.md` (sections 5 to 7) and the rules in its section 2.
3. The entries (`M-NNN`) of the task in `docs/engineering-audit/11-master-findings-register.md`.

Line numbers in those files come from commit `39e722d1`. Confirm that a fault still exists before you repair it.

"Today" below means: true now, do not weaken it. "Target" means: not true yet, arrives with the task named.
Do not build a target inside another task, and do not write code that makes it harder.

## Desktop: Electron 45

**Today**

- Every window keeps `contextIsolation: true` and `nodeIntegration: false`. The windows that show web pages
  (`ExploreViewHost.ts`, `ExploreSessionService.ts`, `HiddenWindowTokenProvider.ts`) also set `sandbox: true`.
  The main window has the sandbox through Electron's default. Never add `sandbox: false`.
- A new channel uses `handle()` from `src/main/ipc/utils.ts` with a Zod schema, so that `isTrustedIpcSender`
  and the schema run before your code. `handleRaw()` checks the sender only: parse its arguments yourself.
  Never call `ipcMain.handle` directly for a new channel.
- Data from IPC, disk, network, environment and child processes is `unknown` until a parser has checked it.
- Enums live in `schemas.ts` (`z.enum`). Never write a second union by hand.
- Child processes get a program and a list of arguments. `packages/yt-dlp-bridge/src/runner.ts` uses `shell: false`.
  Never join a URL, title, path or setting into a command text.
- `ELECTRON_RUN_AS_NODE=1` goes only into the environment of the yt-dlp process (`ytDlpJsRuntime.ts`). Never into
  `process.env`, settings or another process. Keep the `runAsNode` fuse: yt-dlp needs it.
- `--no-sandbox` exists only in the Linux launcher that `build/afterPack.mjs` writes. Add it nowhere else.

**Target**

- Sender check by the identity of the main window's `webContents` instead of by address; the three updater
  handlers move to the wrapper: IMP-033. Until then `isTrustedIpcSender` compares the main frame and the address.
- The Linux launcher adds `--no-sandbox` only when the system needs it: IMP-034.
- yt-dlp gets only the cookies of the link's own site, from a private copy: IMP-031.

## Android: Capacitor 9, Kotlin, Chaquopy

**Today**

- `apps/android` is not part of the root `workspaces` and has its own `bun.lock`. Do not add it. Install inside
  the folder. It has no `bunfig.toml`, so the seven-day rule does not protect it yet (IMP-019): check the age of
  a new version yourself.
- `SiteCookies.kt` gives yt-dlp only the cookies of the link's own site and its known other names, from the
  imported file or from Explore, never from both, and never Explore's Google cookies. Do not widen this.
- The app supports API 26 to 37 (`variables.gradle`). Put every newer call behind `Build.VERSION.SDK_INT` and say
  what happens on API 26. The foreground service has the type `dataSync`; API 28 and older need the storage permission.
- `allowMixedContent` stays `false`.

**Target**

- `captureInput` and `webContentsDebuggingEnabled` are still on in `capacitor.config.ts`; both go away with IMP-009.
  Never add them again, and never switch web debugging on in a release build.
- The app still builds its `window.appApi` on `browserMock`. IMP-040 replaces it with `AndroidAppApi`, a narrow
  selection of the functions Android really offers. Until then do not add a function that only the mock answers.
- Saving an HD download needs three times its size, and nothing checks the free space. IMP-025 deletes the two
  parts after joining (two times the size) and compares sizes before the start. Do not add another full copy.

## Gates for every change

- Test first: each repair has a test that fails without it. Show the red run and the green run.
- `bun run test`, never `bun test`. `bunx`, never `npx`. No global installs.
- `bun run check` must pass before you report "done". It needs the Node version of `.node-version`.
- Android: in `apps/android` run `bun run typecheck` and `bun run test`; from the root
  `python -m unittest discover -s apps/android/tests/engine -v`; Kotlin with `./gradlew :app:testDebugUnitTest`.
- Desktop end-to-end tests: set `CREELBOX_E2E_HEADLESS=1`, otherwise a window takes the focus.
- No file in `src/` above 800 lines (`bun run check:loc`). Split by topic, not by line count.
- Dependencies: exact versions only (`bun run check:pins`), at least seven days old (`bunfig.toml`). Never lower
  `minimumReleaseAge`, never add an exception for it, never add Radix. One open change of a `bun.lock` at a time.
- Texts: change English only, `en.json` and `readme-src/locales/en.mjs` (ADR 0017). Never touch another language.
- A change that users see adds one file `changelog.d/<slug>.<highlight|fix|note|intro>.md`. Never edit `CHANGELOG.md`.
- One task, one branch from `main`, one pull request. Do not stack pull requests.
- Old code goes away without aliases or shims. The exception is data of users (settings, queue, profiles):
  migrate it on load, and prove it with a test that uses the old shape.

## Seven tests that turn red on purpose

They expect today's faults (register section 2.7, roadmap section 2.7). Change each one in the same commit as
its repair, and only in its own task. Any other red test is a regression.

| Test | Expects today | Changes with |
|---|---|---|
| `tests/unit/download-service-disk-full.test.ts:122` | Partial folder deleted when a retry fails early | IMP-022 (M-010) |
| `tests/unit/release-asset-names.test.ts:94` | Linux launcher contains `--no-sandbox` | IMP-034 (M-014) |
| `tests/unit/settings-store.test.ts:225` | A damaged settings file gives all defaults | IMP-037 (M-060) |
| `tests/unit/ytdlp-args.test.ts:560` | yt-dlp gets the user's own cookies file | IMP-031 (M-039) |
| `apps/android/tests/storage-permission.test.tsx:188` | A file is opened without its type | IMP-042 (M-267) |
| `apps/android/tests/engine/test_creelbox_engine.py:482` | At most 200 entries are read | IMP-047 (M-092) |
| `apps/android/tests/engine/test_creelbox_engine.py:583` | H.264 wins at the same height | IMP-047 (M-266) |

## Stop and ask

Stop before a step that deletes data of users, moves stored data without a way back, needs a dependency that the
task does not name, changes a public file of a release, or waits for an owner decision (`OD-NNN`, field 6 of the task).

## Report

Write `docs/engineering-audit/implementation-reports/IMP-NNN.md`: closed entries, commands with their real results,
checks not done, decisions used, and other faults found on the way. Do not repair those in the same change.
