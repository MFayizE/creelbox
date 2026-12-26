# Creelbox for Android — functionality plan

> **Historical note (`IMP-040`, `M-341`):** This document describes the original porting plan (including reusing `AppApi` broadly). The shipped architecture is recorded in [ADR 0024: Android runs its own interface over a narrow contract](../docs/adr/0024-android-runs-its-own-interface-over-a-narrow-contract.md): Android builds `AndroidAppApi` from native plugins only, never from `browserMock.ts` or `src/renderer/src/dev/*`.

Capacitor 9.2 shell, Kotlin native layer, and the existing React 19 / Tailwind v4 /
shadcn renderer reused directly (no `@ionic/react` UI override layer — keeping desktop
token parity while using Capacitor native plugins for Android system integration).

**Scope: functionality only.** Layout, theme parity and the touch-affordance work are
deliberately out: they live in [android-design.md](android-design.md). This plan covers what the
app must *do* on Android and how each capability gets there.

Every number here was measured against the repository at the commit this file lands
on, or verified against upstream releases and `check` gates. Claims that still need
device-level benchmarking are marked explicitly.

---

## 1. Why this shape

The renderer is already isolated from Electron. Measured on the tree:

| Fact | Value | How to re-check |
| --- | --- | --- |
| Renderer files importing `electron` | **0** | `grep -rl "from 'electron'" src/renderer` |
| Renderer `.ts`/`.tsx` files | 379 | `find src/renderer -name "*.ts*" \| wc -l` |
| Main-process `.ts` files | 241 | `find src/main -name "*.ts" \| wc -l` |
| Main files importing `electron` | 38 | `grep -rl "from 'electron'" src/main \| wc -l` |
| Main files using Node builtins | 64 | `grep -rlE "from 'node:(fs\|child_process\|path\|os\|net)" src/main` |
| Core methods on `AppApi` | 90 (109 total properties incl. listeners) | `grep -cE "^\s+[a-zA-Z]+\(\|: \(" src/shared/api.ts` |
| IPC channel references in preload | 128 lines (`136` hits) | `grep -c "IPC_CHANNELS\." src/preload/createPreloadApi.ts` |
| `src/shared/api.ts` | 223 lines | `wc -l src/shared/api.ts` |
| Zustand stores (`src/renderer/src/store/`) | 18 files (20 dir entries w/ subfolders) | `ls src/renderer/src/store/ \| wc -l` |

There are only two thin Electron assumptions in `src/renderer`:

1. **Renderer logging (`4` files, not 1):** `electron-log/renderer.js` is imported in
   `src/renderer/src/main.tsx:1`, `src/renderer/src/components/system/FeedbackDialog.tsx:2`,
   `src/renderer/src/lib/bulkLogger.ts:1`, and `src/renderer/src/lib/quickTimeHost.ts:2`.
   Resolve via one Vite alias in the Capacitor build (or extract a shared logger module).
2. **Preload `Window` globals (`src/preload/global.d.ts`):** Preload exposes **4**
   globals alongside `appApi`: `window.platform` (`10` renderer hits), `window.appVersion`
   (`8` hits), and `window.runtimeInfo` (`4` hits). Leaving `window.platform` unset makes
   `hostPlatform()` (`src/renderer/src/lib/platform.ts`) fall back to `'linux'`, which
   triggers Linux-only copy in `RepairPanel.tsx` and `CookiesSettingsFields.tsx`. The
   Capacitor bootstrap must explicitly set `window.platform = 'android'`,
   `window.appVersion`, and `window.runtimeInfo` (`installChannel`).

So the port is: **reimplement `AppApi` and the preload globals on Android.** The UI, the
stores and the 50-locale catalogue come across untouched.

### The swap point already exists

`src/renderer/src/bootstrapBridge.ts` already chooses at boot between the real preload
bridge and a mock, and throws `BridgeUnavailableError` if neither installs
`window.appApi`:

```
14  installBrowserMock: () => Promise<void> | void
21  return Promise.resolve(options.installBrowserMock()).then(() => {
23    throw new BridgeUnavailableError('Browser mock mode did not install window.appApi.')
27  throw new BridgeUnavailableError('Electron preload bridge did not expose window.appApi.')
```

`src/renderer/src/browserMock.ts` is a **765-line working implementation of the whole
API** against fixtures, already driving the mock dev server and the Playwright suite.

This changes the project's risk profile. The renderer does not merely avoid Electron —
it already runs against a non-Electron backend every day in CI. A Capacitor build is a
third implementation behind the same switch.

---

## 2. Verified external facts

| Thing | Verified status (2026-12-16) | Source |
| --- | --- | --- |
| `@capacitor/core`, `@capacitor/android` | **9.2.0** (published 2026-12-11) | GitHub API (`ionic-team/capacitor`) |
| `arthenica/ffmpeg-kit` | **archived 2026-07-02**, 5 859 stars | GitHub API `archived: true` |
| `arthenica/ffmpeg-kit-next` | **alive**, **v9.0.2** (LGPL-3.0), **source-only release (`assets: []`, no prebuilt `.aar` binaries)** | GitHub API (`arthenica/ffmpeg-kit-next`) |
| `chaquo/chaquopy` | **alive**, **17.2.0** (released 2026-10-26) | GitHub API (`chaquo/chaquopy`) |
| `ffmpegkit-maintained/yt-dlp-android` | alive, 4 stars, GPLv3 | GitHub API |
| Google OAuth in embedded WebViews | **blocked since 2021-09-30**; `403 disallowed_useragent` | Google Developers Blog |
| `dataSync` foreground service | **~6 h per 24 h** on targetSdk ≥ 35; then `onTimeout()` → `stopSelf()` or `RemoteServiceException` | developer.android.com |
| yt-dlp JS runtime requirement | **Confirmed mandatory** for full YouTube (`nsig`/signature decoding); desktop enforces `--js-runtimes` + EJS | `src/main/services/YtDlp.ts:604`, `ytDlpJsRuntime.ts:35` |

Three consequences:

- **FFmpeg requires an owned NDK `.aar` build.** `ffmpeg-kit-next` (`v9.0.2`, LGPL-3.0)
  actively maintains FFmpeg 8/9 bindings for Android, but explicitly ships source-only
  releases with no prebuilt binaries. Compile and publish `.aar` artifacts per ABI once
  per FFmpeg pin via `creelbox-runtime-binaries` rather than recompiling FFmpeg in app CI.
- **QuickJS + EJS solver scripts are mandatory in Phase 3.** Desktop already requires a
  JS runtime (`node` + `--remote-components ejs:github`) for YouTube extraction; Android
  must ship a compiled QuickJS binary per ABI and bundle/refresh the `yt-dlp-ejs` scripts.
- **Do not depend on `yt-dlp-android`** (4 stars, GPLv3). Chaquopy with `yt-dlp`
  (Unlicense) is safer, licence-cleaner, and supports an updatable pure-Python overlay.

---

## 3. The native layer: what `AppApi` becomes

Mapped from `src/shared/api.ts` (all 20 namespaces, 109 methods/listeners). None skipped.

### 3.1 Ports cleanly — Kotlin reimplementation, same contract

| Domain | Methods / listeners | Android implementation |
| --- | --- | --- |
| `app.warmUp`, `cancelWarmup`, `setLanguage` | 3 | Initializes CPython/Chaquopy + `yt-dlp` zipapp/EJS check + offscreen PoT `WebView` warmup; sets locale / notification copy |
| `downloads` | `probe`, `probeCancel`, `probeCancelOwned`, `start`, `cancel`, `pause`, `resume` (7) | Chaquopy → `yt-dlp` running behind an isolated service/worker with cooperative abort hooks + socket timeouts |
| `queue.cmd` | 16 | Kotlin `QueueService` + Room for persistence |
| `queue.events` | 6 listeners | Capacitor plugin events over the bridge |
| `intake` | 8 | Straight port; placement, probe-retry, and list-offer logic is platform-free |
| `settings` | `get`, `update` (2) | Jetpack DataStore replaces `electron-store` |
| `siteRequests` | 5 (`getCooldowns`, `tryNow`, `onCooldownsChanged`, `getHeldProbes`, `onHeldProbesChanged`) | Rate-limit cooldown & held-probe tracking; pure logic |
| `signIns` | 3 (`getNotWorking`, `useAgain`, `onNotWorkingChanged`) | Pure logic tracking cookies rejected per site (ADR 0022) |
| `playlist` | `scanFolder`, `registerManifest` (2) | SAF tree enumeration for `scanFolder`; local storage for manifest |
| `diagnostics` | `logWizardStep` (1) | Structured file log / Logcat |
| `events` | `onStatus`, `onProgress`, `onProbeProgress`, `onWarmupProgress` (4) | Bridge events |

### 3.2 Changes meaning

| Domain | What happens |
| --- | --- |
| `window` | **Deleted.** 4 methods + listener; only `TitleBar.tsx` calls `window.appApi.window.*`. |
| `app.installYtDlpWith{Homebrew,Winget}`, `installFfmpegWith*` | **Deleted.** 4 methods. Engines ship in APK + runtime `yt-dlp` overlay. |
| `dialog.chooseFolder` | SAF `ACTION_OPEN_DOCUMENT_TREE`, persisted tree URI. |
| `dialog.chooseFile` | **Kept via SAF `ACTION_OPEN_DOCUMENT`.** Required by `CookiesSettingsFields.tsx:101` for picking Netscape `cookies.txt` files and desktop-cookie-jar exports (not just desktop binary picking). |
| `dialog.chooseExecutable`, `chooseBrowserProfileFolder` | **Deleted.** No user-supplied executables or desktop browser profile folders on Android. |
| `shell.openFolder` | `ACTION_VIEW` on the SAF tree URI, or system Files app. |
| `shell.openExternal` | Android `ACTION_VIEW` / Chrome Custom Tabs (used by Queue links, Update fallback, About, Share, Feedback). |
| `shell.openBinariesDir` | **Deleted.** |
| `logs.openDir`, `saveDiagnostics`, `uploadFeedbackDiagnostic` | `openDir` opens an in-app log viewer; `saveDiagnostics` writes via SAF + Share sheet; `uploadFeedbackDiagnostic` uploads cleanly over HTTPS. |
| `updater` | 6 methods reimplemented: in-app APK download (ABI-matched split APK) + `REQUEST_INSTALL_PACKAGES` (or store-channel link). |
| `events.onClipboardUrl` | **Cannot work.** Android 10+ blocks background clipboard reads. Share-sheet intake replaces it (§4.2). |
| `events.onMenuAction` | No app menu bar on Android; rewire or stub to in-app navigation actions. |
| `events.onOpenedLink`, `links.rendererReady` | Works via `creelbox://` intent filter + `ACTION_SEND`. Note: `creelbox://` link consumption is currently behind `linkScheme: { inRelease: false }` in `src/shared/releaseFlags.ts:24` and must be enabled cleanly. |
| `hotkey` + `events.onHotkeyOutcome` | **Cannot work.** No global hotkeys. 3 methods + 1 listener deleted. |
| `localClients` | Out of scope for v1 — already behind `agentControl: { inRelease: false }` in `src/shared/releaseFlags.ts:25`. |

### 3.3 `explore` — 14 methods, 13 backing files

`src/main/services/explore/` holds 13 files built on Electron `WebContentsView` with
its own session partition. Covered in §5.

---

## 4. Architecture

### 4.1 Repository layout

Same repo (`apps/android/`), consuming `src/shared` (`@shared`) and `src/renderer`
(`@renderer`) directly via Vite aliases without moving desktop Electron files or
disrupting desktop quality gates:

```
src/
  main/                ← Electron main process (unchanged)
  preload/             ← Electron preload bridge (unchanged)
  shared/              ← shared schemas, API contract, i18n (consumed by both)
  renderer/            ← React 19 / Tailwind v4 / shadcn UI (consumed by both)
packages/              ← workspace libraries (yt-dlp-bridge, ytdlp-errors, …)
apps/
  android/             ← Capacitor 9.2 shell + Kotlin native plugins + Gradle project
```

### 4.2 Intake

Desktop has three doors: paste, Explore, global hotkey. Android replaces the third:

- **Share sheet** (`ACTION_SEND`, `text/plain`) — the native pattern. Share from
  YouTube, Chrome, anywhere.
- **`creelbox://` deep links** — already handled by `links.rendererReady`.
- **Paste** and **Explore** — unchanged.

`intake` (8 methods) already models placement, probe-retry, needs-choice answers and
list offers independently of platform. It ports as-is; only the entry points change.

### 4.3 Storage & pre-flight space check

yt-dlp needs a real filesystem path; SAF gives a document URI. So:

1. Pre-flight free-space check on both `context.filesDir` (`StatFs`) and the target SAF
   volume before starting large jobs: because staging + copying temporarily requires up to
   **2× the output file size**, surface a blocking `lowStorage` notice before a download
   fails mid-copy.
2. Download into app-private storage (`context.filesDir`) — fast, no permissions.
3. On completion, copy into the user's SAF tree.
4. Delete the private copy, and expose residual staging / `.part` cache usage with a
   **Clear temporary cache** action in `Settings → Storage`.

One extra write per file: a 4 GB download touches 8 GB of IO. Surface it as a human
`"Saving to folder…"` state so a row never appears stuck at 100 %.

`queue.cmd.changeOutputTarget` and the output-dir column carry a tree-URI label
instead of a path.

### 4.4 Background execution & Android 13+ permissions

Downloads run in a `dataSync` foreground service with a progress notification.

- **Notification permission timing (Android 13+ / API 33+):** Do not fire
  `POST_NOTIFICATIONS` cold at first launch. Explain why Creelbox needs it (live progress
  and background pause alerts) in onboarding with a visible **Skip** option, and re-prompt
  contextually when the user starts their first download if skipped.
- **The 6-hour budget is a real constraint** (§2). A long 4K queue can exceed it:
  - Implement `Service.onTimeout()` → pause the queue, notify why in plain language, and
    resume when the app is next foregrounded (which resets the budget).
  - Never let it reach `RemoteServiceException`. That is a crash.
  - Run the FFmpeg merge stage as `mediaProcessing`, which has its **own separate**
    6-hour counter — splitting the stages buys headroom for free.
  - Test with `adb shell am compat enable FGS_INTRODUCE_TIME_LIMITS <pkg>`.

### 4.5 Capacitor native plugin surface

Keep the Capacitor layer thin and official so the renderer gets genuine Android behavior:

- **`@capacitor/app`** — hardware/gesture `backButton` chain + `appUrlOpen` (`creelbox://`)
- **`@capacitor/status-bar` + Kotlin `WindowInsetsCompat`** — theme-matched system bars +
  exact `--inset-top`, `--inset-bottom`, `--inset-left`, `--inset-right`, `--inset-ime`
  CSS custom properties (never relying on Android WebView `env()` alone)
- **`@capacitor/keyboard`** — IME show/hide height events so bottom nav hides and bottom
  omnibar/inputs lift smoothly above the keyboard
- **`@capacitor/haptics`** — subtle native tactile feedback on toggle/pin/queue/confirm
- **`@capacitor/network`** — live offline + metered-connection (`ConnectivityManager`)
  detection feeding the single notice slot and auto-resume when back online

---

## 5. The download engine

### 5.1 yt-dlp, JS runtime & cancellation

Chaquopy embeds CPython and bundles a pinned `yt-dlp` wheel as a baseline fallback.
However, freezing `yt-dlp` solely at APK build time would break Creelbox's runtime update
model (ADR 0003) whenever YouTube changes extractors:

- **Runtime `yt-dlp` overlay:** Fetch SHA256-verified pure-Python `yt-dlp` updates into
  `context.filesDir` (matching the existing `creelbox-runtime-binaries` manifest flow) and
  prepend that directory to Python `sys.path` before `import yt_dlp`, falling back to the
  APK's bundled wheel if offline or corrupt.
- **JS runtime (mandatory):** Per `src/main/services/YtDlp.ts:604` and
  `src/main/services/ytDlpJsRuntime.ts:35`, yt-dlp 2026+ requires a JS runtime for YouTube
  `nsig`/signature decoding. Compile QuickJS per ABI alongside the Chaquopy payload, point
  `--js-runtimes` at it, and bundle/refresh `yt-dlp-ejs` solver scripts.
- **Thread cancellation vs process isolation:** Desktop interrupts/kills an OS child
  process on `pause`/`cancel`. Inside a single JVM process, Python threads under Chaquopy
  cannot be force-killed while blocked in sockets or C extensions. Either wire
  `yt-dlp` progress/postprocessor hooks with cooperative cancellation + socket timeouts
  (plus per-job stdout/stderr capture instead of process-wide `sys.stderr`), **or** isolate
  Chaquopy workers inside a separate Android service process (`android:process=":ytdlp"`).
- **`curl_cffi` caveat:** Optional sites requiring `--impersonate` need native wheels
  compiled for Chaquopy Android ABIs; mark `--impersonate` unsupported unless those wheels
  are explicitly added later.
- **Reuse existing argument planning:** `src/shared/networkPacing.ts` is already in
  `src/shared`, and workflow argument construction (`planWorkflow`, `extractorArgs`,
  subtitle/media workflow splits) already lives in `packages/yt-dlp-bridge` (consumed by
  `YtDlp.ts:7,688`). Keep `packages/yt-dlp-bridge` as the shared planner and pass its
  resulting args + Android's cookie jar, QuickJS runtime path, and proxy options to Python.
- **Check against the real `yt-dlp`:** most engine tests fake `yt_dlp`, and a fake accepts any
  option. `apps/android/tests/engine/test_real_ytdlp_contract.py` runs the engine with the
  release that `build.gradle` bundles, without network: option names, format choice, file
  names and YouTube fallback clients. Faults that are known but not repaired yet stand in its
  `KNOWN_ENGINE_FAULTS`; the repair removes the entry. It does not cover a newer overlay.
  To run it, use a virtual environment outside the repo:
  `pip install --require-hashes --no-deps -r apps/android/tests/engine/requirements-contract.txt`,
  then `python -m unittest discover -s apps/android/tests/engine -v`. Without `yt-dlp` it is
  skipped locally and fails in CI.
- **A new `yt-dlp` in `build.gradle`:** change `requirements-contract.txt` in the same commit,
  or CI fails. The hash is the SHA-256 of the file `yt_dlp-<version>-py3-none-any.whl`, as
  `https://pypi.org/pypi/yt-dlp/<version>/json` gives it. Do not add the one of the `.tar.gz`.
  The `yt-dlp-ejs` pin has to be the one that this `yt-dlp` asks for; the check compares it.

### 5.2 Concurrency

These ceilings are defined in `src/shared/settingLimits.ts` and must hold on Android,
though the sensible *defaults* are lower on a phone:

| Setting | Max | Note for Android |
| --- | --- | --- |
| `CONCURRENT_DOWNLOADS_MAX` | 8 | Default lower; thermal and radio cost. |
| `DOWNLOAD_CONNECTIONS_MAX` | 16 | Per-video fragments; aggressive on mobile data. |
| `CONCURRENT_PROBES_MAX` | 4 | Keep. |
| `AUTO_RETRY_ATTEMPTS_MAX` | 10 | Keep. |

Add a metered-connection check (`ConnectivityManager` metered capability): pause or warn
on mobile data by default. Desktop has no equivalent, so this is new behaviour, not a port.

### 5.3 Queue semantics

Nine statuses — `probing`, `needs-choice`, `pending`, `running`, `paused-held`,
`paused-active`, `done`, `error`, `cancelled` — and two lanes (`normal`, `priority`) are
defined in `src/shared/schemas.ts:487,513`. (Paused states are split by whether a job
already spawned and wrote `.part` state vs never started.) All platform-free; Room persists
them cleanly, with an optional transient display state for the private->SAF copy step.

Pause/resume must survive process death, which Electron never had to handle. A `running`
job killed mid-flight recovers on restart into `paused-active` (or auto-resumes) from
`yt-dlp`'s `.part` files in private `filesDir` storage.

### 5.4 FFmpeg

`ffmpeg-kit-next`, **LGPL-3.0**. Keep the **LGPL-flavoured** build unless x264/x265
encoding is genuinely needed — merging and remuxing do not need it. Since `v9.0.2`
publishes source-only releases (`assets: []`), compile the `.aar` per ABI via NDK in CI and
cache/publish it per FFmpeg pin rather than rebuilding FFmpeg on every APK PR. If a GPL
build is ever linked, `THIRD_PARTY_NOTICES.txt` must say so.

---

## 6. Explore

What ports with caveats: browsing, tabs, navigation policy, idle unload, last-page
memory, the link menu, page capture, and content blocking.

- **Ad-blocking (`ExploreAdBlocker.ts`):** Desktop uses `@ghostery/adblocker-electron`
  wired into Electron's `session.webRequest.onBeforeRequest`, `onHeadersReceived`, a
  bundled preload, and verified-frame IPC `insertCSS` / `executeJavaScript`. Android
  `WebView` lacks `onHeadersReceived` and Electron preload IPC. Port the underlying filter
  rules onto `WebViewClient.shouldInterceptRequest` (network blocks) + `onPageStarted`/
  `onPageFinished` JS cosmetic injection while keeping the same sign-in-page allowlist
  bypass (`isSignInPage`).
- **Dual-`WebView` layering (`ExploreViewport.tsx`):** Mixing a bottom sheet/menu inside
  the Capacitor `WebView` with a sibling native Explore `WebView` requires explicit bounds,
  visibility hiding, or bitmap snapshot capture while overlays are open (mirroring
  desktop `setBounds` / `setVisible` / `capture()`).

**Cookie handoff works — with format conversion.** Desktop calls `toNetscapeJar`
(`src/main/services/netscapeCookieJar.ts`) using Electron's structured `Cookie` fields
(`domain`, `hostOnly`, `path`, `secure`, `httpOnly`, `expirationDate`) filtered by
`inExploreCookieScope`. Android's `CookieManager.getCookie(url)` returns HttpOnly cookies
too, **but as a flat `"name=val; ..."` `Cookie:` header string without domain/expiry
metadata**. The Android cookie adapter must query cookies across the active site scope's
known origins and either emit valid scoped Netscape lines for `--cookies <path>` or pass
scoped header pairs without leaking unrelated domains.

**PO tokens port — with a proxy constraint.** `TokenService.ts` +
`HiddenWindowTokenProvider.ts` mint tokens by loading `youtube.com` in an isolated
window (`persist:youtube-hidden`), reading `VISITOR_DATA` / `INNERTUBE_CONTEXT`, and
calling `bevasrs.wpc().mws()`. An offscreen Android `WebView` executes the same JS, **except**
`androidx.webkit.ProxyController` applies proxy overrides **app-wide across all `WebView`
instances** rather than to an isolated session partition. If a Creelbox proxy is configured,
both Explore and the Capacitor shell share it unless traffic is routed inside Kotlin.

**Google account sign-in does not port.** Blocked since 2021 (§2). User-agent spoofing
is a losing arms race and violates Google's terms. **Do not ship it.**

Consequence: Explore browses, detects and downloads public media. Non-Google sites
that need a sign-in still work, because the cookie mechanism is generic.

Mitigation, in order of preference:

1. **Cookie import from the desktop app.** Desktop already holds a working signed-in
   session. Export an encrypted jar, import by QR or file (`dialog.chooseFile` via SAF).
2. Per-site manual cookie paste or file pick for advanced users.
3. Accept the loss for Google properties and say so in the UI. The
   `signIns.getNotWorking` plumbing (ADR 0022) already exists for this message.

---

## 7. Runtime performance

UI and CSS performance belong to the design document. What stays here is the runtime:

- **Bridge discipline.** `await` every `addListener` and call `remove()` on unmount —
  the Capacitor handle is a promise, and leaked listeners are the standard Capacitor
  memory bug. The renderer's existing `() => void` unsubscribe convention maps cleanly.
- **Event volume.** `queue.events.onTransfer` already sends whole-state payloads on a
  timer. Over a JS bridge this is the highest-frequency traffic in the app; batch or
  throttle it natively before it crosses.
- **Bundle & fonts.** `src/renderer` source is `2.39 MiB` (`2.51 MB`), but the desktop
  built `out/renderer` bundle grows to **`12.36 MB`** because `package.json` bundles 17
  `@fontsource/*` packages across 50 locales (Arabic, CJK, Devanagari, Khmer, etc.). Ship
  as a local asset with no dev server, and subset/strip redundant font packages on Android
  where system `Noto` fonts already cover non-Latin scripts.
- **WebView version varies independently of Android version.** Check with
  `adb shell dumpsys webviewupdate`. `android.minWebViewVersion` only shows an error
  page — it updates nothing.
- **Profile on a real low-end device**, not an emulator, not a flagship.

The existing `tests/browser/queue-virtual-rows.spec.ts` is the model for a device-side
budget test.

---

## 8. Build and release

- `targetSdk` 35+ (required for the FGS rules to apply as designed; see design doc for
  mandatory edge-to-edge `WindowInsetsCompat` forwarding).
- ABIs: `arm64-v8a` primary; `armeabi-v7a` and `x86_64` optional. Chaquopy and
  `ffmpeg-kit-next` + QuickJS carry native per-ABI payloads, so ship **split APKs per ABI**
  plus one universal fallback.
- **One tag, one version.** Android ships in the same `v*` release as desktop, at the
  same version (`package.json`), built by the `build-android` job in `release.yml`.
  `versionCode` = `MAJOR*1000000 + MINOR*1000 + PATCH`. Both updaters read
  `/releases/latest`, so a separate Android tag would steal "Latest" from desktop.
- Sideload updates: in-app check against GitHub Releases for the device ABI's split APK,
  SHA-256 verification, download, and install prompt via `REQUEST_INSTALL_PACKAGES`. Users
  see "install unknown apps" once. (Play Store builds must omit self-update APK installs
  and adhere to store policy constraints on video downloaders.)
- **Licence:** app is `GPL-3.0-or-later`; `ffmpeg-kit-next` is `LGPL-3.0` — compatible.

---

## 9. Quality gates

The existing gates are TypeScript-wide and will fight Kotlin and Gradle on every PR.
Scope each before `apps/android/` exists:

`check:static`, `check:shell`, `check:tooling-parity`, `check:tooling-contract`,
`knip`, `check:loc`, `check:selection-parity`, `check:filename-parity`, `check:pins`,
`check:i18n`, `check:changelog`, `test`.

- `check:loc` (800-line cap) — exclude `.kt`, or pick a Kotlin equivalent deliberately.
- `knip` — Kotlin is invisible to it; ensure it does not flag bridge entrypoints as unused.
- `check:pins` — must learn Gradle and Chaquopy pins, or it enforces half the
  dependency surface while appearing to enforce all of it.
- `check:filename-parity` — Kotlin naming will not match TS conventions. Scope it.
- Add `ktlint`/`detekt` and an instrumented test run on one emulator ABI.

---

## 10. Order of work

Desktop 1.0 (`v1.0.0`) has already shipped (Phase 0 complete). Layout work runs in parallel
from [android-design.md](android-design.md); the phases below do not depend on it beyond
phase 2 proving the shell boots.

| Phase | Work | Ends with |
| --- | --- | --- |
| **0** | Desktop `1.0.0` ships (**done**). | Unblocks everything. |
| **1** | Renderer seams (`isAndroidHost`, `'capacitor'` bridge source in `bootstrapBridge.ts`, Android `TitleBar` omission, `AndroidTopBar` + `AndroidBottomNav`, logger shim) (**done**). | Real renderer boots cleanly with `window.platform = 'android'` and zero desktop regressions. |
| **2** | Capacitor 9.2 shell (`apps/android/` with `@capacitor/app`, `status-bar`, `keyboard`, `haptics`, `network`) + Kotlin `CreelboxInsetsPlugin` (`WindowInsetsCompat` + `ACTION_SEND` Share Sheet + `creelbox://` deep links) + edge-to-edge `MainActivity.kt` (**done**). | Builds real `app-debug.apk` via Gradle; real UI runs on Android. |
| **3** | Kotlin engine (`CreelboxEnginePlugin.kt`) + Chaquopy 17.2.0 (Python 3.11 + `yt-dlp` + `yt-dlp-ejs` + runtime overlay updater) + `QuickJS-ng v0.18.0` (`libqjs.so`) + on-device `AndroidMediaMuxer` HD video+audio merge + `MediaStore.Downloads` save (**done**). | Real 1080p HD muxed download on phone (**verified**). |
| **4** | Queue persistence across process death, `CreelboxDownloadService` (`dataSync` foreground service + `onTimeout()` + throttled notifications), SAF folder picker (`ACTION_OPEN_DOCUMENT_TREE`), offline auto-resume & metered-data guard (**done**). | Real queue surviving backgrounding & process kill (**verified**). |
| **5** | Explore: native multi-tab `WebView` + overlay occlusion, scoped non-Google Netscape cookie adapter, `shouldInterceptRequest` ad-blocker, live DOM link sniffer (`N found`) + long-press download menu (**done**). | Full Explore browser minus Google WebView OAuth (**verified**). |
| **6** | Share sheet (`ACTION_SEND`), `creelbox://` deep links, `dialog.chooseFile` SAF cookie import, GitHub Releases ABI APK updater, 1-to-1 prototype UI (`Pull / Explore / Downloads / Profiles / 7-category Settings`), sidecar subtitles (**done**). | Feature-complete v1 (**verified**). |
| **7** | Performance/FPS pass (debounced storage, bounded thread pool, ES2020/Android 8+ fallbacks, font trimming), release signing + ABI-split APKs + `build-android` job in the unified `v*` release workflow + README & site screenshots (**done**). | First release-ready APK pipeline (**verified**). |

**Phase 2 is the decision point.** Cheap, and it puts the real UI on a real phone
before any Kotlin is written.

---

## 11. What this plan does not promise

- **Google account sign-in in Explore.** Blocked at Google's end (§6). The desktop
  cookie-import route is a mitigation, not a restoration.
- **Sites requiring native `curl_cffi` (`--impersonate`) TLS impersonation.** Out of scope
  unless Chaquopy Android wheels are compiled for `curl_cffi`.
- **Clipboard watching and the global hotkey.** Platform-forbidden. The share sheet
  replaces them and is better on a phone, but it is a different interaction.
- **Anything about layout, theme or touch affordances.** Out of scope by design; see
  [android-design.md](android-design.md).
