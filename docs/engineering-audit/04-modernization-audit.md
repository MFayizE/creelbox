# 04: Outdated Implementations and Modernization Audit

| | |
|---|---|
| **Task** | AUD-004 |
| **Project** | Creelbox (fork of Arroxy): desktop app, Android app, shared core, four internal packages, two Cloudflare Workers |
| **Commit** | `39e722d1`, branch `main` |
| **Method** | Reading source, manifests and installed library code; read-only scripts kept outside the repository; official documentation and release data read online on 24 December 2026. The app was not started, and nothing in it was changed |
| **Input** | `00-project-discovery.md` (DISC-001), `01-security-audit.md` (AUD-001), `02-architecture-audit.md` (AUD-002) |

---

## 1. Executive Modernization Summary & Decision Breakdown

### 1.1 Verdict

**The stack is current, and most of it should stay as it is.** A scan of 934 source files found no call to a function that the installed type definitions mark as deprecated. React code has no class components, no `forwardRef` and no legacy context. Electron code already uses `WebContentsView`, sandboxed renderers and the newer preload registration.

The real gaps are few, and most are small:

- **Two deadlines come from Electron.** Electron 46 removes the synchronous `safeStorage` methods, and Electron 47 removes the old `console-message` arguments. The code uses both. Electron plans 46 for 5 January 2027 and 47 for 2 March 2027.
- **The shipped runtime is one security release behind.** Electron 45.7.0 contains Node 24.23.0. Node 24.24.0 is a security release, and Electron 45.8.0 and later contain it.
- **Android does not say which WebView it needs.** The app calls functions that need Chrome 87 to 120, but it accepts version 60. An outdated phone may show a blank or broken screen with no explanation.
- **Three yt-dlp versions are pinned by hand in four places.** The parity checks still test August's version.
- **Python 3.11 has an end date.** Support ends on 31 October 2027, and yt-dlp drops old versions soon after.

No critical (`P0`) or high (`P1`) finding was made.

### 1.2 Decisions

| Decision | Findings | Meaning |
|---|---|---|
| `MODERNIZE` | 13 (MOD-001 to MOD-005, MOD-008 to MOD-015) | A better approach exists and the reason to change is present today |
| `MODERNIZE LATER` | 9 (MOD-006, MOD-007, MOD-016 to MOD-022) | A better approach exists, but it waits for a named event |
| `RETAIN` | 36 areas (section 6) | The current approach is the best fit, even where something newer exists |

| Priority | Findings |
|---|---|
| `P0`, `P1` | None |
| `P2` | MOD-001 to MOD-007 |
| `P3` | MOD-008 to MOD-022 |

### 1.3 All findings

| ID | Decision | Priority | Evidence | Finding | Area |
|---|---|---|---|---|---|
| MOD-001 | `MODERNIZE` | `P2` | `VERIFIED` | Electron and Node pins are behind published security releases | Desktop, CI |
| MOD-002 | `MODERNIZE` | `P2` | `VERIFIED` | Two Electron APIs in use are removed in Electron 46 and 47 | Desktop |
| MOD-003 | `MODERNIZE` | `P2` | `VERIFIED` code; effect `LIKELY` | Android declares no usable minimum WebView version | Android |
| MOD-004 | `MODERNIZE` | `P2` | `VERIFIED` | yt-dlp versions are pinned by hand in four places (R-08) | Media pipeline |
| MOD-005 | `MODERNIZE` | `P2` | `VERIFIED` | Explore shares the app's own WebView profile | Android |
| MOD-006 | `MODERNIZE LATER` | `P2` | `VERIFIED` dates; drop date `LIKELY` | Python 3.11 reaches end of life in October 2027 | Android |
| MOD-007 | `MODERNIZE LATER` | `P2` | `VERIFIED` | Queue and settings live in storage that Android may clear | Android |
| MOD-008 | `MODERNIZE` | `P3` | `VERIFIED` | Overrides silently cancel two dependency updates (R-15) | Tooling |
| MOD-009 | `MODERNIZE` | `P3` | `VERIFIED`, no harm today | Node type definitions are two major versions ahead (R-16) | Tooling |
| MOD-010 | `MODERNIZE` | `P3` | `VERIFIED` by running it | Profile copy needs administrator rights on Windows | Tooling |
| MOD-011 | `MODERNIZE` | `P3` | `VERIFIED` | The test-only check is a broken copy of a Knip feature | Tooling |
| MOD-012 | `MODERNIZE` | `P3` | `VERIFIED` | A leftover switch hides TypeScript 7 blockers | Packages |
| MOD-013 | `MODERNIZE` | `P3` | `VERIFIED`; folder effect `POSSIBLE` | Two old Android request patterns give wrong answers | Android |
| MOD-014 | `MODERNIZE` | `P3` | `VERIFIED` | Unknown and ageing options in the Android engine | Android |
| MOD-015 | `MODERNIZE` | `P3` | `VERIFIED` | Unused Tailwind and template build steps on Android | Android |
| MOD-016 | `MODERNIZE LATER` | `P3` | `VERIFIED` code; effect `LIKELY` | The download client ignores the system and app proxy | Desktop |
| MOD-017 | `MODERNIZE LATER` | `P3` | `VERIFIED`; speed `NOT VERIFIED` | Electron doubles as yt-dlp's Node, which keeps a fuse open | Desktop |
| MOD-018 | `MODERNIZE LATER` | `P3` | `VERIFIED` | Own macOS updater, needed only while builds are unsigned | Desktop |
| MOD-019 | `MODERNIZE LATER` | `P3` | `VERIFIED` | Downloads run under a service type limited to six hours | Android |
| MOD-020 | `MODERNIZE LATER` | `P3` | `VERIFIED` rules; gain `LIKELY` | The platform muxer blocks AV1 in MP4 before Android 14 | Android |
| MOD-021 | `MODERNIZE LATER` | `P3` | `VERIFIED` | Three mechanisms handle system bars and the keyboard | Android |
| MOD-022 | `MODERNIZE LATER` | `P3` | `VERIFIED` | Window position relies on a library last released in 2018 | Desktop |

### 1.4 Suggested order

1. **MOD-001** and **MOD-002** together, because the next Electron update forces the second one.
2. **MOD-003**, **MOD-004** and the small tooling fixes **MOD-008** to **MOD-012**. Each is a separate, small change.
3. **MOD-013** to **MOD-015** with the next Android change.
4. **MOD-005** as the technical basis for fixing SEC-010.
5. The `MODERNIZE LATER` items when their trigger arrives (section 8.3).

---

## 2. Stack Currency & Version Alignment Audit

### 2.1 How to read this section

"Latest" is what the npm registry, PyPI or the project's release page reported on 24 December 2026. `bunfig.toml` refuses packages younger than seven days, so a gap of a few days is intended and is not a finding.

### 2.2 Desktop and shared packages

| Component | In use | Released | Latest | Released | Verdict |
|---|---|---|---|---|---|
| Electron | 45.7.0 | 2026-12-09 | 45.8.2 | 2026-12-18 | Update: MOD-001 |
| Node (`.node-version`) | 24.21.0 | 2026-09-07 | 24.24.0 | 2026-12-07 | Update: MOD-001 |
| Node inside Electron 45.7.0 | 24.23.0 | | 24.24.0 in 45.8.0 and later | | Update: MOD-001 |
| React and React DOM | 19.3.1 | 2026-10-14 | 19.3.1 | 2026-10-14 | Current |
| TypeScript | 6.0.3 | 2026-04-16 | 7.1.2 | 2026-12-17 | Keep 6 for now: MOD-012 |
| Tailwind CSS | 4.3.5 | 2026-11-06 | 4.3.5 | 2026-11-06 | Current |
| `@base-ui/react` | 1.9.0 | 2026-10-09 | 1.10.0 | 2026-12-18 | Routine update |
| `@tanstack/react-table` | 9.3.1 | 2026-10-12 | 9.3.7 | 2026-12-22 | Routine update |
| `@dnd-kit/core` | 6.3.1 | 2024-12-05 | 6.3.1 | 2024-12-05 | Retain, watch the successor (section 6) |
| Vite+ | 1.1.0 | 2026-10-07 | 1.12.0 | 2026-12-24 | See 2.6 |
| Vitest | 5.0.3 | 2026-09-30 | 5.1.2 | 2026-11-25 | Moves with Vite+ |
| Knip | 6.56.0 | | 6.58.0 | 2026-12-23 | Routine update |
| Madge | 8.0.0 | 2024-08-05 | 8.0.0 | 2024-08-05 | Remove: MOD-011 |
| `electron-updater` | 6.8.11 | 2026-10-20 | 6.8.11 | 2026-10-20 | Current |
| `electron-builder` | 26.18.1 | 2026-10-26 | 26.18.0 tagged `latest` | 2026-10-20 | Current; the pin is newer than the tag |
| `electron-log` | 5.4.4 | 2026-05-14 | 5.4.4 | 2026-05-14 | Current |
| `electron-store` | 12.0.0 | 2026-10-12 | 12.0.0 | 2026-10-12 | Current |
| `electron-context-menu` | 5.1.0 | 2026-09-20 | 5.1.0 | 2026-09-20 | Current |
| `electron-window-state` | 5.0.3 | 2018-11-25 | 5.0.3 | 2018-11-25 | Unmaintained: MOD-022 |
| `make-fetch-happen` | 16.0.2 | 2026-11-23 | 16.0.2 | 2026-11-23 | Current; see MOD-016 |
| `cacache` | 21.0.2 | 2026-11-11 | 21.0.2 | 2026-11-11 | Current |
| `yauzl` | 3.4.0 | 2026-06-07 | 3.4.0 | 2026-06-07 | Current |
| `tar-stream` | 3.3.0 | 2026-11-23 | 3.3.0 | 2026-11-23 | Current |
| `marked` | 18.4.2 | 2026-12-15 | 18.4.4 | 2026-12-22 | Routine update |
| `jose` | 6.3.1 | 2026-12-08 | 6.3.1 | 2026-12-08 | Current |

### 2.3 Android and media

| Component | In use | Latest | Verdict |
|---|---|---|---|
| Capacitor core and Android | 9.2.0 (2026-12-11) | 9.2.1 (2026-12-22) | Routine update |
| `minSdk` / `targetSdk` | 26 / 37 | Capacitor supports API 26 and later | Correct |
| Android Gradle plugin | 9.4.1 | Chaquopy 17.2 accepts 7.3 to 9.5 | Inside the supported range |
| Chaquopy | 17.2.0 (2026-10-26) | 17.2.0 | Current |
| Python on Android | 3.11 | 3.10 to 3.15 offered by Chaquopy 17.2 | MOD-006 |
| `androidx.webkit` (through Capacitor) | 1.17.1 | 1.18.0 (2026-10-21) | Enough for MOD-005, which needs 1.9.0 |
| QuickJS-ng on Android | 0.18.0 (2026-11-01) | 0.19.0 (2026-12-23) | Update after the waiting period: its notes list security fixes |
| yt-dlp on Android | 2026.12.12 | 2026.12.12 (2026-12-13) | Current |
| `yt-dlp-ejs` | 0.9.0 | 0.9.0 (2026-12-05) | Current, and the exact version yt-dlp 2026.12.12 asks for |
| yt-dlp fallback on desktop | 2026.12.06 | 2026.12.12 | One release behind: MOD-004 |
| yt-dlp in the parity checks | 2026.08.19 | 2026.12.12 | Behind: MOD-004 |
| FFmpeg, macOS | 9.0.2 | 9.0.3 (2026-11-28), 9.1 (2026-11-20) | Retain; routine rebuild (section 6) |
| FFmpeg, Windows and Linux | 9.0.2 plus 17 commits | 9.0.3, 9.1 | Retain; routine rebuild (section 6) |

### 2.4 R-08: yt-dlp versions differ between surfaces — resolved as MOD-004

`VERIFIED`. The versions are real, but they do not mean what discovery feared:

- **Desktop users do not stay on 2026.12.06.** That version is only the fallback inside the app. Desktop asks the runtime index and then upstream for a newer release (`src/main/services/binary/UpstreamYtDlpIndex.ts:85` starts that check).
- **Android** starts with 2026.12.12 and can update itself.
- **The parity checks are the weak point.** Both use 2026.08.19, so a green check describes a version that nobody runs. yt-dlp has changed its rules for filtering formats since then.
- **The option catalog is not behind.** It is labelled `2026.03.17`, but a comparison with yt-dlp 2026.12.12 found all 360 of its option names there, and no option missing.

### 2.5 R-15 and R-16 — resolved as MOD-008 and MOD-009

**R-15** `VERIFIED`. Two entries in `overrides` win over newer direct pins:

| Package | Direct pin | Override | Installed | How it happened |
|---|---|---|---|---|
| `js-yaml` | 4.3.3 | 4.3.2 | 4.3.2 | Dependabot raised only the direct pin in `ff486e82` (2026-12-14) |
| `postcss` | 8.5.35 | 8.5.34 | 8.5.34 | Dependabot raised only the direct pin in `daacedac` (2026-12-23) |

Every other direct dependency of the root manifest is installed at its pinned version.

**R-16** `VERIFIED`, and harmless today. `@types/node` is 26.6.12, while the runtimes are Node 24. A scan of 5,959 uses of Node APIs (3,447 in the app and packages, 2,512 in scripts and configuration) found none that Node documents as added in version 24 or later. For `src/main` the same scan found nothing added in version 20 or later. The risk is future code, not present code.

Three Node versions are in play, which makes the wrong type version easier to miss:

| Where | Node version |
|---|---|
| Development and CI (`.node-version`) | 24.21.0 |
| Inside the packaged app (Electron 45.7.0) | 24.23.0 |
| Type definitions | 26.6.12 |

### 2.6 Tool chain

- **Vite+ is eleven minor releases behind, on purpose.** `.github/dependabot.yml` ignores `vite-plus`, `vite`, `vitest` and `oxlint`, because they must move together. That is a sound rule, but nothing reminds anyone to do it. No defect in 1.1.0 was found that affects this project, so there is no finding. A calendar reminder or a scheduled issue would be enough.
- **Bun** is pinned to 1.4.2 in CI. Version 1.5.0 appeared on 2026-12-18. No reason to change was found.

### 2.7 Workers manifests

| Worker | `compatibility_date` | Effect | Verdict |
|---|---|---|---|
| `feedback-upload` | 2026-06-08 | Cloudflare supports old dates "forever" | Retain |
| `feedback-viewer` | 2026-10-23 | Dates from 2026-08-04 switch on Node.js compatibility by default. The Worker does not use it | Retain |

- Both Workers use only web standards: `crypto.subtle`, `fetch`, streams and R2 bindings. The rate limiter uses the current `ratelimits` form, not the older `unsafe` one.
- The generated types in `workers/feedback-upload/src/worker-configuration.d.ts` match its date.
- Raise the date when a Worker is next changed, and read the flag list first. The Workers cannot be deployed for this fork today (R-10, SEC-033), so there is nothing to gain now.
- `jose` is used the recommended way: a cached remote key set and `jwtVerify` in `workers/feedback-viewer/src/feedbackLog.ts`.

---

## 3. Detailed Modernization Recommendations

### 3.1 Conventions

Long paths are shortened:

| Short form | Full path |
|---|---|
| `ENGINE_PY` | `apps/android/android/app/src/main/python/creelbox_engine.py` |
| `ENGINE_KT` | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt` |
| `EXPLORE_KT` | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt` |
| `CAPACITOR_BRIDGE` | `apps/android/node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/Bridge.java` |

- **Priorities.** `P2`: affects users or has a date attached. `P3`: maintenance, or affects developers only.
- **Sources** are numbered `[S1]` and so on, and listed in section 7.
- **Comparison tables** always start with the current approach.

### MOD-001: Electron and Node pins are behind published security releases

1. **Current implementation.** The app ships Electron 45.7.0. CI and development use Node 24.21.0.
2. **Classification and evidence.** `VERIFIED`.
   - `package.json:219` — `"electron": "45.7.0",`
   - `.node-version:1` — `24.21.0`
   - Running the installed Electron as Node reports Node 24.23.0 and Chrome 156.0.8078.129.
   - Node lists 24.22.1, 24.22.3 and 24.24.0 as security releases `[S1]`.
   - Electron 45.8.0 moved to Node 24.24.0 and took fixes from Chromium, V8, ANGLE, PDFium and Skia; 45.8.2 has Chrome 156.0.8078.159 `[S2]`.
3. **Affected component.** Desktop app (Electron); CI and development (Node).
4. **Limitations.** The app opens arbitrary websites in Explore, so browser fixes matter here. The packaged Node also runs yt-dlp's downloaded challenge scripts. Whether any of the fixed flaws can be reached through this app is `NOT VERIFIED`.
5. **Alternatives.**

   | Criterion | Electron 45.7.0, Node 24.21.0 | Electron 45.8.2, Node 24.24.0 | Electron 46 when stable |
   |---|---|---|---|
   | Security | Misses published fixes | Current | Current |
   | Performance | Same | Same | Not measured |
   | Reliability | Known | Patch-level change | Major version, new behaviour |
   | Maintainability | Good | Good | Needs MOD-002 first |
   | Compatibility | Full | Full, same major | Two removed APIs in use |
   | Ecosystem | Supported until April 2027 | Same line | Newer line |
   | Migration | None | Change two pins | Medium |
   | Complexity | Same | Same | Same |
   | Long-term viability | Falls behind each week | Good until April 2027 | Best |

6. **Priority.** `P2`.
7. **Recommendation.** Move to Electron 45.8.2 and Node 24.24.0. This gives the fixes without a major upgrade. Electron 45.8.2 passes the seven-day waiting rule on 25 December 2026.
8. **Migration and compatibility.** Change `package.json`, `bun.lock`, `.node-version` and the root `engines` entry together. User data is not affected.
9. **Risks.** Low. Explore and the packaged JavaScript runtime are the parts most exposed to a Chromium change.
10. **Verification.**
    - The packaged-app smoke test reports Node 24.24.0 as yt-dlp's runtime.
    - `check:tooling-contract` and the full test suite pass.
    - Manual: open three sites in Explore, download one YouTube video, and pass one sign-in.

### MOD-002: Two Electron APIs in use are removed in Electron 46 and 47

1. **Current implementation.** The local-client store encrypts secrets with the synchronous `safeStorage` methods. Startup diagnostics read renderer messages from the old positional arguments of `console-message`.
2. **Classification and evidence.** `VERIFIED`.
   - `src/main/control/clients/secretCipher.ts:23` — `if (!safeStorage.isEncryptionAvailable()) return false`
   - `src/main/control/clients/secretCipher.ts:34` — `return safeStorage.encryptString(plain)`
   - `src/main/control/clients/secretCipher.ts:36` — `decrypt: data => safeStorage.decryptString(data)`
   - `src/main/preloadDiagnostics.ts:72` — `const onConsoleMessage = (_event: unknown, level: number, message: string, line: number, sourceId: string): void => {`
   - Electron's documentation lists the `safeStorage` methods as removed in 46 and the arguments as removed in 47 `[S3]`.
   - Electron's schedule plans 46 for 5 January 2027 and 47 for 2 March 2027. Support for 45 ends on 27 April 2027 `[S4]`.
   - The linter's `typescript/no-deprecated` rule does not report either use. The first goes through the project's own `SafeStorage` interface, and the second is a parameter, not a call.
3. **Affected component.** Desktop main process.
4. **Limitations.** Both block the Electron upgrade. If the type check were skipped, message levels would arrive as `undefined`, and startup warnings would no longer be logged.
5. **Alternatives.**

   | Criterion | Old APIs | New APIs now | Change during the upgrade |
   |---|---|---|---|
   | Security | Same key stores | Same key stores, plus key rotation | Same as new |
   | Performance | Can block the main process on a keychain prompt | Does not block | Same as new |
   | Reliability | Works until 46 and 47 | Works on 45 and later | Two changes at once |
   | Maintainability | Deprecated | Clear | Mixed change is harder to review |
   | Compatibility | Ends in 46 and 47 | 45, 46, 47 | Same as new |
   | Ecosystem | Being removed | Documented replacement | Documented replacement |
   | Migration | None now, forced later | Small | Small, under time pressure |
   | Complexity | Low | `SecretCipher` becomes asynchronous | Same |
   | Long-term viability | None | Good | Good |

6. **Priority.** `P2`, because of the dates. Impact on users today is none: the client store works only with the `agentControl` release flag, and the listener only writes diagnostics.
7. **Recommendation.** Change both now, on Electron 45, where old and new exist side by side.
   - Use `isAsyncEncryptionAvailable`, `encryptStringAsync` and `decryptStringAsync`.
   - Read `level`, `message`, `lineNumber` and `sourceId` from the event. `level` becomes a word, such as `warning`, instead of a number.
8. **Migration and compatibility.** Electron states that `decryptStringAsync` reads data written by `encryptString`, so stored secrets survive. The Linux check for the `basic_text` fallback uses `getSelectedStorageBackend`; whether that method still describes the asynchronous backend is `NOT VERIFIED` and must be checked first.
9. **Risks.** Low. The cipher interface changes from immediate to promised results, so every caller in `src/main/control/clients` must wait for it.
10. **Verification.**
    - A text search finds none of the three old method names and no listener with five parameters.
    - A test decrypts a secret that the old method wrote.
    - The type check passes against the Electron 46 beta definitions in a throwaway copy.

### MOD-003: Android declares no usable minimum WebView version

1. **Current implementation.** `apps/android/capacitor.config.ts` sets neither `android.minWebViewVersion` nor `server.errorPath`. Capacitor then accepts WebView 60 and only writes a log line below it.
2. **Classification and evidence.** Code `VERIFIED`; effect on an old phone `LIKELY`, not tested.
   - `apps/android/capacitor.config.ts:9` — `android: {backgroundColor: '#071b18', allowMixedContent: false, captureInput: true, webContentsDebuggingEnabled: true},`
   - `CAPACITOR_BRIDGE:94` — `public static final int DEFAULT_ANDROID_WEBVIEW_VERSION = 60;`
   - `CAPACITOR_BRIDGE:284` — `Logger.error(MINIMUM_ANDROID_WEBVIEW_ERROR);`
   - `src/shared/pathLimits.ts:65` — `const graphemeSegmenter = new Intl.Segmenter(undefined, {granularity: 'grapheme'})` runs while the file loads, and needs Chrome 87
   - `src/shared/qualitySorter.ts:12` — `const sortedVideo = video.toSorted((a, b) => {` needs Chrome 110
   - `src/shared/bulkUrls.ts:211` — `if (!URL.canParse(cleaned)) {` needs Chrome 120
   - `apps/android/vite.config.ts:30` — `build: {outDir: 'dist', emptyOutDir: true, target: 'es2020', cssMinify: true, sourcemap: false, reportCompressedSize: false},` lowers syntax only; it does not add missing functions
   - The existing Android build in `apps/android/dist` contains all three. Browser versions are from `[S5]`.
3. **Affected component.** Android app, on phones whose WebView is not updated.
4. **Limitations.** Below 87, the script should stop while loading, which leaves a blank screen. From 87 to 109, sorting formats should fail. From 110 to 119, pasting several links should fail. The user is never told that the WebView is the cause. Most phones update WebView through the Play Store, so the number affected is probably small.
5. **Alternatives.**

   | Criterion | No declared floor | Floor of 120 with an error page | Add missing functions (polyfills) |
   |---|---|---|---|
   | Security | Accepts very old engines | Refuses engines without fixes | Accepts very old engines |
   | Performance | Same | Same | Larger script |
   | Reliability | Fails in unclear ways | Fails once, with a reason | Works on more phones |
   | Maintainability | Hidden rule | One visible number | A list to maintain |
   | Compatibility | Claims Android 8 with any WebView | Android 8 with a current WebView | Widest |
   | Ecosystem | Capacitor default | Capacitor's own setting | Extra dependency |
   | Migration | None | Very small | Small |
   | Complexity | None | One static page | Medium |
   | Long-term viability | Gets worse with each new function | Good | Ongoing work |

6. **Priority.** `P2`.
7. **Recommendation.** Set `android.minWebViewVersion` to 120. Add a static page through `server.errorPath` that asks the user to update "Android System WebView". Set the build target to `chrome120`, so that the build and the promise agree. If a lower floor is wanted, replacing the one `URL.canParse` call allows 110.
8. **Migration and compatibility.** Users below the floor see the page instead of a broken app. The page cannot use Capacitor plugins on Android `[S6]`, so it must be plain HTML with its own translations.
9. **Risks.** Low. Some people on 110 to 119 can use most of the app today and would be stopped. Huawei WebViews have a separate setting with its own numbering.
10. **Verification.**
    - An emulator image with an old WebView shows the page; one with a current WebView opens the app.
    - A build check searches the Android bundle for functions newer than the floor. The project's lint setup or a small script can do it.

### MOD-004: yt-dlp versions are pinned by hand in four places (R-08)

1. **Current implementation.** Desktop's fallback, Android's package and two parity checks each hold their own version text.
2. **Classification and evidence.** `VERIFIED`.
   - `src/main/services/binary/BundledRuntimeBinaryIndex.ts:4` — `const YT_DLP_VERSION = '2026.12.06'`
   - `apps/android/android/app/build.gradle:70` — `install("yt-dlp==2026.12.12")`
   - `scripts/check-selection-parity.ts:44` — `const YT_DLP = {version: '2026.08.19', sha256: '1fa6733c37ea6fb51c99ad8fe785e7b7e5f3246c9b980230329d4fb72ed8d4d6'}`
   - `scripts/check-filename-parity.ts:40` — `const YT_DLP = {version: '2026.08.19', sha256: '1fa6733c37ea6fb51c99ad8fe785e7b7e5f3246c9b980230329d4fb72ed8d4d6'}`
   - Between 2026.08.19 and 2026.12.12, `YoutubeDL.py` gained numeric fields for format filters, including `aspect_ratio`, `quality` and `language_preference`. The 2026.12.12 notes list "Fix format filtering of numeric string values" `[S7]`.
   - `packages/yt-dlp-bridge/src/generated/ytdlp-options.json:2088` — `"ytDlpVersion": "2026.03.17"` is only an old label; the option names match 2026.12.12.
3. **Affected component.** Parity checks, desktop fallback, Android build.
4. **Limitations.** The parity checks exist so that the app's copy of yt-dlp's format sorting cannot drift unnoticed. While they test August's version, a drift since August stays hidden. Whether any case now differs is `NOT VERIFIED`, because the checks were not run.
5. **Alternatives.**

   | Criterion | Four hand-written pins | One shared pin file | Always test the newest release |
   |---|---|---|---|
   | Security | Hashes checked | Hashes checked | Hash cannot be pinned |
   | Performance | Same | Same | Same |
   | Reliability | Checks an unused version | Checks the shipped version | Unrelated pull requests can fail |
   | Maintainability | Four edits, easy to forget | One edit | No edits, surprise failures |
   | Compatibility | Same | Same | Same |
   | Ecosystem | Not usual | Same idea as the FFmpeg pin file | Common for nightly jobs |
   | Migration | None | Small | Small |
   | Complexity | Low, but hidden | Low | Medium |
   | Long-term viability | Drifts again | Good | Good only as a separate job |

6. **Priority.** `P2`.
7. **Recommendation.** Create one pin file with version and hashes, next to `FfmpegPackagePins.ts`. Read it from the desktop fallback and both checks. For Gradle, add a contract test that compares the text in `build.gradle` with the pin file. The existing Android engine test already compares its own constant with the Gradle pin and is a good model. Regenerate the option catalog at the same time, so that its label is true.
8. **Migration and compatibility.** First raise the two parity pins to 2026.12.12 alone, and repair any difference the checks show. Then introduce the shared file. No user data changes.
9. **Risks.** Low. The first run on the new version may show real differences, which is the purpose.
10. **Verification.**
    - Both parity checks pass with 2026.12.12.
    - A text search finds the version in the pin file, in `build.gradle` and in tests or comments only.
    - Changing the Gradle pin alone makes the contract test fail.

### MOD-005: Explore shares the app's own WebView profile

1. **Current implementation.** Explore opens each tab as a plain `WebView`. All tabs, and the app's own page, use the default WebView profile. Signing out therefore needs a global command.
2. **Classification and evidence.** `VERIFIED`. See SEC-010 and SEC-025 for the privacy side.
   - `EXPLORE_KT:81` — `val wv = WebView(context)`
   - `EXPLORE_KT:563` — `CookieManager.getInstance().removeAllCookies(null)`
   - `ENGINE_KT:949` — `else SiteCookies.forUrl(url, imported) { CookieManager.getInstance().getCookie(it) }`
   - `apps/android/android/variables.gradle:11` — `androidxWebkitVersion = '1.17.1'`
   - AndroidX WebKit has offered separate profiles since 1.9.0. Each profile has its own cookies and web storage, and `CookieManager.getInstance` keeps meaning the default profile `[S8]`.
3. **Affected component.** Android Explore, and the cookie hand-over to the engine.
4. **Limitations.** The app cannot clear website storage without also clearing its own saved queue and settings, because both are in the same profile (see MOD-007). That is why SEC-010's "clear" leaves data behind.
5. **Alternatives.**

   | Criterion | Shared default profile | AndroidX profile for Explore | Custom Tabs (external browser) |
   |---|---|---|---|
   | Security | Websites and app share one store | Separate stores | Fully separate |
   | Performance | Same | One more profile on disk | Separate app |
   | Reliability | Known | Needs a runtime feature check | High |
   | Maintainability | Special clearing code | Clear the profile's own stores | Little code |
   | Compatibility | All WebViews | Only where `MULTI_PROFILE` is supported | All phones with a browser |
   | Ecosystem | Default | Official AndroidX API | Official API |
   | Migration | None | Users sign in once more | Loses the "Download" button and cookies |
   | Complexity | Low | Medium | Removes the feature |
   | Long-term viability | Weak for privacy | Good | Does not fit the product |

6. **Priority.** `P2`, the same as SEC-010.
7. **Recommendation.** Add `androidx.webkit` as a direct dependency. Create an `explore` profile and assign it with `WebViewCompat.setProfile` before anything else is done with the tab. Read cookies for the engine from that profile's cookie manager. Keep today's path when `WebViewFeature.MULTI_PROFILE` is missing.
8. **Migration and compatibility.**
   - Four places must change together: cookie settings for a new tab, the sign-in check, sign-out, and the engine's cookie source.
   - Existing sign-ins stay in the default profile. Android's API returns cookies without their full attributes, so do not copy them. Clear them once and ask the user to sign in again.
   - `ProfileStore.deleteProfile` fails while the profile is loaded in the running app `[S8]`. Sign-out must therefore clear the profile's cookies and web storage. Deleting the profile is only possible early in the next start.
   - Backup rules (SEC-025) must also cover the new profile's folder. Its path is `NOT VERIFIED`.
9. **Risks.** Medium. A missed call to `CookieManager.getInstance` would read the wrong store and look like a lost sign-in. The oldest WebView that supports the feature is `NOT VERIFIED`; the runtime check makes this safe.
10. **Verification.**
    - A device test signs in, signs out, and finds no cookies or web storage for the site, while the app's queue and settings remain.
    - A signed-in download still works.
    - The same test passes with the feature check forced to "not supported".
    - `CookieManager.getInstance` appears only in the fallback.

### MOD-006: Python 3.11 reaches end of life in October 2027

1. **Current implementation.** The Android engine runs on Python 3.11 through Chaquopy.
2. **Classification and evidence.** Dates `VERIFIED`; yt-dlp's future drop `LIKELY`.
   - `apps/android/android/app/build.gradle:68` — `version = "3.11"`
   - Python 3.11 is supported until 31 October 2027 `[S9]`.
   - yt-dlp 2026.12.12 already requires Python 3.11 or newer `[S10]`. It dropped 3.10 on 26 October 2026, in the month that version ended, and says it follows Python's own schedule `[S11]`.
   - `apps/android/android/app/src/main/python/creelbox_updates.py:344` — `if python and not (isinstance(python, str) and _allows(python, tuple(sys.version_info[:3]))):` refuses a yt-dlp that needs a newer Python.
3. **Affected component.** Android engine, and its own yt-dlp updates.
4. **Limitations.** Python 3.11 is now the oldest version yt-dlp accepts. After the drop, installed apps can no longer update yt-dlp themselves. YouTube changes often, so those apps would slowly stop working until the user installs a new APK.
5. **Alternatives.**

   | Criterion | Python 3.11 | Python 3.13 | Python 3.15 |
   |---|---|---|---|
   | Security | Fixes until October 2027 | Fixes until October 2029 | Fixes until October 2031 |
   | Performance | Known | Not measured on a phone | Not measured on a phone |
   | Reliability | Proven here | Mature, more than two years old | Released in October 2026 |
   | Maintainability | Ends soon | Good | Good |
   | Compatibility | 32-bit and 64-bit | 64-bit only | 64-bit only |
   | Ecosystem | yt-dlp's oldest accepted version | Fully supported by yt-dlp and Chaquopy 17.2 | Supported, little experience yet |
   | Migration | None | Small | Small |
   | Complexity | Same | Same | Same |
   | Long-term viability | Ten months | Good | Best, once proven |

6. **Priority.** `P2`, with a date.
7. **Recommendation.** Move to Python 3.13 in the first half of 2027. It leaves two years of support and avoids a version only two months old. Both Python packages are pure Python, so no compiled part has to be found for the new version.
8. **Migration and compatibility.**
   - `apps/android/android/app/build.gradle:22` — `abiFilters "arm64-v8a", "x86_64"` shows that the app is already 64-bit only, so nobody loses support.
   - The build computer needs the same Python minor version. Change `android-ci.yml`, `release.yml` and the build notes together.
   - Update files already on the phone must load under the new Python.
9. **Risks.** Low to medium. Threads, TLS and certificate handling behave slightly differently between Python versions.
10. **Verification.**
    - The Python engine tests pass under 3.13.
    - On an Android 8 and an Android 16 device: one download, one cancel, one merge, one yt-dlp update and one rollback.
    - An app upgraded from a build with 3.11 and an installed yt-dlp update still starts its engine.

### MOD-007: Queue and settings live in storage that Android may clear

1. **Current implementation.** The Android page keeps its queue, settings, profiles and preferences in `window.localStorage`.
2. **Classification and evidence.** `VERIFIED`. See ARCH-003 and ARCH-015.
   - `apps/android/src/bridge/queueStorage.ts:40` — `window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(snapshot.slice(0, 150)))`
   - `apps/android/src/bridge/installAndroidBridge.ts:45` — `window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))`
   - Capacitor's storage guide says that local storage "must be considered transient" `[S12]`.
   - Download results already use a safer way: `DownloadJournal.kt` writes them on the native side.
3. **Affected component.** Android app state.
4. **Limitations.** Android can clear this data when space is low. All rows are written as one text each time, errors are swallowed, and the native side cannot read the queue without the page. Website data and app data share one store (MOD-005).
5. **Alternatives.**

   | Criterion | `localStorage` | Native file with atomic writes | Capacitor Preferences or DataStore | Room / SQLite |
   |---|---|---|---|---|
   | Security | Shares the WebView profile | App-private | App-private | App-private |
   | Performance | Blocks the page | In the background | Fine for small data | Best for many rows |
   | Reliability | May be cleared | Durable, old copy survives a crash | Durable | Durable, transactions |
   | Maintainability | No version, no checks | Can reuse the desktop's schemas | Key by key | Schema and migrations |
   | Compatibility | Already there | Already there | New plugin | New library |
   | Ecosystem | Not advised for app data | Same pattern as `DownloadJournal.kt` | Official; meant for small data | Official; meant for large data |
   | Migration | None | Read once, write once | Read once, write once | Largest |
   | Complexity | Low | Low to medium | Low | High |
   | Long-term viability | Weak | Good | Good for settings | Good, more than needed |

6. **Priority.** `P2`.
7. **Recommendation.** Store queue and settings as versioned JSON in app-private files, written by the native side with an atomic replace. Check them with the schemas that desktop already has. This fits the existing journal, adds no library and gives the engine access to the queue. Room is worth its cost only if the app later searches or pages through history.
8. **Migration and compatibility.** Trigger: do this after ARCH-003 (save every row) and ARCH-006 (stop building on the browser mock), because both rewrite the same code. On first start, read the old keys, write the files, verify them, and delete the keys one release later. Decide whether backups should include the new files (SEC-025).
9. **Risks.** Medium. A mistake loses the user's queue. Keep the old keys until the next release.
10. **Verification.**
    - An upgrade test with 300 rows keeps all of them.
    - Killing the app during a write leaves the previous file readable.
    - Clearing WebView data leaves queue and settings in place.

### MOD-008: Overrides silently cancel two dependency updates (R-15)

1. **Current implementation.** `package.json` pins `js-yaml` and `postcss` twice, with different versions. The override wins.
2. **Classification and evidence.** `VERIFIED`.
   - `package.json:227` — `"js-yaml": "4.3.3",` against `package.json:261` — `"js-yaml": "4.3.2",`
   - `package.json:234` — `"postcss": "8.5.35",` against `package.json:263` — `"postcss": "8.5.34",`
   - `scripts/check-dependency-pins.mjs:15` — `const SECTIONS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']` does not include `overrides`.
3. **Affected component.** Dependency management. `js-yaml` also ships in the app through `electron-updater`.
4. **Limitations.** Dependabot updates the direct pin and not the override. The pull request looks complete, but nothing changes. A security update could be lost the same way.
5. **Alternatives.**

   | Criterion | Two unrelated pins | Compare them in `check:pins` | Remove the overrides |
   |---|---|---|---|
   | Security | An update can be lost | A lost update fails CI | Other packages may pull older versions |
   | Performance | Same | Same | Same |
   | Reliability | Misleading | Clear | Depends on other packages |
   | Maintainability | Hidden trap | One extra edit, clearly requested | Fewest lines |
   | Compatibility | Same | Same | Must be tested |
   | Ecosystem | Works in Bun | Works in Bun | Works in Bun |
   | Migration | None | Very small | Small, with a lockfile review |
   | Complexity | Low | About ten lines | Low |
   | Long-term viability | Will happen again | Good | Good if still possible |

6. **Priority.** `P3`.
7. **Recommendation.** Set both overrides to the newer version. Extend `check-dependency-pins.mjs`, so that it fails when a package has a direct pin and a different override. Review each remaining override once: some were added for flaws that newer parents may have fixed.
8. **Migration and compatibility.** Both are patch updates. The lockfile changes with them.
9. **Risks.** Very low.
10. **Verification.** The check fails on today's manifest and passes after the fix. The installed `js-yaml` reports 4.3.3 and `postcss` reports 8.5.35.

### MOD-009: Node type definitions are two major versions ahead (R-16)

1. **Current implementation.** `@types/node` 26.6.12 describes Node 26. The app runs on Node 24.
2. **Classification and evidence.** `VERIFIED`, no harm today (section 2.5).
   - `package.json:209` — `"@types/node": "26.6.12",`, and the same in `packages/creelbox-mcp`, `packages/yt-dlp-bridge` and `packages/ytdlp-errors`
   - `packages/creelbox-mcp/package.json:32` — `"node": ">=20"` promises support for even older versions
   - The major and minor number of `@types/node` follow the Node version they describe `[S13]`.
3. **Affected component.** Type checking of desktop, scripts and packages.
4. **Limitations.** The compiler accepts a function that exists only in Node 25 or 26. The error then appears at run time, in the packaged app.
5. **Alternatives.**

   | Criterion | Types 26 | Types 24.19.5 | Types of the oldest promised version |
   |---|---|---|---|
   | Security | Same | Same | Same |
   | Performance | Same | Same | Same |
   | Reliability | Errors found at run time | Errors found at compile time | Strictest |
   | Maintainability | Dependabot raises it | Needs one ignore rule | Several versions to maintain |
   | Compatibility | Describes the wrong Node | Matches the app's Node | Matches the packages' promise |
   | Ecosystem | Newest | Maintained, released 2026-12-10 | Maintained |
   | Migration | None | Very small | Small |
   | Complexity | Low | Low | Medium |
   | Long-term viability | Drifts further | Moves with Electron | Good for published packages |

6. **Priority.** `P3`.
7. **Recommendation.** Pin `@types/node` to 24.19.5 in all four manifests. Add an ignore rule for its major versions to `.github/dependabot.yml`. Raise it when Electron moves to a new Node major. The packages are not published today (ARCH-022), so per-package versions are not worth the effort yet.
8. **Migration and compatibility.** No API in use is newer than Node 24, so no code change is expected.
9. **Risks.** Very low. Another package might bring its own copy of the newer types; whether this happens is `NOT VERIFIED`.
10. **Verification.** The type check passes. A test line that calls a function added in Node 25 fails to compile.

### MOD-010: Profile copy needs administrator rights on Windows

1. **Current implementation.** The startup checks copy an app profile with `robocopy /COPYALL`.
2. **Classification and evidence.** `VERIFIED` by running it.
   - `scripts/startup/provisionProfile.ts:34` — `execFileSync('robocopy', [from, to, '/E', '/COPYALL', '/NFL', '/NDL', '/NJH', '/NJS'])`
   - `src/main/services/binary/ProbeVerdictCache.ts:72` — `if (stat.size !== recorded.size || stat.mtimeMs !== recorded.mtimeMs) return null` is why exact file times matter.
   - Results on a small test folder, without administrator rights:

   | Method | Result | File time kept exactly |
   |---|---|---|
   | `robocopy /COPYALL` | Exit code 16: "You do not have the Manage Auditing user right" | Nothing copied |
   | `robocopy /COPY:DAT /DCOPY:DAT` | Exit code 1, which means success | **Yes** |
   | Node 24.23.0 `fs.cpSync` with `preserveTimestamps` | Success | No, 100 nanoseconds off |
   | Bun 1.4.5 `fs.cpSync` with `preserveTimestamps` | Success | No, cut to whole milliseconds |

3. **Affected component.** Startup checks and two unit tests on Windows (part of R-12).
4. **Limitations.** `/COPYALL` also copies ownership and audit settings, which needs a special right. The checks need neither.
5. **Alternatives.**

   | Criterion | `/COPYALL` | `/COPY:DAT /DCOPY:DAT` | Node `fs.cp` |
   |---|---|---|---|
   | Security | Needs a special right | Normal user | Normal user |
   | Performance | Good | Good | Good |
   | Reliability | Fails for normal users | Works | Works, but changes the time slightly |
   | Maintainability | Same line | Same line | One method for all systems |
   | Compatibility | Administrators only | All Windows users | All systems |
   | Ecosystem | Built into Windows | Built into Windows | Built into Node |
   | Migration | None | One line | Small |
   | Complexity | Low | Low | Lowest |
   | Long-term viability | Broken today | Good | Good once times are exact |

6. **Priority.** `P3`.
7. **Recommendation.** Replace `/COPYALL` with `/COPY:DAT` and add `/DCOPY:DAT`. **Do not move to `fs.cp`**: it looks more modern, but it breaks the exact comparison that this code exists to protect.
8. **Migration and compatibility.** Windows only. Exit codes keep their meaning.
9. **Risks.** Very low.
10. **Verification.** `tests/unit/startup-provision-profile.test.ts` passes on Windows without administrator rights. It already checks file times.

### MOD-011: The test-only check is a broken copy of a Knip feature

1. **Current implementation.** `scripts/find-test-only-exports.mjs` uses Madge to look for source files that only tests import.
2. **Classification and evidence.** `VERIFIED`. The fault is described in ARCH-023.
   - `scripts/find-test-only-exports.mjs:32` — `if (!srcFile.startsWith('src/')) continue` skips every file
   - `package.json:77` — `"knip:test-only": "node scripts/find-test-only-exports.mjs",`
   - `package.json:230` — `"madge": "8.0.0",` is used by this script only
   - Madge's last release is from 2024-08-05, and it asks for TypeScript 5.4 to 5.x. The project uses TypeScript 6.
   - Knip, already installed, has a production mode that leaves out test files `[S14]`.
3. **Affected component.** Dead-code checks.
4. **Limitations.** The command always reports success. It gives false confidence, and it keeps a package outside its supported TypeScript range.
5. **Alternatives.**

   | Criterion | Madge script | `knip --production` | Repair the script |
   |---|---|---|---|
   | Security | One more package tree | No new package | One more package tree |
   | Performance | Fast | Heavy on memory (R-12) | Fast |
   | Reliability | Never reports | Maintained tool | Works until paths change |
   | Maintainability | Own code | Configuration only | Own code |
   | Compatibility | Outside its TypeScript range | Current | Outside its TypeScript range |
   | Ecosystem | No release since 2024 | Released this week | No release since 2024 |
   | Migration | None | Small | Very small |
   | Complexity | 50 lines | A few marks in `knip.json` | 50 lines |
   | Long-term viability | Poor | Good | Poor |

6. **Priority.** `P3`.
7. **Recommendation.** Mark the production entry points in `knip.json` with `!`, and let `knip:test-only` run `knip --production`. Then remove the script and Madge.
8. **Migration and compatibility.** Developer tooling only. The first correct run will list real files; ARCH-023 names some of them. Run it in CI rather than on small computers, because Knip used more than 6 GB there (R-12).
9. **Risks.** Low. Missing production marks cause false reports at first.
10. **Verification.** Add a file that only a test imports: the command must report it. Remove the file: the command must pass.

### MOD-012: A leftover switch hides TypeScript 7 blockers

1. **Current implementation.** All four packages set `"ignoreDeprecations": "6.0"`.
2. **Classification and evidence.** `VERIFIED`.
   - `packages/creelbox-control/tsconfig.json:6`, `packages/creelbox-mcp/tsconfig.json:6`, `packages/yt-dlp-bridge/tsconfig.json:7` and `packages/ytdlp-errors/tsconfig.json:6` — `"ignoreDeprecations": "6.0",`
   - TypeScript 6.0.3 reports no option problem for any of the seven `tsconfig.json` files with the switch removed. A control case with old options produced three, so the test works.
   - TypeScript 7 does not support options that were deprecated in 6 and reports them as errors `[S15]`.
3. **Affected component.** Four internal packages.
4. **Limitations.** The switch has no use today. If someone adds a deprecated option later, no warning appears, and TypeScript 7 then fails.
5. **Alternatives.**

   | Criterion | Keep the switch | Remove it, stay on 6 | Move to TypeScript 7 now |
   |---|---|---|---|
   | Security | Same | Same | Same |
   | Performance | Same | Same | Much faster checks, according to Microsoft |
   | Reliability | Warnings hidden | Warnings visible | New compiler |
   | Maintainability | Misleading | Clear | Two compilers during the change |
   | Compatibility | Full | Full | Three tests use the old compiler API |
   | Ecosystem | Same | Same | Some tools still need version 6 |
   | Migration | None | Four deleted lines | Medium |
   | Complexity | Low | Lowest | Medium |
   | Long-term viability | Poor | Good | Best, later |

6. **Priority.** `P3`.
7. **Recommendation.** Delete the four lines. **Stay on TypeScript 6 for now.** Three tests import the compiler as a library: `tests/scripts/dev-env-preinstall.test.ts`, `tests/unit/no-native-title.test.ts` and `tests/unit/renderer-bootstrap.test.ts`. Version 7 has a new and different interface for that. Move to 7 when the Vite+ release in use supports it and those tests are adapted, or use Microsoft's side-by-side package.
8. **Migration and compatibility.** None for this step.
9. **Risks.** Very low.
10. **Verification.** `tsc --noEmit` passes in all four packages without the switch.

### MOD-013: Two old Android request patterns give wrong answers

1. **Current implementation.** The notification permission uses the old request call and does not wait for the user's answer. Opening the save folder asks first whether some app can handle it.
2. **Classification and evidence.** Permission `VERIFIED`; folder effect `POSSIBLE`.
   - `ENGINE_KT:121` — `ActivityCompat.requestPermissions(`
   - `ENGINE_KT:126` — `call.resolve(JSObject().apply { put("granted", false); put("requested", true) })` answers before the user has decided
   - `ENGINE_KT:140` — `requestPermissionForAlias("storage", call, "handleStoragePermission")` shows the better way, a few lines below
   - `ENGINE_KT:672` — `if (intent.resolveActivity(context.packageManager) != null) {`, while the manifest has no `<queries>` entry
   - Since Android 11, an app sees other apps only in a limited way `[S16]`.
3. **Affected component.** Android settings and save folder.
4. **Limitations.** The page always receives "not granted" for a new request, even when the user agrees. For the folder, the check may return nothing although a file manager exists. The code then opens the general Downloads list instead of the chosen folder.
5. **Alternatives.**

   | Criterion | Current calls | Capacitor permission callback, open directly | Own code with Activity Result |
   |---|---|---|---|
   | Security | Same | Same | Same |
   | Performance | Same | Same | Same |
   | Reliability | Wrong or early answers | Real answers | Real answers |
   | Maintainability | Two styles in one file | One style | A third style |
   | Compatibility | All versions | All versions | All versions |
   | Ecosystem | Old Android pattern | The framework's own pattern | Current Android pattern |
   | Migration | None | Small | Medium |
   | Complexity | Low | Low | Medium |
   | Long-term viability | Weak | Good | Good |

6. **Priority.** `P3`.
7. **Recommendation.** Declare the notification permission as an alias, and answer in a `@PermissionCallback`, as storage does. For the folder, start the activity directly and catch `ActivityNotFoundException`; only then open Downloads. Also remove two version checks that can never matter with `minSdk` 26, in `CreelboxDownloadService.kt` line 135 and `ENGINE_KT` line 732.
8. **Migration and compatibility.** The reply gains a real `granted` value. Check the page code that reads `requested`.
9. **Risks.** Low.
10. **Verification.** On Android 13 or later: agree and refuse once each, and compare the reply. On Android 11 and 16: choose a folder and open it from the app.

### MOD-014: Unknown and ageing options in the Android engine

1. **Current implementation.** The engine passes an option that yt-dlp does not know, keeps two empty conditions, and hard-codes values that age.
2. **Classification and evidence.** `VERIFIED` against yt-dlp 2026.12.12 `[S17]`.
   - `ENGINE_PY:457` — `"yes_playlist": want_playlist,`; yt-dlp knows only `noplaylist`, which the line above already sets
   - `ENGINE_PY:472` and `ENGINE_PY:1072` — `if True:`
   - `apps/android/android/app/src/main/python/creelbox_links.py:22` — `_USER_AGENT = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"`; yt-dlp itself now uses Chrome 153 to 159
   - `ENGINE_PY:233` — `"player_client": ["tv_downgraded", "ios_producer"],` are both still valid names, but no longer among yt-dlp's normal defaults
   - `ENGINE_PY:194` — `opts: dict[str, Any] = {"remote_components": ["ejs:github"]}` always allows downloaded scripts, although the matching package is built in (see SEC-030). Desktop allows this only when it is needed.
3. **Affected component.** Android engine.
4. **Limitations.** The unknown option does nothing and suggests otherwise. An old browser name makes some sites answer differently, or refuse.
5. **Alternatives.**

   | Criterion | Current values | Clean up and follow yt-dlp | Remove the fallback clients |
   |---|---|---|---|
   | Security | Remote scripts always allowed | Allowed only when needed | Same as current |
   | Performance | Same | Same | Same |
   | Reliability | Ages without notice | Updated with yt-dlp | Loses a second attempt |
   | Maintainability | Misleading lines | Clear | Clear |
   | Compatibility | Same | Same | Fewer videos may work |
   | Ecosystem | Own values | yt-dlp's own helper | yt-dlp's defaults |
   | Migration | None | Small | Small |
   | Complexity | Unneeded nesting | Lower | Lowest |
   | Long-term viability | Weak | Good | Depends on YouTube |

6. **Priority.** `P3`.
7. **Recommendation.** Remove the unknown option and the empty conditions. Take the browser name from yt-dlp's own helper, or from the phone's WebView. Allow remote scripts only if the built-in package is missing or does not match. Keep the fallback clients: an existing engine test already checks that both names exist in the pinned yt-dlp.
8. **Migration and compatibility.** None for users.
9. **Risks.** Low. The remote-script change needs care: an updated yt-dlp may ask for a newer script package. The update code already refuses such versions.
10. **Verification.** Engine tests pass. A new test compares every option name the engine passes with the list documented in the installed yt-dlp. A YouTube download works in flight mode for scripts, with GitHub blocked.

### MOD-015: Unused Tailwind and template build steps on Android

1. **Current implementation.** The Android build loads the Tailwind plugin, but no Tailwind style reaches the app. The Gradle files still contain parts of the Capacitor template and older notations.
2. **Classification and evidence.** `VERIFIED`. See ARCH-027 for other template leftovers.
   - `apps/android/src/main.tsx:11` — `import './ui/androidPrototype.css'` is the only style sheet of the app
   - `apps/android/src/android.css:1` — `@import '../../../src/renderer/src/styles.css';` is imported by no file; all 119 lines are unused
   - `apps/android/vite.config.ts:15` — `plugins: [react(), tailwindcss(), Icons({compiler: 'jsx', jsx: 'react'})],`
   - The built style sheet contains no Tailwind layer.
   - `apps/android/android/build.gradle:11` — `classpath 'com.google.gms:google-services:4.5.0'`; no `google-services.json` exists in the repository
   - `apps/android/android/build.gradle:29` — `delete rootProject.buildDir`; Gradle has deprecated `buildDir` and names `layout.buildDirectory` instead `[S18]`
3. **Affected component.** Android build.
4. **Limitations.** The unused style sheet misleads readers. It looks as if Android shares the desktop's design system. The Google plugin is downloaded in every clean build for nothing.
5. **Alternatives.**

   | Criterion | Keep | Remove unused parts, use current notation | Rewrite in Kotlin DSL |
   |---|---|---|---|
   | Security | Unused plugin on the build path | Smaller build path | Smaller build path |
   | Performance | Extra build work | Slightly faster | Slightly faster |
   | Reliability | Works | Works | New files to prove |
   | Maintainability | Misleading | Clear | Clear |
   | Compatibility | At risk with a later Gradle | Ready | Ready |
   | Ecosystem | Old template | Same as today's template style | Google's preferred form |
   | Migration | None | Small | Medium |
   | Complexity | Higher | Lower | Similar |
   | Long-term viability | Weak | Good | Good |

6. **Priority.** `P3`.
7. **Recommendation.** Delete `android.css`, the Tailwind plugin in the Android configuration, and the Google classpath with its condition in `app/build.gradle`. Replace `buildDir`. Keep `cordovaAndroidVersion` in `variables.gradle`: it looks unused, but Capacitor's own build files read it. A move to Kotlin DSL brings no benefit here, because Capacitor generates Groovy files.
8. **Migration and compatibility.** None for users.
9. **Risks.** Low. `cap sync` may expect some template variables. Remove one item at a time.
10. **Verification.** The built style sheet has the same content before and after. `gradlew assembleRelease --warning-mode all` in CI shows no warning from the project's own files.

### MOD-016: The download client ignores the system and app proxy

1. **Current implementation.** Runtime files are downloaded with `make-fetch-happen`, with extra code around it.
2. **Classification and evidence.** Code `VERIFIED`; effect for users `LIKELY`.
   - `src/main/services/binary/BinaryDownloader.ts:7` — `import fetch from 'make-fetch-happen'`
   - `src/main/services/binary/BinaryDownloader.ts:190` — `// make-fetch-happen retries an aborted request through its backoff, so the`
   - `src/main/services/binary/BinaryDownloader.ts:442` — `// cancellation surfaces — measured at ~45s. Users cancel a binary download`
   - `src/main/services/binary/BinaryDownloader.ts:446` — `const pendingResponse = fetch(url, {headers, retry: HTTP_RETRY, timeout: maxDurationMs, redirect: 'follow', signal: combinedSignal} as FetchOptions)`
   - The library's proxy code reads environment variables only. `BinaryDownloader.ts` reads neither the app's proxy setting nor the system's.
   - The type package is at 10.0.4 and the library at 16.0.2, which explains the `as FetchOptions`.
3. **Affected component.** Desktop runtime downloads and one title lookup (`src/main/services/vhxTitleRecovery.ts`).
4. **Limitations.** Behind a company proxy or an automatic proxy script, yt-dlp and FFmpeg may not download, although the browser works. A user who set a proxy in the app gets a direct connection here (similar to SEC-007). Cancelling needs a workaround.
5. **Alternatives.**

   | Criterion | `make-fetch-happen` | Electron `net.fetch` or `session.fetch` | Node's built-in `fetch` |
   |---|---|---|---|
   | Security | Direct connection despite a proxy setting | Follows the session's proxy | Direct connection |
   | Performance | Good | Chromium's network code | Good |
   | Reliability | Abort needs a workaround | Abort is standard; retry is own code | Abort is standard; retry is own code |
   | Maintainability | Old types, casts | Typed, no package | Typed, no package |
   | Compatibility | Any Node | Only after the app is ready | Any Node |
   | Ecosystem | Made for npm | Made for Electron apps | Web standard |
   | Migration | None | Medium | Medium |
   | Complexity | Library plus workaround | A small retry loop | A small retry loop |
   | Long-term viability | Good | Good | Good |

6. **Priority.** `P3`.
7. **Recommendation.** Use a dedicated Electron session for runtime downloads and set the app's proxy on it, as Explore already does. The own code for resuming and stall detection stays. For the title lookup, use Node's built-in `fetch`: it must check each redirect, and Electron's behaviour with manual redirects is `NOT VERIFIED`. Then remove `make-fetch-happen` and its types.
8. **Migration and compatibility.** Trigger: the next change to runtime downloads, best together with SEC-002. Downloads start after the app is ready today; confirm this for every start path. Hash checks do not change.
9. **Risks.** Medium. This code decides whether a new installation works at all. Electron ignores the `integrity` option `[S19]`, so the app's own hash check must stay.
10. **Verification.**
    - Existing downloader tests pass against a local server: resume, stall, cancel, wrong hash, redirect.
    - Cancel returns within one second.
    - A first start behind a test proxy downloads both tools, and the proxy's log shows the requests.

### MOD-017: Electron doubles as yt-dlp's Node, which keeps a fuse open

1. **Current implementation.** yt-dlp solves YouTube's JavaScript challenges with Electron itself, started in Node mode. This needs the `runAsNode` fuse (SEC-013).
2. **Classification and evidence.** Code and sizes `VERIFIED`; speed `NOT VERIFIED`.
   - `src/main/services/ytDlpJsRuntime.ts:36` — ``return [...remoteComponentArgs, '--no-js-runtimes', '--js-runtimes', `node:${runtime.executablePath}`]``
   - `src/main/services/ytDlpJsRuntime.ts:40` — `return {...baseEnv, ELECTRON_RUN_AS_NODE: '1'}`
   - `electron-builder.json5:13` — `"runAsNode": true,`
   - yt-dlp starts Node with its permission system switched on. A test with the installed Electron confirmed that file and process access are then refused.
   - No code in `src/main` or `packages` uses `fork`, so nothing else needs the fuse.
3. **Affected component.** Desktop YouTube downloads.
4. **Limitations.** Another program can start the app's file as a general Node interpreter. Electron advises closing this fuse when an app does not need it `[S20]`.
5. **Alternatives.**

   | Criterion | Electron as Node | QuickJS-ng | Deno | Separate Node | Bun |
   |---|---|---|---|---|---|
   | Security | Restricted by yt-dlp, but fuse open | Fuse closed; no permission system; yt-dlp uses temporary files | Best isolation; fuse closed | Restricted; fuse closed | No restrictions |
   | Performance | Fast | Not measured; versions before 0.12 could take minutes | Fast | Fast | Fast |
   | Reliability | Proven here | Proven on this project's Android app | yt-dlp's default | Same engine as today | Newer versions unsupported |
   | Maintainability | Nothing extra to ship | One more file to pin | One more file to pin | One more file to pin | Not advised |
   | Compatibility | All targets | Files for all current targets | Files for all current targets | Files for all current targets | Up to 1.3.14 only |
   | Ecosystem | Accepted by yt-dlp | Accepted by yt-dlp | Recommended by yt-dlp | Accepted by yt-dlp | Deprecated by yt-dlp |
   | Migration | None | Medium | Medium | Medium | Not useful |
   | Complexity | Lowest | About 2 MB more | About 40 MB more, compressed | About 94 MB more | Not useful |
   | Long-term viability | Good while the fuse exists | Good | Good | Good | None |

   Sources: `[S21]` for yt-dlp's list, `[S22]` for file sizes.

6. **Priority.** `P3`.
7. **Recommendation.** Keep the current way until desktop builds are signed. Electron relies on the system's code signature to stop someone from switching a fuse back `[S20]`, and the app is unsigned (SEC-003). Closing the fuse today would therefore gain little. After signing, move to QuickJS-ng: it is small, and Android already uses it. Reject Bun, and reject Deno and Node because of their size.
8. **Migration and compatibility.** Trigger: signed builds. The file joins the FFmpeg pin mechanism with a hash. On macOS it must be signed and notarized with the app. Keep the old way as a fallback for one release.
9. **Risks.** Medium. A slow or failing engine stops YouTube downloads for everybody. yt-dlp ranks Node above QuickJS and notes that temporary files bring a small theoretical risk.
10. **Verification.**
    - Before deciding: measure the challenge time of both engines on a slow computer. Accept QuickJS only if it adds less than two seconds.
    - The packaged smoke test names the new engine.
    - Starting the packaged app with `ELECTRON_RUN_AS_NODE=1` opens the app and not a Node prompt.

### MOD-018: Own macOS updater, needed only while builds are unsigned

1. **Current implementation.** `MacSelfUpdater.ts` (227 lines) downloads the update, checks its SHA-512, unpacks it, and swaps the app folder. Windows and Linux use `electron-updater`.
2. **Classification and evidence.** `VERIFIED`. See SEC-003.
   - `src/main/services/updater/MacSelfUpdater.ts:211` — `await execFileAsync('ditto', ['-xk', archivePath, unpackDir], {timeout: 120_000})`
   - `src/main/services/updater/MacSelfUpdater.ts:213` — `await execFileAsync('xattr', ['-dr', 'com.apple.quarantine', stagedApp]).catch(() => undefined)`
   - `src/main/services/updater/MacSelfUpdater.ts:91` — `const {stdout} = await execFileAsync('sysctl', ['-n', 'sysctl.proc_translated'])`
   - `electron-builder.json5:66` — `"identity": null,`
   - Electron requires a signed app for automatic updates on macOS `[S23]`. `electron-updater` uses the same system part.
3. **Affected component.** Desktop on macOS.
4. **Limitations.** The project maintains its own download, unpack and swap code. It removes the quarantine mark itself, which signed updates do not need. It cannot check who published the update.
5. **Alternatives.**

   | Criterion | Own updater | `electron-updater` with signing | Manual download only |
   |---|---|---|---|
   | Security | Hash only | Hash and publisher check | Depends on the user |
   | Performance | Full download | Full download | Full download |
   | Reliability | Own swap and rollback | Widely used | Users stay on old versions |
   | Maintainability | 227 lines | Shared with Windows and Linux | None |
   | Compatibility | Works unsigned | Needs a signature | Works unsigned |
   | Ecosystem | Own | Standard | Standard |
   | Migration | None | Small once signed | Small |
   | Complexity | High | Low | Lowest |
   | Long-term viability | Only while unsigned | Good | Weak |

6. **Priority.** `P3`.
7. **Recommendation.** Keep it: no standard updater works for an unsigned Mac app. When the app is signed and notarized, change to `electron-updater` and delete the file. One small part can improve today: replace the `sysctl` call with Electron's own `app.runningUnderARM64Translation`.
8. **Migration and compatibility.** Trigger: SEC-003 is solved. The first signed version must still be installed by the old updater, because installed copies only have that one. Remove the old code one release later.
9. **Risks.** Medium at the change-over. A mistake leaves Mac users without updates.
10. **Verification.** On an Intel and an Apple Silicon Mac: update from the last unsigned version to the first signed one, and from there to a second signed one. An update with a wrong signature is refused.

### MOD-019: Downloads run under a service type limited to six hours

1. **Current implementation.** Downloads run in a foreground service of type `dataSync`.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/android/app/src/main/AndroidManifest.xml:49` — `android:foregroundServiceType="dataSync" />`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxDownloadService.kt:49` — `override fun onTimeout(startId: Int, fgsType: Int) {` handles the limit
   - Android allows six hours in 24 hours. The time starts again when the user opens the app `[S24]`.
   - Since Android 14, Google offers user-initiated data transfer jobs for this purpose `[S25]`.
3. **Affected component.** Android background downloads.
4. **Limitations.** A long playlist overnight can reach the limit. The app then stops cleanly, but the rest waits for the user.
5. **Alternatives.**

   | Criterion | `dataSync` service | User-initiated jobs, service below Android 14 | WorkManager |
   |---|---|---|---|
   | Security | Same | One more permission | Same |
   | Performance | Direct | Started by the system | Started by the system |
   | Reliability | Stops after six hours | The page names no fixed limit; the system can still stop a job | Same limit for long work |
   | Maintainability | One path | Two paths | One path, more layers |
   | Compatibility | Android 8 and later | Android 14 and later, plus the old path | Android 8 and later |
   | Ecosystem | Allowed, alternatives suggested | Recommended for this case, no Jetpack library | Recommended for other cases |
   | Migration | None | Medium | Medium |
   | Complexity | Low | High | Medium |
   | Long-term viability | Uncertain | Good | Good |

6. **Priority.** `P3`.
7. **Recommendation.** Keep the service. The limit is handled, and it resets when the app is opened. Change when users report stopped downloads, or when Google announces an end for `dataSync`.
8. **Migration and compatibility.** Trigger: as above. The engine and `DownloadSession` can stay; only the part that keeps the app alive changes. The app must be visible when it schedules such a job.
9. **Risks.** Medium. Phone makers treat background work differently.
10. **Verification.** On Android 14 and 16: a download of more than six hours finishes with the screen off. On Android 10 the old path still works. For the test, Android offers an `adb` command that shortens the limit `[S24]`.

### MOD-020: The platform muxer blocks AV1 in MP4 before Android 14

1. **Current implementation.** The app joins video and audio with Android's own `MediaExtractor` and `MediaMuxer`, without converting them.
2. **Classification and evidence.** Rules `VERIFIED`; gain `LIKELY`.
   - `ENGINE_PY:598` — `return audio == "aac" and (video in ("h264", "hevc") or (video == "av1" and sdk_int >= _ANDROID_14))`
   - `ENGINE_PY:600` — `return video in ("vp8", "vp9") and (audio == "vorbis" or (audio == "opus" and sdk_int >= _ANDROID_10))`
   - Media3 1.9.0 added `MediaMuxerCompat`, "a drop-in replacement for framework `MediaMuxer`". Its MP4 writer supports AV1, VP9 and Opus. WebM support for it appears in the notes for 1.12.0, which is still a release candidate `[S26]`.
   - FFmpegKit "has been officially retired", and its repository is archived `[S27]`.
3. **Affected component.** Android downloads that need merging.
4. **Limitations.** On Android 8 to 13, AV1 video cannot go into MP4. The app then chooses another codec or a lower quality.
5. **Alternatives.**

   | Criterion | Platform muxer | Media3 `MediaMuxerCompat` | FFmpegKit | Own FFmpeg build |
   |---|---|---|---|---|
   | Security | Updated with Android | Updated with the app | No more updates | Own responsibility |
   | Performance | Good | Expected similar, not measured | Good | Good |
   | Reliability | Proven and tested here | Same on all Android versions | Frozen | Must be proven |
   | Maintainability | Rules per Android version | One rule for all | None | High effort |
   | Compatibility | Depends on Android | Android 8 and later to be confirmed | Needs an own build | Good |
   | Ecosystem | Android | Google, active | Archived | FFmpeg, active |
   | Migration | None | Small | Large | Large |
   | Complexity | Low | Low, one library | High | High, larger app |
   | Long-term viability | Good | Good | None | Good, but costly |

6. **Priority.** `P3`.
7. **Recommendation.** Keep the current muxer. When Media3 1.12.0 is stable, try `MediaMuxerCompat` behind the existing `AndroidMediaMuxer.kt`. If it proves equal, remove the version rules. Reject FFmpegKit. Media3 Transformer is not needed, because the app never converts video.
8. **Migration and compatibility.** Trigger: stable Media3 1.12.0. The class is meant to replace the platform one, so `MuxScheduler.kt` and its tests can stay. A phone that cannot decode AV1 must still not receive it.
9. **Risks.** Low to medium. A file that joins without error may still not play in some players.
10. **Verification.** Join H.264, HEVC, VP9 and AV1 samples with AAC and Opus on Android 8, 10, 13 and 16. Check length, seeking and sound in two players. Compare app size before and after.

### MOD-021: Three mechanisms handle system bars and the keyboard

1. **Current implementation.** Capacitor's built-in `SystemBars`, the Status Bar and Keyboard plugins, and the app's own insets plugin all act on the same window.
2. **Classification and evidence.** `VERIFIED` from the installed code.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxInsetsPlugin.kt:31` — `ViewCompat.setOnApplyWindowInsetsListener(decorView) { view, windowInsets ->` replaces the listener that `SystemBars` set before on the same view
   - `apps/android/capacitor.config.ts:10` — `plugins: {StatusBar: {overlaysWebView: true, style: 'DARK', backgroundColor: '#071b18'}, Keyboard: {resize: KeyboardResize.Native, style: KeyboardStyle.Dark, resizeOnFullScreen: true}}`
   - Capacitor's own code warns against `resizeOnFullScreen` while `SystemBars` handles insets.
   - `apps/android/src/bridge/capacitorRuntime.ts:30` — `await StatusBar.setBackgroundColor({color: isDark ? '#071b18' : '#f8faf8'})` has no effect on Android 15 and later, according to the plugin's documentation `[S28]`
3. **Affected component.** Android layout at the screen edges.
4. **Limitations.** It works because the app's plugin loads last. A changed order in Capacitor would change the layout. The configuration describes behaviour that new phones ignore.
5. **Alternatives.**

   | Criterion | Three mechanisms | Capacitor `SystemBars` with CSS variables | Own plugin only |
   |---|---|---|---|
   | Security | Same | Same | Same |
   | Performance | Same | Same | Same |
   | Reliability | Depends on load order | Maintained, includes WebView fixes | Clear, but own fixes |
   | Maintainability | Hard to follow | Least code | One own plugin |
   | Compatibility | Works today | Android 8 and later | Android 8 and later |
   | Ecosystem | Mixed | Built into Capacitor | Own |
   | Migration | None | Medium, visual check | Very small |
   | Complexity | High | Low | Medium |
   | Long-term viability | Weak | Good | Fair |

6. **Priority.** `P3`.
7. **Recommendation.** Now: set `SystemBars.insetsHandling` to `disable`, so that the present behaviour is a choice and not an accident. Capacitor calls this value "not recommended" unless the app handles insets itself, which this app does. Later: use `SystemBars` with `insetsHandling: 'css'`, and remove the Status Bar plugin and the insets part of the own plugin. The own plugin also delivers shared links; that part stays.
8. **Migration and compatibility.** Trigger: the next visual change of the Android app. The variables have other names (`--safe-area-inset-*`), so the style sheet changes too.
9. **Risks.** Medium. Mistakes hide buttons behind system bars.
10. **Verification.** Screenshots on Android 8, 14 and 16, with gesture and button navigation, keyboard open and closed, portrait and landscape.

### MOD-022: Window position relies on a library last released in 2018

1. **Current implementation.** `electron-window-state` saves and restores the size and position of the main window.
2. **Classification and evidence.** `VERIFIED`.
   - `src/main/index.ts:224` — `const winState = windowStateKeeper({defaultWidth: WINDOW_DEFAULT_WIDTH, defaultHeight: WINDOW_DEFAULT_HEIGHT})`
   - `node_modules/electron-window-state/index.js:10` — `const screen = electron.screen || electron.remote.screen;` still names a module that Electron removed
   - Its last release is 5.0.3 from 2018-11-25. It uses old versions of `mkdirp` and `jsonfile`.
   - It resets the window when it is "partially or fully not visible", so a window slightly over the screen edge loses its place.
   - Electron 45 has a built-in `windowStatePersistence`, marked as experimental `[S29]`.
3. **Affected component.** Desktop main window.
4. **Limitations.** Small: a lost position in some cases, and code that nobody maintains.
5. **Alternatives.**

   | Criterion | `electron-window-state` | Built-in `windowStatePersistence` | Own small module |
   |---|---|---|---|
   | Security | Old small dependencies | No dependency | No dependency |
   | Performance | Writes a small file | Built in | Writes a small file |
   | Reliability | Known, one weakness | Experimental | Own tests needed |
   | Maintainability | Unmaintained | Electron team | Own code |
   | Compatibility | Works on Electron 45 | Electron 45, may change | Works |
   | Ecosystem | Widely used, frozen | Official | Own |
   | Migration | None | Very small | Small |
   | Complexity | Low | Lowest | Medium |
   | Long-term viability | Weak | Best once stable | Fair |

6. **Priority.** `P3`.
7. **Recommendation.** Keep the library while the built-in option is experimental. Then change to the built-in one and remove the package.
8. **Migration and compatibility.** Trigger: Electron removes the "experimental" mark. The window needs a fixed `name`. The old position is lost once.
9. **Risks.** Low.
10. **Verification.** Move, resize and maximise the window, restart, and compare. Disconnect a second screen and restart: the window must be visible.

---

## 4. Deprecated Platform APIs & Compatibility Findings

### 4.1 Electron 45

| API or pattern | Status | In use? | Result |
|---|---|---|---|
| `BrowserView` | Deprecated since 30, removed in 47 | No; `WebContentsView` is used | `NOT APPLICABLE` |
| `remote` module | Removed long ago | No | `NOT APPLICABLE` |
| `console-message` positional arguments | Removed in 47 | Yes | MOD-002 |
| Synchronous `safeStorage` | Removed in 46 | Yes | MOD-002 |
| `clipboard` in the renderer | Removed in 44 | No; the main process uses the asynchronous form | Current |
| Node modules in sandboxed preload scripts | Removed in 45 | Already running on 45 | Current |
| `session.setPreloads` | Replaced by `registerPreloadScript` | New form is used | Current |
| `webContents.goBack` and similar | Replaced by `navigationHistory` | New form is used | Current |
| `utilityProcess` changes in 46 | Behaviour change | Not used | `NOT APPLICABLE` |
| `unload` handlers off by default in 46 | Behaviour change for websites | Only pages in Explore | Test after the upgrade |
| `capturePage` size in device units in 46 | Behaviour change | Yes, once, in `src/main/services/explore/ExploreViewHost.ts` | No effect: the code uses only `isEmpty` and `toJPEG`, whose data does not change |

### 4.2 Node 24 and TypeScript 6

| Topic | Result |
|---|---|
| Deprecated Node functions | `VERIFIED`: none among the calls scanned |
| Node functions newer than 24 | `VERIFIED`: none (section 2.5) |
| Deprecated compiler options | `VERIFIED`: none in seven configurations (MOD-012) |
| `module` and `moduleResolution` `NodeNext` | Current recommendation for code that Node runs |
| Stricter options in packages only | ARCH-026 |
| Compiler used as a library | Three tests; matters only for TypeScript 7 (MOD-012) |

### 4.3 React 19

| Pattern | Desktop | Android | Result |
|---|---|---|---|
| `forwardRef` | 0 | 0 | Current |
| Class components, `defaultProps`, `findDOMNode` | 0 | 0 | Current. The missing error boundary is ARCH-008 |
| `<Context.Provider>` | 1 | 0 | Still valid. React 19 also accepts `<Context>`. Change `src/renderer/src/components/ui/toggle-group.tsx:28` when that file is next edited |
| `useEffect` | 56 | 10 | Few set state directly. Those read by sampling synchronise with something outside React |
| `useSyncExternalStore` for outside state | 4 | 1 | Best practice |
| `memo`, `useMemo`, `useCallback` | 127 | 23 | Retain (section 6) |

Two effects deserve a look, not a finding. `InteractiveSheet.tsx` in `apps/android/src/ui` resets its choices inside an effect; giving the component a `key` would do the same without an extra render. The Android sheet also clears a check result the same way.

### 4.4 Android API 26 to 37

| API or pattern | Status | Result |
|---|---|---|
| `getPackageArchiveInfo` flags | Changed in API 33 | Not used: `NOT APPLICABLE` |
| `onBackPressed` | Deprecated in API 33 | Not used. Capacitor's `App` plugin uses the current dispatcher |
| `WRITE_EXTERNAL_STORAGE` | Of no use since API 29 or 30 | Correct: limited to API 28 with `maxSdkVersion` |
| MediaStore with a pending mark | Recommended from API 29 | Used. Retain |
| `startActivityForResult(call, …)` | Name of a Capacitor function | Uses the current Activity Result mechanism inside. Retain |
| `CookieManager.removeAllCookies` | Not deprecated | Too broad for this purpose: MOD-005 |
| `requestPermissions` with a number | Old pattern | MOD-013 |
| `onRenderProcessGone` | Must be handled, or Android ends the app `[S30]` | Missing in Explore; see ARCH-024 and 4.6 below |
| Status bar colour and overlay | No effect from Android 15 | MOD-021 |
| `dataSync` time limit | Since Android 15 | Handled: MOD-019 |
| 16 KB memory pages | Required by Google Play for apps that target Android 15 or later `[S31]` | See 4.6 |

### 4.5 Python 3.11 and Chaquopy

| Pattern | Result |
|---|---|
| `urllib.request` and `http.client` | Retain. Used for a few small requests, with checked addresses. Another library would only make the app larger |
| Cancelling through flags and progress hooks | Retain. Python offers no safe way to stop a thread |
| Update files loaded before the built-in ones | Retain. Hash check, staging and rollback are in place |
| `pip` packages pinned in Gradle | Current. Missing hashes are SEC-030 |
| Python version | MOD-006 |

### 4.6 Compatibility notes without their own number

- **A crashed website can end the Android app.** The architecture audit lists this as `LIKELY`. Android's documentation confirms the rule `[S30]`. Add `onRenderProcessGone` when MOD-005 changes the tab code.
- **16 KB pages.** Chaquopy itself has supported them since 17.0.0 `[S32]`. The app's own `libqjs.so` for `arm64-v8a` is aligned to 64 KB, which is fine. The `x86_64` file is aligned to 4 KB and may not start on a 64-bit emulator with 16 KB pages. All other native files in the APK are `NOT VERIFIED`; section 8 names the check. The Google Play rule matters only if the app is published there.

---

## 5. Third-Party Library vs. Platform-Native Evaluation Matrix

| Library | Used for | Built-in option | Decision | Reason |
|---|---|---|---|---|
| `electron-window-state` | Window position | `windowStatePersistence` (experimental) | `MODERNIZE LATER` | MOD-022 |
| `electron-context-menu` | Right-click menu | `Menu` plus own code | `RETAIN` | Released in September 2026. An own menu means more code for spelling, images and links |
| `electron-store` | Six settings files | `fs` with an atomic write | `RETAIN` | Current. Atomic writes and migrations are included |
| `electron-log` | Log files | `console` plus `fs` | `RETAIN` | Current. File rotation and renderer logs have no built-in form |
| `electron-updater` | Updates on Windows and Linux | Electron's `autoUpdater` | `RETAIN` | The built-in one does not support Linux |
| `make-fetch-happen` | Downloads of yt-dlp and FFmpeg | `net.fetch`, `fetch` | `MODERNIZE LATER` | MOD-016 |
| `cacache` | Store of checked files | `fs` plus `crypto` | `RETAIN` | Current. Own code would have to repeat its checks |
| `yauzl` | Reads one file from a ZIP | None: `node:zlib` does not read ZIP archives | `RETAIN` | Needed |
| `tar-stream` | Reads the FFmpeg package | None for tar; Brotli is already the built-in one | `RETAIN` | Needed |
| `marked` | Splits release notes into parts (`lexer` only) | None | `RETAIN` | The app builds the output itself, so no HTML is inserted |
| `semver`, `tldts`, `entities` | Versions, domains, HTML signs | None complete | `RETAIN` | Correct hand-written versions are difficult |
| `pretty-bytes` | File sizes | `Intl.NumberFormat` with units | `RETAIN` | The gain is too small |
| `@dnd-kit/*` | Drag and drop | HTML drag and drop | `RETAIN` | The built-in one lacks keyboard support |
| `@tanstack/react-virtual` | Long lists | `content-visibility` in CSS | `RETAIN` | CSS saves drawing work, but not memory for thousands of rows |
| `@base-ui/react` | Dialogs, menus, tooltips | `<dialog>` and popover | `RETAIN` | Focus, keyboard and right-to-left support are included |
| `sonner` | Short messages | None | `RETAIN` | Small, wrapped in two files |
| `madge` | Import graph | Knip, already installed | `MODERNIZE` | MOD-011 |
| `jose` | Checks access tokens in a Worker | `crypto.subtle` | `RETAIN` | Own token checks are a classic source of errors |
| `gettext-parser` | Translation files | None | `RETAIN` | Translators work with standard PO files |

---

## 6. Explicit Retain Decisions (What Is Already Modern / Best Fit)

| # | Area | Decision and reason | Review when |
|---|---|---|---|
| 1 | Electron as the desktop platform | `RETAIN`. Explore needs a full browser engine under the app's control | A new product goal |
| 2 | `WebContentsView` for Explore | `RETAIN`. The replacement for `BrowserView` is already in use | Never |
| 3 | IPC with typed channels and schemas | `RETAIN`. No library would add anything | Never |
| 4 | Fuses for ASAR integrity and cookie encryption | `RETAIN`. Correct settings. Open points are in SEC-013 | SEC-013 |
| 5 | `electron-store`, `electron-log`, `electron-context-menu` | `RETAIN`. All current (section 5) | A release stops |
| 6 | `cacache`, `yauzl`, `tar-stream`, `marked` | `RETAIN`. No built-in replacement (section 5) | Node gains ZIP or tar support |
| 7 | `electron-updater` on Windows and Linux | `RETAIN`. Standard tool | Never |
| 8 | React 19 with function components | `RETAIN`. Nothing legacy found | Never |
| 9 | Hand-written `useMemo` and `useCallback` | `RETAIN`. React Compiler 1.0 is stable, but React advises leaving existing code as it is `[S33]`. No slow screen was measured. The compiler's lint rules are already on, so the code stays ready | A measured slow screen |
| 10 | Navigation through the address hash | `RETAIN`. Five tabs do not need a router. The code uses `useSyncExternalStore`, as recommended | The app gets nested pages |
| 11 | Zustand | `RETAIN`. Current and used with narrow selectors | Never |
| 12 | Zod 4 | `RETAIN`. One schema library on all surfaces | Never |
| 13 | `@base-ui/react` | `RETAIN`. Stable, with releases this month | Never |
| 14 | Tailwind CSS 4 on desktop | `RETAIN`. Current release. Its browser needs are met by Electron `[S34]` | Never |
| 15 | `@tanstack/react-table` 9 and `react-virtual` | `RETAIN`. Current versions; the queue can hold thousands of rows | Never |
| 16 | `@dnd-kit/core` 6 | `RETAIN`. No release since December 2024, and the project calls it "Legacy". The successor `@dnd-kit/react` is at 0.5.4, before its first stable version. It is used in five files, without known faults | `@dnd-kit/react` reaches 1.0 |
| 17 | i18next with PO files | `RETAIN`. Translators get a standard format, the app gets fast JSON | Never |
| 18 | Capacitor 9 | `RETAIN`. Current. Shares the page code with desktop | Never |
| 19 | Chaquopy 17.2 | `RETAIN`. Current, and the only maintained way found to run yt-dlp inside an Android app | Chaquopy stops |
| 20 | `HttpURLConnection` for the APK download | `RETAIN`. One request; another library is not worth it | More requests appear |
| 21 | MediaStore and folder access | `RETAIN`. Current recommendation for each Android version | A new Android rule |
| 22 | `useLegacyPackaging = true` | `RETAIN`. Looks old but is needed: Android runs `libqjs.so` as a program, so it must exist as a file | QuickJS is loaded as a library |
| 23 | QuickJS-ng on Android | `RETAIN`. Small and supported by yt-dlp. Above the 0.12.0 speed limit | MOD-017 is decided |
| 24 | Platform muxer on Android | `RETAIN` for now (MOD-020) | Media3 1.12.0 |
| 25 | yt-dlp as a separate program on desktop | `RETAIN`. Official release files with published hashes | Never |
| 26 | yt-dlp-ejs 0.9.0 | `RETAIN`. Built into the desktop files and pinned to the matching version on Android | Each yt-dlp update |
| 27 | FFmpeg 9.0.2 pins | `RETAIN`. All flaws that FFmpeg lists for the 9.0 line are fixed in 9.0 itself `[S35]`. The pin file with hashes is the model for MOD-004. Take 9.0.3 with the next rebuild | FFmpeg lists a new flaw |
| 28 | Option catalog in `yt-dlp-bridge` | `RETAIN`. Complete for 2026.12.12; only its label is old | MOD-004 |
| 29 | TypeScript 6.0 | `RETAIN` for now (MOD-012) | Vite+ supports 7 |
| 30 | Vite+ and Vitest | `RETAIN`. One tool chain with a contract test. Plan regular updates | Each quarter |
| 31 | Oxlint with ESLint plugins through its bridge | `RETAIN`. Fast, and keeps the React and security rules. A second linter would double the work | A plugin gets a native version |
| 32 | Playwright | `RETAIN`. Standard for Electron tests | Never |
| 33 | Knip | `RETAIN`, and use it more (MOD-011) | Never |
| 34 | Bun as package manager and script runner | `RETAIN`. Exact pins and a waiting period are good protection | Never |
| 35 | Workers: dates, bindings and web standards | `RETAIN` (section 2.7) | The Workers are deployed for this fork |
| 36 | `jose` in the viewer Worker | `RETAIN`. Current, correct use | Never |

---

## 7. Research Sources & Verification Log

### 7.1 Scope

Online documentation was available. All pages were read on **24 December 2026**. "No date" means that the page shows none. Quotes are short and come from the page.

### 7.2 Sources

| # | Source | Date | Versions or facts taken |
|---|---|---|---|
| S1 | https://nodejs.org/dist/index.json | Release list | 24.21.0 (2026-09-07), 24.22.1 (2026-10-20, security), 24.22.3 (2026-11-10, security), 24.24.0 (2026-12-07, security) |
| S2 | https://github.com/electron/electron/releases/tag/v45.8.0 and `/v45.8.2`; https://releases.electronjs.org/releases.json | 2026-12-16, 2026-12-18 | Node and Chromium versions of 45.7.0, 45.8.0, 45.8.2 |
| S3 | https://github.com/electron/electron/blob/main/docs/breaking-changes.md; https://github.com/electron/electron/blob/v45.7.0/docs/api/safe-storage.md | Last change 2026-12-17 | Removals in 46 and 47 |
| S4 | https://releases.electronjs.org/schedule | No date; future dates are marked as estimates | 45: 2026-10-20 to 2027-04-27; 46: 2027-01-05; 47: 2027-03-02 |
| S5 | https://github.com/mdn/browser-compat-data (`api/URL.json`, `javascript/builtins/Array.json`, `javascript/builtins/Intl/Segmenter.json`) | `main` branch | `URL.canParse` 120, `toSorted` and `toReversed` 110, `Intl.Segmenter` 87 |
| S6 | https://capacitorjs.com/docs/config; https://capacitorjs.com/docs/android | No date, documentation for version 9 | `minWebViewVersion` default 60; `errorPath`; Android 8 and later |
| S7 | https://github.com/yt-dlp/yt-dlp/releases/tag/2026.12.12, also `/2026.12.06`, `/2026.11.23`, `/2026.10.26`; `yt_dlp/YoutubeDL.py` and `yt_dlp/options.py` at the tags 2026.08.19 and 2026.12.12 | 2026-12-13 and earlier | Format filter changes; option names |
| S8 | https://developer.android.com/reference/androidx/webkit/ProfileStore, `/Profile`, `/WebViewCompat`; https://developer.android.com/jetpack/androidx/releases/webkit | Release page updated 2026-12-16 | Profiles added in 1.9.0; latest stable 1.18.0 (2026-10-21) |
| S9 | https://endoflife.date/api/python.json | No date | 3.11 ends 2027-10-31; 3.13 ends 2029-10-31; 3.15 ends 2031-10-31 |
| S10 | https://pypi.org/pypi/yt-dlp/json; https://pypi.org/pypi/yt-dlp-ejs/json | 2026-12-13, 2026-12-05 | `requires_python >=3.11`; `yt-dlp-ejs==0.9.0` |
| S11 | https://github.com/yt-dlp/yt-dlp/issues/16916; release 2026.10.26 | 2026-06-10, 2026-10-26 | Python 3.10 dropped at its end of life |
| S12 | https://capacitorjs.com/docs/guides/storage | No date | Advice on `localStorage`, Preferences and SQLite |
| S13 | https://github.com/DefinitelyTyped/DefinitelyTyped/blob/master/README.md; https://registry.npmjs.org/@types%2fnode | `master`; 2026-12-10 | Version rule; 24.19.5 and 26.6.12 |
| S14 | https://knip.dev/features/production-mode | No date | `--production` and the `!` mark |
| S15 | https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/ and `/announcing-typescript-7-0/`; https://registry.npmjs.org/typescript | 6.0.2 on 2026-03-23; 7.0 on 2026-07-08 | `ignoreDeprecations`, side-by-side package, new library interface |
| S16 | https://developer.android.com/training/package-visibility | No date | Limited view of other apps. The page does not mention `resolveActivity` |
| S17 | `yt_dlp/YoutubeDL.py`, `yt_dlp/extractor/youtube/_base.py`, `_video.py` and `jsc/_builtin/node.py`, `quickjs.py` at tag 2026.12.12 (https://github.com/yt-dlp/yt-dlp/tree/2026.12.12) | 2026-12-13 | Known options, client names, how Node and QuickJS are started |
| S18 | https://docs.gradle.org/current/userguide/upgrading_version_8.html | No date | `Project.buildDir` is deprecated |
| S19 | https://github.com/electron/electron/blob/v45.7.0/docs/api/net.md | Tag 45.7.0 | System proxy support; limits of `net.fetch` |
| S20 | https://github.com/electron/electron/blob/v45.7.0/docs/tutorial/fuses.md | Tag 45.7.0 | `runAsNode`; role of code signing |
| S21 | https://github.com/yt-dlp/yt-dlp/wiki/EJS | No date | Deno 2.3.0+, Node 22+, QuickJS-ng 0.12.0+ for speed, Bun deprecated |
| S22 | Release files of `quickjs-ng/quickjs` v0.19.0 and `denoland/deno` v2.9.10 on GitHub; https://nodejs.org/dist/v24.21.0/win-x64/node.exe | 2026-12-23, 2026-12-22, 2026-09-07 | Windows: QuickJS-ng 2.0 MB; Deno about 40 MB (ZIP); Node 93.6 MB |
| S23 | https://github.com/electron/electron/blob/v45.7.0/docs/api/auto-updater.md | Tag 45.7.0 | macOS needs a signed app |
| S24 | https://developer.android.com/develop/background-work/services/fgs/timeout | No date | Six hours in 24 hours; reset |
| S25 | https://developer.android.com/develop/background-work/background-tasks/uidt | No date | API 34, permission, notification, no Jetpack library |
| S26 | https://github.com/androidx/media/blob/release/RELEASENOTES.md and the `main` branch; `Mp4Muxer.java` at tag 1.11.2 | 1.9.0 on 2025-12-17; 1.11.2 on 2026-12-15 | `MediaMuxerCompat`, `WebmMuxer`, supported codecs |
| S27 | https://github.com/arthenica/ffmpeg-kit | Notice of July 2026 | Retired and archived |
| S28 | `apps/android/node_modules/@capacitor/status-bar/README.md` and `@capacitor/core/system-bars.md` (installed copies) | 9.0.2, 9.2.0 | Options without effect on new Android versions; `insetsHandling` |
| S29 | https://github.com/electron/electron/blob/v45.7.0/docs/api/structures/base-window-options.md | Tag 45.7.0 | `windowStatePersistence`, experimental |
| S30 | https://developer.android.com/reference/android/webkit/WebViewClient | No date | The app ends if the event is not handled |
| S31 | https://developer.android.com/guide/practices/page-sizes | No date | Rule for Google Play; ways to check |
| S32 | https://chaquo.com/chaquopy/doc/current/changelog.html and `/android.html` | 17.0.0 on 2025-12-01; 17.2.0 on 2026-10-26 | 16 KB pages; Python 3.10 to 3.15; 64-bit only from 3.12 |
| S33 | https://react.dev/blog/2025/10/07/react-compiler-1; https://react.dev/learn/react-compiler/introduction | 2025-10-07 | Compiler 1.0; advice for existing code |
| S34 | https://tailwindcss.com/docs/compatibility | No date, version 4.3 | Chrome 111 |
| S35 | https://ffmpeg.org/security.html; https://ffmpeg.org/download.html | 9.1 on 2026-11-20; 9.0.3 on 2026-11-28 | Listed flaws per version |

Further pages used in sections 2 and 6:

- npm registry entries of the packages in section 2.2 (`https://registry.npmjs.org/<name>`).
- https://developers.cloudflare.com/workers/configuration/compatibility-dates/ and `/compatibility-flags/` (no date).
- https://dndkit.com/react/guides/migration (no date).
- https://react.dev/reference/react/createContext (no date).
- https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy (no date).

### 7.3 Checks run on the code

| Check | Result |
|---|---|
| Deprecated calls, using the TypeScript parser on 934 files | 0 found. A control file with three known cases gave 3 of 3. The check cannot see deprecated parameters or the project's own interfaces, which is why MOD-002 was found by reading |
| Node functions by the version that added them | 0 newer than 24 in 5,959 uses |
| Compiler option problems without `ignoreDeprecations` | 0 in seven configurations; the control case gave 3 |
| Folder copy with four methods on a small test folder | See MOD-010 |
| Permission system in Electron's Node mode | File and process access refused |
| Option names of yt-dlp 2026.12.12 against the catalog | 360 of 360 found, none missing |
| Functions and styles in the existing Android build | See MOD-003 and MOD-015 |
| Installed versions against pins | Two differences (MOD-008) |

No test suite, build, Gradle task, `bun install` or `knip` was run.

---

## 8. Open Questions & Items Requiring Online / Runtime Verification

### 8.1 Not verified

| # | Question | Needed for | How to answer |
|---|---|---|---|
| 1 | Do the parity checks still pass with yt-dlp 2026.12.12? | MOD-004 | Raise the two pins on a branch and run both checks |
| 2 | How long does QuickJS-ng take to solve a challenge on a slow computer? | MOD-017 | Time ten runs of each engine |
| 3 | Does `getSelectedStorageBackend` describe the asynchronous storage on Linux? | MOD-002 | Read Electron's source, and test without a keyring |
| 4 | Which is the oldest WebView with separate profiles, and where is their folder? | MOD-005 | Ask the feature check on several emulator images |
| 5 | What does an old WebView really show? | MOD-003 | Emulator with Android 8 and its original WebView |
| 6 | Does opening the chosen folder fail on Android 11 and later? | MOD-013 | One test on a phone |
| 7 | How does `net.fetch` behave with manual redirects? | MOD-016 | Small test against a local server |
| 8 | Are all native files in the APK ready for 16 KB pages? | 4.6 | `zipalign -c -P 16 -v 4` on a release APK |
| 9 | Is Media3's muxer equal for the app's files? | MOD-020 | Test matrix in MOD-020 |
| 10 | Does another package bring its own Node 26 types? | MOD-009 | Look at the lockfile after the change |
| 11 | Can a flaw fixed in Node 24.24.0 or the newer Chromium be reached through the app? | MOD-001 | Not needed for the decision: updating is cheaper than finding out |

### 8.2 Decisions for the project owner

1. **WebView floor.** 120 as recommended, or 110 with one small code change? The first is simpler; the second keeps a few more old phones.
2. **Signing.** MOD-017 and MOD-018 both wait for signed desktop builds (SEC-003). Is there a plan for certificates?
3. **Google Play.** Will the Android app be published there? If so, item 8 above becomes a requirement.

### 8.3 Triggers for the `MODERNIZE LATER` items

| Finding | Act when |
|---|---|
| MOD-006 | In the first half of 2027, before 31 October 2027 at the latest |
| MOD-007 | ARCH-003 and ARCH-006 are done |
| MOD-016 | Runtime downloads are next changed, best with SEC-002 |
| MOD-017 | Desktop builds are signed, and the speed test passed |
| MOD-018 | macOS builds are signed and notarized |
| MOD-019 | Users report stopped downloads, or Google ends `dataSync` |
| MOD-020 | Media3 1.12.0 is stable |
| MOD-021 | The Android layout is next changed |
| MOD-022 | Electron removes the "experimental" mark |
