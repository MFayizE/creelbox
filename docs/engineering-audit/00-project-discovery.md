# 00: Project Discovery and Technical Baseline

| | |
|---|---|
| Task | DISC-001 |
| Project | Creelbox, a GPL-3.0-or-later fork of `Arroxy/Arroxy` (`package.json` `license`, git remote `upstream`) |
| Analysed commit | `39e722d1` on `main` (equal to `origin/main` at the time) |
| App version in manifest | `1.0.0` (`package.json`); one tag, `v1.0.0`, with 30 commits after it |
| Date | 2026-12-24 |
| Method | Read-only source inspection, plus the project's own checks run in a scratch copy outside the repository |

**How to read the classifications**

| Label | Meaning in this report |
|---|---|
| `VERIFIED` | Seen directly in a file or command output at the analysed commit |
| `LIKELY` | Strongly implied by the code, but the outcome itself was not observed |
| `POSSIBLE` | Plausible, with evidence that is only partial |
| `NOT VERIFIED` | Could not be confirmed here; it needs access, a device or a live service |
| `NOT APPLICABLE` | The question does not apply to this project |

Unless a sentence carries another label, statements in sections 2 to 10 are `VERIFIED` against the file they cite. No secret values appear in this document, only names.

---

## 1. Executive Technical Summary

Creelbox is a local-first media downloader. It wraps yt-dlp and FFmpeg in two applications that share one TypeScript core:

- **Desktop** (Windows, macOS, Linux): Electron 45 with a React 19 renderer. yt-dlp and FFmpeg run as child processes.
- **Android** (8.0 and later): Capacitor 9 with Kotlin plugins. yt-dlp runs in-process through Chaquopy (embedded Python 3.11). The web layer reuses `src/shared` and `src/renderer`.

There is no application server and no user account system. State is kept in local JSON files (desktop) or WebView `localStorage` (Android). Two optional Cloudflare Workers for feedback exist in the tree, but the shipped app does not call them because feedback and telemetry endpoints are empty strings.

**Overall condition**

| Area | Assessment | Basis |
|---|---|---|
| Desktop engineering discipline | Strong: exact version pins, 12 local quality gates, Zod-validated IPC, 23 ADRs, SHA-pinned GitHub Actions | Sections 3, 5, 8, 10 |
| Desktop test depth | Large: 604 unit and component test files, 34 Electron E2E specs, 17 browser specs | Section 9 |
| Android engineering discipline | Noticeably weaker than desktop: outside lint, the file-size gate, unused-code checks, dependency-pin checks, Dependabot and the vulnerability gate; not a required CI check | Section 12, R-04 |
| Baseline check results | Type check, lint, formatting, production bundles and all package and Android web/Python tests passed. The root unit suite ran in full: 9,753 tests passed, 95 were skipped and 12 failed, all 12 because this Windows account lacks privileges the tests need. One gate, `check:filename-parity`, also fails on Windows. Three strict translation checks fail by design between releases. `knip` was blocked by host memory. E2E, packaging and the Android native build were not run | Section 9 |
| Documentation accuracy | Extensive, but several documents still describe upstream's release setup or a pre-1.0 state | Section 11 |

**The five findings that matter most for Phase 1**

1. **The runtime-binary index probably cannot be verified in this fork** (`LIKELY`, R-01). The index URL points to the fork's repository, but the bundled public key is still upstream's.
2. **The production Android app is layered on the development browser mock** (`VERIFIED`, R-02). Any API method without a native override silently returns mock behaviour.
3. **Android release hardening gaps** (`VERIFIED`, R-03). WebView debugging is enabled unconditionally, and the in-app updater has no checksum step of its own.
4. **Android sits outside most automated quality gates** (`VERIFIED`, R-04).
5. **Three updater IPC handlers bypass the sender check used by the other app handlers** (`VERIFIED`, R-05).

---

## 2. Repository Structure

3,202 tracked files and 1,389 commits (`git ls-files`, `git rev-list --count HEAD`).

| Path | Contents |
|---|---|
| `src/main` | Electron main process: services, stores, IPC handlers, tray, updater, control API (241 files, about 29k lines) |
| `src/preload` | Context bridge: `index.cts`, `createPreloadApi.ts` |
| `src/renderer` | React UI, Zustand stores, browser mock (420 files, about 40k lines) |
| `src/shared` | IPC contract, Zod schemas, types, constants, i18n locales (165 files) |
| `packages/ytdlp-errors` | yt-dlp error classification, no runtime dependencies |
| `packages/yt-dlp-bridge` | yt-dlp argument planning and runner |
| `packages/creelbox-control` | Schemas for the local Control API |
| `packages/creelbox-mcp` | MCP server and command line over the Control API |
| `apps/android` | Capacitor app: `src/` (TypeScript), `android/` (Kotlin, Python, Gradle), its own `package.json` and `bun.lock` |
| `workers/feedback-upload`, `workers/feedback-viewer` | Cloudflare Workers for feedback diagnostics |
| `tests` | `unit`, `renderer`, `scripts`, `shared`, `main`, `integration`, `e2e`, `browser`, `i18n-complete`, `screenshots`, `fixtures`, `helpers`, `__mocks__` |
| `scripts` | Build, release, gate, smoke, VM and i18n tooling |
| `tools/oxlint/anti-slop` | Project-specific lint plugin |
| `build` | Icons, installer script `installer.nsh`, `beforeBuild.mjs`, `afterPack.mjs` |
| `flatpak` | Flatpak packaging |
| `i18n`, `readme-src` | gettext catalogues and the README generator |
| `docs` | `adr/` (23 records), `agents/`, `readme/` (49 translated READMEs) |
| `dev-docs` | 31 engineering documents |
| `changelog.d` | Unreleased changelog fragments |
| `.github` | 18 workflows, composite actions, `CODEOWNERS`, `dependabot.yml` |

**Workspace boundary.** The root `workspaces` field is `["packages/*"]`. `apps/android` is not a workspace member: it installs separately from its own lockfile, yet its TypeScript imports root sources through aliases.

**Languages by tracked lines (approximate):** TypeScript 189k (1,364 files), TSX 49k (333), Python 6k (26), YAML 3.9k (26), Kotlin 3.7k (23), CSS 3.4k (6), shell 2.8k (22), ESM JavaScript 2.1k (22).

**Entry points**

| Surface | Entry |
|---|---|
| Desktop main process | `src/main/index.ts` (bundled to `out/main/index.js`, the `main` field in `package.json`) |
| Desktop preload | `src/preload/index.cts` |
| Desktop renderer | `src/renderer/index.html` |
| Android web layer | `apps/android/src/main.tsx` |
| Android native | `MainActivity` and the `Creelbox*Plugin.kt` classes under `apps/android/android/app/src/main/java/com/creelbox/app` |
| Android Python engine | `creelbox_engine.py`, `creelbox_links.py`, `creelbox_updates.py` |

---

## 3. Technology Stack & Tooling

| Concern | Technology | Version | Source |
|---|---|---|---|
| Runtime for tooling | Node.js | 24.21.0 | `mise.toml`, `.node-version`, `package.json` `engines` |
| Package manager | Bun | 1.4.2 | `package.json` `packageManager`, `mise.toml` |
| Language | TypeScript (strict, `NodeNext`, target ES2022) | 6.0.3 | `package.json`, `tsconfig.json` |
| Desktop shell | Electron | 45.7.0 | `package.json` |
| Desktop bundler | electron-vite | 6.0.0 | `package.json`, `electron.vite.config.ts` |
| Packager | electron-builder | 26.18.1 | `package.json`, `electron-builder.json5` |
| Dev toolchain | Vite+ (`vp`: format, lint, test, task runner) | 1.1.0 | `package.json` catalog, `vite.config.ts` |
| Linter | oxlint with type-aware `oxlint-tsgolint` | 1.87.0 / 7.0.2003 | `package.json` |
| Unit tests | Vitest | 5.0.3 | catalog |
| E2E tests | Playwright | 1.66.0 | `package.json` |
| UI | React, `@base-ui/react`, Tailwind CSS | 19.3.1 / 1.9.0 / 4.3.5 | `package.json` |
| State and validation | Zustand, Zod | 5.1.0 / 4.6.7 | `package.json` |
| i18n | i18next | 27.2.13 | `package.json` |
| Android shell | Capacitor | 9.2.0 | `apps/android/package.json` |
| Android build | Gradle, Android Gradle Plugin | 9.8.2 / 9.4.1 | `gradle-wrapper.properties`, `apps/android/android/build.gradle` |
| Android Python | Chaquopy, Python | 17.2.0 / 3.11 | `apps/android/android/build.gradle`, `app/build.gradle` |

**Package installation policy** (`bunfig.toml`): isolated linker, a minimum release age of 604,800 seconds (7 days) for new package versions, and auto-install disabled.

**Quality gates.** `bun run check` runs `vp run quality-gate`. `QUALITY_GATES` in `vite.config.ts:45` lists 12 gates that run in parallel: `check:static`, `check:shell`, `check:tooling-parity`, `check:tooling-contract`, `knip`, `check:loc`, `check:selection-parity`, `check:filename-parity`, `check:pins`, `check:i18n`, `check:changelog` and `test`. `packages:check` runs after they pass.

**Git hooks.** `.vite-hooks/pre-commit` runs `vp staged` and `scripts/check-commit-fallout.ts`; `.vite-hooks/pre-push` runs `scripts/check-push.ts`.

---

## 4. Supported Platforms & Environments

| Platform | Targets built | Minimum stated | Evidence |
|---|---|---|---|
| Windows | NSIS installer and portable `.exe`, x64 | Windows 10/11 x64 | `electron-builder.json5:39-41`, `README.md` |
| macOS | DMG and ZIP, arm64 and x64, unsigned (`"identity": null`) | macOS 13 | `electron-builder.json5:66-69`, `README.md` |
| Linux | AppImage and `tar.gz`, x64; Flatpak in the release workflow | Not stated precisely | `electron-builder.json5:77-79`, `.github/workflows/release.yml` |
| Linux arm64 | Script only, not in the default target list | Not stated | `package.json` `dist:linux:arm64` |
| Android | APK for `arm64-v8a` and `x86_64`, plus a universal APK when splits are on | API 26 (Android 8.0); compile and target API 37 | `variables.gradle`, `app/build.gradle` |
| iOS | `NOT APPLICABLE`: no iOS project in the tree | | |
| Web | `NOT APPLICABLE` as a product; `dev:mock` serves the renderer in a browser for development only | | `package.json` |

- **Languages:** 50 UI languages, including right-to-left ones (`README.md:278`, `src/shared` locales).
- **Desktop window:** default 1024 × 860, minimum 720 × 760 (`src/shared/constants.ts:96-99`).
- **Install channels recognised at runtime** (`src/main/installChannel.ts`): Flatpak, Scoop, portable, winget, Homebrew, AppImage, tarball and direct.
- **Runtime behaviour on macOS, Linux and physical Android devices** is `NOT VERIFIED`; this investigation ran on Windows 11 only.

---

## 5. Architecture, Modules & Data Flow

### 5.1 Desktop process model

```text
Renderer (React + Zustand)          Main process                          Child processes / network
--------------------------          ------------                          ------------------------
window.appApi  --IPC invoke-->  handle()/handleRaw()  -->  services  -->  yt-dlp, FFmpeg, FFprobe
               <--IPC events--  QueueService (queue of record)       -->  GitHub (updates, binaries)
Explore tab    ............     WebContentsView, own partition       -->  open web
```

- **Composition root:** `src/main/index.ts` (787 lines) builds stores, `BinaryManager`, token and Explore sessions, `YtDlp`, `DownloadService`, `ProbeService`, `QueueService`, `IntakeService`, then the window, tray, hotkey, updater and control socket.
- **Dependency rule:** ADR 0005 defines a core and shell split with three ports and inward-only dependencies.
- **Renderer isolation:** `app.enableSandbox()` (`index.ts:198`), `contextIsolation: true` and `nodeIntegration: false` (`index.ts:255`), new windows denied (`index.ts:265`), navigation blocked (`index.ts:266`), single-instance lock (`index.ts:200`).
- **IPC contract:** 109 channel names in `src/shared/ipc.ts`. The preload script exposes `appApi`, `platform`, `appVersion` and `runtimeInfo`.
- **IPC validation:** `src/main/ipc/utils.ts` offers `handle()`, which checks the sender and parses the payload with Zod, and `handleRaw()`, which checks the sender only. Exceptions are listed in R-05.
- **Navigation in the UI:** no router library. Tabs are `download`, `explore`, `queue`, `profiles` and `settings`; the wizard steps are an enum in `src/shared/schemas.ts`.

### 5.2 Desktop download flow

1. **Intake.** A URL arrives by paste, clipboard watch, global hotkey (`CommandOrControl+Shift+D`), the Explore tab, a share link or a bulk list. `IntakeService` receives it. The share-link resolver refuses private hosts (`shareLink.ts`, `privateHostname.ts`).
2. **Probe.** `ProbeService` asks yt-dlp for metadata; two background probes may run at once (`DEFAULT_CONCURRENT_PROBES`, `constants.ts:117`).
3. **Selection.** Profile and format choices become a typed plan. `planWorkflow` in `packages/yt-dlp-bridge/src/workflow.ts` turns it into an argument array; no shell string is built.
4. **Queue.** `QueueService` owns the queue in the main process, and the renderer shows a read-only projection. Normal lane 1, at most 4 concurrent downloads, 500 ms between jobs (`constants.ts:110-112`).
5. **Phases.** `DownloadService` runs preflight, video, audio handling, then subtitles (`phases/index.ts`), with FFmpeg for merging and remuxing.
6. **Failure handling.** `packages/ytdlp-errors` classifies yt-dlp output, and one recovery policy applies (ADR 0018).

Requests are paced per site and proxy route by `LaunchGate`, `SiteRequestState` and `SignedInPacer`.

### 5.3 Sign-in, cookies and Explore

- Cookie modes are off, file, browser and Explore.
- Explore is an in-app browser using `WebContentsView` with its own partition, `persist:creelbox-explore` (`ExploreSessionService.ts:19`).
- For a download that uses Explore cookies, `ExploreSessionService.withJar()` (`:152-164`) writes a cookie jar for the relevant scope to `userData/explore-jars` with mode `0600`, passes it to yt-dlp and deletes it afterwards. A failed delete is retried once, and a startup sweep is the last resort.
- YouTube proof-of-origin tokens come from a hidden window with partition `persist:youtube-hidden` (`HiddenWindowTokenProvider.ts:12`).

### 5.4 Managed binaries

`BinaryManager` resolves yt-dlp and FFmpeg in this order: local override, remote signed index, upstream yt-dlp release metadata, last known good, bundled index.

- The remote index is checked with an Ed25519 key (`src/main/services/binary/RuntimeBinaryTrust.ts`).
- The bundled fallback pins yt-dlp `2026.12.06` (`BundledRuntimeBinaryIndex.ts:4`).
- FFmpeg packages are pinned by SHA-256 per platform (`FfmpegPackagePins.ts`).

### 5.5 Desktop persistence

| Store | Location | Notes |
|---|---|---|
| `settings`, `queue`, `recent-jobs`, `playlist-manifests`, `suspect-sign-ins`, `warmup-report` | electron-store JSON in `userData` | All set `clearInvalidConfig`; settings and queue have migrations |
| Local client registry | `local-clients.json` | Secrets encrypted with Electron `safeStorage` (`src/main/control/clients/secretCipher.ts`) |
| Explore ad-block engine | `explore-adblock/engine.bin` | Cache |
| Explore cookie jars | `explore-jars/` | Short-lived, see 5.3 |
| Binary cache and probe verdicts | `userData` | Managed binaries |

No database is used (`NOT APPLICABLE`).

### 5.6 Release flags and agent control

`src/shared/releaseFlags.ts:24-25` defines `linkScheme` (custom URL scheme) and `agentControl` (local control socket), both `inRelease: false`. They are off in release builds unless built with `VITE_RELEASE_FLAGS`. The Control API, its schemas and the MCP server are therefore present in source but not a shipped feature.

### 5.7 Android

```text
WebView: AndroidApp.tsx + src/renderer pieces
   |  window.appApi  = installBrowserMock() + native overrides
   v
Capacitor plugins (Kotlin): CreelboxEnginePlugin, CreelboxExplorePlugin, CreelboxInsetsPlugin
   |                         CreelboxDownloadService (foreground service, dataSync)
   v
Chaquopy (Python 3.11): creelbox_engine.py -> yt-dlp 2026.12.12     AndroidMediaMuxer / MuxScheduler
```

- `installAndroidBridge()` calls `installBrowserMock()` first (`installAndroidBridge.ts:642`), then overlays `createNativeAndroidOverrides(baseApi)` (`:649`). See R-02.
- Queue rows are stored in `localStorage` under `creelbox:android:queue:v1`, limited to 150 (`queueStorage.ts:5,41`).
- `creelbox_updates.py` can install a newer yt-dlp wheel from PyPI, with SHA-256 checking and rollback.
- App updates: `androidUpdater.ts` finds the newest GitHub release, and `installApkFromUrl` (`CreelboxEnginePlugin.kt:722`) downloads the APK and opens the system installer.
- Manifest permissions: `INTERNET`, `ACCESS_NETWORK_STATE`, `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_DATA_SYNC`, `REQUEST_INSTALL_PACKAGES`, and `WRITE_EXTERNAL_STORAGE` up to API 28 (`AndroidManifest.xml:63-69`).

---

## 6. External Integrations & Configuration Surface

### 6.1 External services

| Service | Used for | Status in the shipped app |
|---|---|---|
| Sites supported by yt-dlp | Metadata and media | Active, user-initiated |
| GitHub releases and API | App updates, runtime binaries, yt-dlp releases, Android APK lookup | Active |
| PyPI (`pypi.org`, `files.pythonhosted.org`) | yt-dlp wheel updates on Android | Active on Android |
| Homebrew and WinGet | Optional local repair installs of yt-dlp or FFmpeg | Active when the user picks them |
| Heartbeat collector | Anonymous usage ping | Inactive: `HEARTBEAT_URL = ''` (`heartbeat.ts:15`) |
| Feedback diagnostics Worker | Log upload | Inactive: default endpoint `''` (`FeedbackDiagnostics.ts:15`) |
| Tally | Feedback form | Inactive: `FEEDBACK_CONFIGURED = false` (`constants.ts:9`); still allowed in the CSP |
| Cloudflare R2 and Access | Storage and login for the two Workers | Deployment state `NOT VERIFIED` |

### 6.2 Environment variables

Names only. "Referenced in" lists up to two non-test files.

| Group | Name | Referenced in |
|---|---|---|
| Application runtime | `ELECTRON_RENDERER_URL` | src/main/index.ts, src/main/appIcon.ts |
| Application runtime | `MOCK_BACKEND` | src/main/e2eHarness.ts, src/main/index.ts |
| Application runtime | `ELECTRON_USER_DATA` | src/main/userDataOverride.ts, src/main/index.ts |
| Application runtime | `CREELBOX_GPU_MODE` | src/main/index.ts, scripts/dev-env.ts |
| Application runtime | `CREELBOX_CHROMIUM_SWITCHES` | src/main/chromiumSwitches.ts |
| Application runtime | `CREELBOX_HEARTBEAT_URL` | src/main/services/heartbeat.ts, src/main/warmupReporting.ts |
| Application runtime | `CREELBOX_FEEDBACK_DIAGNOSTICS_URL` | src/main/services/FeedbackDiagnostics.ts |
| Application runtime | `CREELBOX_UPDATE_FEED_URL` | src/main/updateFeed.ts, src/main/ipc/registerUpdaterHandlers.ts (loopback addresses only) |
| Application runtime | `CREELBOX_YT_DLP_PATH` | src/main/services/BinaryManager.ts, src/shared/dependencyPolicy.ts |
| Application runtime | `CREELBOX_FFMPEG_PATH`, `CREELBOX_FFPROBE_PATH` | src/main/services/BinaryManager.ts |
| Application runtime | `CREELBOX_BINARY_DOWNLOAD_MAX_MS` | src/main/services/binary/BinaryDownloader.ts |
| Application runtime | `CREELBOX_RUNTIME_INDEX_URL`, `_SIG_URL`, `_FILE`, `_SIG_FILE`, `_PUBLIC_KEY_FILE` | src/main/services/binary/RuntimeBinaryIndexService.ts, scripts/build/runtimeBinaryManifest.ts (ignored in packaged builds, src/main/index.ts:308) |
| Application runtime | `FLATPAK_ID`, `APPIMAGE`, `PORTABLE_EXECUTABLE_FILE` | src/main/installChannel.ts, src/main/ipc/utils.ts |
| Application runtime | `LOCALAPPDATA` | src/main/services/binary/BinaryProbe.ts, WingetRepair.ts |
| Build and release | `VITE_RELEASE_FLAGS` | src/shared/releaseFlags.ts, src/shared/env.d.ts |
| Build and release | `CREELBOX_RENDERER_PORT` | electron.vite.config.ts, scripts/dev-env.ts |
| Build and release | `CHECK_TESTS_SEPARATELY` | vite.config.ts, .github/workflows/ci.yml |
| Build and release | `CREELBOX_ANDROID_KEYSTORE_PATH`, `_KEYSTORE_PASSWORD`, `_KEY_ALIAS`, `_KEY_PASSWORD` | apps/android/android/app/build.gradle, .github/workflows/release.yml |
| Build and release | `CREELBOX_ANDROID_SPLITS`, `_VERSION_CODE`, `_VERSION_NAME` | apps/android/android/app/build.gradle, .github/workflows/release.yml |
| Build and release | `CREELBOX_RUNTIME_INDEX_SIGNING_KEY` | scripts/build/runtimeBinaryManifest.ts |
| Build and release | `BTBN_GITHUB_TOKEN` | .github/workflows/dev-smoke.yml, e2e-cold-start.yml |
| Build and release | `BTBN_RELEASE_TAG`, `BTBN_API_BASE` | scripts/build/btbnResolver.ts |
| Build and release | `GH_TOKEN` | .github/actions/app-changes/action.yml, .github/workflows/e2e-fixtures-nightly.yml |
| Test harness and smoke | `CREELBOX_E2E`, `CREELBOX_ENABLE_E2E_HARNESS` | src/main/e2eHarness.ts |
| Test harness and smoke | `CREELBOX_E2E_HEADLESS` | src/main/e2eHarness.ts, scripts/e2eDisplay.mjs |
| Test harness and smoke | `CREELBOX_FIXTURE_AUTH` | src/main/e2eHarness.ts |
| Test harness and smoke | `CREELBOX_RUNTIME_SMOKE` | src/main/runtimeSmoke.ts |
| Test harness and smoke | `CREELBOX_SMOKE_URL`, `_COOKIES`, `_PROXY` | src/main/downloadSmokeConfig.ts, scripts/smoke-download.ts |
| Test harness and smoke | `CREELBOX_SMOKE_PO_TOKEN` | src/main/downloadSmokeConfig.ts, scripts/smoke-download.ts |
| MCP client | `CREELBOX_MCP_CONFIG_DIR` | packages/creelbox-mcp/src/client.ts, packages/creelbox-mcp/src/environment.ts |
| MCP client | `CREELBOX_USER_DATA` | packages/creelbox-mcp/src/environment.ts, scripts/capture-probe-sources.ts |

Additional harness-only names: `CREELBOX_E2E_DENY_PROXY_URL`, `CREELBOX_E2E_ENABLE_CLIPBOARD_WATCH`, `CREELBOX_E2E_EXPLORE_ADBLOCK_FILTERS`, `CREELBOX_E2E_EXPLORE_COOKIES`, `CREELBOX_E2E_EXPLORE_HOME`, `CREELBOX_E2E_EXPLORE_IDLE_MS`, `CREELBOX_E2E_MANUAL_CLIENT_APPROVAL`, `CREELBOX_E2E_OS_NOTIFIER_SINK_PATH`, `CREELBOX_E2E_SIGN_IN_FIRST`, `CREELBOX_E2E_YTDLP_PLUGIN_DIR`, `CREELBOX_SMOKE_KIND`, `CREELBOX_SMOKE_NODE_PATH`, `CREELBOX_SMOKE_PLAYER_CLIENTS`, `CREELBOX_SMOKE_PROFILE`, `CREELBOX_SMOKE_TIMEOUT_MS`, `CREELBOX_SMOKE_VERBOSE`.

### 6.3 CI and Worker secrets (names only)

| Name | Referenced in |
|---|---|
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | `.github/workflows/release.yml` |
| `FLATPAK_GPG_PRIVATE_KEY` | `.github/workflows/release.yml` |
| `WINGET_TOKEN` (used for Scoop and Homebrew, see R-11) | `.github/workflows/release.yml` |
| `GITHUB_TOKEN` | `.github/workflows/release.yml`, `installer-smoke.yml` |
| `TALLY_SIGNING_SECRET` | `workers/feedback-upload` |
| `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD` (configuration values) | `workers/feedback-viewer` |

A pattern scan of tracked files (`git grep` for key headers and common token formats) found no committed credentials. Whether each secret is configured in GitHub is `NOT VERIFIED`.

---

## 7. Dependency Inventory

All direct dependencies are pinned to exact versions; no ranges were found in any manifest. Both lockfiles are committed, and `bun install --frozen-lockfile` accepted both without changes.

| Manifest | Production | Development | Lockfile |
|---|---|---|---|
| `package.json` | 44 | 63 | `bun.lock` (1,541 entries, shared with `packages/*`) |
| `packages/creelbox-control` | 1 | 2 | root |
| `packages/creelbox-mcp` | 3 | 4 | root |
| `packages/yt-dlp-bridge` | 2 | 3 | root |
| `packages/ytdlp-errors` | 0 | 3 | root |
| `apps/android/package.json` | 7 | 1 | `apps/android/bun.lock` (98 entries) |

### 7.1 Complete direct dependency lists

Versions are the ones resolved in the lockfiles.

**`package.json` `dependencies` (44)**

`@base-ui/react` 1.9.0, `@counterscale/tracker` 3.4.1, `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0, `@dnd-kit/utilities` 3.2.2, `@fontsource/inter` 5.3.2, `@fontsource/inter-tight` 5.3.1, `@fontsource/jetbrains-mono` 5.3.1, `@fontsource/noto-sans-khmer` 5.3.1, `@ghostery/adblocker-electron` 2.20.3, `@tanstack/react-table` 9.3.1, `@tanstack/react-virtual` 3.15.1, `@url-sanitize/clearurls` 2.4.12, `@url-sanitize/core` 2.4.12, `cacache` 21.0.2, `class-variance-authority` 0.7.1, `clsx` 2.1.1, `creelbox-control` workspace, `electron-context-menu` 5.1.0, `electron-log` 5.4.4, `electron-store` 12.0.0, `electron-updater` 6.8.11, `electron-window-state` 5.0.3, `entities` 8.1.0, `i18next` 27.2.13, `iso-639-2` 3.0.2, `lucide-react` 1.93.0, `make-fetch-happen` 16.0.2, `marked` 18.4.2, `pretty-bytes` 7.2.0, `react` 19.3.1, `react-dom` 19.3.1, `react-i18next` 18.0.3, `semver` 7.8.6, `sonner` 2.0.8, `tailwind-merge` 3.7.3, `tar-stream` 3.3.0, `tldts` 7.6.9, `tw-animate-css` 1.5.0, `yauzl` 3.4.0, `yt-dlp-bridge` workspace, `ytdlp-errors` workspace, `zod` 4.6.7, `zustand` 5.1.0

**`package.json` `devDependencies` (63)**

`@fontsource/noto-naskh-arabic` 5.3.1, `@fontsource/noto-sans` 5.3.1, `@fontsource/noto-sans-arabic` 5.3.1, `@fontsource/noto-sans-bengali` 5.3.1, `@fontsource/noto-sans-devanagari` 5.3.2, `@fontsource/noto-sans-ethiopic` 5.3.1, `@fontsource/noto-sans-hebrew` 5.3.1, `@fontsource/noto-sans-jp` 5.3.2, `@fontsource/noto-sans-kr` 5.3.2, `@fontsource/noto-sans-myanmar` 5.3.1, `@fontsource/noto-sans-sc` 5.3.2, `@fontsource/noto-sans-tc` 5.3.2, `@fontsource/noto-sans-thai` 5.3.1, `@iconify-json/logos` 1.2.21, `@iconify-json/simple-icons` 1.2.107, `@oxlint/plugins` 1.87.0, `@playwright/test` 1.66.0, `@svgr/core` 8.1.0, `@svgr/plugin-jsx` 8.1.0, `@tailwindcss/vite` 4.3.5, `@testing-library/dom` 10.4.2, `@testing-library/jest-dom` 7.0.1, `@testing-library/react` 16.3.3, `@types/cacache` 20.0.1, `@types/culori` 4.0.1, `@types/gettext-parser` 9.0.0, `@types/js-yaml` 4.0.9, `@types/make-fetch-happen` 10.0.4, `@types/node` 26.6.12, `@types/picomatch` 4.0.3, `@types/react` 19.3.4, `@types/react-dom` 19.3.0, `@types/semver` 7.8.0, `@types/tar-stream` 3.1.5, `@types/yauzl` 3.4.0, `@vitejs/plugin-react` 6.3.1, `acorn` 8.19.2, `culori` 4.0.2, `electron` 45.7.0, `electron-builder` 26.18.1, `electron-vite` 6.0.0, `eslint-plugin-react` 7.37.5, `eslint-plugin-react-hooks` 7.1.1, `eslint-plugin-security` 4.2.1, `gettext-parser` 10.0.4, `jose` 6.3.1, `js-yaml` 4.3.2, `jsdom` 31.3.0, `knip` 6.56.0, `madge` 8.0.0, `oxlint` 1.87.0, `oxlint-tsgolint` 7.0.2003, `picomatch` 4.0.7, `postcss` 8.5.34, `react-doctor` 0.9.23, `shadcn` 4.24.1, `sharp` 0.35.6, `tailwindcss` 4.3.5, `typescript` 6.0.3, `unplugin-icons` 24.0.1, `vite` 1.1.0, `vite-plus` 1.1.0, `vitest` 5.0.3

**`packages/creelbox-control/package.json` `dependencies` (1)**

`zod` 4.6.7

**`packages/creelbox-control/package.json` `devDependencies` (2)**

`typescript` 6.0.3, `vite-plus` 1.1.0

**`packages/creelbox-mcp/package.json` `dependencies` (3)**

`@modelcontextprotocol/server` 2.5.0, `creelbox-control` workspace, `zod` 4.6.7

**`packages/creelbox-mcp/package.json` `devDependencies` (4)**

`@modelcontextprotocol/client` 2.5.0, `@types/node` 26.6.12, `typescript` 6.0.3, `vite-plus` 1.1.0

**`packages/yt-dlp-bridge/package.json` `dependencies` (2)**

`ytdlp-errors` workspace, `zod` 4.6.7

**`packages/yt-dlp-bridge/package.json` `devDependencies` (3)**

`@types/node` 26.6.12, `typescript` 6.0.3, `vite-plus` 1.1.0

**`packages/ytdlp-errors/package.json` `devDependencies` (3)**

`@types/node` 26.6.12, `typescript` 6.0.3, `vite-plus` 1.1.0

**`apps/android/package.json` `dependencies` (7)**

`@capacitor/android` 9.2.0, `@capacitor/app` 9.0.2, `@capacitor/core` 9.2.0, `@capacitor/haptics` 9.0.0, `@capacitor/keyboard` 9.0.0, `@capacitor/network` 9.0.2, `@capacitor/status-bar` 9.0.2

**`apps/android/package.json` `devDependencies` (1)**

`@capacitor/cli` 9.2.0

### 7.2 Manifest and lockfile differences

Two direct pins resolve to a different version because root `overrides` win:

| Package | Manifest | Lockfile |
|---|---|---|
| `js-yaml` | 4.3.3 | 4.3.2 |
| `postcss` | 8.5.35 | 8.5.34 |

The root `overrides` block holds 24 entries, mostly transitive packages (`tar`, `undici`, `hono`, `esbuild`, the electron-builder family and others).

### 7.3 Android native and Python dependencies

| Component | Version | Source |
|---|---|---|
| `androidx.appcompat` | 1.8.0 | `variables.gradle` |
| `androidx.coordinatorlayout` | 1.3.0 | `variables.gradle` |
| `androidx.core:core-splashscreen` | 1.2.0 | `variables.gradle` |
| `androidx.documentfile` | 1.0.1 | `app/build.gradle` |
| `junit`, `androidx.test.ext:junit`, `espresso-core` (tests) | 4.13.2, 1.3.0, 3.7.0 | `variables.gradle` |
| `com.google.gms:google-services` (classpath only) | 4.5.0 | `apps/android/android/build.gradle` |
| `yt-dlp` (pip) | 2026.12.12 | `app/build.gradle` |
| `yt-dlp-ejs` (pip) | 0.9.0 | `app/build.gradle` |
| QuickJS-ng (native binary, SHA-256 pinned) | v0.18.0 | `apps/android/scripts/fetch-quickjs.ts` |

### 7.4 Runtime binaries (desktop)

| Binary | Version | Source |
|---|---|---|
| yt-dlp, bundled fallback pin | 2026.12.06 | `BundledRuntimeBinaryIndex.ts:4` |
| yt-dlp, parity-test oracle | 2026.08.19 | `scripts/check-selection-parity.ts:44`, `scripts/check-filename-parity.ts:40` |
| FFmpeg, macOS | 9.0.2 | `FfmpegPackagePins.ts` |
| FFmpeg, Linux | n9.0.2-17 | `FfmpegPackagePins.ts` |

Known-vulnerability status is `NOT VERIFIED`: `bun run deps:vuln` queries an external service and was not run. `scripts/deps-vuln-accepted.json` is an empty list, so no advisory is currently waived.

---

## 8. Build & Packaging Pipeline

### 8.1 Desktop

`bun run build` runs these steps in order (`package.json` `build`):

1. `bun run errors:build` builds `ytdlp-errors`.
2. `vp check --no-fmt --no-lint` type-checks the project.
3. `electron-vite build` writes `out/main`, `out/preload` and `out/renderer`.
4. `check:preload-bundle` and `check:main-bundle` confirm that only Electron and Node built-ins stay external, because the packaged app ships no `node_modules`.

`bun run dist` (or a `dist:*` variant) then runs electron-builder with `--publish never`. The `dist:release*` variants use `--publish always`.

Packaging hardening (`electron-builder.json5:13-17`): app loads only from ASAR, embedded ASAR integrity validation on, cookie encryption on, `NODE_OPTIONS` disabled. `runAsNode` stays enabled because the Electron binary serves as yt-dlp's JavaScript runtime (`ELECTRON_RUN_AS_NODE` on the child process only).

### 8.2 Android

1. `bun run sync` in `apps/android` fetches QuickJS, builds the web layer with `vp build` and runs `cap sync android`.
2. `./gradlew assembleDebug` or the release build produces the APK. The release type uses R8 minification and resource shrinking.
3. Version and signing come from `CREELBOX_ANDROID_*` variables. Without `CREELBOX_ANDROID_KEYSTORE_PATH`, the release type falls back to debug signing (`app/build.gradle:56`).

### 8.3 Workers and packages

Workers are bundled with wrangler; no deployment workflow exists in `.github/workflows`. The four workspace packages build with `tsc` and are all `private: true`.

---

## 9. Testing Setup & Baseline Execution Results

### 9.1 Test inventory

| Suite | Files | Runner |
|---|---|---|
| Root, Node environment | 500 `*.test.ts` | Vitest project `node` |
| Root, jsdom environment | 104 `*.test.tsx` | Vitest project `jsdom` |
| Translation completeness | 5 | Vitest project `i18n-complete` (release only) |
| Electron E2E | 34 specs | Playwright |
| Renderer in a browser | 17 specs | Playwright (`playwright.browser.config.ts`) |
| Workspace packages | 34 (4 + 15 + 9 + 6) | Vitest |
| Android web layer | 10 | Vitest |
| Android Python engine | 3 modules | `unittest` |
| Android Kotlin | 9 classes, plus 2 template Java tests | JUnit through Gradle |

No coverage configuration or threshold was found, so coverage is `NOT VERIFIED`.

### 9.2 Execution environment

- **Host:** Windows 11, 16 GB RAM. The checks ran in a scratch copy of commit `39e722d1` outside the repository, so build output and caches never touched the working tree.
- **Toolchain:** the pinned Node 24.21.0 and Bun 1.4.2, unless a row says otherwise.
- **Install:** `bun install --frozen-lockfile --ignore-scripts` for the root (1,121 packages) and for `apps/android` (98). Both exited 0.
- **Memory:** other programs on the host left between 1 and 7 GB of allocatable memory. Checks therefore ran inside a memory cap, and the unit suite ran as 40 shards with one worker each. Runs stopped for lack of memory were repeated until they finished. Only completed runs are reported as passed or failed.
- **Account:** a standard Windows user without Developer Mode. This matters for the unit test failures in 9.4.

### 9.3 Results

**Tested successfully** (exit code 0)

| Command | Detail |
|---|---|
| `bun install --frozen-lockfile --ignore-scripts` | root and `apps/android`; lockfiles unchanged; run with Bun 1.4.5 |
| `bun run errors:build` | run with Bun 1.4.5 and Node 22.17.0 |
| `bun run check:tooling-contract` | Passed |
| `bun run check:shell` | Passed |
| `bun run check:loc` | Passed |
| `bun run check:pins` | Passed |
| `bun run check:changelog` | Passed |
| `bun run check:locales` | Passed |
| `bun run check:app` | Passed |
| `bun run check:app:unused --strict` | Passed |
| `bun readme-src/build.mjs` | the README step used by `check:i18n`; built 50 READMEs with no resulting diff |
| `bunx electron-vite build` | production bundles for main, preload and renderer |
| `bun run check:preload-bundle` | 1 file |
| `bun run check:main-bundle` | 53 files load only Electron and Node built-ins |
| `bun run --filter ytdlp-errors typecheck` and `test` | 119 passed |
| `bun run --filter yt-dlp-bridge typecheck` and `test` | 425 passed, 1 skipped |
| `bun run --filter creelbox-control typecheck` and `test` | 98 passed |
| `bun run --filter creelbox-mcp typecheck` and `test` | 84 passed, 17 skipped |
| `bun run typecheck` in `apps/android` | Passed |
| `bun run test` in `apps/android` | 10 files, 208 passed |
| `bun run build` in `apps/android` | production web layer |
| `python -m unittest -v tests/engine/test_creelbox_links.py` | 28 passed (run in `apps/android`, Python 3.11.0) |
| `python -m unittest -v tests/engine/test_creelbox_engine.py` | 85 passed (same folder) |
| `python -m unittest -v tests/engine/test_creelbox_updates.py` | 38 passed (same folder) |
| `bun run check:selection-parity` | 13,860 selection cases and 441 subtitle cases, 0 differ from yt-dlp 2026.08.19 |
| `bunx vp fmt --check` | all 1,756 files correctly formatted |
| `bunx vp check --no-fmt --no-lint` | no type errors in 1,632 files |
| `bunx vp lint --deny-warnings --threads=2` | type-aware lint; warnings treated as errors |
| `bun run check:tooling-parity` | Passed |

**Tested unsuccessfully**

| Command | Exit code | Detail |
|---|---|---|
| `bun run check:filename-parity` | 1 | See 9.4 |
| `bun run check:readme` | 1 | Strict translation check; expected before a translation sync, see 9.4 |
| `bun scripts/check-app-i18n.ts --strict` | 1 | Same cause |
| `bun scripts/i18n-catalog.ts check --complete` | 1 | Same cause |
| `bun run test` | 1 | 4 of 604 executed files failed (12 tests failed, 9,753 passed, 95 skipped); see 9.4 |

**Blocked on this machine** (no pass or fail result for the project)

| Command | What happened |
|---|---|
| `bun run knip` | `RangeError: Array buffer allocation failed` in `oxc-parser`. A repeat with more free memory reached 6.5 GB and was stopped to protect the host |

### 9.4 Failure details

**`check:filename-parity`, exit 1**

```text
error: Why $HOME rules · {title} [{id}]: bind failed (path-too-deep) at scripts\check-filename-parity.ts:239:29
```

The script builds its output folder under the system temporary directory and then applies the real filename budget for the current platform. On Windows the resulting path exceeds the budget. CI runs this gate on Linux only. Cause: `LIKELY` the Windows path limit. Effect: a Windows contributor probably cannot get a clean `bun run check`.

**`check:readme`, `check-app-i18n --strict` and `i18n-catalog check --complete`, exit 1**

```text
error: Locale "om" key drift — missing: android_h2, android_intro, android_shot_downloads, ...
FAIL: --strict and drift/placeholders present. Run the translation sync (dev-docs/release-runbook.md, step 0) before releasing.
POT is stale: run bun run i18n:sync
```

These strict checks belong to `check:i18n:complete`, a release gate (`release.yml:80`, `scripts/release.sh:150`). They are expected to fail between releases, because pull requests change English only (ADR 0017). The everyday, non-strict versions pass. Consequence: `main` cannot be released until a translation sync lands. A branch named `i18n/sync-1.0.1` exists for this.

**`bun run test`, 12 failures in 4 files**

- `tests/unit/ffmpeg-package-materializer.test.ts`: 4 failed, first: "FfmpegPackageMaterializer rejects entries the package manifest does not list". `AssertionError: expected 'EXTRACTION' to be 'ARCHIVE_SECURITY' // Object.is equality`
- `tests/scripts/readme-relative-links.test.ts`: 1 failed, first: "isScriptEntry recognises the script when it was launched through a symlink". `Error: EPERM: operation not permitted, symlink 'E:\creelbox-disc001-scratch\tmp\readme-build-fzs2wc\build.mjs' -> 'E:\creelbox-disc001-scratch\tmp\readme-build-fzs2wc\link.mjs'`
- `tests/unit/startup-provision-profile.test.ts`: 2 failed, first: "provisionProfile drops the copied session log so the oracle judges only the new session". `Error: Command failed: robocopy E:\creelbox-disc001-scratch\tmp\creelbox-provision-test-Zvw97H\warm-source E:\creelbox-disc001-scratch\tmp\creelbox-provision-test-NmB1yk\profile-warm /E /COPYALL /NFL /NDL /NJH /NJS`
- `tests/unit/agents-sync.test.ts`: 5 failed, first: "syncAgents is idempotent, prunes dangling links, and leaves non-link entries alone". `Error: EPERM: operation not permitted, symlink '..\..\.agents\skills\gone' -> 'E:\creelbox-disc001-scratch\tmp\agents-sync-n9U8hq\.claude\skills\gone'`

Cause: `VERIFIED` as missing Windows privileges on this host, not product defects. Both causes were reproduced outside the test suite.

- **Symbolic links (10 failures).** This account may not create them (`EPERM: operation not permitted, symlink`). It affects `ffmpeg-package-materializer.test.ts`, `readme-relative-links.test.ts` and `agents-sync.test.ts`.
- **Copying audit information (2 failures).** `scripts/startup/provisionProfile.ts:34` runs `robocopy ... /COPYALL`, which exits 16 with `You do not have the Manage Auditing user right`. It affects `startup-provision-profile.test.ts`.

The materializer tests cover archive security, so they were checked further. Their archive contains a symbolic link, so `FfmpegPackageMaterializer.extract()` stops with `EXTRACTION` before it reaches the later entry that should produce `ARCHIVE_SECURITY` or `EXECUTABLE_MISSING`. The bad archive is still rejected. The same file already skips its other symlink-dependent tests on Windows (`posixOnly`, line 20), but not these four.

**`knip`, blocked by memory**

```text
RangeError: Array buffer allocation failed
    at createBuffer (oxc-parser/src-js/raw-transfer/common.js:297)
```

`knip` needs one very large buffer, and the host could not supply it. This says nothing about unused code in the project.

### 9.5 Checks not run

| Check | Status | Reason |
|---|---|---|
| Electron E2E (`test:e2e*`) and browser suite (`test:browser*`) | Not tested | They launch real application windows on the user's active desktop and need more memory than was available |
| Android Gradle build and Kotlin unit tests | Blocked | Local JDK is 17.0.15 while CI uses 21 (`android-ci.yml:94`), and the drive holding the Gradle cache had about 0.2 GB free |
| Android on a device or emulator | Not tested | No device in scope |
| electron-builder packaging (`dist*`) | Not tested | Downloads packaging tools and needs several GB of memory and disk |
| `deps:vuln` | Not tested | Queries an external advisory service |
| `smoke*`, `youtube-url-contract`, `ytdlp-catalogue` | Not tested | Contact live third-party sites |
| Workers | Not tested | Need Cloudflare tooling and configuration |

---

## 10. CI/CD & Release Automation

### 10.1 Workflows (18)

| Workflow | Trigger | Purpose |
|---|---|---|
| `ci.yml` | push, PR | Quality gates, unit tests in Linux and Windows shards, aggregate job `check` |
| `android-ci.yml` | push, PR (path filter), manual | Python tests, typecheck, Vitest, web build, `assembleDebug`, Kotlin unit tests |
| `dev-smoke.yml` | push, PR, manual | Development startup smoke and browser sweep |
| `e2e-cold-start.yml` | push, PR, manual | Cold-start E2E |
| `e2e-fixtures.yml` | push, PR, manual, reusable | Fixture-backed E2E and a Windows path-limit job |
| `e2e-fixtures-nightly.yml` | schedule, manual | Nightly fixture E2E with notification |
| `ffmpeg-remux-matrix.yml` | push, PR, schedule, manual | FFmpeg remux behaviour matrix |
| `installer-smoke.yml` | push, PR, schedule, manual | Windows installer build and smoke; publishes Windows artifacts on tags |
| `deps-vuln-gate.yml` | PR | Production dependency advisories at `high` or above |
| `startup-nightly.yml` | schedule, manual | Degraded-start scenarios |
| `main-health.yml` | workflow_run, manual | Opens an issue when `main` is red |
| `pr-policy.yml`, `issue-policy.yml`, `labeler.yml` | PR or issues | Repository policy |
| `youtube-url-contract.yml`, `ytdlp-catalogue.yml` | schedule, manual | Watch upstream site and yt-dlp message changes |
| `windows-ytdlp-probe-soak.yml` | manual | yt-dlp probe soak on Windows |
| `release.yml` | tag `v*`, manual | Release |

Actions are pinned by commit SHA.

### 10.2 Merge requirements

`scripts/mainHealth.ts:15-22` lists the required checks: `check`, `FFmpeg remux gate`, `E2E fixtures gate`, `Cold start gate`, `Windows installer gate` and `Dev smoke gate`. **Android CI is not in this list.** Whether GitHub branch protection matches the list is `NOT VERIFIED`.

### 10.3 Release flow

1. `scripts/release.sh` (`release:stable` or `release:beta`) checks the release commit and creates an annotated `v*` tag.
2. `release.yml` runs `verify-version`, `quality-gate` and `startup-gate` (three operating systems), then builds macOS, Linux and Android.
3. `installer-smoke.yml` builds and uploads Windows artifacts for the same tag.
4. `publish-release` waits for the Windows artifacts, writes `SHA256SUMS` and publishes the GitHub Release using the matching `CHANGELOG.md` section.
5. `publish-flatpak-repo`, `publish-scoop` and `publish-homebrew` follow. There is no WinGet or npm publishing.

A manual dispatch of `release.yml` backfills Android artifacts. Whether the package-manager destinations exist and hold valid credentials is `NOT VERIFIED`; `FORK_SETUP.md` item 6 says they did not when it was written.

### 10.4 Dependency automation

`.github/dependabot.yml` covers `bun` at `/` and `github-actions` at `/`. It does not cover `apps/android` (npm packages, Gradle or pip).

---

## 11. Existing Documentation & Code Discrepancies

The documentation set is large and mostly useful: `AGENTS.md` (loaded through `CLAUDE.md`), `CONTRIBUTING.md`, `FORK_SETUP.md`, `PRODUCT.md`, 23 ADRs and 31 `dev-docs` files. These statements do not match the code. All are `VERIFIED`.

| # | Document says | Code shows |
|---|---|---|
| D-01 | `AGENTS.md:16`, `CONTRIBUTING.md:31` and `dev-docs/ci-cd-strategy.md:30`: `yt-dlp-bridge` and `ytdlp-errors` are published to npm through `publish-*.yml` | Both are `"private": true` (`package.json:4` in each) and no such workflow exists. `FORK_SETUP.md:23` says the workflows were removed |
| D-02 | `AGENTS.md:81`, `PRODUCT.md:30`, `dev-docs/README.md:21`, `ci-cd-strategy.md:23,64`: releases publish to Winget | No WinGet workflow exists. `dev-docs/release-pipeline.md:25` says so, while lines 8, 31, 34 and 66 of the same file describe one |
| D-03 | `ci-cd-strategy.md` workflow inventory includes `flatpak.yml`, `runtime-binaries.yml`, `release_to_winget.yml` and `publish-*.yml` | None of these files exist. Six workflows that do exist are missing from the inventory: `android-ci.yml`, `ffmpeg-remux-matrix.yml`, `main-health.yml`, `pr-policy.yml`, `issue-policy.yml` and `labeler.yml` |
| D-04 | `CHANGELOG.md` introduction: "Creelbox has not had a release yet" | The same file has a `## 1.0.0` section, and tag `v1.0.0` exists |
| D-05 | `FORK_SETUP.md:9` tracks what remains "between the code and a first release" | Same as D-04; the document is partly out of date |
| D-06 | `PRODUCT.md:39`: heartbeat and warmup reports are on by default | `analyticsEnabled: false` (`constants.ts:86`) and an empty collector URL. `README.md:231` correctly says off by default |
| D-07 | `PRODUCT.md:41`: Explore is "Planned" | Explore is implemented and is a main tab |
| D-08 | `PRODUCT.md` platform section does not mention Android | An Android app is built and released |
| D-09 | `README.md:232`: Creelbox "never reads, copies, or uploads" Explore sessions | `ExploreSessionService.ts:152-164` reads Explore cookies and writes a temporary jar for yt-dlp. No upload was found, but "never reads, copies" is inaccurate. This is a user-facing privacy statement |
| D-10 | Comment in `src/shared/runtimeBinaryManifest.ts:21-23`: FFmpeg pins still resolve to Arroxy's releases | `FfmpegPackagePins.ts` points to `creelbox-runtime-binaries`, with upstream kept as a mirror |
| D-11 | Comment in `vite.config.ts:141`: Android has a "typecheck/lint gate in android-ci.yml" | The workflow type-checks but has no lint step |
| D-12 | `FORK_SETUP.md` item 11 lists `jsdom` 30 to 31 as deferred | `package.json` already pins 31.3.0 |

---

## 12. Initial Evidence-Backed Risk & Debt Observations

Severity is a first estimate for ordering Phase 1 work, not a final rating.

### Higher priority

**R-01: The signed runtime-binary index probably fails verification.** `LIKELY`, high.
- **Evidence:** the index URL uses the fork's repository (`RuntimeBinaryTrust.ts:7-8`). The embedded public key (`:10`) has not changed since the fork commit `ce01463a1`, and `FORK_SETUP.md` item 5 states that it is upstream's key.
- **Effect:** an index signed by the fork would be rejected, and the app would fall back to the upstream yt-dlp release or the bundled pins. The fork could not push binary updates through its own index.
- **Not verified:** whether a signed index is published, and which key signed it.

**R-02: The production Android app uses the development mock as its base API.** `VERIFIED`, high.
- **Evidence:** `installAndroidBridge.ts:642-649`.
- **Effect:** a new or forgotten method on `appApi` does not fail on Android. It returns mock data, so a missing feature can look as if it works. Mock code also ships in the APK.

**R-03: Android release hardening gaps.** `VERIFIED` configuration; exploitability `NOT VERIFIED`; medium to high.
- `webContentsDebuggingEnabled: true` is unconditional (`apps/android/capacitor.config.ts:9`), so it also applies to release builds.
- `installApkFromUrl` checks only that the URL starts with `https://` and the response is 2xx (`CreelboxEnginePlugin.kt:722-795`). It compares no checksum and relies on Android's signature match at install time.
- The release build type falls back to debug signing without a keystore (`app/build.gradle:56`). `release.yml` guards against this; a local release build does not.
- `file_paths.xml:3-4` shares the whole external and cache roots with the FileProvider, and `config.xml:3` allows every origin.

**R-04: Android sits outside most quality gates.** `VERIFIED`, high for maintainability.

| Gate | Covers Android? | Evidence |
|---|---|---|
| Lint | No | `vite.config.ts:142` |
| File-size limit | No, `src/` only | `scripts/check-ts-max-loc.mjs:2` |
| Exact dependency pins | No, root manifest only | `scripts/check-dependency-pins.mjs:12` |
| Dependabot | No | `.github/dependabot.yml:11-12` |
| Vulnerability gate | No, root tree only | `deps-vuln-gate.yml`, `scripts/depsVuln.ts` |
| Required for merge | No | `scripts/mainHealth.ts:15-22` |
| Triggered by `packages/**` changes | No, although Android imports those packages | `android-ci.yml:6-12` |
| Android tests in the release job | No | `release.yml` job `build-android` |

**R-05: IPC sender checks have gaps.** `VERIFIED` code; exploitability `NOT VERIFIED`; medium.
- `updaterGetState`, `updaterCheck` and `updaterInstall` use raw `ipcMain.handle` (`registerUpdaterHandlers.ts:218,221,241`) and skip `isTrustedIpcSender`. Two ad-blocker channels also use raw handlers (`ExploreAdBlocker.ts:221-223`), but they do their own check through `explorePage(event)`.
- `isTrustedIpcSender` (`ipc/utils.ts:31-39`) accepts an event without a `sender`, an empty frame URL, any `file://` URL and any port on `localhost`.
- `handleRaw()` leaves payload validation to each listener. About half of the handlers use it, and each needs review.

### Medium priority

**R-06: Development switches are honoured in packaged builds.** `VERIFIED` code, impact `NOT VERIFIED`. `ELECTRON_RENDERER_URL` is loaded without an `app.isPackaged` check (`src/main/index.ts:270-272`), and `CREELBOX_CHROMIUM_SWITCHES` is applied from the environment (`chromiumSwitches.ts:32-33`). Both need control of the process environment.

**R-07: Android stored state is weakly validated.** `VERIFIED`. Settings are accepted if they are any object (`installAndroidBridge.ts:32-41`), and queue rows are cast apart from `sourceItem` (`queueStorage.ts:16-27`). Desktop validates and migrates the same data. Queue rows beyond 150 are dropped on save without notice (`queueStorage.ts:41`).

**R-08: yt-dlp versions differ between surfaces.** `VERIFIED`. Desktop bundles 2026.12.06, Android 2026.12.12, and the parity checks compare against 2026.08.19. Parity results may not describe the version users run.

**R-09: Desktop builds are unsigned.** `VERIFIED` for macOS (`"identity": null`); `PRODUCT.md:30` says the same of Windows. Users see operating-system warnings, and the update chain depends on GitHub and checksums rather than publisher identity.

**R-10: Workers still target upstream's domain.** `VERIFIED`. Every route in both `wrangler.jsonc` files uses `orionus.dev`. They cannot be deployed for this fork as they stand. The app does not call them today.

**R-11: One broad, misnamed release token.** `VERIFIED` from documentation. `WINGET_TOKEN` is described as a classic personal access token with `public_repo` and `workflow` scopes, shared by the Scoop and Homebrew jobs (`dev-docs/release-pipeline.md:31-34`).

**R-12: The local quality gate is hard to pass on Windows.** `VERIFIED` on this host for `check:filename-parity` and for 12 unit tests in four files, which need privileges that a standard Windows account lacks (see 9.4). Memory demand is also high: the type check peaked at 3.6 GB, the linter at 4.4 GB, and `knip` passed 6 GB before it was stopped.

### Lower priority

- **R-13: Large files.** `VERIFIED`. Several `src` files sit just under the 800-line limit (`types.ts` 800, `schemas.ts` 799, `ExploreViewHost.ts` 799, `YtDlp.ts` 798, `BinaryManager.ts` 798, `QueueService.ts` 797, `index.ts` 787). Outside the gate, `AndroidApp.tsx` has 1,569 lines and `packages/yt-dlp-bridge/src/workflow.ts` has 1,050.
- **R-14: CSP allows an unused third party.** `VERIFIED`. `src/renderer/index.html:5` permits scripts and frames from `https://tally.so` while feedback is disabled.
- **R-15: Overrides hide direct pins.** `VERIFIED`. See 7.2; the manifest misstates two installed versions.
- **R-16: Type definitions run ahead of the runtime.** `VERIFIED`. `@types/node` is 26.6.12 and Node is 24.21.0, so code can type-check against APIs that Node 24 lacks.
- **R-17: Conflicting analytics defaults.** `VERIFIED`. The default is `false`, but `src/main/index.ts:412,440` reads `analyticsEnabled ?? true`. An unset value would count as consent if a collector URL were added.
- **R-18: Capacitor template leftovers.** `VERIFIED`. Example tests under `com/getcapacitor/myapp` and the `google-services` classpath remain. The rule `-keep class com.creelbox.app.**` (`proguard-rules.pro:2`) stops R8 from shrinking or renaming the app's own classes.

### Strengths worth preserving

- Exact pins, a seven-day minimum package age, and SHA-pinned Actions.
- Signed index and SHA-256 checks for downloaded binaries on desktop.
- Typed argument planning with no shell strings.
- Sandboxed renderer, with Zod parsing on `handle()` channels.
- No `TODO` or `FIXME` markers in source, and about 28 lint suppressions.

---

## 13. Open Questions & Unknowns for Phase 1 Audit

### Needs repository-owner access

1. Is a runtime index published in `MFayizE/creelbox-runtime-binaries`, and which key signs it? This settles R-01.
2. Which branch-protection rules and required checks are active on GitHub?
3. Which CI secrets are configured? Do the Scoop, Homebrew and Flatpak destinations exist?
4. What was published for `v1.0.0`, and did every publish job succeed?
5. Are the Cloudflare Workers deployed anywhere for this fork, or should they be removed?
6. What do the private repositories mentioned in documentation (`creelbox-web`, `creelbox-internal`) contain that affects this code?

### Needs a product decision

7. Is Android a first-class product? If so, should Android CI be required and the gates in R-04 extended?
8. Should the Explore privacy wording in `README.md:232` be corrected before the next release?
9. Are the `agentControl` and `linkScheme` flags planned for release? That decides how urgent a Control API security review is.
10. Is code signing for Windows and macOS planned?

### Needs further technical work

11. Which `appApi` methods have no native override on Android and therefore reach the mock?
12. Which `handleRaw()` listeners do not validate their payloads?
13. Can the R-05 and R-06 conditions be reached in a packaged build?
14. What does a vulnerability audit report for the root tree, the Android npm packages and the Gradle and pip dependencies?
15. How does the app behave on macOS, Linux and physical Android devices, including background downloads and storage permissions?
16. What do the blocked and untested checks in 9.3 and 9.5 report on a machine with enough free memory?
17. What is the actual test coverage, given that none is measured?

### Suggested Phase 1 order

1. Settle R-01 with a read-only check of the published index and its signature.
2. List the Android methods that fall through to the mock (R-02), and review the release configuration (R-03).
3. Review IPC trust and payload validation (R-05, R-06).
4. Decide on Android gate coverage (R-04).
5. Correct the documentation in section 11, starting with the privacy statement (D-09).
6. Run the blocked and untested checks from section 9 on a machine with JDK 21, an Android device or emulator, and at least 8 GB of free memory.
