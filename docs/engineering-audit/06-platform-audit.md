# 06: Cross-Platform Compatibility Audit

| | |
|---|---|
| **Task** | AUD-006 |
| **Project** | Creelbox (fork of Arroxy): desktop app and Android app |
| **Commit** | `39e722d1`, branch `main` |
| **Method** | All platform-dependent code, packaging files, installer templates, workflows and Kotlin files were read. Single points were run on one Windows 11 computer: the project's own modules in small scripts, and small test programs with the repository's Electron. Creelbox itself was not started. No Mac, Linux computer, phone or emulator was used. There were no builds, no test suites and no network access, and nothing in the application was changed |
| **Input** | `00-project-discovery.md` (DISC-001), `01-security-audit.md` (AUD-001), `02-architecture-audit.md` (AUD-002), `04-modernization-audit.md` (AUD-004), `05-functional-audit.md` (AUD-005) |

**How to read the evidence labels**

| Label | Meaning in this report |
|---|---|
| `VERIFIED (reproduced)` | The faulty result was produced on Windows with the project's real code, its Electron, or the library in question |
| `VERIFIED` | The fault follows directly from the code that was read; it was not run |
| `LIKELY` | The code supports it, but one step depends on a system that was not available (macOS, Linux, a phone) |
| `POSSIBLE` | A suspicion that needs a test |
| `NOT VERIFIED` | Not checked, with the reason given |

No finding was observed in a running Creelbox. "Reproduced" never means that.

---

## 1. Executive Cross-Platform Summary & Severity Breakdown (`P0`–`P3`)

### 1.1 Verdict

**The common core is built well for several systems. The faults are at the edges, where Creelbox meets a desktop, a package format or a phone.** File names, path limits, process handling and line endings follow one careful rule for all systems. No fault was found that stops the app on a whole platform, and none that loses finished downloads on common systems.

**Four patterns explain most findings:**

- **Android stops looking when the screen goes off.** The network is not watched in the background, so "Wi-Fi only" can use mobile data (PLAT-003), and nothing keeps the processor awake (PLAT-004). A setting for the keyboard also swallows text that does not arrive letter by letter (PLAT-002).
- **Linux is treated as one system, but it is several.** In the Flatpak there is no sound in Explore (PLAT-009) and no permission for the tray icon behind which the window is hidden (PLAT-008). On Wayland the shortcut may be dead while shown as active (PLAT-010).
- **The app guesses how it was installed.** Scoop is never recognised (PLAT-011), Homebrew is assumed from a folder (PLAT-018), and the tar.gz version can take itself for another program's AppImage and overwrite that file (PLAT-012).
- **What nobody runs, nobody notices.** No automatic check starts the Android app (PLAT-013), the Flatpak, a Wayland session or an Intel Mac, and no unit test runs on macOS (PLAT-038).

**One point should be decided before the next release:** version 1.0.0 encrypts the browser cookies, although ADR 0008 rejected this because of macOS and Linux. The first update would ask Mac users for a password (PLAT-001).

**R-12 is resolved:** all red checks on a normal Windows computer come from the checks themselves or from missing Windows rights, none from the product (section 8).

**The open question from AUD-002 and AUD-005 is answered:** yt-dlp and FFmpeg do not outlive a normal quit on macOS and Linux. After a crash or a forced quit, FFmpeg can (PLAT-015).

### 1.2 Severity

| Severity | Desktop | Android | Contributors and CI | Total |
|---|---|---|---|---|
| `P0` Critical | 0 | 0 | 0 | 0 |
| `P1` High | 0 | 0 | 0 | 0 |
| `P2` Medium | 9 | 3 | 2 | 14 |
| `P3` Low | 15 | 7 | 5 | 27 |
| **Total** | **24** | **10** | **7** | **41** |

How severity was set: `P1` loses or damages user data in normal use, or makes the app unusable for a platform. `P2` breaks a normal workflow on a platform or misleads the user, usually with a way around it; it also stands for a check that a whole platform cannot use. `P3` is a small or rare fault. The rare PLAT-012 is `P2` although it destroys a file, because several conditions must come together. There is no `P0` and no `P1`.

### 1.3 Suggested order of work

| Step | Findings | Why together |
|---|---|---|
| 1. Decide before the next release | PLAT-001 | Each further release makes the way back more expensive |
| 2. One line each | PLAT-002, PLAT-006, PLAT-009, first part of PLAT-008 | A setting removed, a switch added, two permissions added |
| 3. Android in the background | PLAT-003, PLAT-004, PLAT-031 | All belong into `DownloadSession`; do them with FUNC-002 |
| 4. How the app was installed | PLAT-011, PLAT-012, PLAT-018, PLAT-019, PLAT-017 | One function and its tests; remember the notification rule named in PLAT-011 |
| 5. Windows and small screens | PLAT-005, PLAT-007, PLAT-020, PLAT-022 | Start and set-up on ordinary computers |
| 6. Make it visible | PLAT-013, PLAT-038, PLAT-029, PLAT-014, PLAT-039, PLAT-040 | After this, the next faults of this kind are found by a machine |
| 7. The rest | All others | Small and independent |

### 1.4 Index of all findings

| ID | Severity | Evidence | Platforms | In short |
|---|---|---|---|---|
| PLAT-001 | `P2` | `VERIFIED`; effect `LIKELY` | macOS, Linux | Cookie encryption is on against ADR 0008 |
| PLAT-002 | `P2` | `VERIFIED (reproduced)`; keyboards `LIKELY` | Android | Text sent as a whole by the keyboard is lost |
| PLAT-003 | `P2` | `VERIFIED` | Android | "Wi-Fi only" is not watched in the background |
| PLAT-004 | `P2` | `VERIFIED`; effect `LIKELY` | Android | Nothing keeps the processor awake |
| PLAT-005 | `P2` | `VERIFIED (reproduced)` | Windows; Linux, macOS | Smallest window is taller than many screens |
| PLAT-006 | `P2` | `VERIFIED (reproduced)`; in the app `LIKELY` | All desktops | Explore covers the navigation on right-to-left systems |
| PLAT-007 | `P2` | `VERIFIED (reproduced)`; Flatpak `LIKELY` | Flatpak; all desktops | A left-over lock blocks the tool set-up |
| PLAT-008 | `P2` | `VERIFIED`; effect `LIKELY` | Flatpak, GNOME | Window hidden behind a missing tray icon |
| PLAT-009 | `P2` | `VERIFIED`; effect `LIKELY` | Flatpak | No sound in Explore |
| PLAT-010 | `P2` | Code `VERIFIED`; effect `LIKELY` | Linux Wayland | Shortcut can be dead but shown as active |
| PLAT-011 | `P2` | `VERIFIED` | Windows, Scoop | Scoop is never recognised |
| PLAT-012 | `P2` | `VERIFIED`; frequency `LIKELY` | Linux tar.gz | An update can overwrite another AppImage |
| PLAT-013 | `P2` | `VERIFIED` | Android, CI | The Android app is never started by a check |
| PLAT-014 | `P2` | `VERIFIED (reproduced)` | Windows contributors | Name check can never pass on Windows |
| PLAT-015 | `P3` | `LIKELY` | macOS, Linux | FFmpeg can outlive a crash |
| PLAT-016 | `P3` | `LIKELY` | macOS | Updater fails on another volume |
| PLAT-017 | `P3` | `VERIFIED` | macOS | Updater accepts a version for another processor |
| PLAT-018 | `P3` | `VERIFIED` | macOS | Homebrew assumed from a folder |
| PLAT-019 | `P3` | `VERIFIED`; restart `LIKELY` | Linux AppImage | Update in a protected folder stops work, then fails |
| PLAT-020 | `P3` | `LIKELY` | Windows portable, Scoop | Second start deletes files of the running one |
| PLAT-021 | `P3` | `VERIFIED` | Windows installer | Setup ends the app without saving |
| PLAT-022 | `P3` | `LIKELY` | Windows | One blocked rename fails the tool set-up |
| PLAT-023 | `P3` | `VERIFIED`; macOS `LIKELY` | Linux, macOS | Browser cookies: unusual places not found or explained |
| PLAT-024 | `P3` | `VERIFIED (reproduced)`; texts `LIKELY` | All desktops | 4 GB limit of FAT32 not recognised |
| PLAT-025 | `P3` | `VERIFIED (reproduced)`; in the app `LIKELY` | Windows, Linux | Ctrl+W closes the app |
| PLAT-026 | `P3` | `VERIFIED` | macOS | Menu bar half English |
| PLAT-027 | `P3` | `VERIFIED` | All desktops | Data left behind, wrong path named |
| PLAT-028 | `P3` | `VERIFIED`; macOS `LIKELY` | Linux, Android, macOS | Install instructions out of date |
| PLAT-029 | `P3` | `VERIFIED` | macOS, AppImage, CI | Release check misses the update files |
| PLAT-030 | `P3` | `VERIFIED` | All desktops, CI | Five small differences |
| PLAT-031 | `P3` | `VERIFIED`; effect `LIKELY` | Android | Two answers to "connected?" |
| PLAT-032 | `P3` | `VERIFIED` | Android 8–9 | Missing folder: finished file deleted |
| PLAT-033 | `P3` | `VERIFIED (reproduced)`; names `LIKELY` | Android | Wrong file type, wrong ending |
| PLAT-034 | `P3` | `VERIFIED`; names `LIKELY` | Android | Capital letters: a new folder for each file |
| PLAT-035 | `P3` | `VERIFIED`; restart `LIKELY` | Android | Font size restarts the page |
| PLAT-036 | `P3` | `VERIFIED`; effects `LIKELY` | Android | Explore lacks full screen and more |
| PLAT-037 | `P3` | `VERIFIED`; effects vary | Android | Three small differences |
| PLAT-038 | `P3` | `VERIFIED` | macOS, CI | No unit test on macOS |
| PLAT-039 | `P3` | `VERIFIED` | Windows contributors | Ten tests need the right to create links |
| PLAT-040 | `P3` | `VERIFIED (reproduced)` | Windows contributors | Shell scripts fail outside Git Bash |
| PLAT-041 | `P3` | `VERIFIED` | Windows contributors | `CLAUDE.md` is a text file with one word |

---

## 2. Prior-Audit Cross-Platform Findings Cross-Reference (`SEC` / `ARCH` / `MOD` / `FUNC`)

These points are already recorded. They are **not** counted again; the last column says what this audit adds.

### 2.1 Desktop

| ID | Platform | Subject | Relation to this report |
|---|---|---|---|
| SEC-001 | Linux AppImage, tar.gz | Started with `--no-sandbox` | Confirmed. The Flatpak keeps its sandbox (section 6) |
| SEC-002, SEC-003 | All desktop | Tool index and app updates without a usable publisher signature | Not repeated. Routes per channel are in section 5 |
| SEC-005, SEC-014 | macOS, Windows | Paths from the window: own tool, `.app` bundles, network paths | Not repeated |
| SEC-006 | All desktop | Cookie file for one download holds other sites' sign-ins; file mode `0600` has no effect on Windows | Not repeated |
| SEC-012 | All desktop | Development switches work in released builds | Not repeated |
| SEC-013, MOD-017 | All desktop | `runAsNode` stays on; the archive check does not exist on Linux | PLAT-001 concerns another switch in the same block |
| SEC-020 | All desktop | System tools started by bare name | PLAT-040 is the same habit in the developer scripts |
| ARCH-004, FUNC-023 | All desktop | An invisible app blocks the next start; a second start does not bring the window back | PLAT-020 is what a second start does to the portable build |
| ARCH-013 | Contributors | Checks end at `src/`; Android's CI does not start for all its inputs | Section 8 adds the view per operating system |
| MOD-001, MOD-002 | All desktop | Electron version; interfaces removed in 46 and 47 | Not repeated |
| MOD-010 | Windows contributors | `robocopy /COPYALL` needs administrator rights | Part of R-12 (section 8) |
| MOD-016 | All desktop | Tool downloads ignore the proxy | Not repeated |
| MOD-018 | macOS | The project's own updater | PLAT-016 is a new fault in it |
| MOD-022 | All desktop | Old library for the window position | Several screens: section 6 |
| FUNC-009 | Windows | False "folder too deep" for list items | PLAT-014 has the same root: the large reserve |
| FUNC-015, FUNC-016 | All desktop | Cookies file is rewritten; missing file without a message | PLAT-023 concerns the mode "browser" |
| FUNC-022 | All desktop | "Up to date" although an update exists | Not repeated |
| FUNC-051 | Windows, Linux | Three small tray faults | Section 6 |
| FUNC-053 | All desktop | A minute of waiting on networks that drop traffic | PLAT-007 is another long wait, with another cause |

### 2.2 Android

| ID | Android versions | Subject | Relation to this report |
|---|---|---|---|
| SEC-009, SEC-010, SEC-024…SEC-030 | 26–37 | WebView debugging, clearing data, file provider, backups, outside links, page plugins, sources | Not repeated |
| SEC-011, ARCH-024 | 26–37 | App update without a check; version compare | Choice of the APK: section 7 |
| ARCH-002, ARCH-003, ARCH-006, ARCH-007, ARCH-015 | 26–37 | Channel links, 150 rows, mock base, fallbacks reported as success, stored data | Not repeated |
| ARCH-025 | 26–37 | No recorded architecture; parts of the plan missing | Differences to the desktop: section 3.4 |
| MOD-003 | 26–37 | No usable minimum WebView version | Matters most on Android 8 and 9 (section 7) |
| MOD-005, MOD-007 | 26–37 | One WebView profile; storage that Android may clear | Not repeated |
| MOD-013 | 33+, 30+ | Notification answer not awaited; folder check | Section 7 |
| MOD-019, FUNC-028 | 35+ | Six-hour limit | Section 7 |
| MOD-020, FUNC-030, FUNC-055 | 26–33 | Muxer and AV1; choice of tracks | Section 7 |
| MOD-021 | 35+ | Three mechanisms for the screen edges | Section 7 |
| FUNC-002, FUNC-029 | 26–37 | Lost partial files; no check of free space | Not repeated |
| FUNC-031, FUNC-056, FUNC-058 | 26–37 | Back, opening files, shared links | Not repeated |
| FUNC-061 | 26–28 | A file with the same name is overwritten, and further small defects | Not repeated |

**Two corrections to earlier reports.** The cookie-encryption fuse was rated "good" in `01-security-audit.md` (section on fuses) and "correct settings" in `04-modernization-audit.md`; it contradicts a recorded decision (PLAT-001). DISC-001 recorded `check:shell` as passed; that holds in Git Bash only (PLAT-040).

---

## 3. Platform Compatibility Matrix (Verified vs. Untested Combinations)

### 3.1 How to read it

| Word | Meaning |
|---|---|
| **CI** | An automatic check runs this |
| **Code** | Read in the source, not run |
| **Local** | Run for this audit on one Windows 11 computer |
| **By hand** | The project's documents record a manual test |
| **Untested** | Nobody runs it, as far as the repository shows |

A finding in a cell means that this part has a known fault. No finding does not mean that it was tested; the last column says that.

### 3.2 Desktop

| Platform, channel, processor | Install, update | Sandbox, permissions | Storage, paths | yt-dlp, FFmpeg | Explore | Tray, messages, shortcut | CI coverage | Status |
|---|---|---|---|---|---|---|---|---|
| **Windows x64, installer** | Per user, update in the app; PLAT-021, PLAT-027 | Browser sandbox on; unsigned (SEC-003) | 260-character rule; FUNC-009, PLAT-022, PLAT-024 | Both pinned; process tree ended with `taskkill` | PLAT-006 | Code; PLAT-025 | Unit tests, installer, start, uninstall | **Best covered.** Untested: update over an older version |
| **Windows x64, portable** | Link only; PLAT-020 | Same | Profile shared with the installer version (PLAT-027) | Same | Same | Messages through the tray icon | One start | Covered in part |
| **Windows x64, Scoop** | PLAT-011 | Same | Same | Same | Same | Same as portable | None | Code only; the Scoop list is in another repository |
| **Windows x64, WinGet** | Recognised by a marker file | Same | Same | Same | Same | Same as installer | None | Not published (D-02); code only |
| **Windows on ARM (x64 program)** | No own build | Same | Same | yt-dlp has an entry, FFmpeg none; the x64 ones would be used | Same | Same | None | **Untested** |
| **macOS arm64, DMG** | Exchange in the app; PLAT-016, PLAT-017 | PLAT-001; unsigned (SEC-003) | Code | Both pinned; PLAT-015 | Code | No tray by design; PLAT-026 | Unpacked app starts nightly and at releases; no unit tests (PLAT-038) | Start covered; DMG, update and prompts **untested** |
| **macOS x64, DMG** | Same | Same | Same | Same | Same | Same | Built, never started; FFmpeg tested | **Untested** |
| **macOS, x64 program under Rosetta** | Recognised, moves to the arm64 version | Same | Same | x64 tools, translated | Same | Same | None | Code only |
| **macOS, Homebrew** | `brew upgrade` from the app; PLAT-018 | Quarantine mark removed by the cask | Same | Same | Same | Same | Syntax check only | Code only |
| **Linux x64, AppImage, X11** | Exchange in the app; PLAT-019 | No sandbox (SEC-001) | 255-byte rule | Both pinned; PLAT-015 | Code | Tray depends on the desktop (PLAT-008) | Start under a virtual X11 screen | Start covered; update by hand on an ARM test system |
| **Linux x64, AppImage, Wayland** | Same | Same | Same | Same | Code | PLAT-008, PLAT-010 | None | By hand: window and launcher on GNOME. Rest **untested** |
| **Linux x64, tar.gz** | Link only; PLAT-012 | No sandbox (SEC-001) | Same | Same | Same | Same | Same files start at releases | Archive itself untested |
| **Linux x64, Flatpak** | `flatpak update`, signed | Sandbox on; permissions in section 6.2 | Downloads, Videos, Music; others through a dialog | PLAT-007; memory question in section 10 | PLAT-009 | PLAT-008 | Built, **never started** | By hand on an ARM test system |
| **Linux arm64, AppImage, tar.gz** | Script only, not published; its update file does not exist | As x64 | As x64 | Both pinned | As x64 | As x64 | FFmpeg only | By hand on a test system |

### 3.3 Android

All rows: one APK per processor type or both together, installed by hand, updated by the app through the system's installer (SEC-011).

| Android (API) | Install, update | Permissions | Storage | Joining tracks | Explore, WebView | Messages, background | CI coverage | Status |
|---|---|---|---|---|---|---|---|---|
| **8 to 9 (26–28)** | Permission to install per app | Storage access asked | Direct file, then media scan; same names overwrite (FUNC-061); PLAT-032 | H.264 and HEVC in MP4; VP8 and VP9 with Vorbis | Often an old WebView (MOD-003); PLAT-036 | Service without type; PLAT-003, PLAT-004 | None | **Untested** |
| **10 to 11 (29–30)** | Same | None needed for Downloads | System's media store; PLAT-034, PLAT-033 | Also Opus in WebM | Same | Service with type | None | **Untested** |
| **12 to 12L (31–32)** | Same | Same | Same | Same | Same | Limited start from the background, handled; clipboard notice (PLAT-037) | None | **Untested** |
| **13 (33)** | Same | Messages must be allowed (MOD-013) | Same | Same | Same | Same | None | **Untested** |
| **14 (34)** | Same | Service type declared | Same | Also AV1 in MP4 (MOD-020) | Same | Same | None | **Untested** |
| **15 to 16 (35–36)** | Same | Same | Same | Same | Page under the system bars (MOD-021) | Six-hour limit (MOD-019, FUNC-028) | None | **Untested** |
| **17 (37), target** | Same | Same | Same | Same | Same | New rules `NOT VERIFIED` | Built only | **Untested** |

| Processor | File | Status |
|---|---|---|
| `arm64-v8a` | Own APK, and in the universal one | Program files looked for in CI; never started |
| `x86_64` | Own APK, and in the universal one | Not looked for in CI. `libqjs.so` is aligned to 4 KB (MOD section 4.6); whether Android lets it run is open (section 10) |
| 32-bit ARM or x86 | None | `NOT APPLICABLE`: not supported by decision, but not said (PLAT-028) |

### 3.4 Feature parity between platforms

"By design" means that the code or a document gives the reason. "Gap" means that nothing explains the difference.

| Feature | Windows | macOS | Linux AppImage, tar.gz | Linux Flatpak | Android | Assessment |
|---|---|---|---|---|---|---|
| Update from inside the app | Installer and WinGet: yes. Portable: link | Yes, if the folder can be written; Homebrew: yes | AppImage: yes. tar.gz: link | Command to copy | Yes, through the system's installer | By design; Scoop gets the wrong way (PLAT-011) |
| Repair of missing tools | WinGet button | Homebrew button | Commands to copy | Nothing, with the reason in the code | yt-dlp update with a way back | By design |
| FFmpeg | Managed package | Managed package | Managed package | Managed package | None; the system joins the tracks | By design (`dev-docs/android-plan.md`) |
| Cookies from a browser | Firefox works; Chrome's protection is explained | All; Safari only with a macOS permission | Usual installations only | Only with a chosen folder | Not offered | Gap in the explanations (PLAT-023) |
| Running on without a window | Tray | No; closing ends the app, with a question while downloads run | Tray, if the desktop has one | Tray, if allowed | Service with a message | macOS by design; Linux PLAT-008 |
| Global shortcut | Yes | Yes | X11 yes, Wayland uncertain | Uncertain | Share menu instead | PLAT-010 |
| System message when a download ends | No | No | No | No | Yes | Gap: on the desktop only the shortcut sends system messages (`src/main/services/hotkeyOsNotifier.ts:23` is the only place) |
| Proxy, speed limit, pauses per site, automatic retry | Yes | Yes | Yes | Yes | No | ARCH-025; `05-functional-audit.md`, section 3.3 |
| File name patterns, SponsorBlock, embedding | Yes | Yes | Yes | Yes | No | Same |
| Characters allowed in file names | One Windows-safe rule | Same | Same | Same | Own rule | By design; files can move between systems |
| Languages | 50, five from right to left | Same | Same | Same | English | Known |
| Folders offered for saving | Downloads, Videos, Music, Desktop, Documents | Same | Same | Without Desktop and Documents | Downloads or a chosen folder | By design (`src/main/ipc/utils.ts:28`) |
| `creelbox://` links | Off in releases | Off | Off | Off | On | By design (`src/shared/releaseFlags.ts:24`); Android is ahead of the desktop |

---

## 4. Detailed Cross-Platform Findings (`PLAT-001` through `PLAT-041`, ordered by severity)

**`P2`: PLAT-001 to PLAT-014. `P3`: PLAT-015 to PLAT-041.** There are no `P0` and no `P1` findings.

### PLAT-001. Cookie encryption is switched on, although the project decided against it because of macOS and Linux

1. **Finding / Compatibility Defect.** Release builds encrypt the browser cookies with a key from the system's key store. ADR 0008 and the Explore specification reject exactly this for unsigned macOS builds and for Linux. The setting came in with a large later change and has been in every release since `v1.0.0`; the decision was never reopened.
2. **Evidence.** `VERIFIED` for the contradiction, `LIKELY` for the effect on users (the key store was not tested here).
   - `electron-builder.json5:17` — `"enableCookieEncryption": true`
   - `electron-builder.json5:66` — `"identity": null,`
   - `docs/adr/0008-explore-signs-in-without-impersonating.md:57` — `Electron's cookie-encryption fuse was weighed and rejected for`
   - `docs/adr/0008-explore-signs-in-without-impersonating.md:60` — `ask for Keychain access after every update, Linux without a keyring signs users`
   - `dev-docs/in-app-browser-spec.md:496` — `**Cookie encryption at rest: not used (decided 2026-10-15).**`
   - `git log -S enableCookieEncryption` names one commit, `d26395bb` of 2026-12-14 (#82), a redesign and speed change. `git tag --contains` lists `v1.0.0`.
3. **Affected platforms.** macOS arm64 and x64, all channels. Linux AppImage, tar.gz and Flatpak, mainly without a running key service. Windows is not affected in this way: its key belongs to the user account and needs no prompt.
4. **Trigger / scenario.** macOS: a person signed in to Explore updates Creelbox and starts it. Linux: a person starts Creelbox once with and once without a key service (another desktop, a plain window manager, a keyring that stays locked). All: a person goes back to a build without the setting.
5. **Technical explanation.** On macOS the key store ties an entry to the signature of the program that made it. A build without a signing identity has a different signature in each version, so macOS treats an update as another program and asks. On Linux, Chromium uses the desktop's key service if there is one and a fixed built-in key if there is none; cookies written under one cannot be read under the other. The two cookie stores affected are `persist:creelbox-explore` and `persist:youtube-hidden`.
6. **Impact.** An alarming password request after each macOS update. "Deny", or a changed key service on Linux, silently signs the user out of Explore, and downloads that need the sign-in start to fail. The next release (1.0.1) is the first one in which existing macOS users would meet this.
7. **Severity.** **P2.** The effect is a lost sign-in and a confusing prompt, not lost downloads, but it can reach every macOS user with an Explore sign-in at the next update.
8. **Recommended solution.** Decide again, on purpose, before the next release. The recorded decision fits the current unsigned builds: set the fuse back to `false`, and write a one-time step into the release notes, because cookies already encrypted by 1.0.0 become unreadable. If encryption is kept, update ADR 0008 and the specification, and explain the macOS prompt in the app before it appears.
9. **Alternatives and risks.** *Keep it on for Windows only:* the fuse is per build, so `build/afterPack.mjs` could set it per platform; this is the best mix but needs its own test. *Sign the macOS build:* solves the prompt for good and also SEC-003, but needs a paid Apple account. Turning it off signs users of 1.0.0 out once and leaves cookies readable for programs of the same user, as ADR 0008 accepted. This finding corrects the plain "good" that `01-security-audit.md` and `04-modernization-audit.md` gave this fuse.
10. **Verification.** Unit test: read `electron-builder.json5` and assert the fuse value per platform against the recorded decision. On a Mac: install 1.0.0, sign in to Explore, install the next build over it, start it, and note prompt and sign-in state for "Allow" and "Deny". On Linux: the same with `gnome-keyring` running and stopped.

### PLAT-002. Android: text that the keyboard sends as a whole, or in non-Latin letters, does not reach the app

1. **Finding / Compatibility Defect.** One setting replaces the normal connection between keyboard and page with a very simple one. Pasting from the keyboard's own clipboard bar, swipe typing, emoji and non-Latin letters then change the field on the screen, but the app never hears of it.
2. **Evidence.** Setting, library code and effect on the page `VERIFIED (reproduced)`; which keyboards send text this way `LIKELY` (no device).
   - `apps/android/capacitor.config.ts:9` — `captureInput: true`
   - `apps/android/node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/CapacitorWebView.java:41` — `capInputConnection = new BaseInputConnection(this, false);`
   - `apps/android/node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/CapacitorWebView.java:52` — `evaluateJavascript("document.activeElement.value = document.activeElement.value + '" + event.getCharacters() + "';", null);`
   - Capacitor's description, `apps/android/node_modules/@capacitor/cli/dist/declarations.d.ts:158` — `This enables a simpler keyboard which may have some limitations.` The default is off.
   - The statement of line 52 was run against a text field of the React version in use:

   | Text sent | Result |
   |---|---|
   | `https://youtu.be/abc` | Visible in the field, but the app's value stays empty; at the next redraw the field is empty |
   | Two links on two lines | Script error, nothing entered |
   | `it's` | Script error, nothing entered |
   | `';window.ran=1;'` | **The text is executed as script** |
3. **Affected platforms.** Android 8 to 17, all text fields of the app itself: link, address in Explore, search, profile name. Pages inside Explore are not affected.
4. **Trigger / scenario.** Copy a link, tap the link field and choose the link from the bar above the keyboard. Or name a profile in Arabic, Hindi or Chinese.
5. **Technical explanation.** Android's simple connection turns every text without a matching key into one collective key event. The library writes such text into the field by script, without the event that React waits for, and always at the end. It inserts the text without protecting quotation marks and line breaks.
6. **Impact.** A pasted link disappears, or "Pull" acts as if the field were empty. Automatic pasting and "hold, Paste" are other ways and should work. **Security note for the owner of `01-security-audit.md`:** a text prepared by someone else runs as script in the page that may call the app's native functions, if the user inserts it from the keyboard bar. That report does not mention it.
7. **Severity.** **P2.** It hits the main field of the app, but the usual ways of pasting are not affected.
8. **Recommended solution.** Remove `captureInput` from the configuration.
9. **Alternatives and risks.** *Repair the library's code:* keeps the poor keyboard and needs care at each update. Risk of removal: the keyboard also moves the page, so MOD-021 must be tested again.
10. **Verification.** `apps/android/tests/android-smoke.test.tsx`: the configuration does not switch on `captureInput`. On a phone with Gboard: paste from the bar, swipe, emoji, Arabic, two lines.

### PLAT-003. Android: with the app in the background, "Wi-Fi only" does not notice a change to mobile data

1. **Finding / Compatibility Defect.** The app watches the connection only while it is on the screen. Downloads are meant to go on when it is not.
2. **Evidence.** `VERIFIED` in the library's code, not run on a device.
   - `apps/android/node_modules/@capacitor/network/android/src/main/java/com/capacitorjs/plugins/network/NetworkPlugin.java:79` — `protected void handleOnPause() {`
   - `apps/android/node_modules/@capacitor/network/android/src/main/java/com/capacitorjs/plugins/network/NetworkPlugin.java:81` — `implementation.stopMonitoring();`
   - The app's only listener: `apps/android/src/bridge/networkWatch.ts:27` — `void Network.addListener('networkStatusChange', status => {`
   - The only other check comes before each row: `apps/android/src/bridge/installAndroidBridge.ts:272` — `const block = await currentNetworkBlock()`
   - The promise: `apps/android/src/ui/DownloadsScreen.tsx:95` — `Downloads will resume automatically when you reconnect.`
3. **Affected platforms.** Android 8 to 17.
4. **Trigger / scenario.** Switch on "Wi-Fi only", start a large download at home, turn the screen off and leave the house.
5. **Technical explanation.** Capacitor's network plugin removes its listener each time the app leaves the screen. A running file continues over mobile data after yt-dlp has connected again; only the next row is checked. A connection lost in the background is never recorded as "waiting for the network", so the loss described in FUNC-002 is then certain, not a matter of timing. Rows that wait for the network go on only after the app is opened.
6. **Impact.** Data costs against an explicit setting, and downloads that do not go on as promised.
7. **Severity.** **P2.** It breaks the meaning of a setting that protects from costs.
8. **Recommended solution.** Watch the network in Kotlin for as long as a download runs (`ConnectivityManager.registerDefaultNetworkCallback`, started and ended by `DownloadSession`). Stop the run there with the existing pause reason, which keeps the partial file, and tell the page.
9. **Alternatives and risks.** *Ask at intervals from the page:* Android slows such timers down in the background. Risk: a stop from Kotlin and one from the page can arrive together; the names of the runs already allow for that.
10. **Verification.** Kotlin unit test beside `DownloadSessionTest.kt`: connection, metered and setting give "go on" or "pause". A case in `apps/android/tests/queue-runs.test.tsx` for a stop that comes from Kotlin. On a phone: screen off, Wi-Fi off, watch the data use.

### PLAT-004. Android: nothing keeps the processor awake during a download with the screen off

1. **Finding / Compatibility Defect.** The app starts the right kind of service but does not ask Android to keep the processor running. A long download, joining the tracks and saving can stand still while the phone sleeps.
2. **Evidence.** Absence `VERIFIED`; effect `LIKELY`. `05-functional-audit.md` lists it as an open question (section 8.1, row 16).
   - A search for `WAKE_LOCK`, `PowerManager` and `WifiLock` in all tracked files under `apps/android` finds nothing.
   - `apps/android/android/app/src/main/AndroidManifest.xml:66` — `<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />` (lines 63 to 69 list all permissions; `WAKE_LOCK` is not among them)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxDownloadService.kt:34` — `startForeground(NOTIF_ID_PROGRESS, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)`
3. **Affected platforms.** Android 8 to 17, more strongly on phones with strict battery saving.
4. **Trigger / scenario.** A 1 GB download or a 4K video to join, screen off, not charging.
5. **Technical explanation.** Such a service protects the app from being ended. It does not keep the processor awake. Arriving data wakes it for a moment; joining and saving have no such help.
6. **Impact.** Slow or stalled downloads, and interrupted connections, which then lead to FUNC-002.
7. **Severity.** **P2,** to be confirmed on a device. It concerns the normal way to use a downloader on a phone.
8. **Recommended solution.** Add the permission `WAKE_LOCK` and hold a partial wake lock with a time limit, only between the start and the end of a run. Release it in the same place that ends the run.
9. **Alternatives and risks.** *Android's own transfer jobs (Android 14 and later):* see MOD-019; they would replace this there. Risk: battery use, if the lock is not released.
10. **Verification.** Kotlin unit test with a stand-in: held during a run, released after success, failure and stop. On a phone: `adb shell dumpsys power`, and the time for 1 GB with the screen on and off.

### PLAT-005. The smallest allowed window is taller than the screen of many laptops

1. **Finding / Compatibility Defect.** The window may not be lower than 760 pixels. On a 1366 × 768 screen, or a 1920 × 1080 screen at 150 % scaling, less than that is free above the taskbar. The bottom of the window lies behind the taskbar, and the user cannot make it smaller.
2. **Evidence.** `VERIFIED (reproduced)` on Windows, `LIKELY` on Linux and macOS.
   - `src/shared/constants.ts:97` — `export const WINDOW_MIN_HEIGHT = 760`
   - `src/main/index.ts:245` — `minHeight: WINDOW_MIN_HEIGHT,`
   - `tests/unit/window-constants.test.ts:5` — `it('keeps the minimum height within common 768px laptop displays', () => {`
   - `tests/unit/window-constants.test.ts:6` — `expect(WINDOW_MIN_HEIGHT).toBeLessThanOrEqual(760)` (768 less the 48 pixels of the taskbar is 720)
   - `dev-docs/interactive-download.md:258` — `13. Minimum window 720×680: lists scroll, footer stays visible.` (older, lower value)
   - Test with the repository's Electron: free height 1032, smallest height set to 1064. Windows placed the window at 0 with a height of 1064, so 32 pixels were outside.

   | Usable screen | Usual source | Free height | Missing |
   |---|---|---|---|
   | 1280 × 720 | 1920 × 1080 at 150 % | 672 | 88 |
   | 1366 × 768 | Older and cheaper laptops | 720 | 40 |
   | 1280 × 800 | 1920 × 1200 at 150 % | 752 | 8 |
   | 1536 × 864 | 1920 × 1080 at 125 % | 816 | – |
3. **Affected platforms.** Windows 10 and 11, all channels. Linux desktops with a panel, and macOS with a small scaled mode and a visible Dock.
4. **Trigger / scenario.** Start Creelbox on such a screen without maximising it.
5. **Technical explanation.** Windows shrinks a new window to the free height, but never below the smallest size the program sets. The library that restores the window (MOD-022) adds to this: a saved window that does not fit the screen is reset, and `maximised` is forgotten (`node_modules/electron-window-state/index.js:62` — `if (!visible) {`). At 1280 × 720 a saved normal window never fits, so this can happen at each start.
6. **Impact.** The status line and the buttons at the bottom of long pages are behind the taskbar until the user maximises the window.
7. **Severity.** **P2.** Common hardware and a daily annoyance; maximising is a way out.
8. **Recommended solution.** Use the smaller of 760 and the free height of the current screen as the minimum, let the content scroll, and keep `maximised` when the saved place is thrown away. Correct the unit test to subtract the taskbar.
9. **Alternatives and risks.** *Go back to 680:* enough for 1366 × 768, not for 1280 × 720. Risk: below 760 the layout has not been checked; the older document says it worked at 680.
10. **Verification.** Unit test of a function "free area in, smallest and first size out" with 1280 × 672, 1366 × 720 and 1280 × 752. Browser layout test at 1280 × 672: the footer buttons are visible.

### PLAT-006. On computers set to Arabic, Persian, Hebrew or Urdu, the Explore page covers the navigation bar

1. **Finding / Compatibility Defect.** When the system language is written from right to left, Electron mirrors the place of embedded pages. Creelbox calculates the place from the left and does not know about the mirroring, so the page lands on top of the navigation bar.
2. **Evidence.** `VERIFIED (reproduced)` for Electron's behaviour on Windows, `LIKELY` for the look inside Creelbox, which was not started.
   - `src/main/services/explore/ExploreViewHost.ts:131` — `this.attachedView?.setBounds(this.bounds)`
   - `src/main/services/explore/ExploreViewHost.ts:207` — `this.deps.window.contentView.addChildView(target)`
   - `src/renderer/src/components/layout/ConsoleRail.tsx:86` — `className="console-rail flex w-16 shrink-0 flex-col items-center gap-4 border-e border-border` (64 pixels wide, on one side only)
   - A small test program with the repository's Electron 45.7.0, a window 1000 pixels wide and a page asked to start 64 pixels from the left. The real place was read from Windows:

   | Started with | Real distance from the left | What `getBounds()` says |
   |---|---|---|
   | `--lang=en-US` | 64 | 64 |
   | `--lang=ar` | **0** | 64 |
   | `--lang=ar --force-ui-direction=ltr` | 64 | 64 |
   | `--lang=ps` (Electron has no Pashto and uses English) | 64 | 64 |
3. **Affected platforms.** Windows, all channels. macOS and Linux `LIKELY`. The system language decides, not the language chosen in Creelbox.
4. **Trigger / scenario.** Open Explore on such a computer.
5. **Technical explanation.** Electron's window library flips child views when its own language is a right-to-left one. The navigation bar is on one side only, so the mirrored page covers it and leaves an empty strip on the other side. This happens with an English and with an Arabic interface.
6. **Impact.** Download, Explore and Queue in the navigation bar are hidden. With the mouse there is no visible way out of Explore.
7. **Severity.** **P2.** A main screen is hard to leave for every user with one of these system languages; all four are also interface languages of the app.
8. **Recommended solution.** Before the app is ready, add `app.commandLine.appendSwitch('force-ui-direction', 'ltr')` beside the other switches in `src/main/index.ts`. The page's own direction still comes from `document.documentElement.dir`.
9. **Alternatives and risks.** *Calculate the mirrored place in `ExploreViewHost`:* depends on undocumented behaviour that could change. Risk of the switch: native menus and dialogs also become left-to-right, and the place of the macOS window buttons must be looked at.
10. **Verification.** An Electron test on Windows that starts with `--lang=ar`, opens Explore and compares the page's real rectangle with its placeholder. `getBounds()` is not enough, as the table shows. By hand: Windows and macOS set to Hebrew.

### PLAT-007. A setup lock left behind can block the tool download at every start, most likely in the Flatpak

1. **Finding / Compatibility Defect.** While Creelbox downloads yt-dlp or FFmpeg it leaves a lock with its process number. If it is closed during that time, the lock stays. The next start asks only "does a process with this number exist?". If any process has that number, the lock counts as active for ever.
2. **Evidence.** `VERIFIED (reproduced)` for the lock logic, `LIKELY` for the Flatpak case.
   - `src/main/services/binary/ArtifactInstall.ts:118` — `JSON.stringify({pid: process.pid, createdAt: new Date().toISOString()})`
   - `src/main/services/binary/ArtifactInstall.ts:50` — `process.kill(pid, 0)`
   - `src/main/services/binary/ArtifactInstall.ts:72` — ``return processExists(owner.pid) ? null : `dead-owner:${owner.pid}` ``
   - `src/main/services/binary/ArtifactInstall.ts:22` — `const DEFAULT_LOCK_TIMEOUT_MS = 120_000`
   - `flatpak/creelbox.sh:3` — `exec zypak-wrapper.sh /app/creelbox.bin "$@"`
   - Run with the project's own `withArtifactLock` and a wait of 1.5 seconds: a lock with an unused number was removed at once. A lock dated 2020 with the number of the new process itself, or of another running program, ended in `LOCK`, shown to the user as `timeout`, and the lock was still there afterwards.
3. **Affected platforms.** Linux Flatpak most of all. In rarer form every desktop system, when the number is in use again after a restart of the computer.
4. **Trigger / scenario.** First start on a slow line. The user closes Creelbox while the tools are loading, or the computer loses power. They start it again.
5. **Technical explanation.** `createdAt` is written and read but never used for a decision. Nothing releases the lock on quit: the clean-up runs only when the download function ends, and only the "cancel" message from the window stops it (`src/main/ipc/appHandlers.ts:37`). In a Flatpak every start has its own list of process numbers that begins at 1, so the app is likely to get the same small number each time, and then meets "its own" number in the old lock.
6. **Impact.** Setup waits two minutes and then reports "A tool took too long to respond", with the advice that this "is often a security scan on first run". Trying again repeats the wait. The way out, deleting a hidden folder, is not mentioned anywhere.
7. **Severity.** **P2.** The app cannot be used until the folder is deleted, but it needs an interrupted first download.
8. **Recommended solution.** Treat a lock as stale when it names this process but this process does not hold it (keep a set of held locks in memory), and when `createdAt` is older than the longest allowed download. Add a random token per app start to `owner.json`. Release held locks when the app quits.
9. **Alternatives and risks.** *Rely on the single-instance lock:* only one Creelbox runs per profile, so locks could be removed at start; this fails for development checkouts that share a cache. *Use a lock of the operating system:* most reliable, but Node has none built in. Risk of an age limit: a very slow but live download could lose its lock, so the holder should refresh the time stamp.
10. **Verification.** Unit tests in `tests/unit/artifact-lock.test.ts`: "a lock with this process's number that it does not hold is removed" and "an old lock whose number is in use is removed". On Linux: install the Flatpak, close it during the first tool download, start again, and check that setup continues.

### PLAT-008. On Linux, "keep running in the tray" can hide the window where no tray icon exists

1. **Finding / Compatibility Defect.** Creelbox believes there is a tray as soon as creating the icon raises no error. The Flatpak is not allowed to talk to the tray service at all, and GNOME has none unless an extension is installed. The window then disappears with nothing to click.
2. **Evidence.** Code and missing permission `VERIFIED`; the missing icon `LIKELY` (not run on Linux).
   - `src/main/services/TrayManager.ts:49` — `this.tray = new Tray(icon)`
   - `src/main/index.ts:532` — `const hasTray = tray !== null`
   - `src/main/index.ts:551` — `mainWindow.hide()`
   - `src/main/index.ts:568` — `defaultId: 0,` ("keep running" is the preselected button)
   - `flatpak/io.github.MFayizE.Creelbox.yml.in:18` — `- --talk-name=org.freedesktop.Notifications`
   - `flatpak/io.github.MFayizE.Creelbox.yml.in:23` — `- --talk-name=org.freedesktop.secrets` (the only two services the sandbox may reach)
   - `src/renderer/src/components/settings/DownloadSettingsFields.tsx:341` — `{window.platform !== 'darwin' ? (` (the switch is offered on every Linux)
3. **Affected platforms.** Flatpak on every desktop. AppImage and tar.gz on GNOME without a tray extension.
4. **Trigger / scenario.** Close the window while a download runs and press Enter in the question, or have the tray setting on.
5. **Technical explanation.** Linux tray icons are shown by a desktop service with the name `org.kde.StatusNotifierWatcher`. The sandbox does not list it, so requests to it are refused, and Electron does not report that to the app. FUNC-023 describes that a second start does not show a hidden window. Together the two leave no visible way back.
6. **Impact.** The app runs on unseen. The user must end the process, which stops the downloads.
7. **Severity.** **P2.** It follows from a preselected answer on the most common Linux desktop.
8. **Recommended solution.** Add `--talk-name=org.kde.StatusNotifierWatcher` to the Flatpak. On Linux, ask the session bus whether the service has an owner before offering or doing "hide"; if not, minimise. Repair FUNC-023 first, because it gives a way back in every case.
9. **Alternatives and risks.** *Never hide on Linux:* simple, but takes the function from KDE users. Risk: the service can disappear while the app is hidden, so FUNC-023 is needed in any case.
10. **Verification.** Unit test of the Flatpak file beside `tests/unit/linux-desktop-identity.test.ts`: the permission is present. A case "Linux without tray service" in `tests/unit/window-lifecycle.test.ts`. By hand: GNOME with and without the extension, KDE, and the Flatpak on both.

### PLAT-009. In the Flatpak, videos in Explore have no sound

1. **Finding / Compatibility Defect.** The Flatpak's list of permissions has none for sound. It was removed before Explore existed.
2. **Evidence.** Missing permission `VERIFIED`, silence `LIKELY` (not run).
   - `flatpak/io.github.MFayizE.Creelbox.yml.in:9` — `finish-args:` The list ends at line 23. It has no `--socket=pulseaudio`.
   - `flatpak/io.github.MFayizE.Creelbox.yml.in:14` — `- --device=dri`
   - The app expects sound: `src/main/services/explore/ExploreViewHost.ts:179` — `if (wc && !wc.isDestroyed()) wc.setAudioMuted(this.silent(tab))`
   - `git show 0ad3ecd1` (2026-04-29): the subject names the removal of `pulseaudio` to pass the checker of Flathub. Today the project has its own repository: `.github/workflows/release.yml:677` — `Not published to Flathub`
3. **Affected platforms.** Linux Flatpak.
4. **Trigger / scenario.** Play any video in Explore.
5. **Technical explanation.** A Flatpak program reaches the sound service only through this permission. Permissions of the base package are not inherited.
6. **Impact.** The in-app browser is silent, and the mute button seems broken. Downloads are not affected.
7. **Severity.** **P2.** A main function is incomplete for all users of one channel.
8. **Recommended solution.** Add `--socket=pulseaudio`.
9. **Alternatives and risks.** The permission also allows recording. The app refuses microphone requests from pages (`src/main/services/ExploreSessionService.ts:90`), so the added exposure is small. There is no narrower permission for playback only.
10. **Verification.** Unit test of the Flatpak file: the permission is present. By hand: play a video in the installed Flatpak on GNOME.

### PLAT-010. On Wayland the global shortcut can be dead while the app shows it as active

1. **Finding / Compatibility Defect.** On Wayland a program cannot register a shortcut itself; the desktop does it after asking the user, and may refuse. Creelbox ignores the answer, shows the shortcut as active, and its "Test" button does not test the key.
2. **Evidence.** Code `VERIFIED`, effect `LIKELY` (not run on Wayland). The clipboard part is `POSSIBLE`.
   - `src/main/services/HotkeyService.ts:120` — `this.registry.register(accelerator, () => void this.handleTrigger())`
   - `src/shared/constants.ts:63` — `hotkeyEnabled: true,`
   - `package.json:281` — `"desktopName": "creelbox.desktop"`
   - Electron's own description, `node_modules/electron/electron.d.ts:1895` — ``GNOME 50.0/50.1 (Ubuntu 26.04) rejects `globalShortcut` binds with`` and `node_modules/electron/electron.d.ts:1896` — `with no error surfaced to the app` (this applies to names that are not in the form `com.example.App`)
   - `src/main/ipc/hotkeyHandlers.ts:23` — `await hotkeyService.handleTrigger()` (the "Test" button)
   - `dev-docs/linux-vm-testing.md:33` — `The global hotkey goes through GNOME's GlobalShortcuts portal, which opens an "Add Keyboard Shortcuts" dialog` (the project's own Linux tests therefore switch the shortcut off)
3. **Affected platforms.** Linux with Wayland. Most clearly AppImage and tar.gz on GNOME 50.0 and 50.1. The Flatpak has a proper name and is probably better off.
4. **Trigger / scenario.** Default settings on such a desktop; copy a link and press Ctrl+Shift+D.
5. **Technical explanation.** `register` may report success although the desktop refused. The app then shows "active" (`src/main/services/HotkeyService.ts:129`). The only failure text says that another app has taken the shortcut (`src/shared/i18n/locales/en.json:2007`). A second doubt: Wayland gives the clipboard to the program in front only, and Creelbox reads it while another program is in front (`src/main/services/HotkeyService.ts:140`), so it may see an empty or old text.
6. **Impact.** A function that is on by default does nothing, while "Test" succeeds. New users may also meet an unexplained system question at the first start.
7. **Severity.** **P2.** Wayland is the normal session on current GNOME and KDE, but the shortcut is a convenience.
8. **Recommended solution.** On Wayland show "waiting for the first press" until a real press has arrived; name the desktop's own shortcut settings; add a text "not available on this desktop". Then test a desktop name in the full form.
9. **Alternatives and risks.** *Off by default on Wayland:* honest and quick. Risk of a new name: `dev-docs/linux-vm-testing.md:98` keeps `creelbox` on purpose, so that saved permissions and hand-made launchers go on working.
10. **Verification.** `tests/main/hotkey-service.test.ts`: `register` returns false; `register` returns true but no press arrives. By hand on GNOME 50 and KDE, AppImage and Flatpak: press the key in another program and look at the clipboard text the app received.

### PLAT-011. Installs from Scoop are never recognised, so the update notice sends their users around Scoop

1. **Finding / Compatibility Defect.** The Scoop package is the portable program. When it starts, it unpacks itself into the temporary folder and runs from there. Creelbox recognises Scoop only by the folder it runs from, so the check never matches, and the install counts as "portable".
2. **Evidence.** `VERIFIED` in code, including the portable template of the pinned electron-builder 26.18.1 (`templates/nsis/portable.nsi`: it unpacks to `$TEMP`, sets `PORTABLE_EXECUTABLE_FILE` to the original path and starts the unpacked program). Not run with a real Scoop.
   - `.github/workflows/release.yml:868` — `PORTABLE="Creelbox-win-x64-Portable.exe"`
   - `src/main/installChannel.ts:14` — `const exec = process.execPath`
   - `src/main/installChannel.ts:21` — `if (exec.includes('\\scoop\\apps\\') || exec.includes('\\ProgramData\\scoop\\apps\\')) {`
   - `src/main/installChannel.ts:26` — `if (process.env.PORTABLE_EXECUTABLE_FILE) {`
   - `src/main/ipc/registerUpdaterHandlers.ts:58` — `Portable and scoop targets ship a portable .exe that extracts to %TEMP%`
   - `tests/unit/install-channel.test.ts:68` — `scoop installs do not set PORTABLE_EXECUTABLE_FILE in practice` (the test states the opposite of what the package does)
3. **Affected platforms.** Windows x64, Scoop, every version.
4. **Trigger / scenario.** A user installs with `scoop install creelbox`. A new version appears.
5. **Technical explanation.** `process.execPath` is a path below the temporary folder. The original path, which does contain `\scoop\apps\`, is in `PORTABLE_EXECUTABLE_FILE`, but the code only asks whether that variable exists. The unit tests pass because they set an impossible program path.
6. **Impact.** The notice shows the text for the portable build and opens the download page instead of offering `scoop update creelbox`. Users who follow it end up with a second copy, while Scoop still starts the old one. Reports and the usage statistics count Scoop as "portable".
7. **Severity.** **P2.** It affects every Scoop user at every update, but the app itself works.
8. **Recommended solution.** Look for `\scoop\apps\` in `PORTABLE_EXECUTABLE_FILE` first, without regard to upper and lower case. For Scoop folders in other places, accept a parent folder with Scoop's `manifest.json` and `install.json` next to the program.
9. **Alternatives and risks.** *Use the variable `SCOOP`:* it is not set for most users. *A marker file written by the Scoop manifest:* sturdy, like the one for WinGet, but `bucket/creelbox.json` lives in another repository. Risk: `src/main/services/hotkeyOsNotifier.ts:89` chooses the tray balloon only for the channel `portable`. Scoop runs the same program and needs the balloon too, so this line must accept both; otherwise the fix silences the hotkey messages.
10. **Verification.** Correct the two Scoop tests in `tests/unit/install-channel.test.ts`: program path below `Temp`, variable with a Scoop path, expected `scoop`. Then on Windows: install from the bucket with an older version and look at the notice.

### PLAT-012. The tar.gz version can overwrite another program's AppImage when it updates

1. **Finding / Compatibility Defect.** Creelbox decides that it is an AppImage when the variable `APPIMAGE` exists. Programs started from another AppImage inherit that program's variable. The updater then deletes the file named there and puts Creelbox in its place.
2. **Evidence.** Code path `VERIFIED`, not run. Which programs pass the variable on is `LIKELY`.
   - `src/main/installChannel.ts:44` — `return process.env.APPIMAGE ? 'appimage' : 'tarball'`
   - `node_modules/electron-updater/out/AppImageUpdater.js:73` — `const appImageFile = process.env["APPIMAGE"];`
   - `node_modules/electron-updater/out/AppImageUpdater.js:81` — `(0, fs_1.unlinkSync)(appImageFile);`
   - `node_modules/electron-updater/out/AppImageUpdater.js:98` — `(0, child_process_1.execFileSync)("mv", ["-f", installerPath, destination]);`
3. **Affected platforms.** Linux tar.gz.
4. **Trigger / scenario.** A user works in a terminal or code editor that is itself an AppImage, starts `./creelbox` from the unpacked tar.gz there, and later presses "Install & Restart".
5. **Technical explanation.** The runtime of every AppImage sets `APPIMAGE` to its own file, and child programs get a copy of all variables. Normally the tar.gz version offers a download link only (`src/main/ipc/registerUpdaterHandlers.ts:21`). With the wrong answer it offers the installation instead.
6. **Impact.** The other program is gone and its file starts Creelbox. The tar.gz copy stays old.
7. **Severity.** **P2.** Rare, but one ordinary click destroys a file that does not belong to Creelbox.
8. **Recommended solution.** Report `appimage` only if the running program lies inside the folder named by `APPDIR`. Otherwise remove `APPIMAGE` from the environment before the updater is used, and report `tarball`.
9. **Alternatives and risks.** *Ship a marker file in the tar.gz:* also clear, but the same files are used to build the Flatpak. Risk: check that `APPDIR` is also set with `--appimage-extract-and-run`.
10. **Verification.** `tests/unit/install-channel.test.ts`: `APPIMAGE=/opt/Other.AppImage`, `APPDIR=/tmp/.mount_Other`, program in `/home/u/creelbox/`, expected `tarball`.

### PLAT-013. No automatic check ever starts the Android app, and the release version is first built on release day

1. **Finding / Compatibility Defect.** For pull requests only the test version is built. The published version is made differently: unused code is removed, and it is split by processor. It is built for the first time after the release tag exists, and nothing starts it.
2. **Evidence.** `VERIFIED`. ARCH-013 and ARCH-027 name other gaps of the same workflow; they are not repeated here.
   - `.github/workflows/android-ci.yml:134` — `./gradlew assembleDebug --no-daemon`
   - `apps/android/android/app/build.gradle:53` — `minifyEnabled true` (release version only)
   - `.github/workflows/release.yml:278` — `./gradlew assembleRelease --no-daemon`
   - `.github/workflows/android-ci.yml:147` — `echo "$LISTING" | grep -q "lib/arm64-v8a/libqjs.so"` (the program for `x86_64` is not looked for)
   - No emulator and no Gradle `lint` in any workflow.
3. **Affected platforms.** All Android versions and both processor types.
4. **Trigger / scenario.** A removal rule takes away a class that is only used by name, as Capacitor and Chaquopy do. Or someone calls a function that Android 8 does not have.
5. **Technical explanation.** `lint` would report calls that are too new for Android 8, but it is not run. The Kotlin tests run on an ordinary Java machine, not on Android.
6. **Impact.** An app that crashes at the start would be published. No Android version from 8 to 17 is covered.
7. **Severity.** **P2.** It is the largest gap in the matrix of section 3.
8. **Recommended solution.** In this order: build the release version with a throw-away key in `android-ci.yml`; add `:app:lintDebug` with `NewApi` as an error; look for both `libqjs.so`; start the release version on an emulator with Android 8 and with the newest Android, and ask the engine for its version.
9. **Alternatives and risks.** Emulators take several minutes. Run them on `main` and before a release, not for each pull request.
10. **Verification.** The new jobs themselves. As a counter-test, remove one rule from `proguard-rules.pro` on a branch and see the job fail.

### PLAT-014. `check:filename-parity` can never pass on Windows, so neither can `bun run check`

1. **Finding / Compatibility Defect.** The check builds file names below a folder in the system's temporary directory and uses the real Windows limit of 260 characters. Its test folder has a deliberately long name, so there is no room left for a file name.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `scripts/check-filename-parity.ts:226` — `const work = realpathSync(mkdtempSync(path.join(tmpdir(), 'creelbox-filename-parity-')))`
   - `scripts/check-filename-parity.ts:238` — `platform: process.platform, inFlight: {formats: null, subtitleLanguages: ['en']}`
   - `scripts/check-filename-parity.ts:239` — ``if (!bound.ok) throw new Error(`${title} · ${template}: bind failed (${bound.reason})`)``
   - `vite.config.ts:45` — `const QUALITY_GATES = ['check:static', 'check:shell', 'check:tooling-parity'`
   - Counted with the project's own `bindFilenameTemplate` over the check's 68 name cases: with the temporary folder of this computer (33 characters) **68 of 68** cannot be formed. Even with the shortest possible folder, a drive letter alone, **19 of 68** cannot.
3. **Affected platforms.** Windows development computers, all versions and shells. CI is not affected, because it runs the gate on Linux only.
4. **Trigger / scenario.** A contributor on Windows runs `bun run check`, as `AGENTS.md` and `CONTRIBUTING.md` ask.
5. **Technical explanation.** Name reserve for unknown formats: 125 characters. The test folder on this computer: 122 (temporary folder 33, random folder 31, download folder 56, two separators). Together 247 of 260, so 13 are left, and even the shortest file name of the check needs more. The app itself shows the same shortage as FUNC-009. A shorter temporary folder or Windows' long-path switch does not help, because `src/shared/pathLimits.ts` always counts 260.
6. **Impact.** Windows contributors never see a green gate. A gate that is always red gets ignored, and real faults hide behind it. The part of the check made for Windows, the pass that runs yt-dlp's Windows path rules, never runs on Windows.
7. **Severity.** **P2.** No effect on users, but it switches off the project's main quality gate for a whole platform.
8. **Recommended solution.** Bind the comparison cases with Linux limits (`platform: 'linux'`), as the script already does for its late-title case at line 276, on every host. Keep one short extra case with the host's own limit. The comparison is about how names are written, not about length.
9. **Alternatives and risks.** *Skip on Windows:* quick, but the local gate then says less than it appears to; print `SKIPPED` if this is chosen. *Shorten the test folder:* not enough, see the count. *Lower the reserve of FUNC-009:* right for the app, still not enough here. Risk of Linux limits on Windows: names longer than Windows allows must not be created on disk; the 68 comparison cases only simulate, but the download cases do write files and need checking.
10. **Verification.** `bun run check:filename-parity` exits 0 on a standard Windows account. Add the command to the `test-windows` job in `.github/workflows/ci.yml`, so that it cannot break again unnoticed.

### PLAT-015. After a crash or forced quit on macOS and Linux, FFmpeg can keep downloading unseen

1. **Finding / Compatibility Defect.** This answers the question left open in `02-architecture-audit.md` and `05-functional-audit.md`. On a **normal quit** nothing survives as far as the code shows: every download and link check is told to stop first. After a **crash, "Force Quit" or `kill -9`**, nothing stops the helper programs, and the next start does not look for them.
2. **Evidence.** `LIKELY` for the forced case, `VERIFIED` in code for the normal quit. No process was observed on macOS or Linux.
   - `packages/yt-dlp-bridge/src/runner.ts:39` — `export const SPAWN_AS_PROCESS_GROUP = process.platform !== 'win32'`
   - `src/main/utils/process.ts:47` — `shell: false, windowsHide: true, detached: SPAWN_AS_PROCESS_GROUP`
   - `src/main/index.ts:659` — `Probes stop with the app (their yt-dlp would outlive it)`
   - `src/main/utils/process.ts:85` — `escalate.unref()`
   - `src/main/services/download/startupTempSweep.ts:37` — `const DEFAULT_MAX_AGE_MS = 12 * 60 * 60 * 1000`
   - yt-dlp ends when its output has no reader: `yt_dlp/__init__.py` line 1087 of version 2026.12.12 handles `BrokenPipeError`. FFmpeg has no such reader to lose while it writes a file.
3. **Affected platforms.** macOS and Linux, all channels except Flatpak, whose sandbox ends with the app (`LIKELY`). On Windows the direct child ends with the app (`LIKELY`, a feature of the runtime, not of this code).
4. **Trigger / scenario.** A live stream, a part of a video, or a stream that yt-dlp hands to FFmpeg is running. The app crashes or is ended by force. The user starts it again.
5. **Technical explanation.** Helpers start in their own process group so that "stop" reaches all of them. The price is that the system no longer ends them with the app. The group number is not stored anywhere. A smaller gap in the normal quit: the second, hard stop after two seconds can never fire, because the app has left by then. That matters only if a helper ignores the first request.
6. **Impact.** Double network traffic and disk use: the old FFmpeg goes on in its old folder while the restored row starts again in a new one. The old folder is deleted only after it has been quiet for 12 hours. For a live stream without an end, it runs until the computer restarts.
7. **Severity.** **P3.** Rare, and no data is lost.
8. **Recommended solution.** Write group number, start time and program path to a small file for each run. At the next start, end groups from that file whose program and start time still match. On quit, wait for the children to close within the existing 5-second limit before leaving.
9. **Alternatives and risks.** *Do not start a separate group:* children of yt-dlp would then survive a normal "stop". *`prctl(PR_SET_PDEATHSIG)`:* Linux only and not reachable from Node. Risk: ending a foreign process whose number was reused, hence the check of path and start time.
10. **Verification.** On macOS and Linux: start a live stream, run `kill -9` on the app, and list processes with `ps -eo pid,pgid,etime,comm`. Then start the app and list again. An automatic form fits into `tests/e2e/fixture-resilience.spec.ts` on Linux.

### PLAT-016. The macOS updater always fails when Creelbox is on another volume

1. **Finding / Compatibility Defect.** The updater unpacks the new version in the system's temporary folder and moves it over the old one with a rename. A rename cannot cross from one disk volume to another.
2. **Evidence.** `LIKELY`. The behaviour of rename is defined by the system; the update was not run on a Mac.
   - `src/main/services/updater/MacSelfUpdater.ts:202` — `const stagingDir = await mkdtemp(path.join(os.tmpdir(), 'creelbox-mac-update-'))`
   - `src/main/services/updater/MacSelfUpdater.ts:215` — `await rename(bundlePath, backupPath)`
   - `src/main/services/updater/MacSelfUpdater.ts:217` — `await rename(stagedApp, bundlePath)`
   - `src/main/services/updater/MacSelfUpdater.ts:219` — `await rename(backupPath, bundlePath).catch(() => undefined)`
3. **Affected platforms.** macOS, DMG and ZIP installs kept on an external or second volume.
4. **Trigger / scenario.** Creelbox lies in `Applications` on an external disk. The user clicks the one-click update.
5. **Technical explanation.** Line 217 fails with `EXDEV`. The old app is put back, so nothing is lost, but every later attempt loads the whole archive again and fails again. The check that offers the one-click update tests only whether the folder can be written.
6. **Impact.** An update button that never works and gives a technical message. The manual download still works.
7. **Severity.** **P3.**
8. **Recommended solution.** Unpack into a hidden folder next to the app, on the same volume; the updater needs write access there anyway for the backup.
9. **Alternatives and risks.** *On `EXDEV`, copy with `ditto` into a neighbour folder and rename that:* equal result, more code. *Do not offer one-click there:* honest, but a loss. MOD-018 recommends dropping this updater once builds are signed; until then the fix is small.
10. **Verification.** Unit test with a stand-in for `rename` that throws `EXDEV` between two roots. On a Mac: create a disk image, install there, update.

### PLAT-017. The macOS updater installs a version that cannot start if no matching one was published

1. **Finding / Compatibility Defect.** If a release has no ZIP for this Mac's processor, the updater takes the first ZIP it finds. It also does not compare the macOS version that a release needs.
2. **Evidence.** `VERIFIED` by reading. No release so far triggers it.
   - `src/main/services/updater/MacSelfUpdater.ts:65` — `return zips.find(file => !isArm64File(file)) ?? zips[0] ?? null`
   - `src/main/services/updater/MacSelfUpdater.ts:64` — `if (arch === 'arm64') return zips.find(isArm64File) ?? zips[0] ?? null`
   - `src/main/services/updater/MacSelfUpdater.ts:222` — `await rm(backupPath, {recursive: true, force: true}).catch(() => undefined)`
   - Only Homebrew checks the system: `.github/workflows/release.yml:958` — `depends_on macos: :ventura`
3. **Affected platforms.** macOS direct installs. It becomes real when Intel builds end, or when a new Electron needs a newer macOS.
4. **Trigger / scenario.** An Intel Mac, and a release with an arm64 ZIP only.
5. **Technical explanation.** An Intel Mac cannot run an arm64 program. The old version is deleted before the new one has started once. A clear error for "no matching file" exists, but the fallback prevents it (`src/main/services/updater/MacSelfUpdater.ts:198`).
6. **Impact.** One click leaves an app that does not open.
7. **Severity.** **P3.** A trap for a future release, cheap to remove now.
8. **Recommended solution.** Remove both `zips[0]`. Write the lowest macOS version into the update information and compare it before the exchange. Correct the comment in the Homebrew file: it speaks of Electron 44, the app ships 45.
9. **Alternatives and risks.** A single ZIP for both processors would need its own name rule.
10. **Verification.** `tests/unit/mac-self-updater.test.ts`: an arm64 file only and `x64` gives `null`.

### PLAT-018. macOS: any Homebrew installation on the computer makes every copy a "Homebrew copy"

1. **Finding / Compatibility Defect.** The app looks for Homebrew's folder for Creelbox, not at the place it runs from.
2. **Evidence.** `VERIFIED` by reading.
   - `src/main/installChannel.ts:36` — ``if (fs.existsSync(`/opt/homebrew/Caskroom/${appName}`) || fs.existsSync(`/usr/local/Caskroom/${appName}`)) {``
   - `src/main/ipc/registerUpdaterHandlers.ts:251` — `if (installChannel === 'homebrew') return finishBundleUpdate(() => upgradeCreelboxWithHomebrew(announcedVersion))`
   - `src/main/ipc/registerUpdaterHandlers.ts:212` — `app.relaunch()`
   - A sister function has the check: `src/main/services/binary/HomebrewRepair.ts:25` — `if (process.platform !== 'darwin' || !execPath.startsWith('/Applications/')) return false`
3. **Affected platforms.** macOS arm64 and x64, with a second copy outside `/Applications`, with a folder left over from Homebrew, or with Homebrew in another place.
4. **Trigger / scenario.** Run Creelbox from Downloads or from the open DMG while the Homebrew version is installed, and update.
5. **Technical explanation.** Homebrew renews the copy in `/Applications`, then the app restarts the old copy it was started from. The notice appears again. With Homebrew in its own place the copy counts as a direct one, and the app's updater replaces a program that Homebrew manages.
6. **Impact.** An update that seems to do nothing, or a wrong version in Homebrew's list.
7. **Severity.** **P3.** Needs two copies or an unusual set-up.
8. **Recommended solution.** Report `homebrew` only if the running copy is also in `/Applications`. Ask the found `brew` for its own place instead of using two fixed paths.
9. **Alternatives and risks.** People who installed with `--appdir` would count as direct, which still updates them.
10. **Verification.** `tests/unit/install-channel.test.ts`: Homebrew's folder exists and the program runs from `/Users/u/Downloads/Creelbox.app/`, expected `direct`.

### PLAT-019. An AppImage in a protected folder stops all downloads and then fails to update

1. **Finding / Compatibility Defect.** The app does not check whether it may replace its own file before it shuts its work down for the update.
2. **Evidence.** Order and failure `VERIFIED` by reading, failed restart `LIKELY`.
   - `src/main/ipc/registerUpdaterHandlers.ts:163` — `.prepareForExit()`
   - `node_modules/electron-updater/out/AppImageUpdater.js:81` — `(0, fs_1.unlinkSync)(appImageFile);`
   - `src/main/ipc/registerUpdaterHandlers.ts:190` — `if (exitPrepared) restartWithoutUpdate(err.message)`
   - `src/main/ipc/registerUpdaterHandlers.ts:154` — `app.relaunch()`
   - macOS has the check: `src/main/services/updater/MacSelfUpdater.ts:42` — `export async function canSelfUpdateMacBundle(`
3. **Affected platforms.** Linux AppImage in `/opt`, `/usr/local/bin` or a read-only network folder. The install script uses the home folder and is not affected.
4. **Trigger / scenario.** Press "Install & Restart" there.
5. **Technical explanation.** Deleting the old file fails after downloads, tray and shortcuts are already stopped. The app then restarts itself by its path inside the mounted AppImage, which no longer exists once the app has ended. There is a second weakness: the old file is deleted before the new one is moved, so a full disk at that moment leaves no app at all.
6. **Impact.** Downloads stop, no update, and the app may not come back by itself.
7. **Severity.** **P3.** Unusual places, and starting the app again repairs it.
8. **Recommended solution.** Check when the update is announced whether file and folder can be written; if not, show the download link. On Linux pass the AppImage's own path to `relaunch`.
9. **Alternatives and risks.** *An own replacement step (copy beside the old file, then rename):* also closes the full-disk case, but is more code to maintain.
10. **Verification.** `tests/unit/updater-handlers.test.ts`: with a folder that cannot be written, the action is a download link and `prepareForExit` is not called. By hand: AppImage in `/opt` owned by root.

### PLAT-020. Starting the portable version a second time deletes files under the running one

1. **Finding / Compatibility Defect.** The portable program unpacks into a folder whose name is fixed for each build. Every start first deletes that folder, and deletes it again at the end. A second start does this while the first Creelbox is still running from it.
2. **Evidence.** `LIKELY`. The steps are `VERIFIED` in the template of the pinned electron-builder; which files Windows still protects at that moment was not tested.
   - `electron-builder.json5:50` — `"portable": {` (sets only the file name; no `unpackDirName`)
   - electron-builder 26.18.1, `NsisTarget.js` lines 353–354: without the option, `UNPACK_DIR_NAME` is one random name per build. `portable.nsi`: `StrCpy $INSTDIR "$TEMP\${UNPACK_DIR_NAME}"`, then `RMDir /r $INSTDIR`, unpack, `ExecWait`, and `RMDir /r $INSTDIR` again.
   - `src/main/index.ts:200` — `requestSingleInstanceLock`
3. **Affected platforms.** Windows x64, the portable file and Scoop. The installer version is not affected.
4. **Trigger / scenario.** Creelbox is hidden in the tray. The user starts the portable file again to get the window back (FUNC-023: this does not even work).
5. **Technical explanation.** The single-instance lock belongs to the app, so it acts only after the unpacking. Windows protects files that are open or loaded, such as the program itself. Everything else in the folder is removed: icons, language files, and libraries that load only when needed.
6. **Impact.** The running app loses parts it may need later, for example after a crash of the graphics process, or when it shows the tray icon again. The second start also takes the full unpacking time and then does nothing visible.
7. **Severity.** **P3.** Restarting the app repairs it.
8. **Recommended solution.** Set `"unpackDirName": true` for the portable target. In this version of electron-builder only `true` gives each start its own folder; the documented value `false` does not, because the code treats it like "not set".
9. **Alternatives and risks.** *Keep the fixed folder:* quicker for scanners that remember files, but this fault stays. With separate folders, a crash leaves a copy of several hundred MB behind; a clean-up at the next start should remove old ones. Windows' tray and firewall settings are tied to the program path and would ask again; test this first.
10. **Verification.** In the `installer-smoke` workflow: start the portable file, start it again, compare the list of files in the unpack folder before and after, and check that the first process still answers.

### PLAT-021. Windows: running Setup or the uninstaller by hand ends the app without saving

1. **Finding / Compatibility Defect.** Started by hand, the installer ends a running Creelbox by force. The app's own orderly end is skipped, and the download programs are not included.
2. **Evidence.** Forced end `VERIFIED` in the installer template; surviving yt-dlp `POSSIBLE`.
   - `node_modules/.bun/app-builder-lib@26.18.1+3a93a93fbffcdef1/node_modules/app-builder-lib/templates/nsis/include/allowOnlyOneInstallerInstance.nsh:120` — `MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION "$(appRunning)" /SD IDOK IDOK doStopProcess`
   - Line 94 of the same file ends only programs whose path starts with the installation folder. yt-dlp and FFmpeg run from the profile folder.
   - `build/installer.nsh` has no own step for a running app.
3. **Affected platforms.** Windows, installer and WinGet. Updates from inside the app save first and are not affected.
4. **Trigger / scenario.** Download a newer Setup.exe and run it while a download runs. A silent installation answers the question itself.
5. **Technical explanation.** The template looks for the running program and stops it. Creelbox's own children end with it, but programs that those have started do not (`LIKELY`).
6. **Impact.** The last changes to the queue may be lost, and a download may go on for a while with nobody watching.
7. **Severity.** **P3.** The queue is saved regularly, so little is lost.
8. **Recommended solution.** Use the template's hook for this case (`customCheckAppRunning`): ask the app to close, wait a few seconds, and only then use force.
9. **Alternatives and risks.** Own installer code caused crashes here before (`dev-docs/release-pipeline.md:70`), so it needs the installer test.
10. **Verification.** `.github/workflows/installer-smoke.yml`: start the app with a test download, run the installer silently, then check the saved queue and look for a remaining `yt-dlp.exe`.

### PLAT-022. On Windows, one busy moment of the virus scanner can fail the tool setup

1. **Finding / Compatibility Defect.** After unpacking a new program, setup renames its folder at once and only once. On Windows a rename fails while another program has a file in the folder open, and virus scanners open new programs exactly then.
2. **Evidence.** `LIKELY`. The code is certain, the scanner's timing was not observed.
   - `src/main/services/binary/RuntimeBinaryMaterializer.ts:142` — `await fsPromises.rename(stageDir, finalDir)`
   - `src/main/services/binary/RuntimeBinaryMaterializer.ts:146` — `throw new ArtifactMaterializeError('INTERNAL', err instanceof Error ? err.message : String(err), err)`
   - `src/main/services/binary/FfmpegPackageMaterializer.ts:118` — `await fsPromises.rename(stageDir, rootDir)`
   - `src/main/services/ExploreSessionService.ts:166` — `The jar outlived its spawn (a Windows lock from an AV scanner or the` (the project knows this kind of lock and retries there)
3. **Affected platforms.** Windows 10 and 11, all channels, mostly with third-party scanners or on slow disks.
4. **Trigger / scenario.** First start, or the first start after an update of yt-dlp or FFmpeg, while a scanner checks the new files.
5. **Technical explanation.** Windows refuses to rename a folder while a file in it is open without the right to delete (`EPERM`, `EACCES` or `EBUSY`). For yt-dlp the error becomes `INTERNAL`, shown as a failed download. For FFmpeg it becomes `PERMISSION`. The finished files are deleted, and everything is loaded again at the next try.
6. **Impact.** A failed setup with a wrong reason: "download failed" or "no permission" for a lock that lasts a fraction of a second.
7. **Severity.** **P3.**
8. **Recommended solution.** One shared helper that repeats the rename for up to about two seconds on `EPERM`, `EACCES` and `EBUSY`, on Windows only, used in both places.
9. **Alternatives and risks.** *Copy instead of rename:* works around the lock, but loses the all-or-nothing step. *A package such as `graceful-fs`:* does the same, but is one more dependency. Risk: a true permission error is reported up to two seconds later.
10. **Verification.** Unit test on Windows: hold a file in the staged folder open for 300 ms and expect success; hold it for good and expect `PERMISSION`.

### PLAT-023. "Cookies from browser" cannot find common Linux browsers, and fails on Safari without saying what to allow

1. **Finding / Compatibility Defect.** The list shows the same browsers on every system (Safari on macOS only). yt-dlp looks for each in one fixed place. Chromium-type browsers installed as Snap or Flatpak are somewhere else, and inside Creelbox's own Flatpak no browser is found without a chosen folder. Safari's cookies are protected by macOS. None of these errors is recognised.
2. **Evidence.** `VERIFIED` for places and classification, `LIKELY` for the behaviour of macOS.
   - `src/renderer/src/components/wizard/CookiesSettingsFields.tsx:142` — `COOKIES_BROWSERS.filter(browser => !browser.macOnly || window.platform === 'darwin')`
   - yt-dlp 2026.12.12, `cookies.py` lines 262–270: on Linux, Chrome, Chromium, Brave, Edge, Opera, Vivaldi and Whale only below the user's config folder. For Firefox, lines 214–225 also list the Flatpak and Snap places. Safari: lines 578–587, a plain file read.
   - `src/shared/i18n/locales/en.json:1194` — `"cookiesError": {` (its texts name a closed browser, a sign-in and Chrome 127 on Windows; none names a Snap, a Flatpak or a macOS permission)
   - Run through `classifyYtDlpStderr`: `could not find chromium cookies database`, `could not find safari cookies database` and `Operation not permitted: …Cookies.binarycookies` all give `unknown`.
3. **Affected platforms.** Linux with Snap or Flatpak browsers, among them Chromium on Ubuntu, which exists only as a Snap. Creelbox's Flatpak with every browser. macOS with Safari.
4. **Trigger / scenario.** Settings, Cookies source, Browser, then Chromium on Ubuntu or Safari on a Mac, then any link.
5. **Technical explanation.** The optional field "Profile folder" solves the Linux cases, and in the Flatpak it also grants access. Its help text speaks only of browsers that are not in the list. For Safari the field is hidden, and macOS refuses the read unless Creelbox has "Full Disk Access".
6. **Impact.** With this setting every link check fails, with a raw English line from yt-dlp. The advice shown, close the browser or sign in, does not help.
7. **Severity.** **P3.** Two other cookie modes work everywhere.
8. **Recommended solution.** Recognise the two texts as one kind, "browser cookies not found or not allowed". On Linux point to the profile folder and name the usual Snap and Flatpak places; in the Flatpak make the folder required. On macOS explain "Full Disk Access" for Safari with a button to the right settings page.
9. **Alternatives and risks.** *Search the known places automatically and pass the folder:* best for users, but the list needs care. *Hide browsers that are not found:* the Flatpak cannot look outside its sandbox. Reading other browsers' data is sensitive; keep it behind the user's own choice.
10. **Verification.** Classifier tests for the three texts and a renderer test for the advice per platform. On Ubuntu with Snap Chromium and on a Mac with Safari: one link check each, before and after following the advice.

### PLAT-024. On USB sticks with FAT32, files over 4 GB fail at the end without a usable message

1. **Finding / Compatibility Defect.** FAT32, common on USB sticks and SD cards, holds no file larger than 4 GB. Creelbox does not warn before the download and does not recognise the error afterwards.
2. **Evidence.** `VERIFIED (reproduced)` that the error is not recognised, `LIKELY` for the exact error text on each system.
   - `packages/ytdlp-errors/src/patterns.ts:75` — `outOfDiskSpace: /no space left on device|there is not enough space on the disk|disk quota exceeded|not enough storage/i,`
   - `src/main/utils/diskSpace.ts:33` — `export async function checkDiskSpace(dir: string, expectedBytes: number | undefined`
   - Run through the project's `classifyYtDlpStderr`: `[Errno 27] File too large` gives `unknown`; FFmpeg's `File too large` gives `postprocessFailure`; `[Errno 36] File name too long` gives `unknown`.
3. **Affected platforms.** Windows, macOS and Linux with a FAT32 target. Android with an SD card in FAT32 (`POSSIBLE`; most larger cards use exFAT).
4. **Trigger / scenario.** A long 4K video saved to a USB stick with plenty of free space.
5. **Technical explanation.** The space check compares free space only. The file system refuses the write that crosses 4 GB, near the end of a long download. The app's name for that error is "unknown", so it can offer only a retry, which fails at the same place. Joining picture and sound hits the same limit even when both parts were smaller.
6. **Impact.** Gigabytes loaded for nothing, more than once, without a hint at the cause.
7. **Severity.** **P3.**
8. **Recommended solution.** Add a pattern for "File too large" and the Windows form to `outputNotWritable` or, better, a kind of its own with the text "This drive cannot hold files larger than 4 GB". In the check before the download, compare the expected size with 4 GB when the file system type is FAT32 (`statfs` returns a type number on Linux and macOS).
9. **Alternatives and risks.** *Message only:* most of the value for little work, a good first step. *Splitting files:* out of proportion. Risk: wrong type numbers would warn without cause, so the check should only warn, not block.
10. **Verification.** Classifier tests with the two texts. On each system: a small FAT32 image, a file that grows past 4 GB, and a note of the exact message.

### PLAT-025. Windows and Linux: Ctrl+W closes the whole app and Ctrl+R reloads it

1. **Finding / Compatibility Defect.** Creelbox sets its own menu on macOS only. On Windows and Linux Electron's standard menu stays active. It is invisible, but its keys work.
2. **Evidence.** `VERIFIED (reproduced)` with a window of the same type, `LIKELY` inside Creelbox.
   - `src/main/installAppMenu.ts:30` — `if (process.platform !== 'darwin') return`
   - `src/main/index.ts:250` — `frame: false,`
   - Reading the standard menu in the repository's Electron on Windows gives, among others: `reload` Ctrl+R, `forcereload` Ctrl+Shift+R, `toggledevtools` Ctrl+Shift+I, `close` Ctrl+W, `togglefullscreen` F11. In a test window Ctrl+W closed the window from the main page and from an embedded page.
3. **Affected platforms.** Windows and Linux, all channels.
4. **Trigger / scenario.** Press Ctrl+W to close a tab in Explore, as in any browser. Press Ctrl+R while the download page has the focus.
5. **Technical explanation.** The menu belongs to the window, so its keys apply wherever the focus is.
6. **Impact.** The whole window goes instead of one tab; without a running download the app ends. Reloading probably loses choices that were not saved.
7. **Severity.** **P3.** Surprising, but nothing stored is lost.
8. **Recommended solution.** Set a small own menu on Windows and Linux with editing and zoom. Let Ctrl+W close the Explore tab.
9. **Alternatives and risks.** *Remove the menu completely:* this may also remove the zoom keys.
10. **Verification.** An Electron test sends both keys in Explore and on the download page.

### PLAT-026. The macOS menu bar is half English in every other language

1. **Finding / Compatibility Defect.** The app's own entries are translated. The standard ones (File, Edit, Undo, Copy, Window, Hide, Quit) are not.
2. **Evidence.** `VERIFIED` for the texts, `LIKELY` for the look on a Mac.
   - `src/main/appMenu.ts:57` — `label: 'View',`
   - `src/main/appMenu.ts:76` — `label: 'Help',`
   - `src/main/appMenu.ts:55` — `{role: 'editMenu'},`
   - With `--lang=de`, the repository's Electron returns `[File]`, `[Edit]`, `[Undo]`, `[Copy]`, `[Window]`, `[Close]` in English. This was read on Windows.
3. **Affected platforms.** macOS. The right-click menu has the same gap on all desktops: `src/main/index.ts:468` — `contextMenu({window: mainWindow.webContents, showSaveImageAs: true, showCopyImageAddress: true, showInspectElement: !app.isPackaged})`
4. **Trigger / scenario.** Use any language except English.
5. **Technical explanation.** Electron does not translate its standard entries. The app must pass its own text with each one.
6. **Impact.** Two languages in one menu.
7. **Severity.** **P3.**
8. **Recommended solution.** Give each standard entry a translated text.
9. **Alternatives and risks.** About 20 new texts in 49 languages.
10. **Verification.** `tests/unit/app-menu.test.ts`: no entry without its own text.

### PLAT-027. Uninstalling leaves sign-ins and tools behind, and the Linux script names a folder that does not exist

1. **Finding / Compatibility Defect.** No channel removes the profile, and no document says so. The Linux script prints a wrong path.
2. **Evidence.** `VERIFIED`.
   - `scripts/install.sh:51` — `info "Done. Your downloads and settings in ~/.config/Creelbox were left alone."`
   - The real name is in small letters: `packages/creelbox-mcp/src/environment.ts:16` — ``Electron names the userData folder after package.json `name` ``
   - Homebrew's clean-up has the same mistake: `.github/workflows/release.yml:975` — `"~/Library/Application Support/Creelbox",` This is harmless on a normal macOS disk, where letter case does not matter.
   - `electron-builder.json5` does not set `deleteAppDataOnUninstall`.
3. **Affected platforms.** All desktop channels; the wrong name on Linux only.
4. **Trigger / scenario.** Uninstall Creelbox, for example on a shared or borrowed computer.
5. **Technical explanation.** Keeping settings is normal. This profile also holds the browser sign-ins of Explore, yt-dlp and FFmpeg. The portable version uses the same folder in the user's profile, not a folder beside its file. `README.md:158` calls it "zero-install" and does not mention that.
6. **Impact.** People believe that their sign-ins are gone. Those who follow the script's hint find nothing.
7. **Severity.** **P3.**
8. **Recommended solution.** Correct the path. Add a short table "Where Creelbox keeps its data" for each channel to the README. Offer "also delete my data" in the uninstaller, switched off.
9. **Alternatives and risks.** Deleting by default would also hit a portable copy that uses the same profile.
10. **Verification.** A script test compares the folder in `scripts/install.sh` with the `name` in `package.json`.

### PLAT-028. The install instructions do not match what the packages support

1. **Finding / Compatibility Defect.** Four statements in the README are wrong or incomplete for certain computers.
2. **Evidence.** Three points `VERIFIED`; the macOS point `LIKELY` (not looked up online).

   | README | Reality |
   |---|---|
   | `README.md:180` — `The installer script picks the right build for your machine and puts it on your PATH.` | One processor type only: `scripts/install.sh:85` — `die "Creelbox publishes x86_64 Linux builds only, and this machine is $arch.` The path is not changed, the script only warns |
   | `README.md:154` — `Android 8.0+ (APK)` | 64-bit only: `apps/android/android/app/build.gradle:22` — `abiFilters "arm64-v8a", "x86_64"`. The file called "universal" does not run on 32-bit phones either |
   | `README.md:203` — `open it from Finder with **Control-click → Open**` | Apple removed this way in macOS 15; since then the button is in System Settings, "Privacy & Security". The `xattr` command below it still helps |
   | No mention of Scoop | `.github/workflows/release.yml:868` publishes to it |
3. **Affected platforms.** Linux arm64, Android phones with 32-bit Android (common among cheap phones with Android 8 to 11), macOS 15 and later, Windows with Scoop.
4. **Trigger / scenario.** Following the README.
5. **Technical explanation.** The text was not changed together with the packages.
6. **Impact.** "App not installed" without a reason, a refused script, or a first start that seems impossible.
7. **Severity.** **P3.**
8. **Recommended solution.** Say "64-bit" for Android and "x86_64" for Linux, name the macOS setting, and list Scoop once PLAT-011 is repaired. The translated READMEs need the same change.
9. **Alternatives and risks.** *Support 32-bit Android:* needs a third set of native programs; the plan calls it optional (`dev-docs/android-plan.md:375`).
10. **Verification.** A documentation test compares the README with `abiFilters` and with the processor types in `scripts/install.sh`. By hand on macOS 15 or later: open a downloaded DMG version.

### PLAT-029. A release can be published without the files that macOS and AppImage updates need

1. **Finding / Compatibility Defect.** The last check before publishing lists twelve installers, but not the two small files from which macOS and AppImage learn about a new version.
2. **Evidence.** Missing check `VERIFIED`; the chance is low.
   - `.github/workflows/release.yml:603` — `required=(` The list ends at line 616 without `latest-mac.yml` or `latest-linux.yml`.
   - `.github/workflows/release.yml:647` — `gh release edit "$REF_NAME" --draft=false $EXTRA`
   - Windows is covered by the installer test, which stops when its file is missing.
3. **Affected platforms.** macOS direct installs and Linux AppImage.
4. **Trigger / scenario.** One failed upload during a release.
5. **Technical explanation.** Published releases cannot be changed (`dev-docs/release-pipeline.md`), so a missing file cannot be added later.
6. **Impact.** The check for updates ends in an error on that system until the next release.
7. **Severity.** **P3.**
8. **Recommended solution.** Add both files to the list, with the name of the channel for test versions.
9. **Alternatives and risks.** None seen.
10. **Verification.** `tests/unit/release-asset-names.test.ts`: the list names both files.

### PLAT-030. Small desktop differences, collected

1. **Finding / Compatibility Defect.** Five small defects, each repaired with a few lines.
2. **Evidence.** `VERIFIED` by reading.

   | What happens | Evidence |
   |---|---|
   | **All desktops:** if the system refuses a notification, nothing is shown and nothing is written to the log | `src/main/services/hotkeyOsNotifier.ts:30` — `notification.show()`; there is no listener for `failed` and no `isSupported()` in `src/main` |
   | **All desktops, mainly Linux:** the way to switch off the graphics card when no window appears is described nowhere | `src/main/index.ts:166` — `const argvPath = path.join(userDataPath, 'argv.json')`; no mention in `README.md` or `dev-docs` |
   | **Right-to-left interface:** the space beside the window buttons is on the wrong side, and texts in the download card stay left-aligned | `src/renderer/src/components/layout/TitleBar.tsx:42` — `isMac ? 'pl-0 pr-2' : 'pl-4 pr-0'`; `src/renderer/src/components/wizard/ProfileAdvancedPanel.tsx:105` — `<Field className="gap-1.5 pl-7">` |
   | **Contributors:** the browser preview tells you to use `platform=mac`, which it does not know, and then shows Linux | `src/renderer/src/dev/browserMockKnobs.ts:5` — `['win32', 'darwin', 'linux'] as const`; `src/renderer/src/browserMock.ts:80` — `window.platform = knobs.platform ?? 'linux'` |
   | **CI:** the store for Flatpak builds is never reused, because its key includes the new archive. This costs about 7 minutes per release | `.github/workflows/release.yml:731` — `cache-key: flatpak-builder-${{ hashFiles('flatpak/**', 'electron-builder.json5', 'package.json') }}`; the archive is put into that folder at line 703 |
3. **Affected platforms.** As named in each row.
4. **Trigger / scenario.** As named in each row.
5. **Technical explanation.** Unrelated causes; they are together because each is small.
6. **Impact.** Missing hints, small layout faults, lost time.
7. **Severity.** **P3.**
8. **Recommended solution.** Log refused notifications. Describe `argv.json` in the README. Use `ps-`, `pe-` and `text-start`. Correct the hint and warn about unknown names. Use only the template files for the key.
9. **Alternatives and risks.** None worth mentioning.
10. **Verification.** `tests/unit/hotkey-os-notifier.test.ts` with a refused notification; `tests/renderer/title-bar.test.tsx` in Hebrew; a unit test for an unknown platform name; the second release after the change shows a reused store.

### PLAT-031. Android: two different answers to "is there a connection?"

1. **Finding / Compatibility Defect.** The network plugin says "connected" only if Android has confirmed access to the internet. The app's own check does not ask for that. On some working networks the two disagree.
2. **Evidence.** Difference `VERIFIED`, effect `LIKELY`.
   - `apps/android/node_modules/@capacitor/network/android/src/main/java/com/capacitorjs/plugins/network/Network.java:81` — `capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) &&`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:158` — `val connected = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true`
   - `apps/android/src/bridge/networkWatch.ts:33` — `changed(networkBlock({connected: false, metered: false}, false))`
3. **Affected platforms.** Android 8 to 17 on networks that block Android's own test address: some company networks, VPNs and countries.
4. **Trigger / scenario.** Use the app on such a network.
5. **Technical explanation.** An event "not connected" is believed at once. "Resume" asks the app's own check, which says "connected", and starts. The next event stops it again.
6. **Impact.** "You are offline" and a stopped queue on a connection that works.
7. **Severity.** **P3.**
8. **Recommended solution.** Use the event only as a signal, and ask the app's own check in both cases. The new watcher of PLAT-003 should use the same definition.
9. **Alternatives and risks.** Asking for a confirmed connection everywhere would lock these users out.
10. **Verification.** `apps/android/tests/queue-runs.test.tsx`: an event "not connected" while the own check says "connected" leaves the row running.

### PLAT-032. Android 8 and 9: if the chosen folder is gone, the finished download is deleted

1. **Finding / Compatibility Defect.** With a chosen folder the app does not ask for storage access. If the folder has disappeared, the fallback to Downloads needs exactly this access and fails, and the finished file is deleted.
2. **Evidence.** `VERIFIED` by reading, not run.
   - `apps/android/src/bridge/storageAccess.ts:9` — `if (treeUri) return null`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:282` — `if (treeUri == null && !canSaveToDownloads()) {`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1015` — `if (!canSaveToDownloads()) throw IllegalStateException(STORAGE_REFUSED)`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:427` — `if (!failed || halt?.keepsPartial != true) stagingDir.deleteRecursively()`
3. **Affected platforms.** Android 8 and 9 (API 26 to 28).
4. **Trigger / scenario.** Choose a folder on a memory card, take the card out, download.
5. **Technical explanation.** Nobody looks at the folder before the download starts. ARCH-007 describes the silent fallback and FUNC-002 the deletion. New here is the missing permission, which turns both into a loss each time.
6. **Impact.** The complete download is lost at the last step, on every try.
7. **Severity.** **P3.** Old phones and a missing folder are needed.
8. **Recommended solution.** Check the folder before the download, and hold the row with "Choose the save folder again". Keep the file when only saving has failed.
9. **Alternatives and risks.** *Always ask for storage access:* simpler, but asks people who do not need it.
10. **Verification.** `apps/android/tests/storage-permission.test.tsx`: with a folder that cannot be written, the row is held before anything is loaded.

### PLAT-033. Android: less common file types are announced as MP4 or M4A, which can change the file name

1. **Finding / Compatibility Defect.** When the type of a file is unknown, the app tells Android that it is an MP4 video or M4A sound. Android then adds the matching ending to the name.
2. **Evidence.** The wrong type `VERIFIED (reproduced)` with Python 3.11; the added ending `LIKELY`.
   - `apps/android/android/app/src/main/python/creelbox_engine.py:1098` — `mime_type = mimetypes.guess_type(filename)[0] or ("audio/mp4" if audio_only else "video/mp4")`
   - Python's own table, without system files, does not know `mkv`, `flv`, `ts`, `m4v`, `ogg`, `flac`, `wmv` and nine others.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:990` — `put(MediaStore.Downloads.MIME_TYPE, mimeType)`
   - Subtitles: `apps/android/android/app/src/main/python/creelbox_engine.py:692` — `mime = "text/vtt" if ext == ".vtt" else "application/x-subrip" if ext == ".srt" else "text/plain"`
3. **Affected platforms.** Android 10 to 17 in Downloads, all versions in a chosen folder. Files joined by the app are named correctly.
4. **Trigger / scenario.** A site that offers only MKV, FLV or TS, or sound as FLAC or OGG.
5. **Technical explanation.** Android compares type and ending when it creates a file, and adds an ending if they do not match.
6. **Impact.** Names such as `x.mkv.mp4`, `x.flac.m4a` and `x.ass.txt`. The queue shows the name without the addition.
7. **Severity.** **P3.**
8. **Recommended solution.** An own table for the usual media endings, and `application/octet-stream` for the rest. Read the real name back after saving.
9. **Alternatives and risks.** With the general type some gallery apps do not show the file, so the table must cover the usual ones.
10. **Verification.** `apps/android/tests/engine/test_creelbox_engine.py`: one case for each ending. On Android 10 and 14: save an `.mkv` and compare the names.

### PLAT-034. Android: a folder with other capital letters leads to a new numbered folder for each file

1. **Finding / Compatibility Defect.** In a chosen save folder the app looks for the profile's subfolder with exactly the same letters. Android's storage does not distinguish capital and small letters.
2. **Evidence.** Code `VERIFIED`; the numbered names `LIKELY`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:963` — `else rootDoc.findFile(subfolder)?.takeIf { it.isDirectory } ?: rootDoc.createDirectory(subfolder)`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:926` — `saveOutputFile(file, fname, mime, subfolder, treeUri)` (each subtitle file looks for the folder again)
3. **Affected platforms.** Android 8 to 17, with a chosen folder and a profile with its own subfolder.
4. **Trigger / scenario.** The folder holds "Music", and the profile is called "music".
5. **Technical explanation.** The search finds nothing, and creating "music" meets the existing "Music". Android then makes "music (1)", for the next file "music (2)", and so on.
6. **Impact.** Scattered files; a subtitle lands in another folder than its video, and players do not find it.
7. **Severity.** **P3.**
8. **Recommended solution.** Look for the exact name first, then without regard to capital letters. Find the folder once per download and use it for video and subtitles.
9. **Alternatives and risks.** Some storage providers do distinguish the letters; that is why the exact match comes first.
10. **Verification.** Put the choice into its own function and extend `SaveFolderTest.kt`. On a phone with a memory card: folder "Music", profile "music", two downloads with subtitles.

### PLAT-035. Android: changing the font size restarts the page, and an old shared link comes back

1. **Finding / Compatibility Defect.** The app handles rotation, folding and dark mode itself. The font size and the writing direction are missing in the list, so Android builds the screen anew.
2. **Evidence.** Code `VERIFIED`; Android's reaction is a documented rule, `LIKELY` here because it was not run.
   - `apps/android/android/app/src/main/AndroidManifest.xml:16` — `android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation|density"` (without `fontScale` and `layoutDirection`)
   - `apps/android/src/AndroidApp.tsx:231` — `const [urlText, setUrlText] = useState('')`
   - `apps/android/android/app/src/main/java/com/creelbox/app/MainActivity.kt:16` — `CreelboxInsetsPlugin.handleIntent(intent)`
   - `apps/android/android/app/src/main/java/com/creelbox/app/MainActivity.kt:21` — `setIntent(intent)`
3. **Affected platforms.** Android 8 to 17.
4. **Trigger / scenario.** Share a link to Creelbox, answer the question, then change the font size in the quick settings.
5. **Technical explanation.** The new screen gets the last message from outside again, and the app does not check whether it has already handled it. The same path probably answers the open question of FUNC section 8.1, row 14 (opening from "Recents").
6. **Impact.** Typed links, open dialogs and Explore tabs are lost, and the answered question appears again. Queue, settings and a running download survive.
7. **Severity.** **P3.**
8. **Recommended solution.** Add the two values. Handle the message in `onCreate` only when `savedInstanceState` is empty and the app was not opened from "Recents".
9. **Alternatives and risks.** Without the restart the page probably keeps the old text size, so it must be set when the setting changes.
10. **Verification.** A test of the manifest in the style of `BackupRulesTest.kt`, and one for "is this message new" beside `IncomingLinksTest.kt`. On a phone: `adb shell settings put system font_scale 1.3` with text in the field.

### PLAT-036. Android: Explore lacks full-screen video, file selection and app links, and goes on playing in the background

1. **Finding / Compatibility Defect.** Android leaves these tasks to the app that shows the page. Creelbox handles none of them.
2. **Evidence.** Missing code `VERIFIED`, effects `LIKELY`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:155` — `wv.webChromeClient = object : WebChromeClient() {` (handles the page title only)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:102` — `wv.webViewClient = object : WebViewClient() {`
   - No Kotlin file contains `onShowCustomView`, `onShowFileChooser`, `shouldOverrideUrlLoading` or `handleOnPause`.
   - Pages are paused only when the user leaves Explore inside the app: `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:416` — `for (t in tabs.values) t.webView.onPause()`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:85` — `settings.mediaPlaybackRequiresUserGesture = false`
3. **Affected platforms.** Android 8 to 17. The newest versions may silence background sound themselves (`NOT VERIFIED`).
4. **Trigger / scenario.** Tap full screen on a video; tap an "open in app" link; press Home while a video plays.
5. **Technical explanation.** Without these functions the page view ignores the request or shows an error page for addresses such as `intent://`.
6. **Impact.** No full screen, dead buttons, error pages; sound, data and battery use without a visible control.
7. **Severity.** **P3.** Explore serves to find links; watching is secondary.
8. **Recommended solution.** Add the full-screen pair. Stop unknown address types with a short message. Pause all pages when the app leaves the screen.
9. **Alternatives and risks.** Do not start other apps from a page without asking (see SEC-027 for the opposite direction). Background sound could be wanted; that is a product decision.
10. **Verification.** Kotlin unit test of a function "what to do with this address". On Android 8, 14 and 17: full screen, Back, and Home during a video.

### PLAT-037. Small Android differences, collected

1. **Finding / Compatibility Defect.** Three small defects that show only on certain devices.
2. **Evidence.** Code `VERIFIED`; effects as marked.

   | What happens | Evidence | Effect |
   |---|---|---|
   | **Right-to-left phones, held sideways:** the Explore page is placed from the wrong side and slides under the navigation bar | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:226` — `Gravity.TOP or Gravity.START`, together with line 228 — `leftMargin` | `LIKELY` |
   | **Devices without Android's file selection (some TV boxes and reduced systems):** choosing a folder or a cookies file ends the app | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:611` — `startActivityForResult(call, intent, "handleFolderPicked")`; no `ActivityNotFoundException` is caught | `POSSIBLE` |
   | **Android 12 and later:** at each start and return Android says "Creelbox pasted from your clipboard", also when it holds a password | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:648` — `val clip = cm?.primaryClip`; `apps/android/src/AndroidApp.tsx:683` — `window.addEventListener('focus', scheduleClipboardCheck)` | `LIKELY` |
3. **Affected platforms.** As named in each row.
4. **Trigger / scenario.** As named in each row.
5. **Technical explanation.** `START` means "right" on such phones, while the page counts from the left. The file selection is an app that a device may lack. Reading the content triggers Android's notice; reading only its description does not.
6. **Impact.** A shifted page, a crash, a message that looks like spying.
7. **Severity.** **P3.**
8. **Recommended solution.** Use `Gravity.LEFT`. Catch the exception and say that the device has no folder selection. Look at the clipboard's description first, and read the content only if it is a link and the field is empty.
9. **Alternatives and risks.** The description may be missing on some phones; keep today's behaviour there.
10. **Verification.** Kotlin unit test for the clipboard decision. On a phone: `adb shell settings put global debug.force_rtl 1`, held sideways; an emulator with the file selection switched off.

### PLAT-038. No unit test ever runs on macOS

1. **Finding / Compatibility Defect.** Unit tests run on Linux and Windows. No workflow runs them on macOS, not even at night or before a release.
2. **Evidence.** `VERIFIED`.
   - `.github/workflows/ci.yml:57` — `runs-on: ubuntu-latest`
   - `.github/workflows/ci.yml:91` — `runs-on: windows-latest`
   - The three workflows with a macOS computer start the app or test FFmpeg only: `.github/workflows/startup-nightly.yml:26` — `- os: macos-latest`, `.github/workflows/release.yml:103` — `- os: macos-latest`, `.github/workflows/ffmpeg-remux-matrix.yml:178` — `runs-on: macos-latest`
   - ADR 0006 explains why the **start test** is Linux-only for pull requests. It does not mention unit tests.
3. **Affected platforms.** macOS arm64 and x64.
4. **Trigger / scenario.** A change to the updater, Homebrew, process handling or paths that only fails on macOS.
5. **Technical explanation.** The macOS tests pretend to be on macOS while running on Linux. They cannot see differences in the file system (letter case, `/private/var`), in signals or in moving files between disks (PLAT-016).
6. **Impact.** Faults are found at night at the earliest, and only if the app does not start.
7. **Severity.** **P3.**
8. **Recommended solution.** Add the unit tests to the nightly macOS job. That costs nothing for pull requests.
9. **Alternatives and risks.** *On each pull request:* faster to find, but macOS computers are the most expensive ones.
10. **Verification.** The nightly run shows the test count for macOS.

### PLAT-039. Ten unit tests need the right to create symbolic links, which a standard Windows account does not have

1. **Finding / Compatibility Defect.** Three test files create or unpack symbolic links. On Windows this needs administrator rights or Developer Mode. GitHub's Windows runners have the right, so CI is green while a contributor's computer is red.
2. **Evidence.** `VERIFIED`: failures recorded in `00-project-discovery.md`, section 9.4; causes read in code. Developer Mode is off on the same computer.
   - `tests/unit/agents-sync.test.ts:68` — `await symlink('../../.agents/skills/gone', join(root, '.claude/skills/gone'))` (also lines 92, 109 and 134; line 85 expects a link that the script could not create)
   - `tests/scripts/readme-relative-links.test.ts:48` — `symlinkSync(real, link)`
   - `tests/unit/ffmpeg-package-materializer.test.ts:50` — `{name: 'libavcodec.so.63', type: 'symlink', linkname: 'libavcodec.so.63.8.101'}`
   - `tests/unit/ffmpeg-package-materializer.test.ts:20` — `const posixOnly = process.platform === 'win32' ? it.skip : it` (used for eight tests, not for the four that fail)
   - `src/main/services/binary/FfmpegPackageMaterializer.ts:262` — `await fsPromises.symlink(linkname, destination)`
   - `scripts/agents-sync.ts:137` — `A file symlink needs Developer Mode on Windows; without it Claude Code just goes without.`
3. **Affected platforms.** Windows development computers without Developer Mode and without administrator rights. The product is not affected: Windows packages contain no links.
4. **Trigger / scenario.** `bun run test` in a normal shell on Windows.
5. **Technical explanation.** Two different patterns. The script handles the missing right (`agents-sync.ts:138` catches it), but its test does not. The package tests put a Linux-style link into every sample archive, so unpacking stops with `EXTRACTION` before it reaches the bad entry the test is about. The other two failures of the twelve come from `robocopy /COPYALL` and are MOD-010.
6. **Impact.** A red test run on a clean checkout. Four of the ten are safety tests for archives, so a Windows contributor cannot check changes to that code.
7. **Severity.** **P3.**
8. **Recommended solution.** One helper, `canCreateSymlinks()`, that tries once in the temporary folder, and `it.skipIf(!canCreateSymlinks())` for the tests about links. For the four package tests, build the sample archive without the link on Windows, as real Windows packages are, so that they run everywhere.
9. **Alternatives and risks.** *Require Developer Mode in `CONTRIBUTING.md`:* simple, but not possible on managed computers. *`posixOnly` for all:* removes the archive safety tests from Windows, the platform with the most users. Risk of skipping: on CI the helper must fail instead of skip, otherwise a changed runner would silently drop tests.
10. **Verification.** `bun run test` on a standard Windows account shows 0 failures from these three files. In the `test-windows` job, assert that no link test was skipped.

### PLAT-040. In a normal Windows shell, `check:shell` fails and other scripts start the wrong `bash`

1. **Finding / Compatibility Defect.** Several scripts start `sh`, `which` or `bash` by name. Git for Windows does not put these on the path of PowerShell or the command prompt by default. `bash` then resolves to the one in the Windows system folder, which belongs to WSL.
2. **Evidence.** `VERIFIED (reproduced)`. In PowerShell on this computer: `sh` and `which` not found, `bash` is `C:\Windows\system32\bash.exe`, and `node scripts/check-shell.mjs` ends with exit code 1 and `[shell] sh -n failed for scripts/install.sh: undefined`. The same script passed from Git Bash in DISC-001.
   - `scripts/check-shell.mjs:46` — `for (const sh of ['sh', 'dash']) {`
   - `scripts/check-shell.mjs:29` — `execFileSync('which', [cmd], {stdio: 'ignore'})`
   - `package.json` — `"with-runtime-manifest": "bash scripts/with-runtime-manifest.sh"` (also the four `dev:…manifest` commands and `release:…`)
   - `vite.config.ts:54` — ``const STAGED_CHECK = `bash -lc 'set -e;`` (run by the commit hook; Git starts hooks with its own tools on the path, so this one works)
   - `scripts/build/build-windows.ps1:13` — ``prepends Git Bash so the build's `bash` hook does NOT pick WSL bash``
   - `CONTRIBUTING.md:63` — `- Windows: Visual Studio Build Tools and Python may be needed for native rebuilds.`
3. **Affected platforms.** Windows development computers with PowerShell or the command prompt. Git Bash works.
4. **Trigger / scenario.** `bun run check` or `bun run dev:runtime-manifest` from PowerShell.
5. **Technical explanation.** `bun run` interprets simple commands such as `rm -rf` and `NAME=value command` itself on every system, so most entries in `package.json` are safe. The exceptions start another program by name. `build-windows.ps1` already corrects the path for exactly this reason, but only for its own run.
6. **Impact.** The gate fails with the word "undefined" as its reason. With WSL installed, the manifest scripts run in another system with other paths; without it, a WSL message appears. Fetching FFmpeg is not affected: `scripts/build/fetchEmbeddedHost.ts` has its own Windows path without `bash`.
7. **Severity.** **P3.**
8. **Recommended solution.** In `check-shell.mjs`, find `sh` beside `git --exec-path` when it is not on the path, and print "needs Git Bash" instead of an empty reason. Say in `CONTRIBUTING.md` that Windows work runs from Git Bash, and let `bun run doctor` test for it.
9. **Alternatives and risks.** *Skip the check on Windows:* CI covers it on Linux; acceptable, if it prints `SKIPPED`. *Port `with-runtime-manifest.sh` to TypeScript:* small, and it removes the need for `bash` in daily work. Risk: none for the product.
10. **Verification.** `bun run check:shell` from PowerShell exits 0 or prints one clear sentence. A step with `shell: pwsh` in the `test-windows` job keeps it that way; GitHub's runners have Git's tools on the path, so the step must remove them first.

### PLAT-041. On Windows, `CLAUDE.md` is a nine-letter text file, so one coding assistant works without the project's rules

1. **Finding / Compatibility Defect.** `CLAUDE.md` is stored as a symbolic link to `AGENTS.md`. Git for Windows creates a small text file with the words `AGENTS.md` instead, unless symbolic links are switched on.
2. **Evidence.** `VERIFIED` on this checkout: `git config core.symlinks` is `false`, the file has 9 bytes and contains only `AGENTS.md`, and `git ls-files -s` shows mode `120000`.
   - `CLAUDE.md:1` — `AGENTS.md`
   - `dev-docs/agent-setup.md:7` — ``Operating rules for every agent (`CLAUDE.md` is a symlink to it)``
3. **Affected platforms.** Windows checkouts without Developer Mode. It is the only tracked link in the repository.
4. **Trigger / scenario.** A contributor on Windows uses Claude Code. The tool reads `CLAUDE.md` and gets one word.
5. **Technical explanation.** The link was chosen so that both files stay equal. Codex and OpenCode read `AGENTS.md` directly and are not affected.
6. **Impact.** The rules on checks, commits, language and style are missing without any message, so contributions from such a setup break them more often.
7. **Severity.** **P3.**
8. **Recommended solution.** Replace the link by a normal file with the single line `@AGENTS.md`. Claude Code then loads the other file on every system.
9. **Alternatives and risks.** *Ask Windows contributors to set `core.symlinks=true`:* needs the same right as in PLAT-039. *A copy:* the two would drift apart. Update the wording in `dev-docs/README.md` and `dev-docs/agent-setup.md`, which call it a link.
10. **Verification.** `git ls-files -s CLAUDE.md` shows mode `100644`. On Windows, the assistant can quote a rule from `AGENTS.md` in a new session.

---

## 5. Packaging, Install Channels & Upgrade/Uninstall Compatibility Audit

### 5.1 Channels

| Channel | Recognised as | Way to update | Left after uninstalling | Built in CI | Run in CI |
|---|---|---|---|---|---|
| Windows installer | `direct`, right | In the app | Profile, and a copy of the installer (PLAT-027) | `installer-smoke.yml` | Silent installation, self-test, silent removal |
| Windows portable | `portable`, right | Link | Profile | `installer-smoke.yml` | Self-test, one start |
| Scoop | **`portable`, wrong** (PLAT-011) | Wrong: link | Profile | List updated by `release.yml` | Never |
| WinGet | `winget`, by a marker file | In the app | As installer | Not published (D-02) | Never |
| macOS DMG and ZIP | `direct`, unless a Homebrew folder exists (PLAT-018) | In the app if the folder can be written, otherwise link | Profile | `release.yml`, both processors | The unpacked arm64 app |
| Homebrew | `homebrew` | App runs `brew upgrade` | Profile, unless `--zap` | Cask written and its syntax checked | Never installed |
| AppImage | `appimage`, right | In the app; fails in protected folders (PLAT-019) | Profile (PLAT-027) | `release.yml` | Self-test under a virtual screen; no update |
| tar.gz | `tarball`; wrong if `APPIMAGE` is inherited (PLAT-012) | Link | Everything; it adds no menu entry | `release.yml` | The same files, not the archive |
| Flatpak | `flatpak`, right | Command | `~/.var/app/…`, unless `--delete-data` (`LIKELY`) | `release.yml` | **Never** |
| Linux arm64 | As x64 | Looks for `latest-linux-arm64.yml`, which no release contains; ends in an error | As x64 | Never; script in `package.json:64` | Never |
| Android APK | – | In the app, through the system's installer | Nothing of the app; saved files stay | Test version at each change, release version at the tag | **Never started** (PLAT-013) |

### 5.2 Tools for each system

| System | yt-dlp | FFmpeg | JavaScript for YouTube |
|---|---|---|---|
| Windows x64 | `yt-dlp.exe` | Pinned | Electron's own Node |
| Windows arm64 | Same file listed | **No package** | No own app; the x64 app would use x64 tools |
| macOS x64 and arm64 | `yt-dlp_macos`, one file for both | Pinned for each | Electron's own Node |
| Linux x64 | `yt-dlp_linux` | Pinned | Electron's own Node |
| Linux arm64 | `yt-dlp_linux_aarch64` | Pinned | Electron's own Node |
| Android | Python package in the APK, can be renewed | None; Android's own muxer | `libqjs.so`, for both processor types |

- yt-dlp list: `src/main/services/binary/BundledRuntimeBinaryIndex.ts`, lines 11 to 16. FFmpeg list: `src/main/services/binary/FfmpegPackagePins.ts`, one entry for each of the five targets.
- Each FFmpeg package is tested on a computer of its own type, Intel Mac and ARM Linux included: `scripts/ffmpeg-matrix/ci-targets.ts:11`. A package without such a computer stops the workflow (line 17).
- Deno is not used on any desktop system: `src/main/services/ytDlpJsRuntime.ts:36` — `'--no-js-runtimes', '--js-runtimes',`

### 5.3 Upgrade and removal

| Question | Answer |
|---|---|
| Does an update keep the queue? | Yes in the app: work is stopped and saved first. Not if Setup is started by hand (PLAT-021) |
| Does a failed update leave a working app? | Windows and macOS: yes, the old version stays or is put back. AppImage: no guarantee (PLAT-019) |
| Does the WinGet marker survive updates? | Yes: `build/installer.nsh` removes it only at a real removal |
| Can an old version read newer data? | Mostly not: an older build drops queue rows it does not know (migration notes in `02-architecture-audit.md`). New here: cookies encrypted by 1.0.0 cannot be read by a build without encryption (PLAT-001) |
| Do two channels disturb each other? | They share one profile. The single-instance lock prevents running both at once; a newer portable version started beside an older running one only brings the old one to the front |
| Is anything registered in the system? | Windows: shortcut and removal entry. Linux script: menu entry, icon, link in `~/.local/bin`. Link type `creelbox://`: not registered in releases |

### 5.4 Checked without a fault

- Homebrew's file sets the lowest macOS version and removes the quarantine mark (`.github/workflows/release.yml:958`, `.github/workflows/release.yml:971`).
- Started from the DMG or from a hidden temporary copy, the app does not try to replace itself: `src/main/services/updater/MacSelfUpdater.ts:21` — `const TRANSLOCATED_PREFIXES`
- On Apple processors an Intel copy is moved to the arm64 version: `src/main/services/updater/MacSelfUpdater.ts:91` — `'sysctl.proc_translated'`
- The macOS app is signed without an identity **after** its switches are set, which arm64 needs (`build/afterPack.mjs:37`, `build/afterPack.mjs:69`).
- The Flatpak repository is signed, its key is checked, and it carries stable versions only.
- `scripts/install.sh` checks the processor type and the checksum, and warns when FUSE is missing.
- File names agree between build, README, install script, Scoop and Homebrew (`tests/unit/release-asset-names.test.ts`).

---

## 6. Linux (X11/Wayland/Flatpak) & macOS Runtime Compatibility Analysis

### 6.1 Processes: start, stop, and the open question from AUD-002 and AUD-005

| Situation | Windows | macOS, Linux |
|---|---|---|
| Pause, cancel | `taskkill /T /F` for the whole tree | Signal to the whole process group, force after 2 seconds (`src/main/utils/process.ts:64` — `export const TERMINATE_GRACE_MS = 2_000`) |
| Normal quit | Queue saved, then the trees are ended | Same |
| Shutdown or logout | Two window events (`src/main/index.ts:683`, `src/main/index.ts:684`) | `powerMonitor` event; in the Flatpak probably without effect (section 10) |
| Crash or forced quit of the app | Creelbox's own children end with it; programs started by those live on for a while (`LIKELY`) | yt-dlp ends at its next message, because nobody reads it; **FFmpeg can go on** (PLAT-015) |

**Single instance.** The lock works on all three systems; the Flatpak needs the shared temporary folder that `flatpak/creelbox.sh:2` sets. A second start does not show a hidden window (FUNC-023). On Wayland there is a second cause: Electron says that "minimised" is not a supported state there (`node_modules/electron/electron.d.ts:2688`), so `src/main/index.ts:522` — `if (mainWindow.isMinimized()) mainWindow.restore()` may do nothing. The repair of FUNC-023 should therefore always call `show()` and then `focus()`.

**macOS habits.** The app has no tray and ends with its last window (`src/main/index.ts:783` — `app.on('window-all-closed', () => {`), so it needs no handler for a click on the Dock icon. This differs from most Mac programs, but is consistent. Cmd+W, Cmd+Q and the editing keys exist.

### 6.2 Linux

| Subject | X11 | Wayland | Flatpak |
|---|---|---|---|
| Choice of display server | Electron decides; the app sets no switch | Same | Wayland, or X11 as a fallback (`flatpak/io.github.MFayizE.Creelbox.yml.in:13`) |
| Window and launcher belong together | Tested by hand on GNOME, fixed by `tests/unit/linux-desktop-identity.test.ts` | Same | Same; KDE untested |
| Frame, shadow, resizing | Untested | Untested | Untested |
| Tray | Needs a tray service | Same | Not allowed (PLAT-008) |
| Shortcut | Works directly | Through the desktop, may be refused (PLAT-010) | Through the desktop, untested |
| Watching the clipboard | Works | Works: only while Creelbox is in front (`src/main/services/ClipboardWatcher.ts:102`) | Same |
| File dialogs | Desktop's own | Older systems may ignore the suggested folder | Same |
| Graphics card | Off with `CREELBOX_GPU_MODE=software` or `argv.json`; a start without a card is tested nightly | Untested | Untested |

**What the Flatpak may do:**

| Permission | Given | Needed for |
|---|---|---|
| Network, display, graphics card | Yes | Everything |
| Downloads, Videos, Music | Yes | Saving; other folders only through the dialog |
| Messages, key service | Yes | Shortcut messages, protected cookies |
| **Sound** | **No** | Explore (PLAT-009) |
| **Tray service** | **No** | Running on without a window (PLAT-008) |
| Login service (`logind`) | No | Delaying a shutdown (section 10) |
| Browser folders | No, on purpose | Cookies: the user must choose the folder (`flatpak/io.github.MFayizE.Creelbox.yml.in:20`) |
| USB, Bluetooth | No | Security keys in Explore; probably not possible (`POSSIBLE`) |

### 6.3 macOS

| Subject | State |
|---|---|
| Signature | Without identity, but with the app's name, so that messages are assigned to it. Whether the permission for messages survives an update is untested |
| Key store | A prompt after each update is likely (PLAT-001). `safeStorage` for local clients uses the same store |
| Quarantine | Removed by Homebrew's file and by the app's updater. Direct download: the README's way is outdated (PLAT-028) |
| Rosetta | Handled by the updater; never run |
| Sound process | One switch for macOS 26 and later, by the number of the kernel: `src/main/chromiumSwitches.ts:41` — `return ['disable-features=AudioServiceOutOfProcess']` |
| Certificates for FFmpeg | A certificate file is passed on, because the package cannot read the system's store |

### 6.4 Windows, screens and scaling on all desktops

| Subject | State | Evidence |
|---|---|---|
| Smallest size 720 × 760 | Too tall for common screens | PLAT-005 |
| Half of the screen (snapping) | Needs a screen at least 1440 wide | `src/shared/constants.ts:96` — `export const WINDOW_MIN_WIDTH = 720` |
| Zoom | The Explore page follows it, edges rounded | `src/main/services/explore/ExploreViewHost.ts:128` — `const x = Math.round(rect.x * zoom)` |
| Change of scaling | The place is sent again | `src/renderer/src/components/explore/ExploreViewport.tsx:95` — `const ratio = window.devicePixelRatio` |
| Several screens | A window that lies slightly outside is reset (MOD-022); different scaling and unplugging are untested | `node_modules/electron-window-state/index.js:62` |
| Right to left | Page direction, dialogs, animations and column widths handled; Explore page and title bar not | PLAT-006, PLAT-030 |
| Keys of the hidden standard menu | Active on Windows and Linux | PLAT-025 |
| Browser preview for developers | Can show each system, except the channels: the channel is always `direct` | `src/renderer/src/browserMock.ts:81`, PLAT-030 |

### 6.5 Files, secrets and cookies

| Subject | State |
|---|---|
| Forbidden characters and names | One strict rule on all systems; `CON` becomes `CON_`, a dot at the end is removed |
| Length | 260 characters on Windows, 255 bytes on Linux; the reserve is too large (FUNC-009, PLAT-014) |
| Network folders, drive letters | Accepted; rules for folder depth included |
| Moving files between disks | Downloads are written in place. Only the macOS updater moves between disks (PLAT-016) |
| Windows locks files that are open | Handled for downloads; not for new programs (PLAT-022) |
| Time stamps as proof that a tool is unchanged | Exact comparison; a restored or copied profile only causes one new check |
| FAT32 | The 4 GB limit is not recognised (PLAT-024) |
| Secrets of local clients | Refused on Linux when only the basic store exists (SEC-032) |
| Cookies from browsers | PLAT-023 |

---

## 7. Android API 26–37, Storage, ABI & OEM Lifecycle Compatibility Analysis

### 7.1 Every place that asks for the Android version

`ENGINE_KT` stands for `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt`, `SERVICE_KT` for `CreelboxDownloadService.kt` and `ENGINE_PY` for `creelbox_engine.py`.

| Place | Condition | If true | Otherwise |
|---|---|---|---|
| `ENGINE_KT`, line 108 | Below 13 | Messages count as allowed | Permission is asked |
| `ENGINE_KT`, line 132 | 10 or later | Downloads can be written | Storage access needed |
| `ENGINE_KT`, line 357 | – | Version passed to Python | – |
| `ENGINE_KT`, line 732 | 8 or later | Permission to install is checked | Never happens (MOD-013) |
| `ENGINE_KT`, line 835 | – | Text for diagnostics | – |
| `ENGINE_KT`, line 986 | 10 or later | Media store | Direct file and media scan |
| `SERVICE_KT`, line 33 | 10 or later | Service with type | Without type |
| `SERVICE_KT`, line 135 | Below 8 | Never happens (MOD-013) | Message channels are created |
| `AndroidMediaMuxer.kt`, line 78 | 9 or later | Real sample size | Unknown size, the buffer grows |
| `ENGINE_PY`, line 598 | 14 or later | AV1 in MP4 | Not offered |
| `ENGINE_PY`, line 600 | 10 or later | Opus in WebM | Vorbis only |

`SERVICE_KT`, line 49, handles the six-hour limit; only Android 15 and later call it. No call that is too new for Android 8 was found by reading. Gradle's `lint`, which would prove it, is not run (PLAT-013).

### 7.2 Storage

| Android | Downloads folder | Chosen folder |
|---|---|---|
| 8 to 9 | Direct file, needs access; refusal holds all rows with an explanation; the same name is overwritten (FUNC-061) | No access asked; if the folder is gone, the file is lost (PLAT-032) |
| 10 and later | Media store: hidden while being written, removed after an error | Capital letters (PLAT-034), file types (PLAT-033), silent fallback (ARCH-007) |

The permission for a chosen folder is kept after a restart of the phone (`ENGINE_KT`, line 628). Free space is not checked (FUNC-029).

### 7.3 Processor types

- `apps/android/android/app/build.gradle:22` — `abiFilters "arm64-v8a", "x86_64"`
- The updater picks the file by name: `apps/android/src/bridge/androidUpdater.ts:47`. The names agree with `.github/workflows/release.yml:291`, and the universal file is the fallback.
- All three APKs have the same version number, so a user can change between them.
- **16 KB memory pages.** Read from an existing local test APK: the libraries of Chaquopy, Python, OpenSSL and SQLite and the 48 standard modules for each processor are aligned to 16 KB. Twelve further modules for each processor were not checked. Only `libqjs.so` for `x86_64` is at 4 KB, as `04-modernization-audit.md` already says.
- `libqjs.so` is unpacked at installation, so that it can be started: `apps/android/android/app/build.gradle:61` — `useLegacyPackaging = true`

### 7.4 What happens to the app

| Event | Screen rebuilt | Kept | Lost |
|---|---|---|---|
| Rotation, split screen, folding, dark mode, other density | No | Everything | Nothing |
| Font size, language with the other direction | Yes | Queue, settings, running download | Typed links, dialogs, Explore tabs; an old question returns (PLAT-035) |
| Home, screen off | No | Download runs | Watching the network (PLAT-003), perhaps speed (PLAT-004) |
| Swiped away from "Recents" | Yes | Running download; its result is noted | Next rows wait until the app is opened |
| App ended by Android or the phone maker | Yes | Queue; the row becomes "Paused after app restart" | Typed links, Explore tabs |
| Six-hour limit, Android 15 and later | No | Partial file | Queue stops (MOD-019, FUNC-028) |
| Phone restarted, app updated | Yes | As above | Nothing starts by itself |

### 7.5 Phone makers and special devices

| Subject | State |
|---|---|
| Strict battery saving (Xiaomi, Huawei, Oppo, Samsung) | `NOT VERIFIED`. The app neither explains nor asks for an exception. PLAT-004 makes it worse |
| Foldables, large screens | Layouts for below 360 and from 680 points; no fixed orientation, so the rule of Android 16 changes nothing |
| Right-to-left phones | The app is English and left-to-right; one fault when held sideways (PLAT-037) |
| Television boxes | No entry in the television menu; may lack the file selection (PLAT-037) |
| ChromeOS, emulators (`x86_64`) | Own APK, never started |
| Work profile, second user | `NOT VERIFIED`; no special code |

---

## 8. Contributor & CI Cross-Platform Portability (R-12 Resolution)

### 8.1 Answer to R-12

**Every red result on a standard Windows computer comes from the checks themselves or from missing Windows rights. None is a fault of the product.** There are four causes:

| Cause | Red results | Finding |
|---|---|---|
| The name check needs more room than a Windows path has | 1 gate (`check:filename-parity`) | PLAT-014 |
| Creating symbolic links needs a right that standard accounts do not have | 10 tests in 3 files | PLAT-039 |
| `robocopy /COPYALL` needs the right to manage audit data | 2 tests in 1 file | MOD-010 |
| `sh` and `which` are not on the path in PowerShell | 1 more gate (`check:shell`), only outside Git Bash | PLAT-040 |

The fourth cause is new: DISC-001 ran the checks from Git Bash, where `check:shell` passes. `knip` also stopped on that computer, for lack of memory; that is a matter of the machine, not of Windows.

**CI cannot see any of this.** The Windows job runs only the unit tests, as an administrator with the right to create links, and every other gate runs on Linux.

- `.github/workflows/ci.yml:82` — `The full gate runs on Linux only. This leg exists for the class of bug that`

### 8.2 Contributor / Test Portability Table

| Check or script | Windows, standard account | macOS | Linux | Exact place and reason | Remedy |
|---|---|---|---|---|---|
| `check:filename-parity` | Fails, always | Expected to pass; not run | Passes in CI | `scripts/check-filename-parity.ts:238`: real Windows limit with a 125-character reserve in a 122-character folder | Linux limits for the comparison cases (PLAT-014) |
| `tests/unit/ffmpeg-package-materializer.test.ts` | 4 of 16 fail, 8 are skipped | Not run in CI | Passes in CI | Line 50: a link in every sample archive. Failing: lines 211, 218, 233, 240 | Sample without the link on Windows (PLAT-039) |
| `tests/scripts/readme-relative-links.test.ts` | 1 fails | Not run in CI | Passes in CI | Line 48: `symlinkSync` | Skip without the right (PLAT-039) |
| `tests/unit/agents-sync.test.ts` | 5 fail | Not run in CI | Passes in CI | Lines 68, 92, 109, 134: `symlink`; line 85 expects a link | Skip without the right (PLAT-039) |
| `tests/unit/startup-provision-profile.test.ts` | 2 fail | Not run in CI | Passes in CI | `scripts/startup/provisionProfile.ts:34`: `/COPYALL` | `/COPY:DAT` (MOD-010) |
| `check:shell` | Fails in PowerShell and cmd, passes in Git Bash | Expected to pass | Passes in CI | `scripts/check-shell.mjs:46`: `sh` by name | PLAT-040 |
| `with-runtime-manifest` and four `dev:…manifest` commands | Wrong `bash` outside Git Bash | Works | Works | `package.json`: `bash scripts/with-runtime-manifest.sh` | PLAT-040 |
| `CLAUDE.md` | Text file with one word | Works | Works | Tracked link, `core.symlinks=false` | PLAT-041 |
| Commit hook (`vp staged`) | Works through Git | Works | Works | `vite.config.ts:54` starts `bash`; Git provides it | – |
| `bun run clean`, `gpu:probe`, `dist:linux:arm64` and other `NAME=value` or `rm -rf` commands | Work | Work | Work | `bun run` interprets them itself; tried from PowerShell | Never call them with `npm run` on Windows |
| `apk:debug` (`./gradlew`) | Works: Bun picks `gradlew.bat`; tried with a stand-in | Works | Works | `apps/android/package.json:16` | – |
| `test:e2e` | Not available | Not available | Works | `package.json`: `xvfb-run` exists on Linux only | `AGENTS.md:55` names the way for the others |
| `release:beta`, `release:stable`, `scripts/vm/*`, `scripts/flatpak/*` | Not meant for it | Maintainer's Mac | Partly | Shell scripts for maintainers | – |
| Line endings | Correct | Correct | Correct | `.gitattributes:7`: `* text=auto eol=lf` overrides `core.autocrlf` | – |
| `check:static`, `knip`, tests: memory | Same need on every system | Same | Same | 3.6 to more than 6 GB (R-12) | Split locally or leave to CI |

### 8.3 What CI runs where

| Workflow and occasion | Windows x64 | macOS | Linux x64 | Android |
|---|---|---|---|---|
| `ci.yml`, each pull request and `main` | Unit tests in 2 parts, nothing else | – | All gates; unit tests in 3 parts | – |
| `dev-smoke.yml`, same | Set-up of a work copy, browser preview | – | Same, plus more browsers | – |
| `e2e-cold-start.yml`, same | – | – | Start of the unpacked app (ADR 0006) | – |
| `e2e-fixtures.yml`, same, and nightly through a second workflow | One scenario: long paths | – | All scenarios | – |
| `installer-smoke.yml`, same, tags, weekly | Build, install, self-test, remove; at tags also the Windows packages of the release | – | – | – |
| `ffmpeg-remux-matrix.yml`, when relevant and weekly | Yes | arm64 and Intel | x64 and arm64 | – |
| `android-ci.yml`, when relevant | – | – | Page tests, Python tests, Kotlin tests, test APK | Never started |
| `startup-nightly.yml`, nightly | Start | Start, arm64 | Start | – |
| `release.yml`, tags | Start | Start arm64, packages for both | Start, AppImage self-test, Flatpak build | Release APKs, not started |

The workflows from `dev-smoke.yml` to `installer-smoke.yml` skip a change that cannot affect them.

**What no workflow does on any occasion:** start the Android app; start the Flatpak; use a Wayland session (`scripts/e2eDisplay.mjs:36` — `delete xvfbEnv.WAYLAND_DISPLAY`); start the app on an Intel Mac or on ARM Linux; run a unit test on macOS (PLAT-038); update from one version to the next; run the gates on Windows (section 8.1).

### 8.4 Proposed smallest matrix

| New check | When | Finds |
|---|---|---|
| `check:filename-parity` and `check:shell` in the `test-windows` job, `check:shell` started from PowerShell | Each pull request | PLAT-014, PLAT-040 |
| Unit tests once with an account that may not create links | Each pull request | PLAT-039, MOD-010 |
| Unit tests on `macos-latest` | Nightly | PLAT-038 |
| Test of the Flatpak's permission list | Each pull request, takes seconds | PLAT-009, PLAT-008 |
| Install and start the Flatpak under a virtual screen | Releases | First start in the sandbox, PLAT-007 |
| Release APK, `lint` | When Android files change | PLAT-013 |
| Emulator with Android 8 and the newest Android: start, engine version, one save | `main` and releases | PLAT-013, storage |
| Update from the last release to the new build: AppImage, Windows installer, macOS | Releases | PLAT-019, PLAT-017, PLAT-001 |

### 8.5 Habits in the code that depend on the system

| Habit | State |
|---|---|
| Places that ask for the system (`process.platform`) | 150 in 57 files of `src/`, `packages/`, `build/` and `scripts/`. All branches in the app were read. Most take the system as a parameter, so that tests can set it |
| Shell in `package.json` | `bun run` understands `rm -rf`, `NAME=value` and `./gradlew` on Windows as well; `npm run` does not |
| Shell scripts | Need Git Bash on Windows; `scripts/build/build-windows.ps1` finds it, the others do not (PLAT-040) |
| Line endings | `.gitattributes` forces LF everywhere, so shell scripts and tests with stored texts work on Windows |
| Links in the repository | One, `CLAUDE.md` (PLAT-041); `agents:sync` uses folder junctions on Windows |

---

## 9. Cross-Platform Strengths Worth Preserving

| Strength | Why it matters | Evidence |
|---|---|---|
| One naming rule for all systems | A file made on Linux can be copied to Windows; tried with the project's own code for all three systems: same result | `src/shared/pathLimits.ts:104` — `return value.normalize('NFC')` |
| Path limits per system, set before the download | A name that is too long is shortened early, not refused at the end | `src/shared/pathLimits.ts` |
| Whole process trees are ended | Pausing leaves no helper behind, on all three systems | `packages/yt-dlp-bridge/src/runner.ts:39` — `export const SPAWN_AS_PROCESS_GROUP = process.platform !== 'win32'` |
| Soft stop before the hard one on macOS and Linux | yt-dlp removes its unpacked files | `src/main/utils/process.ts:64` — `export const TERMINATE_GRACE_MS = 2_000` |
| Quitting waits for the queue, also at shutdown | Work in progress survives a restart of the computer | `src/main/index.ts:683` — `mainWindow.on('query-session-end', () => quitGate.sessionEnding())` |
| Managed FFmpeg gets what each system needs | Certificates on macOS, library path on Linux | `src/main/utils/process.ts:32` — `if (process.platform === 'linux') {` |
| FFmpeg is tested on each of its five targets | A target without a test computer stops the workflow | `scripts/ffmpeg-matrix/ci-targets.ts:17` |
| Portable Windows messages through the tray icon | Windows would drop them silently otherwise; the reason is written down | `src/main/services/hotkeyOsNotifier.ts:89` — `if (process.platform === 'win32' && deps.installChannel === 'portable') {` |
| WinGet marker | Survives updates in the app, so the channel stays right | `src/main/installChannel.ts:9` — `export const WINGET_MARKER_FILE = 'installed-by-winget'` |
| The app cannot replace itself where that is wrong | Second line of defence behind the window | `src/main/ipc/registerUpdaterHandlers.ts:244` — `if (NON_INSTALLABLE.has(installChannel)) {` |
| macOS exchange with a way back | A failed exchange restores the old app | `src/main/services/updater/MacSelfUpdater.ts:219` — `await rename(backupPath, bundlePath).catch(() => undefined)` |
| Flatpak without broad access to files | Smallest reasonable list; the browser folder needs a deliberate choice | `flatpak/io.github.MFayizE.Creelbox.yml.in:20` |
| Linux window identity | Tested by hand on GNOME, recorded, and held by a test | `tests/unit/linux-desktop-identity.test.ts` |
| LF everywhere | Rules out a whole class of Windows faults | `.gitattributes:7` — `* text=auto eol=lf` |
| Android: storage by version | No access is asked where none is needed | `apps/android/android/app/src/main/AndroidManifest.xml:69` — `android:maxSdkVersion="28"` |
| Android: tracks chosen by version | The phone can join what it loads | `apps/android/android/app/src/main/python/creelbox_engine.py:595` — `def _can_mux(container: str, video: str, audio: str, sdk_int: int) -> bool:` |
| Android: refused service start is handled | The download goes on, and the user is told once | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxDownloadService.kt:38` — `} catch (e: Exception) {` |

---

## 10. Open Platform Questions & Untested Combinations Requiring Target-OS Verification

### 10.1 Tests on real systems, most useful first

| # | System | What to do | What it decides |
|---|---|---|---|
| 1 | Mac, arm64 | Install 1.0.0, sign in to Explore, install the next build over it; choose "Allow" once and "Deny" once | PLAT-001 |
| 2 | Android phone with Gboard | Paste from the keyboard bar, swipe, emoji, Arabic, two lines | PLAT-002 |
| 3 | Android phone | "Wi-Fi only" on, large download, screen off, Wi-Fi off; watch data use and time | PLAT-003, PLAT-004 |
| 4 | Windows set to Hebrew, then a Mac | Open Explore; look at the page and the macOS window buttons | PLAT-006 |
| 5 | Windows laptop, 1366 × 768 and 1920 × 1080 at 150 % | Start without maximising, close, start again | PLAT-005 |
| 6 | Linux, Flatpak on GNOME | Close during the first tool download and start again; play a video; close to the tray | PLAT-007, PLAT-009, PLAT-008 |
| 7 | Linux, GNOME 50 and KDE on Wayland | First start: is there a system question? Press the shortcut in another program; look at the text received | PLAT-010 |
| 8 | Mac and Linux | End the app by force during a live recording; look for FFmpeg | PLAT-015 |
| 9 | Windows with Scoop | Install, publish a newer version, look at the notice | PLAT-011 |
| 10 | Android 8, 10, 14 | Save an `.mkv`; save to a card folder with other capital letters | PLAT-033, PLAT-034 |

### 10.2 Combinations nobody has run

| Combination | Why it is open |
|---|---|
| Every Android version from 8 to 17 on a device or emulator | No device; no automatic start |
| Android `x86_64`, ChromeOS | `libqjs.so` for this processor contains older system calls that Android may block, and is aligned to 4 KB. `POSSIBLE`: YouTube links that need JavaScript fail. Test: such a link on an emulator |
| Intel Mac; Intel version on an Apple processor | No CI computer starts the app there |
| Windows on ARM | x64 app, yt-dlp and FFmpeg would be translated by Windows |
| Linux on ARM outside the test system | Not published; the update check ends in an error |
| Any Wayland session beyond window and launcher on GNOME | CI uses virtual X11 screens |
| Flatpak on KDE | Grouping of windows and icon |
| Real updates on every channel | There is only one release, 1.0.0 |
| Several screens with different scaling, unplugging a screen | Needs hardware |
| Oldest Linux that works | No document names the lowest version of the C library |

### 10.3 Suspicions without a finding

| Suspicion | Label | Basis |
|---|---|---|
| Flatpak: yt-dlp unpacks itself into memory, and several runs could fill it on small computers | `POSSIBLE` | `flatpak/creelbox.sh:2` — `export TMPDIR="${XDG_RUNTIME_DIR}/app/${FLATPAK_ID}"`; this folder is normally a RAM disk. Test: four downloads with 4 GB of memory |
| Flatpak: the queue is not saved at the last moment of a shutdown | `POSSIBLE` | `src/main/index.ts:677` relies on the login service, which the sandbox does not allow. Earlier saves remain |
| AppImage started through the link in `~/.local/bin`: does an update replace the file or only the link? | `NOT VERIFIED` | Depends on what the AppImage's start program writes into `APPIMAGE` |
| macOS: does the permission for messages survive an update without a signing identity? | `NOT VERIFIED` | Same reason as PLAT-001 |
| Lowest macOS version of Electron 45 | `NOT VERIFIED` | README and Homebrew say 13; the comment there speaks of Electron 44 |
| Security keys in Explore inside the Flatpak | `POSSIBLE` fault | No access to USB or Bluetooth |
| Full screen of videos in Explore on the desktop | `POSSIBLE` fault, by design | All page permissions are refused (`src/main/services/ExploreSessionService.ts:90`) |

### 10.4 Decisions for the owner

| # | Question | Why it is open |
|---|---|---|
| 1 | Cookie encryption: off as decided, on for Windows only, or on everywhere with a new decision? | PLAT-001; best before 1.0.1 |
| 2 | Is Ctrl+Shift+D the right shortcut to switch on by default? It is "all tabs as bookmarks" in Chrome and "send" in Apple Mail, and Creelbox takes it from them | `PRODUCT.md:26` names it on purpose, so it is not a finding |
| 3 | Should the desktop also send a system message when downloads end, as Android does? | Section 3.4 |
| 4 | Should Android support 32-bit phones? | PLAT-028 |
| 5 | Which systems does the project promise? Windows on ARM, ARM Linux and the lowest Linux version are not named anywhere | Section 10.2 |
| 6 | Should a video in Android's Explore go on in the background? | PLAT-036 |

### 10.5 Not covered

- Creelbox was not started on any system. Layout, focus, dialogs and messages were checked by reading.
- The repositories of Scoop, Homebrew and the Flatpak are separate and were not read.
- Chromium's own source is not in the repository. Statements about the tray service, the clipboard on Wayland and the key stores rest on Electron's documentation, the project's notes and general knowledge, and are marked `LIKELY` or `POSSIBLE`.
- The project's own Linux test system and its results were taken from `dev-docs/linux-vm-testing.md`, not repeated.
- `dev-docs/ffmpeg-packages.md`, parts of `scripts/build/` and `scripts/dev-env.ts` were only skimmed.

### 10.6 Checks run

| Check | Result |
|---|---|
| Setup lock with the project's `withArtifactLock`: unused number, own number, number of another program | Removed at once; blocked; blocked (PLAT-007) |
| Name cases of `scripts/check-filename-parity.ts` for eight lengths of the temporary folder | 19 to 68 of 68 cannot be formed on Windows (PLAT-014) |
| Names on three systems with the project's rules | Same result |
| Error texts for full, too large, too long, Safari and Snap cases with the project's `classifyYtDlpStderr` | Several not recognised (PLAT-024, PLAT-023) |
| `node scripts/check-shell.mjs` from PowerShell | Exit code 1 (PLAT-040) |
| `bun run` with `rm -rf`, `NAME=value`, `./gradlew` from PowerShell, in an empty test folder | All worked |
| Electron test program: page position in English, Arabic and Pashto, real place read from Windows | Mirrored in Arabic (PLAT-006) |
| Electron test program: smallest height above the free height | Window 32 pixels outside (PLAT-005) |
| Electron test program: keys and texts of the standard menu | Ctrl+W, Ctrl+R active; texts English with `--lang=de` (PLAT-025, PLAT-026) |
| Text insertion of Capacitor's keyboard code against a React text field | Value not received; quotation mark runs as script (PLAT-002) |
| Python 3.11 `mimetypes` without system files | 16 media endings unknown (PLAT-033) |
| Alignment of native libraries in an existing local test APK | Only `libqjs.so` for `x86_64` below 16 KB |
| Every quoted line, path and earlier ID in this report against the repository | No difference |
| Unit tests, end-to-end tests, builds, Gradle, network | Not run, as the task requires |

All test programs were outside the repository and have been deleted.
