# 05: Functional Correctness Audit

| | |
|---|---|
| **Task** | AUD-005 |
| **Project** | Creelbox (fork of Arroxy): desktop app and Android app |
| **Commit** | `39e722d1`, branch `main` |
| **Method** | Each workflow was followed through the source, from the input to the saved file and the message on screen. Suspected faults were run with the project's own modules in small scripts outside the repository, with stand-ins for Electron, the network and yt-dlp's process, or with yt-dlp itself without network access. Neither app was started, no live site was contacted, and nothing in the application was changed |
| **Input** | `00-project-discovery.md` (DISC-001), `01-security-audit.md` (AUD-001), `02-architecture-audit.md` (AUD-002), `04-modernization-audit.md` (AUD-004) |

**How to read the evidence labels**

| Label | Meaning in this report |
|---|---|
| `VERIFIED (reproduced)` | The faulty result was produced by running the project's real code, or yt-dlp, in a script |
| `VERIFIED` | The fault follows directly from the code that was read; it was not run |
| `LIKELY` | The code supports it, but one step depends on something not observed (Electron, a phone, a live site) |
| `POSSIBLE` | A suspicion that needs a test |
| `NOT VERIFIED` | Not checked, with the reason given |

No finding was observed in a running app. "Reproduced" never means that.

---

## 1. Executive Functional Summary & Severity Breakdown (`P0`–`P3`)

### 1.1 Verdict

**The main path is sound, as far as code and scripts can show: a pasted link is checked, a format is chosen, and the file is saved as chosen.** The desktop format and subtitle choice agreed with yt-dlp in all 13,860 comparison cases. Pausing, resuming, quitting and restarting are built with care.

**The faults are in what happens after something goes wrong.** Four of them are serious:

- **Partial downloads are deleted when they are needed most.** On desktop, a retry that fails before new data arrives removes everything already downloaded (FUNC-001). On Android, every failure deletes the partial file, and a lost connection can count as one (FUNC-002). Both go against ADR 0001 and against the product's promise never to lose work in progress.
- **A failed download can be shown as "Done".** This needs SponsorBlock, which is off by default, and an unreachable SponsorBlock server at the same time as a second fault. Being offline causes both (FUNC-003).
- **A finished file can lose its sound.** Downloading the same video again with a "without sound" profile changes the file that is already there (FUNC-004).

A second pattern is **buttons and settings that do not do what they say**: Retry buttons that send the wrong command, pins that vanish at restart, "Best quality" stored as 192 kbps, waiting times that are shown but not used, and "Up to date" beside an available update.

A third is **silence**: the queue stops, a list is cut or subtitles are missing, and no message says so.

### 1.2 Severity

| Severity | Desktop | Android | Total |
|---|---|---|---|
| `P0` Critical | 0 | 0 | 0 |
| `P1` High | 3 | 1 | 4 |
| `P2` Medium | 23 | 9 | 32 |
| `P3` Low | 18 | 7 | 25 |
| **Total** | **44** | **17** | **61** |

FUNC-045 concerns a package that both apps use; it is counted under desktop.

How severity was set: `P1` loses or damages user data, or reports success for a failure. `P2` breaks a normal workflow or misleads the user, usually with a way around it. `P3` is a small or rare fault. No fault was found that breaks the app for everyone, so there is no `P0`.

### 1.3 Suggested order of work

| Step | Findings | Why together |
|---|---|---|
| 1. Protect downloaded data | FUNC-001, FUNC-002, FUNC-004, FUNC-013 | One rule decides when partial data is kept and when it is removed. ARCH-001 changes the same record on disk |
| 2. Honest results | FUNC-003, FUNC-011, FUNC-036, FUNC-034, FUNC-029 | "Done" must mean that the asked-for file exists and is complete; a lack of space should be known before the start |
| 3. Ways to recover | FUNC-010, FUNC-005, FUNC-006, FUNC-018, FUNC-035, FUNC-033 | Retry and sign-in are where users end up after a fault. ARCH-011 is the matching change for messages |
| 4. A queue that never stops silently | FUNC-012, FUNC-014, FUNC-019, FUNC-028 | Each needs a release rule and a visible reason |
| 5. Settings that hold | FUNC-020, FUNC-021, FUNC-024, FUNC-026, FUNC-025, FUNC-027 | Small, separate changes with cheap tests |
| 6. Cookies | FUNC-015, FUNC-016, FUNC-017 | One private copy per run solves the first two; the third belongs with SEC-006 |
| 7. The rest | All others | Independent of each other |

### 1.4 All findings

| ID | Severity | Classification | Platform | Finding |
|---|---|---|---|---|
| FUNC-001 | `P1` | `VERIFIED (reproduced)` | Desktop | A resume or retry that fails early deletes everything already downloaded |
| FUNC-002 | `P1` | `VERIFIED (reproduced)`; on a phone `NOT VERIFIED` | Android | A failed download loses its partial file, and a lost connection can count as a failure |
| FUNC-003 | `P1` | `VERIFIED (reproduced)` | Desktop | With SponsorBlock on, a failed download can be shown as "Done" with no file |
| FUNC-004 | `P1` | `VERIFIED (reproduced)` | Desktop | A "video without sound" download removes the sound from a file the user already has |
| FUNC-005 | `P2` | `VERIFIED (reproduced)` | Desktop | Retry after a limited link check keeps the poor automatic pick, or saves the video without sound |
| FUNC-006 | `P2` | `VERIFIED (reproduced)` | Desktop | Retry after a batch of playlists fails joins the pasted links into one broken address |
| FUNC-007 | `P2` | `VERIFIED (reproduced)` | Desktop | Channels without a Videos tab cannot be loaded |
| FUNC-008 | `P2` | `VERIFIED (reproduced)` | Desktop | Batch links whose title is not loaded yet are saved under their web address |
| FUNC-009 | `P2` | `VERIFIED (reproduced)` | Windows | On Windows, list items without a title lose the user's file name pattern and show a false "folder too deep" warning |
| FUNC-010 | `P2` | `VERIFIED (reproduced)` | Desktop | "Retry Failed" and both Retry buttons in the details panel do nothing for links that failed while being checked |
| FUNC-011 | `P2` | `VERIFIED (reproduced)` | Desktop | Downloading the same video again in another quality says "Done" but downloads nothing |
| FUNC-012 | `P2` | `VERIFIED (reproduced)` | Desktop | Four downloads paused one by one stop the whole queue without an explanation |
| FUNC-013 | `P2` | `VERIFIED (reproduced)` | Desktop | Cancelling or removing a paused download after a restart leaves its partial file on disk |
| FUNC-014 | `P2` | `VERIFIED (reproduced)`; frequency `LIKELY` | Desktop | A YouTube token page that never finishes loading blocks all background link checks until a restart |
| FUNC-015 | `P2` | `VERIFIED (reproduced)` | Desktop | The user's own cookies file is rewritten by every run and can be destroyed when two runs end together |
| FUNC-016 | `P2` | `VERIFIED (reproduced)` | Desktop | A missing cookies file gives no message, and a read-only one makes every link fail |
| FUNC-017 | `P2` | `VERIFIED (reproduced)` | Desktop | Links on `twitter.com` and `instagr.am` do not use the sign-in from `x.com` and `instagram.com` |
| FUNC-018 | `P2` | `VERIFIED` | Desktop | "Sign in in Explore" does not open the site when Explore shows its start page |
| FUNC-019 | `P2` | `VERIFIED (reproduced)` | Desktop | Signed-in downloads can wait about ten minutes without a reason on screen |
| FUNC-020 | `P2` | `VERIFIED (reproduced)` | Desktop | Pinned profiles are lost at every restart |
| FUNC-021 | `P2` | `VERIFIED (reproduced)` | Desktop | The file name field in Settings swallows spaces and cannot be cleared |
| FUNC-022 | `P2` | `VERIFIED (reproduced)`; screen text `LIKELY` | Windows (macOS briefly) | "Check for updates" says "Up to date" although an update exists |
| FUNC-023 | `P2` | `VERIFIED`; visible effect `LIKELY` | Windows, Linux | Starting Creelbox again does not bring back a window hidden in the tray |
| FUNC-024 | `P2` | `VERIFIED (reproduced)` | Desktop | "Custom" gentle downloads show waiting times that are not used |
| FUNC-025 | `P2` | `VERIFIED (reproduced)` | Desktop | "Use" on a hidden profile silently activates another one |
| FUNC-026 | `P2` | `VERIFIED (reproduced)` | Desktop | "Best quality" for MP3, M4A and Opus profiles is saved as 192 kbps |
| FUNC-027 | `P2` | `VERIFIED` | Desktop | A manually chosen yt-dlp or FFmpeg cannot be reset once it works |
| FUNC-028 | `P2` | `VERIFIED (reproduced)` | Android | After the six-hour limit, cancelling the stopped row leaves the queue stuck |
| FUNC-029 | `P2` | `VERIFIED` | Android | Free space is not checked before a download |
| FUNC-030 | `P2` | `VERIFIED (reproduced)`; sites `LIKELY` | Android | Sites that serve picture and sound only as separate HLS streams cannot be downloaded as video |
| FUNC-031 | `P2` | `VERIFIED` | Android | Back leaves the app instead of going one step back |
| FUNC-032 | `P2` | `VERIFIED` | Android | "Interactive" with several pasted links takes the first and erases the others |
| FUNC-033 | `P2` | `VERIFIED` | Android | One playlist that cannot be read stops the whole batch |
| FUNC-034 | `P2` | `VERIFIED (reproduced)` | Android | English subtitles are missed when the site calls them `en-US`, `en-GB` or `eng` |
| FUNC-035 | `P2` | `VERIFIED (reproduced)` | Android | With a cookies file imported, a sign-in error gives the wrong advice for other sites |
| FUNC-036 | `P2` | `VERIFIED (reproduced)` | Android | Playlists with more than 200 videos are cut without a word |
| FUNC-037 | `P3` | `VERIFIED (reproduced)` | Desktop | A loaded range of a playlist is numbered from 1 |
| FUNC-038 | `P3` | `VERIFIED (reproduced)` | Desktop | The remove button in the batch list does nothing for links that share a line |
| FUNC-039 | `P3` | `VERIFIED (reproduced)` | Desktop | The file name shown on the link tab ignores the global file name pattern |
| FUNC-040 | `P3` | `VERIFIED (reproduced)` | Desktop | The same link is cleaned differently in the window and in the background process |
| FUNC-041 | `P3` | `VERIFIED (reproduced)` | Desktop | Batch paste drops or damages some valid links without saying so |
| FUNC-042 | `P3` | `VERIFIED (reproduced)` | Desktop | "Cancel all" leaves a scheduled automatic retry behind, which starts at the next launch |
| FUNC-043 | `P3` | `VERIFIED (reproduced)` | Desktop | "Set location" on a row that is just starting changes the label, not the download |
| FUNC-044 | `P3` | `VERIFIED (reproduced)` | Desktop | Retrying an old failed row skips the "already in the queue" rule |
| FUNC-045 | `P3` | `VERIFIED (reproduced)` | Both | A country block set by a rights holder, a private video and an upcoming premiere are not recognised |
| FUNC-046 | `P3` | `VERIFIED (reproduced)` | Desktop | Turning Explore cookies off does not wake rows that wait for the signed-in allowance |
| FUNC-047 | `P3` | `VERIFIED (reproduced)` | Desktop | "Sign out of Explore" leaves other tabs on their signed-in pages |
| FUNC-048 | `P3` | `VERIFIED (reproduced)` | Desktop | Background tabs in Explore: blank after a proxy correction, and a wrong ad-block count |
| FUNC-049 | `P3` | `VERIFIED (reproduced)` | Desktop | "Embed chapters" does nothing for audio-only profiles, and editing the built-in one turns chapters off |
| FUNC-050 | `P3` | `VERIFIED (reproduced)` | Desktop | Two small faults on the Settings screen: the minus button and the search |
| FUNC-051 | `P3` | `VERIFIED` | Windows, Linux | Three small tray faults: "Open" hides the window, the old language stays, and a click on the message does nothing |
| FUNC-052 | `P3` | `VERIFIED (reproduced)` | Desktop | Profile list: wrong pin display, and the "keep one profile" rule can be bypassed |
| FUNC-053 | `P3` | `VERIFIED (reproduced)`; duration `LIKELY` | Desktop | On a network that silently drops traffic, every start waits about a minute although the tools are installed |
| FUNC-054 | `P3` | `VERIFIED` | Desktop | A setup that fails without details opens the app as if it were ready |
| FUNC-055 | `P3` | `VERIFIED (reproduced)` | Android | "Best (AV1/VP9)" delivers H.264 up to 1080p |
| FUNC-056 | `P3` | `VERIFIED`; visible effect `LIKELY` | Android | "Open File" does not tell Android what kind of file it is |
| FUNC-057 | `P3` | `VERIFIED (reproduced)` | Android | "Resume" on a waiting row does nothing |
| FUNC-058 | `P3` | `VERIFIED` | Android | Shared links are not queued as promised, and an unanswered one is replaced by the next |
| FUNC-059 | `P3` | `VERIFIED` | Android | The number of found links in Explore can belong to another tab |
| FUNC-060 | `P3` | `VERIFIED (reproduced)` | Android | Search words with a dot open a broken address |
| FUNC-061 | `P3` | `VERIFIED` | Android | Further small defects |

---

## 2. Prior-Audit Functional Defects Cross-Reference (`SEC` / `ARCH` / `MOD`)

These defects were found by AUD-001, AUD-002 and AUD-004 and change what a user sees or gets. They are not repeated as `FUNC` findings. The last column says what this audit adds.

| Workflow | Earlier ID | What goes wrong for the user | Platform | Relation to this audit |
| --- | --- | --- | --- | --- |
| Link intake, collections | ARCH-002 | A YouTube channel link counts as one video on Android; the engine reads the whole channel before the first download starts | Android | Different from FUNC-007, which is about channels without a Videos tab on desktop |
| Link check, wizard | ARCH-009 | A late link check pulls the user back into the wizard; `openHomeTab`, `openCookiesSettings` and `reloadPlaylistWithScope` do not raise the run counter | Desktop | FUNC-005 and FUNC-006 concern what a wanted retry does, not a late answer |
| Queue saving | ARCH-001 | Pausing a download that waits for its retry stops all queue saving | Desktop | FUNC-001 and FUNC-013 concern the partial file, not the saved list; fix them together |
| Queue restore | ARCH-003 | Android keeps only the oldest 150 rows | Android | Not repeated |
| Queue commands | ARCH-011 | Refused queue commands give no message; the Retry button on the wizard's error screen does nothing after a failed submission | Desktop | FUNC-006 is another Retry path with a different cause. FUNC-010 concerns the Retry buttons in Downloads, which send a command that cannot work |
| Recovery decisions | ARCH-017 | Retry rules live in several places and can disagree | Desktop | Background for the queue findings |
| Races | ARCH-019 | Four narrow races between queue, tools and windows | Desktop | FUNC-014 needs no race: one token page that never finishes is enough |
| Settings storage | ARCH-005 | One invalid value resets all 68 common settings | Desktop | Not repeated |
| Settings writes | ARCH-010 | Six writes go around the ordered path, and an old download folder can come back | Desktop | Not repeated |
| Settings state | ARCH-020 | Window and main process can disagree about settings | Desktop | Not repeated |
| Startup | ARCH-004 | A startup error leaves an invisible app that blocks the next launch | Desktop | Not repeated |
| Drawing errors | ARCH-008 | One drawing error blanks the whole window | Desktop | Not repeated |
| Tool setup | ARCH-018 | Two copies of "the tools are ready" can disagree | Desktop | FUNC-014 is a separate way in which preparation blocks link checks |
| Android bridge | ARCH-007 | Fallbacks and failures are reported as plain success | Android | FUNC-034 is about subtitles that are never asked for; FUNC-061 lists more facts that are dropped on the way |
| Android bridge | ARCH-024 | Error codes are loose text; several small defects | Android | Not repeated |
| Android stored data | ARCH-015 | No version and little validation of stored state | Android | Not repeated |
| Android queue storage | MOD-007 | Queue and settings live in storage that Android may clear | Android | Not repeated |
| Cookies on downloads | SEC-006 | A download from one site gives yt-dlp the sign-ins of every other site | Desktop | FUNC-017 is the opposite effect: the right sign-in is not used. FUNC-015 concerns the user's own file |
| Proxy | SEC-007 | Thumbnails ignore the proxy setting | Desktop | Not repeated |
| Proxy | MOD-016 | The tool download client ignores the system and app proxy | Desktop | Not repeated |
| Diagnostics | SEC-008 | The public IP address stays in "Save diagnostics" | Desktop | Not repeated |
| Clearing data | SEC-010 | Two "clear" actions leave the data behind | Android | Not repeated |
| Outside links | SEC-027 | A link from another app can start a request without a tap | Android | Not repeated |
| Updates | SEC-002, SEC-003, SEC-011 | Security of the update paths | Both | Only the visible update flow was checked here |
| Own tool path | SEC-005 | The window can set which program is started as yt-dlp or FFmpeg | Desktop | FUNC-027 is the missing way back; design both together |
| Android plan | ARCH-025 | Pauses per site, sign-in marks and the search for existing files are in the plan but missing | Android | FUNC-029 is one more missing part, with a direct effect on users |
| Old devices | MOD-003 | No usable minimum WebView version is declared | Android | Not repeated |
| Permissions, save folder | MOD-013 | The notification answer is not awaited; opening the save folder can wrongly fail | Android | Not repeated |
| Engine options | MOD-014 | Unknown and ageing yt-dlp options | Android | Not repeated |
| Long downloads | MOD-019 | The service type is limited to six hours | Android | FUNC-028 is what happens to the queue after the limit |
| Muxing | MOD-020 | The platform muxer blocks AV1 in MP4 before Android 14 | Android | FUNC-030 concerns the choice of tracks, before the muxer is used |

---

## 3. End-to-End Workflow Verification Matrix (Desktop & Android)

**Code** says how far the path was followed: *full* (input to result), *part* (some files not read, named in section 8.2). **Run** says whether parts were run in a script: *yes*, *part*, *no*. **Live app** is `NOT VERIFIED` for every row, because the apps were not started and no site was contacted; the column names what a live test would add.

### 3.1 Desktop

| Area | Workflow | Code | Run | Result | Live app: `NOT VERIFIED` |
|---|---|---|---|---|---|
| 1 | Paste one link: cleaning, normalising, link kind | full | yes | Works; FUNC-040 | Window timing in the first 1.2 seconds |
| 1 | Paste a batch: finding links, duplicates, remove button | full | yes | Works; FUNC-038, FUNC-041 | – |
| 1 | Link that names a video and a list | full | yes | Asks as ADR 0020 says; an empty `list=` asks too (section 6) | – |
| 1 | Channels, handles and tabs | full | yes | FUNC-007 | Real Shorts-only and Topic channels |
| 1 | Playlist picker, range, reload | full | yes | FUNC-037; ARCH-009 | Very long lists |
| 1 | Hotkey, clipboard watcher, `creelbox://` links | full | part | Works; FUNC-040, FUNC-041 | System shortcut, focus |
| 2 | Link check, limited answers, retry | full | yes | FUNC-005, FUNC-006 | Real rate limits |
| 2 | Automatic format pick and manual pick | full | yes | Agrees with yt-dlp (section 5) | – |
| 2 | Subtitles: languages, automatic captions, format, embed | full | yes | Agrees with yt-dlp (section 5) | Playback of embedded files |
| 2 | File name and folder preview | full | yes | FUNC-039, FUNC-008, FUNC-009 | Windows long-path setting |
| 3 | Add to queue, duplicates, limits, order | full | yes | FUNC-044, FUNC-012 | – |
| 3 | Pause and resume in one session | full | yes | FUNC-001 | Large files on real servers |
| 3 | Pause, quit, restart, resume | full | part | Works; FUNC-013, ARCH-001 | Real quit during a download |
| 3 | Cancel, remove, clear | full | yes | FUNC-013, FUNC-042 | – |
| 3 | Manual and automatic retry | full | yes | FUNC-001, FUNC-010, FUNC-042 | – |
| 3 | Set location on waiting rows | full | yes | FUNC-043 | – |
| 3 | Quit while downloads run (`quitGate.ts`) | full | no | Asks, saves the queue, then stops; no fault found | Whether yt-dlp and FFmpeg always end |
| 4 | Space and write checks before the download | full | yes | FUNC-001 (space check on retry) | Network and USB drives |
| 4 | Media download, joining, fresh link check when the stored one is stale | full | yes | FUNC-003, FUNC-011 | Real network faults |
| 4 | Remove sound | full | yes | FUNC-004 | – |
| 4 | Subtitle files, embedding, clean-up of captions | part | no | No fault found | Playback |
| 4 | Folder scan and playlist file (`playlist:scanFolder`) | full | no | No fault found; limits in section 6 | Large folders |
| 4 | Error kinds and messages | full | yes | FUNC-045; the other kinds are covered by tests | Current wording of sites |
| 5 | Explore: address bar, search, tabs, zoom, mute | part | part | FUNC-048 | Real pages, overlays, scaling |
| 5 | Explore: found links, link menu, download from page | full | no | No fault found | Real pages |
| 5 | Sign in, sign out, "use again" | part | part | FUNC-018, FUNC-047 | Real accounts |
| 5 | Cookies: off, browser, Explore | full | part | FUNC-017; SEC-006 | Reading real browsers' cookies |
| 5 | Cookies: file | full | yes | FUNC-015, FUNC-016 | – |
| 5 | YouTube token page | full | yes | FUNC-014; ARCH-019 | How often the page stalls |
| 5 | Rate-limit pause and "Try now" | full | no | No fault found | Real limits |
| 5 | Pacing of signed-in requests | full | yes | FUNC-019, FUNC-046 | – |
| 6 | Create, edit, hide, delete, sort profiles | full | yes | FUNC-026, FUNC-049, FUNC-025, FUNC-052 | – |
| 6 | Pin profiles | full | yes | FUNC-020, FUNC-052 | – |
| 6 | Change and save settings, search | full | yes | FUNC-021, FUNC-024, FUNC-050; ARCH-005, ARCH-010 | – |
| 6 | Theme, zoom, language | full | part | FUNC-051 (language of the tray) | Layout in all languages |
| 6 | Close, tray, second start | full | no | FUNC-023, FUNC-051 | Windows 11, GNOME |
| 7 | First start and tool setup | full | part | FUNC-053, FUNC-054 | Real download on slow lines |
| 7 | Repair, Homebrew, WinGet, own tools | full | no | FUNC-027 | Real installers |
| 7 | Check for updates | full | yes | FUNC-022 | Order of messages in a real build |
| 7 | Install an update, failure, restart | full | no | No new fault; SEC-002, SEC-003, SEC-011 | A real update |

### 3.2 Android

| Area | Workflow | Code | Run | Result | Live app: `NOT VERIFIED` |
|---|---|---|---|---|---|
| 8 | First start, permissions, folder choice | full | no | MOD-013, ARCH-007; FUNC-058 (text) | System dialogs |
| 8 | Paste one or several links, Quick Pull | full | part | FUNC-033 | – |
| 8 | Interactive sheet: quality, sound only, subtitles | full | yes | FUNC-032, FUNC-034, FUNC-055 | – |
| 8 | Playlists and channels | full | yes | FUNC-036; ARCH-002 | Long lists on a phone |
| 8 | Share from another app | full | part | FUNC-058; SEC-027 | Share menu, "Recents" |
| 8 | Track choice and joining (muxer) | full | yes | FUNC-030, FUNC-055; MOD-020 | Playback, rotation of the picture |
| 8 | Saving to a chosen folder or to Downloads | full | no | FUNC-029, FUNC-061; ARCH-007 | SD cards, Android 8 and 9 |
| 8 | Queue: pause, resume, cancel, priority, undo | full | yes | FUNC-057, FUNC-061; ARCH-003 | – |
| 8 | Losing and regaining the network, Wi-Fi only | full | yes | FUNC-002 | Real network changes |
| 8 | App ended by Android, results caught up | full | part | Works; ARCH-015 | Real low-memory ends |
| 8 | Six-hour limit | full | yes | FUNC-028; MOD-019 | The real limit |
| 8 | Explore: browsing, found links, sign-in | full | part | FUNC-059, FUNC-060; SEC-010, ARCH-024 | Real pages |
| 8 | Error advice, cookies file | full | yes | FUNC-035, FUNC-061 | – |
| 8 | Open the file or folder | full | no | FUNC-056; MOD-013 | App chooser |
| 8 | Back button, theme, notifications | full | no | FUNC-031, FUNC-061 | Back gesture |
| 8 | Update of yt-dlp with a way back | full | no | No fault found | A real update |
| 8 | Update of the app | full | no | ARCH-024, SEC-011 | A real update |

### 3.3 What Android does not offer

These are differences, not new findings:

- **Not offered and not promised:** SponsorBlock, embedded chapters, thumbnails or subtitles, a list of the real formats, file name patterns, part of a video, a speed limit, a proxy, automatic retries and languages other than English. One download runs at a time.
- **Listed in `dev-docs/android-plan.md` but missing:** pauses per site after a rate limit, marks for sign-ins that do not work, and the search for files that already exist. ARCH-025 and section 6.3 of `02-architecture-audit.md` already record them. The free-space check is also in the plan and missing; it has a direct effect on users and is FUNC-029.

---

## 4. Detailed Functional Findings (`FUNC-001` through `FUNC-061`, ordered by severity)

Each finding has the same ten fields. Paths are relative to the repository. Named tests exist unless the text says "new" or "add".

### FUNC-001. A resume or retry that fails early deletes everything already downloaded

1. **Finding / Problem.** A paused or failed download keeps its partial file so that it can continue. If the next attempt fails before new data arrives, the app deletes that file. The user then starts again from zero.
2. **Evidence.** `VERIFIED (reproduced)` on four routes.
   - `src/main/services/DownloadService.ts:221` — `mediaDownloadStarted: false,` (every resume forgets earlier progress; the same on a new start, line 169)
   - `src/main/services/download/QueueResumeLifecycle.ts:52` — `if (!hasMediaTransferStarted(active)) return undefined`
   - `src/main/services/download/QueueResumeLifecycle.ts:65` — `return cleanupTempDirByPath(tempDir, active.job.outputDir)`
   - `src/main/services/YtDlp.ts:664` — `if (admission.kind === 'wait') return heldByCooldown()`
   - `src/main/utils/diskSpace.ts:34` — `const requiredBytes = expectedBytes !== undefined ? Math.max(expectedBytes * marginFactor, minFreeBytes) : minFreeBytes`
   - Reproduction with the real `DownloadService` and `QueueService` and a scripted yt-dlp:

     | Route | What happens | Partial file afterwards |
     | --- | --- | --- |
     | a. The connection drops, then Retry while still offline | First failure keeps it, the retry fails with `network` | Deleted |
     | b. Resume on one row while its site is in the rate-limit pause | Fails with `rateLimit`; yt-dlp is never started | Deleted |
     | c. Disk full, then Retry | The space check fails; yt-dlp is never started | Deleted |
     | d. The tools cannot be prepared at the start | Fails with `unknownStartupFailure` | Deleted |
3. **Affected component / workflow / platform.** Resume, Retry and automatic retry. Desktop.
4. **Reproduction path / trigger conditions.** Start a large download, unplug the network until it fails, press Retry while still offline, then reconnect and press Retry again.
5. **Technical explanation.** The app decides whether to keep the folder from what this attempt has seen. yt-dlp prints `Destination:` only after data arrives; on a resume it first prints `Resuming download at byte N`, which the parser does not use. So a second failure looks like a download that never began, and the clean-up registered for the attempt removes the folder. Route c has a second cause: the check asks for 1.5 times the full size and ignores what is already on disk. Route b exists because `resume()` does not ask the site pause, while the scheduler does.
6. **User impact.** Gigabytes can be lost on an unstable connection. Automatic retry, meant to save the download, can be what destroys it. ADR 0001 names network, rate-limit and disk-full failures as safe to resume, and `PRODUCT.md` says "Never lose a user's in-flight work."
7. **Severity.** `P1` High.
8. **Recommended fix.** When a job was handed a folder that already holds partial data, keep the folder for every failure kind that ADR 0001 calls resumable, and build the resume record from it. Subtract the bytes already there in the space check. Let `resume()` wait for the site pause like the scheduler.
9. **Alternatives considered and risks.** Reading "Resuming download at byte" fixes only route a. Risk: a damaged partial file could be kept for ever, so other failure kinds must still delete it, and Remove must still clean it (see FUNC-013).
10. **Verification.** Extend the group "retry temp dir ownership" in `tests/unit/download-service-disk-full.test.ts`: a supplied folder survives a network failure without `Destination:`, a held launch and a failed space check. The present case `cleans a supplied retry temp dir when preflight fails before VideoPhase owns it` states the opposite for route c and must change.

---

### FUNC-002. Android: a failed download loses its partial file, and a lost connection can count as a failure

1. **Finding / Problem.** The app promises that downloads go on when the connection returns. But yt-dlp can report the lost connection before Android does. The row then becomes "Failed", and everything downloaded so far is deleted.
2. **Evidence.** `VERIFIED (reproduced)` for the engine and the bridge; the deletion was read in Kotlin; timing on a real phone is `NOT VERIFIED`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:427` — `if (!failed || halt?.keepsPartial != true) stagingDir.deleteRecursively()` (only a pause or stop by the app keeps the data)
   - `apps/android/android/app/src/main/python/creelbox_engine.py:852` — `"retries": 3,`
   - `apps/android/src/bridge/installAndroidBridge.ts:191` — `const checkNetwork = watchNetwork(block => {`
   - The promise: `apps/android/src/ui/DownloadsScreen.tsx:95` — `<span>Downloads will resume automatically when you reconnect.</span>`
   - Engine run against a local server that breaks off after 3 of 50 MB: the engine gave up at once, with a 3,000,000-byte partial file on disk, which Kotlin then deletes.
   - Bridge run: yt-dlp fails before the "offline" event arrives. The row ends as `error`; the waiting rows are held and start again when the network returns, but the failed one does not.
3. **Affected component / workflow / platform.** Download queue. Android.
4. **Reproduction path / trigger conditions.** Start a large download and switch on flight mode, or leave Wi-Fi range.
5. **Technical explanation.** Two events race: yt-dlp's own error and Android's network event. Only the second one stops the run in a way that keeps the data. yt-dlp's three tries follow each other without a pause, so they are used up within a moment. A failure while saving the finished file deletes it too (`apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:390` lies inside the same block).
6. **User impact.** On a phone, changing networks is normal. Each time this happens, a large download starts again from zero, and the user must notice and press Retry. ADR 0001 lists network errors as safe to resume, and `PRODUCT.md` says "Never lose a user's in-flight work."
7. **Severity.** `P1` High.
8. **Recommended fix.** Keep the working folder for the failure kinds that ADR 0001 names. Treat `network` and `chunkTransferFailure` as a hold when the phone is offline or has just lost its connection. Give yt-dlp a growing pause between tries. Clear the folder when the row is removed.
9. **Alternatives considered and risks.** More tries alone only delay the problem. Kept folders use space, so they need a clean-up for rows that no longer exist. Resuming is safe only for the same link, item and tracks; the engine already checks that.
10. **Verification.** `apps/android/tests/queue-runs.test.tsx`: a run that ends with a network error just before the offline event is held and starts again. `DownloadSessionTest.kt`: a network failure keeps the working folder. By hand: flight mode during a 500 MB download.

---

### FUNC-003. With SponsorBlock on, a failed download can be shown as "Done" with no file

1. **Finding / Problem.** When the SponsorBlock server cannot be reached and the download itself also fails, the row is marked as finished. Nothing was saved, and the partial file is deleted.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/main/services/phases/VideoPhase.ts:50` — `return /Unable to communicate with SponsorBlock API/i.test([result.rawError, result.stderr].filter(Boolean).join('\n'))`
   - `src/main/services/phases/VideoPhase.ts:375` — `if (isSkippableSponsorBlockApiFailure(result, req)) {`
   - `src/main/services/phases/VideoPhase.ts:377` — `return {kind: 'continue'}`
   - `src/main/services/phases/VideoPhase.ts:390` — `if (input.sourceItem && active.mediaPath === undefined) {` (the only check for "nothing was saved"; it covers only posts with several items)
   - Real yt-dlp with all sockets blocked and `--sponsorblock-mark sponsor` prints both errors: `ERROR: Preprocessing: Unable to communicate with SponsorBlock API` and then `ERROR: [download] Got error`, exit code 1.
   - `DownloadService` given these two errors and a 5,000-byte partial file: final state `completed`, folder empty. The same two errors with SponsorBlock off: final state `failed`, error `network`.
3. **Affected component / workflow / platform.** Media download with SponsorBlock set to mark or remove. Desktop. SponsorBlock is off by default.
4. **Reproduction path / trigger conditions.** Turn SponsorBlock on, pause a download, go offline, resume. A blocked SponsorBlock address together with a full disk or a refused file gives the same result.
5. **Technical explanation.** yt-dlp reports the SponsorBlock problem but still downloads. If that is the only problem, the file is there and going on is right. The code only searches the error text for the SponsorBlock line. It does not look for a second error and does not check that a file exists. Line 288 also uses the same test to skip the fresh link check that could have saved the download.
6. **User impact.** The user believes the video was saved. If finished rows are removed automatically, the row disappears too.
7. **Severity.** `P1` High.
8. **Recommended fix.** Go on only when a final media file is known and exists. Otherwise ignore the SponsorBlock line and classify the remaining error. Better still, apply the "nothing was saved" check to every media job.
9. **Alternatives considered and risks.** One retry without SponsorBlock would be friendlier, but adds a launch to a site that may be limiting requests. Risk: the check must accept a file that was already there before (see FUNC-011).
10. **Verification.** `tests/unit/video-phase.test.ts`: a SponsorBlock error plus a network error and no media path ends as a failure of kind `network`. The present case `SponsorBlock API failure → continues without failing the downloaded media` never supplies a file; give it one.

---

### FUNC-004. A "video without sound" download removes the sound from a file the user already has

1. **Finding / Problem.** A profile without sound removes the audio after the download. If the folder already holds the same video with sound under the same name, yt-dlp downloads nothing, and the app then removes the sound from the old file.
2. **Evidence.** `VERIFIED (reproduced)` with the repository's own FFmpeg on a real MP4.
   - `src/main/services/download/progressParser.ts:175` — `if (!isSubtitleFile(event.path)) QueueResumeLifecycle.rememberMediaComponent(active, event.path)` (a file that was "already downloaded" becomes this job's file)
   - `src/main/services/phases/index.ts:38` — `return job.kind === 'ranged-format' && job.intent.kind === 'video-only'`
   - `src/main/services/phases/DropAudioPhase.ts:22` — `const result = await dropAudioStreams({ffmpegPath, videoPath: active.mediaPath, onSpawn: trackFfmpegProcess(ctx, active), jobId: job.id})`
   - `src/main/services/audioStrip.ts:68` — `await rename(copyPath, videoPath)`
   - The file's own comment promises the opposite: `src/main/services/audioStrip.ts:6` — `// move is a rename, and never over a file the user already has.`
   - Streams before: video and audio. The row ends as `completed`. Streams after: video only.
3. **Affected component / workflow / platform.** Profiles and jobs of the kind "video only". Desktop.
4. **Reproduction path / trigger conditions.** Download a video normally as MP4. Download the same link into the same folder with a video-only profile that also gives MP4. The default name `{title} [{id}]` is the same for both.
5. **Technical explanation.** No phase after the download knows whether this job made the file or found it.
6. **User impact.** The original with sound is gone without a warning, and the row says Done. If the site has removed the video, it cannot be fetched again.
7. **Severity.** `P1` High. The case is narrow, but it damages a finished file for good.
8. **Recommended fix.** Record on the job that the file was already there (`VideoPhase` knows it as `alreadyDownloaded`) and skip every phase that changes a file in place. Tell the user, as in FUNC-011.
9. **Alternatives considered and risks.** Another file name for jobs without sound also avoids the clash, but changes how playlist folders are matched. Risk: after a pause during the removal, the job's own file also counts as "already downloaded", so the mark must tell the two cases apart.
10. **Verification.** `tests/unit/drop-audio-phase.test.ts`: a job whose media file was already present never calls `dropAudioStreams`; a resumed job whose own file is present still does.

---

### FUNC-005. Retry after a limited link check keeps the poor automatic pick, or saves the video without sound

1. **Finding / Problem.** When YouTube limits the first link check, the Format screen shows only what the limited check returned and offers Retry. The retry can succeed with the full list, but the wizard then treats its own earlier automatic pick as if the user had chosen it. The user stays on 360p, or gets a video stream with no audio track selected.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/renderer/src/store/wizard/probeResultProjection.ts:122` — `// cookies) keeps the user's edits; only a pick the new probe no longer offers`
   - `src/renderer/src/store/wizard/probeResultProjection.ts:172` — `const video = mediaKind === 'video' ? (offered(kept.videoFormatId) ?? videos[0]) : undefined`
   - `src/renderer/src/store/wizard/probeResultProjection.ts:178` — `const audioSelection: AudioSelection = video && !video.isVideoOnly ? {kind: 'none'} : stale ? replacementAudio : kept.audioSelection`
   - Reproduction with the real store and a stubbed link check (profile "Balanced", up to 720p; the first check returns only the combined 360p format `18`, marked limited; the retry returns the full list):

     | Second check | After Retry | A fresh start with the same list |
     | --- | --- | --- |
     | Full list, `18` still offered | video `18` (360p), no separate audio | video `136` (720p) + audio `251` |
     | Full list without `18` | video `137` (1080p), **audio none** | video `136` (720p) + audio `251` |
3. **Affected component / workflow / platform.** Interactive Download, Format screen, Retry in the "YouTube is limiting" and rate-limit notices, and "turn on cookies and retry". Desktop.
4. **Reproduction path / trigger conditions.** YouTube answers the first check with a limited list (bot check or rate limit), the user changes nothing and presses Retry, and the second check returns the normal list.
5. **Technical explanation.** `keptSelection` receives the whole current snapshot and has no notion of "the user changed this". An untouched automatic pick is carried over when it is still offered. When it is gone, the replacement is `videos[0]`, the first row in the list, not the profile's pick, so the profile's 720p limit is ignored. Because the old pick contained its own sound, the saved audio choice is `none`; `none` is never "stale", so a video-only replacement is left without audio. The store already holds what is needed to tell the cases apart: `wizardProfileBaseline` records what the profile picked.
6. **User impact.** The recovery path that promises better quality keeps the bad quality, or produces a silent video. The user sees the pick on screen, but has just been told that Retry fixes it.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** In `keptSelection`, compare each kept value with `wizardProfileBaseline`. If the value equals the baseline, take the profile's pick from the new check. If the user changed it and it is gone, fall back to the profile's pick, as the comment on line 122 already promises, and pair a video-only stream with the profile's audio.
9. **Alternatives considered and risks.** Dropping all edits on every retry is simpler, but breaks the tested promise that a retry keeps edits. Risk of the fix: a user who deliberately picked the same format as the profile would see it change after a retry; that is the lesser harm, and only happens when a better match exists.
10. **Verification.** Extend `tests/renderer/wizard-retry-keeps-edits.test.tsx` with two cases: a limited first check with only format `18` and no user edit, then a retry with the full list, once with and once without `18`. Expect the same video and audio as a fresh start in both cases, and keep the existing cases green.

---

### FUNC-006. Retry after a batch of playlists fails joins the pasted links into one broken address

1. **Finding / Problem.** If every playlist in a pasted batch fails to load (for example, the network is down), the error screen offers Retry. Retry does not run the batch again. It removes the line breaks from the pasted text and checks one long address made of all links glued together.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/renderer/src/store/wizard/probeOrchestrator.ts:404` — `set({...projectProbeFailure(expansion.error ?? {kind: 'other', code: 'unknown', message: 'Could not read that playlist'}), bulkMetadataStatus: 'done'})`
   - `src/renderer/src/store/wizard/probeOrchestrator.ts:216` — `const cleaned = rewriteYouTubeChannelRoot(cleanUrl(get().wizardUrl.trim()))`
   - `src/shared/cleanUrl.ts:58` — `const collapsed = url.replace(WHITESPACE_RE, '')`
   - `src/renderer/src/store/wizard/probeOrchestrator.ts:709` — `if (get().wizardMode === 'bulk') return`
   - Reproduction: two playlist links, both checks fail, then `retry()`. The next check asked for `https://www.youtube.com/playlist?list=PLaaaaaaaaaaaaaaaahttps://www.youtube.com/playlist?list=PLbbbbbbbbbbbbbbbb`.
3. **Affected component / workflow / platform.** Batch paste with playlist or channel links, Interactive path, error screen. Desktop.
4. **Reproduction path / trigger conditions.** Paste two or more links that are all playlists, channels or searches, choose Interactive Download, and have every one of them fail (offline, rate limit, private lists). Press Retry.
5. **Technical explanation.** `startBulkUrls` keeps the links only in its own closure. The failure state it writes is the single-link one (`wizardErrorOrigin: 'formats'`), so `retry()` treats `wizardUrl` as one link. `cleanUrl` removes all whitespace on purpose, to repair links broken over lines. The two other retry buttons on that screen (bot check, cookies) call `retryFormatProbe`, which returns silently in batch mode, so they do nothing. If `wizardUrl` is empty, `retry()` first sets `formatsLoading: true` and then returns early, which leaves the loading screen up; that last case follows from the code and was not reproduced.
6. **User impact.** After a short network failure, Retry always fails with a confusing message, and "Start over" clears the pasted links. The user must collect the links again.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Keep the batch's links in the store (for example `bulkSourceUrls`) and make `retry()` and `retryFormatProbe()` call `startBulkUrls` with them when `wizardMode` is `bulk`.
9. **Alternatives considered and risks.** Sending the user back to the link tab with the text kept would also work and is smaller, but costs an extra step. Risk: a retry must not reuse a batch the user has since replaced; clearing the stored links in `reset` and in a new submission covers that.
10. **Verification.** New case in `tests/renderer/probe-orchestrator.test.tsx`: start a batch of two playlist links with a failing link check, call `retry()`, and expect one check per playlist link with the original addresses. Repeat for `retryFormatProbe()`.

---

### FUNC-007. Channels without a Videos tab cannot be loaded

1. **Finding / Problem.** The app adds `/videos` to every plain YouTube channel link. For a channel that has only Shorts, only live streams, or is an automatic "Topic" channel, yt-dlp then stops with an error. The same link without the addition works in yt-dlp.
2. **Evidence.** `VERIFIED (reproduced offline)` for yt-dlp's behaviour with the added tab; which real channels are affected is `NOT VERIFIED` because no network calls were made.
   - `src/shared/intake/urlIntake.ts:24` — ``u.pathname = `${u.pathname.replace(/\/$/, '')}/videos` ``
   - `src/renderer/src/store/wizard/probeOrchestrator.ts:216` — `const cleaned = rewriteYouTubeChannelRoot(cleanUrl(get().wizardUrl.trim()))`
   - Reproduction with the project's pinned yt-dlp 2026.08.19 and a stubbed channel page that has a Home and a Shorts tab:

     ```text
     https://www.youtube.com/@x        -> OK playlist entries 1
     https://www.youtube.com/@x/videos -> ERROR [youtube:tab] @x: This channel does not have a videos tab
     ```
3. **Affected component / workflow / platform.** Channel links in Quick Download, Interactive Download, the hotkey and the local control interface. Desktop.
4. **Reproduction path / trigger conditions.** Paste the plain address of a channel that has no Videos tab (`/@name`, `/channel/UC…`, `/c/…`, `/user/…`).
5. **Technical explanation.** yt-dlp itself opens the Videos tab for a plain channel link, but remembers that the user named no tab. It then falls back to the live and Shorts tabs, and for Topic channels to the uploads playlist. When the address already ends in `/videos`, yt-dlp treats the tab as requested and raises an error instead. The rewrite was added so that a channel returns videos rather than its Home page; current yt-dlp does that without help.
6. **User impact.** Shorts-only creators, streamers and music Topic channels look unsupported. The message names a tab the user never asked for.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Stop rewriting plain channel links and let yt-dlp choose. If the product wants only the Videos tab by default (without Shorts and live streams), keep the rewrite but retry once with the original link when yt-dlp answers "does not have a videos tab".
9. **Alternatives considered and risks.** Removing the rewrite changes what a normal channel returns: yt-dlp then lists videos, live streams and Shorts together. That may surprise users and make lists longer, so the retry variant is the safer first step.
10. **Verification.** Unit test on the link check: a stubbed "This channel does not have a videos tab" answer leads to exactly one second check with the plain channel address. Keep `tests/unit/rewrite-yt-channel-root.test.ts` green, or update it if the rewrite is removed. Confirm by hand with one Shorts-only and one Topic channel.

---

### FUNC-008. Batch links whose title is not loaded yet are saved under their web address

1. **Finding / Problem.** In the batch list, links show a temporary label until their title arrives. The user can continue and add them to the queue before that, or after a title check failed. The temporary label then becomes the file name for good, for example `vimeo.com_111 [id].mp4`.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/renderer/src/store/wizard/probeResultProjection.ts:279` — ``title: seed?.title ?? deriveUrlIntentLabel(url) ?? `Bulk URL ${number}`,``
   - `src/renderer/src/store/wizard/probeResultProjection.ts:273` — `// ever a placeholder: hydration must replace it before the row can be`
   - `src/renderer/src/store/wizard/probeResultProjection.ts:290` — `...placeholderTitleFlag(seed?.titleIsPlaceholder)`
   - `src/renderer/src/store/queueSlice.ts:54` — `get().cancelBulkMetadata('queue-submit')`
   - Reproduction with the real store (one title check failed, one still running, one done; then Continue and submit):

     | Link | Queue title | File name template of the job |
     | --- | --- | --- |
     | `https://vimeo.com/111` (failed) | `vimeo.com/111` | `vimeo.com_111 [{id}]` |
     | `https://www.youtube.com/watch?v=dQw4w9WgXcQ` (running) | `YouTube dQw4w9WgXcQ` | `YouTube dQw4w9WgXcQ [dQw4w9WgXcQ]` |
     | `https://vimeo.com/333` (done) | `Real name` | `Real name [333]` |
3. **Affected component / workflow / platform.** Batch paste, Interactive path, file naming and the Downloads list. Desktop.
4. **Reproduction path / trigger conditions.** Paste several single links, choose Interactive Download, and continue before all titles have loaded, or while one title check fails (timeout, rate limit).
5. **Technical explanation.** The project already has a flag for made-up titles, `titleIsPlaceholder`. With the flag, the name stays open until yt-dlp knows the title, and the queue fills in the row's title later. `projectBulkStart` sets the flag only when a playlist check supplied it, never for its own made-up label. The comment above the line says a real title must arrive first, but nothing enforces it: `confirmPlaylistSelection` checks only that something is selected, and adding to the queue cancels the title checks that are still running.
6. **User impact.** Files get names that say nothing about their content, on exactly the slow or limited connections where users are likely to continue early. The queue row keeps the label too.
7. **Severity.** `P2` Medium. The media is correct, but renaming a large batch by hand is real work.
8. **Recommended fix.** Set `titleIsPlaceholder` on every row that has no seed. The existing late naming and title fill-in then handle both cases, and a finished check already clears the flag.
9. **Alternatives considered and risks.** Blocking Continue until all titles are loaded would work, but one slow site would hold the whole batch. Risk: with the flag set, templates that start with the title are named by yt-dlp at download time; this path is in use for untitled playlist rows. Fix FUNC-009 together with this one, because flagged rows on Windows would otherwise run into it.
10. **Verification.** Renderer test: start a batch with one failed and one unfinished title check, submit, and expect `{title}` still open in both job templates and `titleIsPlaceholder` set on both queue items. Then resolve one check first and expect its real title.

---

### FUNC-009. On Windows, list items without a title lose the user's file name pattern and show a false "folder too deep" warning

1. **Finding / Problem.** Some sites list videos without titles. For such a row the app reserves space for the unknown title and for unknown temporary file names. On Windows the two reserves use up almost the whole 260-character path, so even a normal Downloads folder is reported as too deep. The user's own pattern, including the list number, is replaced by the default one.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/shared/nameBudget.ts:74` — `const UNKNOWN_FORMAT: InFlightFormat = {formatId: 'f'.repeat(64), ext: 'unknown_video'}`
   - `src/shared/filenameTemplate.ts:33` — `const LATE_TOKEN_CAP = {title: 40, uploader: 20, categories: 20, artist: 20, album: 20, track: 26, playlist_title: 20} as const satisfies Partial<Record<FilenameToken, number>>`
   - `src/shared/nameBudget.ts:216` — `return measure(joinPath(outputDir, name), limits.pathUnit) + inFlight.path <= limits.pathMax`
   - `src/shared/outputTemplates.ts:96` — `const fallback = bindFilenameTemplate(DEFAULT_FILENAME_TEMPLATE, meta, ctx, suffix)`
   - `src/shared/i18n/locales/en.json:301` — `"filenameFolderTooDeep": "This folder is too deep for your system. The download may still fail — pick a shorter folder.",`
   - Reproduction with `bindJobFilename`, pattern `{playlist_index} - {title}`, one untitled row:

     ```text
     win32   C:\V                           "001 - {title}"    no message
     win32   C:\Users\Firstname\Downloads   "{title} [{id}]"   budgetFailed path-too-deep
     darwin  /Users/Firstname/Downloads     "001 - {title}"    no message
     linux   /Users/Firstname/Downloads     "001 - {title}"    no message
     ```
3. **Affected component / workflow / platform.** File naming for list items queued without a title: Quick Download, the hotkey, and Interactive Download when a title check failed. Desktop, Windows only.
4. **Reproduction path / trigger conditions.** Windows, any ordinary download folder, a custom file name pattern, and a list from a site whose listing has no titles.
5. **Technical explanation.** The unknown title reserves 40 characters times three, because the reserve is counted for the worst case of illegal characters that grow from one to three bytes. The unknown format reserves about 101 characters, and the temporary folder 24. Together that is about 245 of 260. The byte growth does not apply on Windows: its limit counts UTF-16 units, where each replaced character still counts as one.
6. **User impact.** Lists lose their numbering, so the order of an album or course is gone, and the warning sends the user to look for a problem with a folder that is fine. With the default pattern only the false warning appears.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Compute the reserve for open tokens in the platform's own unit, as the rest of the budget already does. On Windows and macOS that is 40 units for the title instead of 120. When the budget still fails, shorten the reserve of the open title before giving up the user's pattern.
9. **Alternatives considered and risks.** Shrinking the format reserve is risky: the comment above it documents a real 63-character format id. Risk of the fix: a title made of characters outside the basic plane takes two units each; the 40-character cap would need to be stated in units for the platform.
10. **Verification.** Cases in `tests/unit/filename-template.test.ts`: for `win32`, `darwin` and `linux`, an untitled row in a 28-character folder with unknown formats keeps `{playlist_index} - {title}` and reports no failure. Keep the length checks in `tests/unit/name-budget.test.ts` green.

---

### FUNC-010. "Retry Failed" and both Retry buttons in the details panel do nothing for links that failed while being checked

1. **Finding / Problem.** A link added with Quick Download or Bulk URLs is checked before it downloads. If that check fails, the row shows as failed. The most visible Retry buttons send a command that the queue refuses for such rows, and nothing happens.
2. **Evidence.** `VERIFIED (reproduced)` for the refusal; the buttons were read in code.
   - `src/renderer/src/components/queue/QueueTopActions.tsx:25` — `const failedIds = useAppStore(useShallow(state => state.queue.flatMap(item => (item.status === QUEUE_STATUS.error ? [item.id] : []))))`
   - `src/renderer/src/components/queue/QueueTopActions.tsx:46` — `for (const id of failedIds) void retryQueueItem(id)`
   - `src/renderer/src/components/queue/QueueInspector.tsx:101` — `onClick={() => void retryQueueItem(item.id)}` (the same on line 165)
   - `src/main/services/QueueService.ts:456` — `return fail(createAppError('validation', 'cannot retry a probe-stage item — the link must be submitted again'))`
   - The right command exists: `src/renderer/src/components/queue/QueueAttentionRow.tsx:70` — `onRetry={() => void retryQuickDownloadRow(item.id)}`
3. **Affected component / workflow / platform.** Downloads tab: top bar and details panel. Desktop.
4. **Reproduction path / trigger conditions.** Go offline, add five links with Quick Download, go online, press "Retry Failed (5)".
5. **Technical explanation.** Rows whose link was never checked have no download to repeat. They need the "check again" command. Only the button inside the row makes that distinction, through `isProbeErrorRow`.
6. **User impact.** After a short network failure, the obvious way to recover looks broken. Showing the refusal, as ARCH-011 proposes, would not help here, because the wrong command is sent.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** One store action `retryRow(item)` that picks the command with `isProbeErrorRow`, used in all three places.
9. **Alternatives considered and risks.** Leaving such rows out of the count is weaker. Risk: many checks at once must still go through the existing check slots.
10. **Verification.** `tests/renderer/queue-top-actions.test.tsx` and `tests/renderer/queue-inspector.test.tsx`: with a failed row whose job is `unresolved`, the button calls the "check again" command.

---

### FUNC-011. Downloading the same video again in another quality says "Done" but downloads nothing

1. **Finding / Problem.** The default file name has no quality in it. If a file with that name and extension is already there, yt-dlp keeps it and stops. The app reports success with the new quality in the row.
2. **Evidence.** `VERIFIED (reproduced)` for yt-dlp's answer; the app's path was read in code.
   - `src/shared/filenameTemplate.ts:23` — `export const DEFAULT_FILENAME_TEMPLATE = '{title} [{id}]'`
   - `packages/yt-dlp-bridge/src/workflow.ts:345` — `'--continue',` (the request has no option for existing files)
   - `src/main/services/phases/VideoPhase.ts:251` — `if (ALREADY_DOWNLOADED.test(line)) alreadyDownloaded = true`
   - `src/main/services/phases/VideoPhase.ts:398` — `if (triedWithoutCookies && !run.alreadyDownloaded) retry.record(qualityLimit ? 'still-limited' : 'full-quality')` (the only use of that fact)
   - Real yt-dlp: `Downloading 1 format(s): 22`, then `T.mp4 has already been downloaded`, exit code 0, old file unchanged.
3. **Affected component / workflow / platform.** All media downloads into a folder that already has the file. Desktop.
4. **Reproduction path / trigger conditions.** Download a video as 360p MP4, then the same link as 1080p MP4 into the same folder.
5. **Technical explanation.** yt-dlp only checks whether the name exists. An empty or damaged file with that name should count as finished too; that case follows from the code and was not run.
6. **User impact.** The user keeps the low quality and believes it was replaced.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Carry `alreadyDownloaded` to the finished row and show a notice such as "This file was already there; nothing was downloaded", with a way to save under another name. The table `DONE_NOTICES` in `src/renderer/src/components/queue/useQueueManagerColumns.tsx` already holds notices of this kind.
9. **Alternatives considered and risks.** Overwriting by default would destroy files without asking. Adding the quality to the default name changes how playlist folders are matched. Repeated playlist runs rely on skipping files, so a notice is the safest step.
10. **Verification.** `tests/unit/video-phase-quality-limit.test.ts` already scripts an "already downloaded" run: assert that the job finishes with its own status. Add a renderer case for the notice.

---

### FUNC-012. Four downloads paused one by one stop the whole queue without an explanation

1. **Finding / Problem.** Paused rows count as active. With the default settings, four paused rows fill the limit, and no other download starts.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/main/services/QueueService.ts:682` — `let activeCount = this.spawning.size + this.items.filter(i => i.status === QUEUE_STATUS.running || i.status === QUEUE_STATUS.pausedActive).length`
   - `src/main/services/QueueService.ts:696` — `if (activeCount >= this.maxConcurrent) break`
   - `src/shared/constants.ts:111` — `export const MAX_CONCURRENT_DOWNLOADS = 4`
   - The download service follows the opposite rule: `src/main/services/DownloadService.ts:151` — `// state. A paused job consumes no process slot, so resume() is unaffected.`
   - The notice needs a pause of the whole queue: `src/renderer/src/components/queue/QueueManagerTab.tsx:329` — `{schedulerPaused && hasWaitingItems && (`
   - Result: four rows `paused-active`, two rows `pending`, `schedulerPaused` false, nothing running.
3. **Affected component / workflow / platform.** Queue scheduler. Desktop.
4. **Reproduction path / trigger conditions.** Let a download start, pause it, and repeat until four rows are paused. "Pull now" on a waiting row is blocked as well. The limit is the "Downloads at once" setting plus three.
5. **Technical explanation.** The two services disagree about whether a paused download uses a slot. No comment, test or decision record explains the scheduler's version.
6. **User impact.** Other rows stay on "Waiting" for ever while nothing runs, and the screen gives no reason. Resuming, cancelling or removing one paused row helps, but nothing says so.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Do not count paused rows, and check the limit when a single row is resumed.
9. **Alternatives considered and risks.** Keeping the rule and adding a notice is smaller. Without the count, several single resumes could go over the limit, so `resume()` needs its own check first.
10. **Verification.** `tests/unit/queue-service-scheduler.test.ts`: with four paused rows, the fifth starts; a resume beyond the limit waits instead of failing.

---

### FUNC-013. Cancelling or removing a paused download after a restart leaves its partial file on disk

1. **Finding / Problem.** After the app is closed and opened again, Cancel, Remove and Cancel all do not delete the partial data of a paused download.
2. **Evidence.** `VERIFIED (reproduced)` for `cancel`, `remove`, `cancelAll` and clearing afterwards: the partial file was still on disk each time.
   - `src/main/services/download/QueueResumeLifecycle.ts:89` — `const tempDir = item.resumeContext?.tempDir`
   - `src/main/services/download/QueueResumeLifecycle.ts:79` — `return explicitTempDir ?? item.tempDir ?? item.resumeContext?.tempDir` (paused rows keep the folder in `item.tempDir`)
   - `src/main/services/download/queueArtifactCleanup.ts:2` — `// resume temp dirs (paused .part files) and probe info-json cache files.`
   - `src/main/services/download/startupTempSweep.ts:37` — `const DEFAULT_MAX_AGE_MS = 12 * 60 * 60 * 1000`
3. **Affected component / workflow / platform.** Queue clean-up. Desktop.
4. **Reproduction path / trigger conditions.** Pause a large download, quit, open the app, remove the row.
5. **Technical explanation.** The clean-up reads only the record that failed downloads carry. Within one session the running job removes its own folder, so the gap shows only after a restart. The clean-up at start looks only at the default folder and at folders of rows still in the queue, so data in a profile's subfolder stays for good.
6. **User impact.** Gigabytes stay in a hidden `.creelbox-temp` folder that the user does not know about.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Clean `item.tempDir ?? item.resumeContext?.tempDir`. The check in `cleanup.ts` that the folder lies inside the output folder stays.
9. **Alternatives considered and risks.** Widening the clean-up at start does not reach folders that no row names. Risk: within a session the job must be stopped first; `cancel()` already does that.
10. **Verification.** Next to `remove cleans preserved resume temp dir` in `tests/unit/queue-service-events.test.ts`: the same with a `paused-active` row that has only `tempDir`, for cancel, remove and cancel all.

---

### FUNC-014. A YouTube token page that never finishes loading blocks all background link checks until a restart

1. **Finding / Problem.** For YouTube, the app opens a hidden page to get a token. If that page connects but never finishes loading, the link check waits for ever and keeps its slot. Two such links block the checks for all sites, and Cancel does not free them.
2. **Evidence.** The missing limit and the blocked slots: `VERIFIED (reproduced)`. How often the page really stalls: `LIKELY` at most, not measured.
   - `src/main/services/YtDlp.ts:294` — `const {token, visitorData, fromCache} = await opts.tokenService.getToken()` (no time limit, no cancel signal)
   - `src/main/services/TokenService.ts:162` — `await this.provider.ensureReady()`
   - `src/main/services/TokenService.ts:30` — `// never finishes leaves it pending forever. Checking` (the code knows the risk; the start-up path got a limit, this one did not)
   - `src/main/token/providers/HiddenWindowTokenProvider.ts:137` — `win.webContents.once('did-finish-load', () => resolve())`
   - `src/main/services/ProbeSlots.ts:113` — `value = await task()` (the slot is released only after this)
   - `src/shared/constants.ts:117` — `export const DEFAULT_CONCURRENT_PROBES = 2`
   - Reproduction with the real services, a page that never settles and a check limit of 2 seconds: after 9 seconds both YouTube checks were still open, 4 seconds after they had been cancelled, and a Vimeo link that needs no token had not started.
3. **Affected component / workflow / platform.** Link checks and downloads from YouTube; through the shared slots, checks for every site. Desktop.
4. **Reproduction path / trigger conditions.** No usable stored token (older than five hours, or the start-up attempt failed), YouTube reachable but stalling, then two YouTube links. A crash of the hidden page's process has the same effect, because nothing listens for it.
5. **Technical explanation.** The 180-second limit of a check starts only with the yt-dlp process (`src/main/services/YtDlp.ts:433`), which comes after the token. Later callers join the same stuck page load.
6. **User impact.** Links stay on "Checking" until the app is restarted. By reading only: a download stuck at the same point keeps its place in the queue.
7. **Severity.** `P2` Medium. It becomes `P1` if logs show that the page stalls in practice.
8. **Recommended fix.** Give `getToken` a limit of about 30 seconds and the caller's cancel signal, through the existing helper `untilAborted`. The existing path without a token then takes over. Also treat a crashed page process and a cancelled load as failures.
9. **Alternatives considered and risks.** Starting the check's own limit before the token fixes checks but not downloads. A limit that is too short sends slow connections to the path without a token, which can offer fewer formats.
10. **Verification.** `tests/unit/token-service.test.ts`: `getToken` gives up on a page that never settles, and at once when the caller cancels. `tests/unit/probe-service-slots.test.ts`: the slot is free afterwards.

---

### FUNC-015. The user's own cookies file is rewritten by every run and can be destroyed when two runs end together

1. **Finding / Problem.** With cookies from a file, yt-dlp gets the path of the user's own file. yt-dlp rewrites that file each time it ends. The app runs several yt-dlp processes at once, and two writes at the same moment can damage the file.
2. **Evidence.** The rewrite: `VERIFIED (reproduced)`. The damage: `VERIFIED (reproduced)` in a stress loop; how often it happens in normal use was not measured.
   - `src/main/services/cookiesResolver.ts:19` — `return path ? {kind: 'file', path} : null`
   - `src/main/services/YtDlp.ts:286` — `const cookiesArgs = cookies?.kind === 'file' ? ['--cookies', cookies.path]`
   - The project's own notes describe the behaviour: `dev-docs/in-app-browser-spec.md:285` — `is read *and* rewritten on exit`
   - One normal run replaced the file's header and dropped the `#HttpOnly_` marks.
   - Two processes with yt-dlp's own load and save code, 40 rounds each: 2,000 cookies before, 382 after, and the next load failed with `invalid Netscape format cookies file`.
3. **Affected component / workflow / platform.** Cookies source "File". Desktop.
4. **Reproduction path / trigger conditions.** Choose a cookies file and add several links at once. By default two checks and one download run side by side.
5. **Technical explanation.** For Explore sign-ins the app writes a fresh private file per run and deletes it afterwards. File mode has no such copy. The same notes also record that yt-dlp deletes the sign-in cookies from the file when YouTube rejects them.
6. **User impact.** The exported file is lost, and later checks and downloads fail until the user exports it again.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Copy the chosen file to a private temporary file for each run and delete it afterwards, as `ExploreSessionService` does.
9. **Alternatives considered and risks.** A lock around runs in file mode ends parallel checks and still lets yt-dlp change the file. Risk of the copy: cookies that a site renews during a run are no longer kept, so an export may expire sooner. The copies need the same strict access rights and clean-up at start as the Explore files.
10. **Verification.** `tests/unit/ytdlp-args.test.ts`, group "cookies injection": file mode passes a private copy, and the original stays unchanged byte for byte. The present case expects the original path and must change.

---

### FUNC-016. A missing cookies file gives no message, and a read-only one makes every link fail

1. **Finding / Problem.** The app checks only that a path was entered. If the file is gone, downloads run signed out without a word. If the file is read-only or its folder is missing, yt-dlp does its work and then ends with an error, so every link fails.
2. **Evidence.** `VERIFIED (reproduced)` with yt-dlp on a local video file.
   - `src/shared/cookiesConfig.ts:14` — `return input?.cookiesPath?.trim() ? null : 'file-missing-path'`
   - `src/renderer/src/components/wizard/CookiesSettingsFields.tsx:121` — `{cookiesPath.trim() ? null : <WarningText text={t('wizard.url.cookies.enabledButNoFile')} />}`

     | Cookies file | Exit code | What happened |
     | --- | --- | --- |
     | Deleted, folder present | 0 | Ran signed out, no warning; wrote a new file with only a header |
     | Folder missing (USB drive removed) | 1 | Video saved, then `FileNotFoundError` |
     | Read-only | 1 | Video saved, then `PermissionError` |
     | Read-only, link check only | 1 | Complete answer printed, still an error |

     The error classifier answers `unknown` for both errors.
3. **Affected component / workflow / platform.** Cookies source "File". Desktop.
4. **Reproduction path / trigger conditions.** Delete, move or write-protect the chosen file, then add any link.
5. **Technical explanation.** yt-dlp writes the file back at the end and treats a failure there as a failure of the whole run. The app trusts the exit code.
6. **User impact.** With a deleted file, private videos fail with advice to sign in, and nothing says that the file is gone. With a read-only file, nothing works and the message is a Python error.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** The private copy from FUNC-015 removes both error cases. Also check the file before a run and say "Cookies file not found", with a button to choose it again.
9. **Alternatives considered and risks.** Checking only when the file is picked misses files removed later. A slow network drive could delay the check, so give it a time limit.
10. **Verification.** `tests/unit/cookies-resolver.test.ts` for a missing file, and `tests/renderer/wizard-cookies-config.test.tsx` for the message.

---

### FUNC-017. Links on `twitter.com` and `instagr.am` do not use the sign-in from `x.com` and `instagram.com`

1. **Finding / Problem.** The app treats both names as one site when it decides whether the user is signed in. The next step looks for cookies of the exact address in the link, finds none, and runs signed out.
2. **Evidence.** `VERIFIED (reproduced)` with the real decision functions and cookies only for `.x.com` and `.instagram.com`.
   - `src/shared/sites/siteKeys.ts:53` — `matches: onDomains(['x.com', 'twitter.com', 't.co'])`
   - `src/shared/sites/exploreCookieScope.ts:31` — `return {kind: 'web', host: url.hostname.toLowerCase().replace(/\.$/, '')}`
   - `src/main/services/exploreGate.ts:26` — `return (await deps.session.hasAuthCookies(scope)) ? {allowed: true} : {allowed: false, reason: 'noCookiesForHost'}`
   - `src/main/services/ProbeService.ts:430` — `const reason = escalate && !startedSignedIn && outcome.kind === 'failure' ? await this.escalationFor(url, outcome.error, signal) : null`

     | Link | First decision | Second decision |
     | --- | --- | --- |
     | `https://x.com/u/status/1` | signed in | allowed |
     | `https://twitter.com/u/status/1` | signed in | refused, `noCookiesForHost` |
     | `https://www.instagram.com/reel/abc/` | signed in | allowed |
     | `https://instagr.am/p/abc/` | signed in | refused, `noCookiesForHost` |
3. **Affected component / workflow / platform.** Link checks for posts that need an account. Desktop.
4. **Reproduction path / trigger conditions.** Sign in to X in Explore, then paste an old `twitter.com` link to a post that needs an account.
5. **Technical explanation.** The refused check runs signed out. The normal second try with the account is then skipped, because the app counts the check as one that had started signed in. The refused start has also used up one of the site's paced signed-in starts.
6. **User impact.** The user is told to sign in although they are signed in. Opening the link in Explore may leave a cookie for the old address and hide the problem; that was not verified.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** For a site with its own sign-in rule, let the gate ask for that site's sign-in cookie instead of a cookie for the link's address.
9. **Alternatives considered and risks.** Rewriting known addresses to the main one at intake is simpler, but leaves other names broken. SEC-006 proposes to pass on fewer cookies; do both changes together, or the stricter rule will drop the `x.com` cookies for `twitter.com` links.
10. **Verification.** `tests/unit/explore-gate.test.ts`: a `twitter.com` link is allowed when the sign-in cookie exists on `.x.com`; the same for `instagr.am`.

---

### FUNC-018. "Sign in in Explore" does not open the site when Explore shows its start page

1. **Finding / Problem.** After a "login required" failure, the button switches to Explore and should open the site. If Explore is on its start page, nothing opens. The address then takes over later, when the user opens any other site.
2. **Evidence.** `VERIFIED` by reading the code; not seen in a running window.
   - `src/renderer/src/store/wizard/probeOrchestrator.ts:751` — `explorePendingAddress: site.kind === 'web' ? site.address : null`
   - `src/renderer/src/components/explore/ExploreViewport.tsx:183` — `const address = useAppStore.getState().takeExplorePendingAddress()` (the only place that uses it)
   - `src/renderer/src/components/explore/ExploreTab.tsx:169` — `{atHome ? <ExploreHome onOpen={entry => navigate({kind: 'address', url: entry.url})} /> : <ExploreViewport`
3. **Affected component / workflow / platform.** Sign-in from a failed row, the error screen, a message or Settings. Desktop.
4. **Reproduction path / trigger conditions.** Press Home in Explore, or open a new tab. Let an Instagram link fail with "login required". Press "Sign in in Explore". Then click a card such as YouTube.
5. **Technical explanation.** The part of the screen that reads the waiting address does not exist while the start page is shown.
6. **User impact.** The step that should solve the failure ends on a page with no hint. The next click opens a site the user did not choose.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Read the waiting address in the component that is always present and navigate from there; opening an address from the start page already works.
9. **Alternatives considered and risks.** Opening a new tab each time keeps the user's page, but adds tabs. Risk: the order "show first, then navigate" must stay for a first start.
10. **Verification.** `tests/renderer/explore-tab.test.tsx`: with the active tab at the start page, a waiting address is opened exactly once.

---

### FUNC-019. Signed-in downloads can wait about ten minutes without a reason on screen

1. **Finding / Problem.** To protect accounts, the app spaces out signed-in requests. When the allowance is used up, rows wait up to 11 minutes (Instagram) or 15 minutes (X). The screen only shows "waiting" or "checking".
2. **Evidence.** Length of the wait: `VERIFIED (reproduced)` with a simulated clock. Missing message: `VERIFIED` in code.
   - `src/main/services/LaunchGate.ts:188` — `logger.info('Launch waits', {site, reason, ...detail})` (written to the log only)
   - `src/main/services/LaunchGate.ts:121` — `return this.cooldowns?.snapshot() ?? []` (the window hears only of rate-limit pauses)
   - `src/renderer/src/components/queue/useQueueManagerColumns.tsx:39` — `const cooldown = site === undefined ? undefined : cooldowns.find(entry => entry.site === site)`
   - ADR 0022 asks for more: `docs/adr/0022-sites-that-do-better-signed-in-start-signed-in.md:48` — `It answers go, wait until a time, or blocked, always with a reason that is logged and`, and the next line ends the sentence with "shown".
   - Simulation of six Instagram reels with the default pacing: the sixth download waited 574 seconds.
3. **Affected component / workflow / platform.** Downloads tab, link checks. Desktop.
4. **Reproduction path / trigger conditions.** Sign in to Instagram in Explore and add six or more reels.
5. **Technical explanation.** The pacer's reasons (`signedInSpacing`, `signedInBudget`, `signedInLimit`) never reach the window.
6. **User impact.** The app looks frozen. The wait itself is intended.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Publish the pacer's waits (site, reason, end time) next to the rate-limit pauses and reuse the existing text "Waits for {site} until {time}".
9. **Alternatives considered and risks.** One notice above the list is simpler. Short waits would make the text flicker, so show only waits longer than about 15 seconds.
10. **Verification.** `tests/unit/queue-service-signed-in-pacing.test.ts` for the published wait, plus a renderer test for the row's text.

---

### FUNC-020. Pinned profiles are lost at every restart

1. **Finding / Problem.** The user can pin the profiles they use most to the link tab. After the next start the pins are gone, also from the settings file.
2. **Evidence.** `VERIFIED (reproduced)`: `after update : ["audio-only","hd-1080"]`, then `after restart: undefined disk: undefined`.
   - `src/shared/schemas.ts:301` — `pinned: z.array(z.string()).optional()`
   - `src/main/stores/SettingsStore.ts:298` — `const prefs: DownloadProfilesPrefs = {active: persistedActiveRef(record?.active, custom), custom, overrides:`
   - `src/main/stores/SettingsStore.ts:300` — `return order ? {...prefs, order} : prefs`
   - `CHANGELOG.md:28` — `**Pin the profiles you actually use.**`
3. **Affected component / workflow / platform.** Download profiles, link tab. Desktop.
4. **Reproduction path / trigger conditions.** Pin a profile, close the app, open it again.
5. **Technical explanation.** When settings are read, the profile block is rebuilt field by field. `pinned` was not added to that list, and the result is written back to disk. `normalizeDownloadProfilesPrefs` in `src/shared/downloadProfiles.ts` leaves it out as well.
6. **User impact.** An advertised feature works for one session only. The link tab goes back to the first five profiles.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Read `pinned` like `order`, in both functions.
9. **Alternatives considered and risks.** Passing unknown fields through would prevent this kind of loss but weakens the check of stored data. Pins that are already lost cannot be restored.
10. **Verification.** `tests/unit/settings-store.test.ts`, beside `keeps the saved profile order across a restart`: the same for pins.

---

### FUNC-021. The file name field in Settings swallows spaces and cannot be cleared

1. **Finding / Problem.** Every key press in the field is saved at once. The stored value is trimmed and written back into the field, so a space typed after a word disappears. An empty field is refused with an error.
2. **Evidence.** `VERIFIED (reproduced)`: typing `{title} - {uploader}` gives `{title}-{uploader}`; select all and delete is refused.
   - `src/shared/schemas.ts:723` — `filenameTemplate: z.string().trim().min(1).max(FILENAME_TEMPLATE_MAX).optional(),`
   - `src/renderer/src/components/settings/DownloadSettingsFields.tsx:332` — `<FilenameTemplateField value={filenameTemplate} onChange={value => void setFilenameTemplate(value)}`
   - `src/renderer/src/components/shared/FilenameTemplateField.tsx:126` — `onChange={event => onChange(event.target.value)}`
   - `src/renderer/src/store/systemSlice.ts:106` — `set({settings: result.data})`
3. **Affected component / workflow / platform.** Settings, file name pattern. Desktop.
4. **Reproduction path / trigger conditions.** Type a pattern with spaces at normal speed. Pasting a whole pattern works.
5. **Technical explanation.** The field shows the stored setting directly; it has no draft of its own.
6. **User impact.** The most common patterns contain ` - ` and cannot be typed by hand.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Keep a local draft and save it when the field loses focus or Enter is pressed, if it is valid. The proxy field also saves every key press and needs the same.
9. **Alternatives considered and risks.** Removing the trim fixes only the spaces. Risk: a draft must not be lost when the user closes Settings with the field still focused.
10. **Verification.** `tests/renderer/wizard-cookies-config.test.tsx`: type the pattern character by character with the real schema in the mock, and expect the full text.

---

### FUNC-022. "Check for updates" says "Up to date" although an update exists

1. **Finding / Problem.** After a manual check that finds a new version, the main process first answers "up to date" and announces the update a moment later.
2. **Evidence.** Wrong answer of the main process: `VERIFIED (reproduced)`. Final text on screen: `LIKELY`, because the order of messages in a real build was not observed.
   - `src/main/ipc/registerUpdaterHandlers.ts:118` — `macSelfUpdateAvailable = await canSelfUpdateMacBundle().catch(() => false)`
   - `src/main/ipc/registerUpdaterHandlers.ts:227` — `if (checkStatus.kind === 'checking') {`
   - `src/main/ipc/registerUpdaterHandlers.ts:228` — `sendStatusChanged({kind: 'upToDate', checkedAt: Date.now()})`
   - `src/renderer/src/store/updateStore.ts:58` — `set({status: next, bannerInfo: next.kind === 'available' ? next.info : get().bannerInfo})`
   - Order seen: `statusChanged checking`, `statusChanged upToDate`, `available 2.0.0`, reply `upToDate`; final state `upToDate` with the update banner shown.
3. **Affected component / workflow / platform.** Update check in builds installed directly. Windows; macOS may show it briefly.
4. **Reproduction path / trigger conditions.** Press "Check for updates" while a newer version is published.
5. **Technical explanation.** The library's check ends before `announceUpdate` has finished its two waits, so the handler still sees "checking" and fills in "up to date".
6. **User impact.** Two contradicting messages. After the banner is dismissed, the reminder in the status bar is missing, so the update is easy to miss.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Keep the promise of `announceUpdate` and wait for it in the check handler. Let the window ignore an "up to date" that arrives after an update was announced.
9. **Alternatives considered and risks.** Setting the status before the two waits is smaller, but the banner would briefly lack its install options. The library answers with nothing when updates are inactive; that case must stay "up to date".
10. **Verification.** `tests/unit/updater-handlers.test.ts`, beside `manual updater:check resets notifiedVersion so a dismissed update re-announces`: the present mock waits for the announcement, which hides the problem. Do not wait for it, and expect `available`.

---

### FUNC-023. Starting Creelbox again does not bring back a window hidden in the tray

1. **Finding / Problem.** When the window is hidden in the tray and the user starts the app again, the running app only asks for the focus. It does not show the window.
2. **Evidence.** Missing call: `VERIFIED` in code. Visible effect: `LIKELY`, not tried in a running app.
   - `src/main/index.ts:520` — `app.on('second-instance', () => {`
   - `src/main/index.ts:523` — `mainWindow.focus()`
   - `src/main/index.ts:551` — `mainWindow.hide()`
   - Links from other apps do it right: `src/main/linkScheme/linkDelivery.ts:29` — `if (!headless && !window.isVisible()) window.show()`
3. **Affected component / workflow / platform.** Start and tray. Windows and Linux.
4. **Reproduction path / trigger conditions.** Close the window to the tray, then start Creelbox from the Start menu.
5. **Technical explanation.** Focus alone does not make a hidden window visible; the code for links has its own `show()` for this reason.
6. **User impact.** Nothing seems to happen. On a Linux desktop without tray icons the app may be out of reach until it is ended by force.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** One helper "show, restore, focus", used by both paths.
9. **Alternatives considered and risks.** None simpler. Showing twice when a link is delivered too is harmless. Test runs without a visible window must stay hidden.
10. **Verification.** Move the listener into a function and test it in `tests/unit/window-lifecycle.test.ts`: a hidden window is shown. Confirm by hand on Windows 11 and on GNOME.

---

### FUNC-024. "Custom" gentle downloads show waiting times that are not used

1. **Finding / Problem.** With "Custom" chosen and the fields left empty, the screen shows 1 second between requests and 5 to 10 seconds between downloads. The app then uses neither.
2. **Evidence.** `VERIFIED (reproduced)`: the settings resolve to `{}`, while the summary shows `1`, `5-10` and `3`.
   - `src/renderer/src/components/wizard/NetworkPacingSettings.tsx:35` — `const req = common?.pacingSleepRequests ?? NETWORK_PACING_PRESET_VALUES.balanced.sleepRequests`
   - `src/renderer/src/components/wizard/NetworkPacingSettings.tsx:126` — `placeholder={String(NETWORK_PACING_PRESET_VALUES.balanced[field.labelKey] ?? '')}`
   - `src/shared/networkPacing.ts:19` — `? {sleepRequests: finitePositive(settings?.pacingSleepRequests), sleepInterval: finitePositive(settings?.pacingSleepInterval)`
   - `packages/yt-dlp-bridge/src/workflow.ts:755` — `if (pacing.maxSleepInterval !== undefined && pacing.maxSleepInterval >= pacing.sleepInterval)` (a maximum below the minimum is dropped without a message)
3. **Affected component / workflow / platform.** Settings, "Gentle downloads"; every yt-dlp run. Desktop.
4. **Reproduction path / trigger conditions.** Choose "Custom" and fill in nothing, or only some fields.
5. **Technical explanation.** The screen replaces empty fields with the "Balanced" values; the function that builds the yt-dlp options does not.
6. **User impact.** Users who choose this setting to avoid being limited by a site get almost no waiting time, and the screen says otherwise.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Use the "Balanced" value for each empty field in `resolveNetworkPacing`, and build the summary from the same function.
9. **Alternatives considered and risks.** Showing "0s" for empty fields is honest too, but less safe for the user's connection. Users with empty fields would get slower downloads than today.
10. **Verification.** `tests/unit/network-pacing.test.ts`: custom without values equals "Balanced"; custom with one value keeps the others.

---

### FUNC-025. "Use" on a hidden profile silently activates another one

1. **Finding / Problem.** In the profile manager, hidden profiles still have a working "Use" button. Pressing it on "Low data 240p" makes "Balanced 720p" active.
2. **Evidence.** `VERIFIED (reproduced)`: active before `hd-1080`, after "Use" on `low-240` the active profile is `balanced`.
   - `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:297` — `onClick={() => onPick(profile)} data-testid={`
   - `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:244` — `disabled={!profile.enabled}` (the title next to it is guarded)
   - `src/shared/downloadProfiles.ts:154` — `if (fallbackDefault?.enabled) return {profile: fallbackDefault, ref: DEFAULT_DOWNLOAD_PROFILE_REF}`
   - `src/renderer/src/store/systemSlice.ts:671` — `const profiles = {...currentProfiles(get().settings), active: ref}`
3. **Affected component / workflow / platform.** Settings, Download profiles. Desktop.
4. **Reproduction path / trigger conditions.** Press "Use" on a profile marked "Hidden". Two built-in profiles are hidden by default.
5. **Technical explanation.** The hidden profile is stored as active, but every reader skips hidden profiles and takes the default.
6. **User impact.** Someone who wants to save data gets downloads several times larger than chosen.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Make "Use" also unhide the profile, or disable the button like the title. Guard the store action as well.
9. **Alternatives considered and risks.** Unhiding is friendlier, but changes the list on the link tab; decide which one the product wants.
10. **Verification.** `tests/renderer/profile-card.test.tsx` for the button, and `tests/unit/download-profile-actions.test.ts`: a hidden profile never becomes the stored active one.

---

### FUNC-026. "Best quality" for MP3, M4A and Opus profiles is saved as 192 kbps

1. **Finding / Problem.** A new audio profile starts with "Best quality". If the user then picks MP3, M4A or Opus and saves, the profile stores 192 kbps, although 320 is offered.
2. **Evidence.** `VERIFIED (reproduced)`: saved media `{"kind":"audio-only","audio":{"format":"mp3","bitrateKbps":192}}`.
   - `src/renderer/src/store/wizard/downloadProfileDraft.ts:236` — `if (action.mediaMode === 'audio-only') return {...changed, audioFormat: 'best', audioQuality: 'best'}`
   - `src/renderer/src/store/wizard/downloadProfileDraft.ts:338` — `return audioQuality === 'best' ? DEFAULT_AUDIO_BITRATE : (Number(audioQuality) as AudioBitrate)`
   - `src/shared/schemas.ts:135` — `export const DEFAULT_AUDIO_BITRATE: AudioBitrate = 192`
   - `src/renderer/src/store/wizard/downloadProfileDraft.ts:142` — `return bitrateKbps === undefined ? 'best' : '192'` (a stored 256 also becomes 192 when the profile is edited)
3. **Affected component / workflow / platform.** Profile editor. Desktop.
4. **Reproduction path / trigger conditions.** New profile, "Audio only", format MP3, quality left at "Best quality", Save.
5. **Technical explanation.** The two options in the form do not map one to one to stored values, and "best" falls back to the general default.
6. **User impact.** Music is converted at a lower quality than promised. After saving, the editor shows 192.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Store 320 for "Best quality" when the format is lossy, or leave the option out for these formats. Add 256 to the list, since the stored type allows it.
9. **Alternatives considered and risks.** Converting to a higher rate than the source has adds size, not quality; the text could say so. Existing profiles stay at 192 unless the user edits them.
10. **Verification.** `tests/renderer/download-profile-editor.test.tsx`: MP3 with "Best quality" stores 320; a stored 256 survives an edit.

---

### FUNC-027. A manually chosen yt-dlp or FFmpeg cannot be reset once it works

1. **Finding / Problem.** On the repair screen the user can choose their own yt-dlp or FFmpeg. As soon as it works, no screen offers a way back to the managed version.
2. **Evidence.** `VERIFIED` in code.
   - `src/main/services/BinaryManager.ts:444` — `if (overrides?.ytDlp) {`
   - `src/main/services/BinaryManager.ts:447` — `if (outcome.kind === 'accepted') return outcome.diagnostic`
   - `src/renderer/src/components/system/RepairPanel.tsx:150` — `onClick={() => void clearBinaryOverride(id)}` (the only place that can clear it; the panel shows only while a tool is broken)
   - `dev-docs/runtime-binaries.md:84` — `1. Manual override from settings.` (Settings has no such control)
3. **Affected component / workflow / platform.** Tool setup and repair. Desktop.
4. **Reproduction path / trigger conditions.** Choose an executable once on the repair screen. Installing FFmpeg through Homebrew or WinGet on that screen stores a path in the same way.
5. **Technical explanation.** The manual path is tried first and accepted while the program runs, so the managed update path is never reached.
6. **User impact.** yt-dlp stays at its old version. When a site changes, downloads fail, and the user can only break the file on purpose or edit `settings.json`.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** A "Tools" section in Settings that shows source and version of each tool, with "Reset to default".
9. **Alternatives considered and risks.** Dropping the manual path after an app update would surprise users who chose it on purpose. Design this together with SEC-005, which restricts who may set the path.
10. **Verification.** `tests/renderer/settings-sections.test.tsx`: the section shows a manual path, and reset clears it. By hand: choose a tool, reset it, and see the managed version.

---

### FUNC-028. Android: after the six-hour limit, cancelling the stopped row leaves the queue stuck

1. **Finding / Problem.** Android stops background downloads after six hours. The running row is then paused and the queue stops until the user asks for a download. If the user cancels or removes that row, the other rows stay on "Queued" for ever.
2. **Evidence.** `VERIFIED (reproduced)` in the bridge.
   - `apps/android/src/bridge/installAndroidBridge.ts:160` — `if (schedulerPause === null) setSchedulerPause('time-limit')`
   - `apps/android/src/bridge/installAndroidBridge.ts:260` — `const next = schedulerPause !== null ? undefined : nextPending(queueItems)`
   - `apps/android/src/bridge/installAndroidBridge.ts:410` — `if (itemId === null && schedulerPause !== null) setSchedulerPause(null)` (only "cancel all" lifts it)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxDownloadService.kt:62` — `.setContentText("Android paused background downloads after 6 hours. Tap to resume.")`
3. **Affected component / workflow / platform.** Download queue. Android 15 and later, where the limit applies.
4. **Reproduction path / trigger conditions.** Several rows wait, the limit is reached, the user opens the app and cancels the paused row.
5. **Technical explanation.** Resume, Retry and adding a link lift the stop; Cancel and Remove of one row do not. No screen shows that the whole queue is stopped.
6. **User impact.** Nothing downloads, and nothing says why. Adding any link starts the queue again, but the user cannot know that.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Lift the stop on Cancel and Remove as well, start the next row, and show a line "Queue paused by Android" with a Resume button while it lasts.
9. **Alternatives considered and risks.** Lifting it whenever the app is opened is what the plan describes (`dev-docs/android-plan.md:206` — `resume when the app is next foregrounded (which resets the budget).`). The present tests expect the opposite: nothing starts until the user asks for a download. The owner should decide which one holds (section 8.4).
10. **Verification.** `apps/android/tests/queue-runs.test.tsx`, beside `starts nothing after the time limit was missed, until the user asks for a download`: cancelling the stopped row starts the next one.

---

### FUNC-029. Android: free space is not checked before a download

1. **Finding / Problem.** A download needs up to twice its size on the phone: once in the app's private storage and once in the chosen folder. The app never checks whether this space exists. It finds out when writing fails, often after most of the data has arrived.
2. **Evidence.** `VERIFIED` in code. A search of the Android sources for `StatFs`, `usableSpace`, `getUsableBytes`, `allocatableBytes`, `disk_usage` and `statvfs` finds nothing.
   - The plan asks for the check: `dev-docs/android-plan.md:181` — ``Pre-flight free-space check on both `context.filesDir` (`StatFs`) and the target SAF``
   - `dev-docs/android-plan.md:183` — ``**2× the output file size**, surface a blocking `lowStorage` notice before a download``
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:437` — `private fun stagingDirOf(jobId: String) = File(File(context.filesDir, "staging")`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:390` — `val saved = saveOutputFile(finalStagedFile, filename, mimeType, subfolder, treeUri)` (the second copy)
   - Desktop has the check: `src/main/services/phases/PreflightPhase.ts`
3. **Affected component / workflow / platform.** Start of a download and saving. Android.
4. **Reproduction path / trigger conditions.** 3 GB free, a video of 2 GB. The download itself fits; saving it does not.
5. **Technical explanation.** `startDownload` creates the working folder and starts at once. The sizes that the link check returns are not used. The message for a full phone appears only after the write has failed, and the working folder with the finished file is then deleted (FUNC-002).
6. **User impact.** Time and mobile data are spent on a file that cannot be saved. After freeing some space the whole download starts again.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Before the start, compare the expected size with the free space of both places. Without a known size, require a fixed minimum, as desktop does. Check once more before saving.
9. **Alternatives considered and risks.** Moving the file instead of copying it saves the second copy, but Android's folder access does not allow this for all targets. Some folder providers do not report free space; then check only the private storage.
10. **Verification.** A Kotlin test of the comparison with given numbers (too little in either place, unknown size). A bridge test in `apps/android/tests/error-guidance.test.tsx`: a refused start shows the message for a full phone and transfers nothing.

---

### FUNC-030. Android: sites that serve picture and sound only as separate HLS streams cannot be downloaded as video

1. **Finding / Problem.** The engine joins separate tracks only when they are plain web files. When a site offers picture and sound only as separate HLS streams, the download fails with "The chosen quality is not available".
2. **Evidence.** The selection: `VERIFIED (reproduced)`. Which sites are affected: `LIKELY` (Vimeo, for example), not checked online.
   - `apps/android/android/app/src/main/python/creelbox_engine.py:635` — `direct = [f for f in formats if f.get("url") and str(f.get("protocol") or "").startswith("http")]`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:1053` — `effective_format = "best" if max_height is None else`
   - Run of the real selection code: separate HLS tracks with known codecs give no pair, and the fallback ends with `Requested format is not available`. The same happens for DASH tracks whose sound codec the site does not name. DASH tracks with named codecs work.
3. **Affected component / workflow / platform.** Format selection. Android. Desktop uses FFmpeg and is not affected.
4. **Reproduction path / trigger conditions.** A video whose format list has only `m3u8_native` tracks without a combined one.
5. **Technical explanation.** HLS tracks arrive as many small parts, and the engine leaves them out. The fallback asks for one file with picture and sound, which does not exist here.
6. **User impact.** The message suggests another quality, but none works.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Accept `m3u8_native` tracks that yt-dlp's own downloader can fetch without FFmpeg, and check that Android's muxer can read the result. Until then, say plainly that this site's streams are not supported on Android.
9. **Alternatives considered and risks.** Bundling FFmpeg solves it fully, but adds size and licence duties. HLS parts in the old transport format may not be readable by the muxer; test before accepting them.
10. **Verification.** Class `MuxableTracks` in `apps/android/tests/engine/test_creelbox_engine.py`: a list with only separate HLS tracks gives a pair or a clear error of its own. A device test with one real site.

---

### FUNC-031. Android: Back leaves the app instead of going one step back

1. **Finding / Problem.** On the Downloads or Explore tab, Back closes the app to the background. The project's design says it should go to the first tab. On a page inside Settings, Back closes Settings completely.
2. **Evidence.** `VERIFIED` in code.
   - `apps/android/src/main.tsx:18` — `const openOverlay = document.querySelector('[role="dialog"], [role="alertdialog"], .cb-settings-overlay')`
   - `apps/android/src/bridge/capacitorRuntime.ts:55` — `void CapApp.minimizeApp()`
   - `apps/android/src/AndroidApp.tsx:708` — `else if (tab !== 'pull') setTab('pull')` (never reached by Back, because no overlay is open)
   - The rule: `dev-docs/android-design.md:125` — `confirm dialog → notification shade → bottom sheet → settings sub-page → settings root`, and `dev-docs/android-design.md:126` — `→ expanded notices → queue search → non-root tab → finish activity`
3. **Affected component / workflow / platform.** Navigation. Android.
4. **Reproduction path / trigger conditions.** Open the Downloads tab and press Back.
5. **Technical explanation.** Back is passed on as an Escape key only when an overlay is open. The code that switches tabs waits for that key. The page inside Settings is a local state of the Settings screen, which the Back code does not know.
6. **User impact.** The most used gesture on Android leaves the app when the user wants to go back one step. In Explore it does not go to the previous page either.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** One ordered list of "can I go back?" steps that answers yes or no, including the page inside Settings, the web history in Explore and the tab. Minimise only when all say no.
9. **Alternatives considered and risks.** Sending Escape every time is a one-line change, but the app would then never close from the first tab. Combine it with the answer of the list.
10. **Verification.** `apps/android/tests/android-smoke.test.tsx`: Back on Downloads shows the first tab; Back on a page inside Settings shows the Settings start; Back on the first tab minimises.

---

### FUNC-032. Android: "Interactive" with several pasted links takes the first and erases the others

1. **Finding / Problem.** The link field accepts a batch and shows "Batch ready". The Interactive button opens only the first link. After that one is queued, the whole field is cleared.
2. **Evidence.** `VERIFIED` in code.
   - `apps/android/src/ui/PullScreen.tsx:132` — `<div style={{fontSize: '12.5px', color: 'var(--acc-fg)', fontWeight: 700}}>Batch ready: {urls.length} unique links</div>`
   - `apps/android/src/ui/PullScreen.tsx:93` — `onInteractive(urls[0])`
   - `apps/android/src/AndroidApp.tsx:452` — `setUrlText('')`
3. **Affected component / workflow / platform.** Pull screen. Android.
4. **Reproduction path / trigger conditions.** Paste three links, press Interactive, queue the first.
5. **Technical explanation.** The Interactive sheet is made for one link, and the shared code clears the field whatever was queued.
6. **User impact.** The other links are lost without a message.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Remove only the queued link from the field, and say "1 of 3 queued". Or disable Interactive for batches.
9. **Alternatives considered and risks.** Going through all links one after the other is the best experience, but more work.
10. **Verification.** `apps/android/tests/android-smoke.test.tsx`: after queuing the first of three links, the other two are still in the field.

---

### FUNC-033. Android: one playlist that cannot be read stops the whole batch

1. **Finding / Problem.** In a Quick Pull of several links, playlists are read one after the other before anything is queued. If one of them fails, nothing at all is queued.
2. **Evidence.** `VERIFIED` in code.
   - `apps/android/src/AndroidApp.tsx:494` — `if (!probeRes.ok) {`
   - `apps/android/src/AndroidApp.tsx:498` — `return`
   - `apps/android/src/AndroidApp.tsx:506` — `const res = await window.appApi.queue.cmd.add(items)` (reached only after the loop)
   - The product decision says the opposite: `docs/adr/0020-a-video-in-a-list-is-asked-about-beside-a-this-video-path.md:14` — `The rest of the batch downloads; the batch never waits on it.`
3. **Affected component / workflow / platform.** Pull screen, batch with playlists. Android.
4. **Reproduction path / trigger conditions.** Paste nine videos and one private playlist, press Quick Pull.
5. **Technical explanation.** The loop returns on the first failure. "Try again" repeats all links and fails the same way.
6. **User impact.** One dead link blocks nine good ones, until the user finds and removes it.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Queue the links that work, leave the failed ones in the field, and show the reason for them.
9. **Alternatives considered and risks.** Showing a row per playlist at once, as desktop does, is the better long-term shape. The test for a single unreadable playlist (nothing queued, a way on) must stay valid.
10. **Verification.** `apps/android/tests/error-guidance.test.tsx`, beside `Quick Pull of a playlist that cannot be read stays on screen with a way on, and queues nothing`: with two more videos in the batch, both are queued.

---

### FUNC-034. Android: English subtitles are missed when the site calls them `en-US`, `en-GB` or `eng`

1. **Finding / Problem.** The switch "Download English sidecar subtitles" asks the site for the exact code `en`. Tracks with a regional name are skipped, and the app says nothing.
2. **Evidence.** `VERIFIED (reproduced)` with yt-dlp's own subtitle selection.
   - `apps/android/src/ui/InteractiveSheet.tsx:162` — `subtitleLangs: subs ? ['en'] : []`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:678` — `"subtitleslangs": subtitle_langs,`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:694` — `return (results, False)` (no file found counts as success)
   - Desktop solves this: `src/shared/subtitleTracks.ts:58` — `const REGIONAL_SUFFIX = /^-(?:[A-Z]{2}|[A-Z][a-z]{3}|\d{3})$/` matches `en-GB` when `en` is asked for
3. **Affected component / workflow / platform.** Interactive sheet, subtitles. Android.
4. **Reproduction path / trigger conditions.** Turn the switch on for a video whose English track is `en-GB`.
5. **Technical explanation.** Android passes the code to yt-dlp unchanged; the shared function that matches languages to tracks is not used. The link check does return the list of tracks, but no screen reads it, so the switch is offered even when there is no English track. The label promises `.vtt`, while the engine also accepts other formats.
6. **User impact.** No subtitles, or automatic ones instead of the ones made by hand, without a message. ARCH-007 covers another case: subtitles that were found but could not be loaded.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Choose the tracks from the link check with the shared `subtitleTracks` functions and pass the real codes. Show the switch as unavailable when there is no English track.
9. **Alternatives considered and risks.** Passing the pattern `en.*` is one line, but also fetches translated tracks.
10. **Verification.** A bridge test with a link check that lists only `en-GB`: the request names `en-GB`. An engine test: nothing found is reported as such.

---

### FUNC-035. Android: with a cookies file imported, a sign-in error gives the wrong advice for other sites

1. **Finding / Problem.** After the user imports a cookies file for one site, every sign-in error on any site says that the file did not work and hides the way to sign in through Explore.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `apps/android/src/ui/errorGuidance.ts:64` — `const signIn = site.kind === 'web' && means.explore && !means.cookiesFile ? site : null`
   - `apps/android/src/ui/errorGuidance.ts:65` — `const how = means.cookiesFile ? 'Your cookies file did not give access: import a fresh one.'`
   - The engine works differently: `apps/android/android/app/src/main/java/com/creelbox/app/SiteCookies.kt:42` — `val cookies = imported?.let { fromFile(it, names) }?.takeIf { it.isNotEmpty() }`, and the next line uses Explore's sign-in when the file has nothing for the site.
3. **Affected component / workflow / platform.** Error advice. Android.
4. **Reproduction path / trigger conditions.** Import a file with YouTube cookies only, then paste an Instagram link that needs an account.
5. **Technical explanation.** The advice asks only whether a file exists. The rule for choosing cookies is per site.
6. **User impact.** The user exports cookies again and again for a site that Explore could sign in to with one tap.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Let Kotlin say which source was used for the run (file, Explore or none), and write the advice from that.
9. **Alternatives considered and risks.** Always showing both ways is simpler and never wrong. The case `a cookies file goes before Explore sign-ins, also after a restart` expects the present text and must change.
10. **Verification.** `apps/android/tests/error-guidance.test.tsx`: a file without cookies for the site offers Explore; a file with them offers a fresh import.

---

### FUNC-036. Android: playlists with more than 200 videos are cut without a word

1. **Finding / Problem.** The engine reads at most 200 entries of a list. The screens then say "Playlist (200)" and "Pull all 200", as if that were the whole list.
2. **Evidence.** `VERIFIED (reproduced)` with a list of 350 entries.
   - `apps/android/android/app/src/main/python/creelbox_engine.py:294` — `_MAX_ENTRIES = 200`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:399` — `itertools.islice(raw_entries, _MAX_ENTRIES)`
   - `apps/android/src/ui/InteractiveSheet.tsx:184` — `` title={isPlaylist ? `Playlist (${playlistEntries.length})` : 'Interactive Download'} ``
   - `apps/android/src/AndroidApp.tsx:1260` — `` `Pull all ${sharedProbe.entries.length}` ``
3. **Affected component / workflow / platform.** Playlists and channels. Android.
4. **Reproduction path / trigger conditions.** Any list with more than 200 videos.
5. **Technical explanation.** The answer to the app has no field that says the list was cut. Desktop shows a notice for this case ("Playlist scan is capped") and lets the user raise the limit.
6. **User impact.** The user believes the whole list was saved. There is no way to reach the videos after number 200.
7. **Severity.** `P2` Medium.
8. **Recommended fix.** Send back "list was cut" and the total when known, show "First 200 of 350", and offer the next part.
9. **Alternatives considered and risks.** A higher limit makes the check slower on a phone and does not solve longer lists. ARCH-002 changes the same code for channels; plan them together.
10. **Verification.** `apps/android/tests/engine/test_creelbox_engine.py`: 201 entries give 200 and the "cut" mark. A screen test for the notice.

---

### FUNC-037. A loaded range of a playlist is numbered from 1

1. **Finding / Problem.** The user can load a part of a list, for example videos 500 to 600. The rows are then numbered 1 to 101 instead of 500 to 600.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/main/services/probePlaylistEntries.ts:78` — `const playlistIndex = typeof v.playlist_index === 'number' ? v.playlist_index : fallbackIndex`
   - `src/main/services/probePlaylistEntries.ts:68` — `let fallbackIndex = 1`
   - `src/renderer/src/components/wizard/PlaylistItemRow.tsx:100` — `{entry.playlistIndex}</span>`
   - Offline run of yt-dlp 2026.08.19 with a stub list and `playlist_items` `5:8`: the four entries carry no `playlist_index`; the real positions are in the top-level field `requested_entries` = `[5, 6, 7, 8]`.
3. **Affected component / workflow / platform.** Playlist picker with a range. Desktop.
4. **Reproduction path / trigger conditions.** Load a playlist, choose a range that does not start at 1.
5. **Technical explanation.** With `--flat-playlist`, yt-dlp does not write a position on each entry. The code falls back to counting from 1 and does not read `requested_entries`, nor add the start of the requested range.
6. **User impact.** The numbers do not match the site, so the user cannot tell whether the right part was loaded. Untitled rows are named `Untitled · #1` for video 500. File numbering is not affected: by design it counts the selected rows from 1.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Use `requested_entries[i]` when present, else the range start plus the position.
9. **Alternatives considered and risks.** Adding the range start alone is simpler, but wrong if yt-dlp skips entries. Row ids are built from this number, so a reload with another range must keep clearing selections, as it does today.
10. **Verification.** Unit test on the entry mapping with a list answer holding `requested_entries: [5, 6, 7, 8]` and entries without `playlist_index`; expect 5 to 8.

---

### FUNC-038. The remove button in the batch list does nothing for links that share a line

1. **Finding / Problem.** Batch paste accepts links separated by lines, commas or spaces. The remove button next to each link only works when the link is alone on its line.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/renderer/src/components/wizard/urlDeckHelpers.ts:36` — `return trimmed !== targetUrl && cleanUrl(trimmed) !== targetUrl`
   - `src/renderer/src/components/wizard/UrlStreamDeck.tsx:97` — `// More than one link, however they were separated -- lines, commas, spaces.`
   - Reproduction: with `https://vimeo.com/1, https://vimeo.com/2`, with a space between the links, with `1. https://vimeo.com/1`, and with a full stop after the link, the text comes back unchanged. One link per line works.
3. **Affected component / workflow / platform.** Link tab, batch list. Desktop.
4. **Reproduction path / trigger conditions.** Paste two links on one line and press remove on either.
5. **Technical explanation.** `dropUrlFromBatchText` compares whole lines with the link, while the list is built by `parseBulkUrls`, which finds links inside any text.
6. **User impact.** The button appears broken; the link is still downloaded unless the user edits the text.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Remove the matching link token, using the same pattern as `parseBulkUrls`, and drop the line only when nothing is left on it.
9. **Alternatives considered and risks.** Rewriting the field to one clean link per line on paste would make the current code work, but changes the user's text. Risk: removing a token must not cut a longer link that starts the same way; matching the full parsed token avoids that.
10. **Verification.** Extend `tests/unit/url-deck-helpers.test.ts` with comma, space, numbered-list and trailing-dot cases, plus `https://vimeo.com/1` next to `https://vimeo.com/11`.

---

### FUNC-039. The file name shown on the link tab ignores the global file name pattern

1. **Finding / Problem.** The link tab shows the name the file will get. If the user set a file name pattern in Settings, the shown name still uses the built-in pattern.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/renderer/src/components/wizard/UrlStreamDeck.tsx:220` — `// the name on disk rather than a sample.`
   - `src/renderer/src/components/wizard/UrlStreamDeck.tsx:221` — `const activeTemplate = activeProfile.filename.kind === 'custom' ? activeProfile.filename.template : DEFAULT_FILENAME_TEMPLATE`
   - `src/shared/downloadProfiles.ts:305` — `return trimmed.length > 0 ? trimmed : DEFAULTS.filenameTemplate`
   - Reproduction with the global pattern `{uploader} - {title}`: the tab shows `Big Buck Bunny [abc].mp4`, the job writes `Blender - Big Buck Bunny.mp4`.
3. **Affected component / workflow / platform.** Link tab, "Output" line. Desktop.
4. **Reproduction path / trigger conditions.** Set a custom file name pattern in Settings and paste a link, with a profile that has no pattern of its own.
5. **Technical explanation.** The tab chooses the pattern itself instead of calling `resolveFilenameTemplate(profile, globalTemplate)`, which every job uses. It also shows only the file part, not folders in the pattern, and passes no media tags (artist, album, track), so patterns with those tokens differ too.
6. **User impact.** The setting looks as if it had no effect. The saved file is right.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Use `resolveFilenameTemplate` with the global setting, and build the values with `videoProbeTemplateMeta`, as Quick Download does.
9. **Alternatives considered and risks.** None simpler. Low risk: display only.
10. **Verification.** Renderer test for the link tab with a global pattern and a ready link check; expect the shown name to equal the bound job name.

---

### FUNC-040. The same link is cleaned differently in the window and in the background process

1. **Finding / Problem.** The full tracking-parameter list is loaded only in the window, 1.2 seconds after start. The main process, which handles the hotkey, the local control interface and Explore's link menu, always uses a short built-in list. The same copied link therefore becomes two different links.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/renderer/src/App.tsx:173` — `const timer = setTimeout(() => void ensureCleanUrlReady(), 1200)`
   - `src/shared/cleanUrl.ts:65` — `cleaned = fastStripTracking(collapsed)`
   - `src/shared/cleanUrl.ts:9` — `const TRACKING_PARAMS = new Set(['fbclid', 'gclid', 'yclid', 'dclid', 'mc_cid', 'mc_eid', 'si', 'pp', 'feature', 'igsh', 'ref_src', '_hsenc', '_hsmi'])`
   - `src/main/services/HotkeyService.ts:50` — `const parsed = parseBulkUrls(trimmed)`
   - `src/main/intake/IntakeService.ts:499` — `return this.deps.queue.snapshot().find(item => isLiveQueueItem(item) && sourceKey(item) === url)`
   - Reproduction: `https://x.com/user/status/1?s=20&t=abc` stays as it is in the main process and becomes `https://x.com/user/status/1` in the window. Of 30 sample links, 8 differed. In the other direction, the short list removes `pp`, `si` and `feature` on every site, while the full list keeps them outside YouTube.
3. **Affected component / workflow / platform.** Hotkey, control interface, Explore link menu, and the first moment after start; duplicate detection. Desktop.
4. **Reproduction path / trigger conditions.** Add a post from X, Bilibili, Facebook or Reddit with share parameters by hotkey, then paste the same link in the window.
5. **Technical explanation.** `cleanUrl` depends on module state (`compiledSanitizer`) that only the renderer fills. Duplicate detection compares the cleaned text.
6. **User impact.** The same post can be queued twice, and tracking values stay in stored links. On a small site that uses `si` or `feature` as a real parameter, the hotkey could open the wrong page.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Call `ensureCleanUrlReady()` in the main process after start as well, and limit `si`, `pp` and `feature` in the short list to YouTube hosts.
9. **Alternatives considered and risks.** Cleaning only in main would give one owner, but the window needs the result while typing. Loading the list in main costs about 376 KB of parsing, so it should stay delayed.
10. **Verification.** Unit test that runs a shared link table through both modes and expects equal results for the listed hosts, plus one check that `?feature=clip` on an unknown host is kept.

---

### FUNC-041. Batch paste drops or damages some valid links without saying so

1. **Finding / Problem.** Links whose last part looks like a document name are treated as files and dropped from a batch without any message, for example a channel named `@node.js`. A closing bracket at the end of a link is cut off.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/shared/bulkUrls.ts:176` — `return extension ? OBVIOUS_NON_MEDIA_FILE_EXTENSIONS.has(extension) : false`
   - `src/shared/bulkUrls.ts:217` — `nonMediaCount++`
   - `src/shared/bulkUrls.ts:150` — `while (end > 0 && TRAILING_PUNCTUATION_CHARS.has(value[end - 1])) end--`
   - Reproduction: `https://www.youtube.com/@node.js`, `https://www.tiktok.com/@user.js`, `https://www.instagram.com/next.js/` and `https://soundcloud.com/artist/track.doc` appear in neither the accepted nor the rejected list. `https://en.wikipedia.org/wiki/Foo_(bar)` becomes `https://en.wikipedia.org/wiki/Foo_(bar`. The same rules apply to the clipboard watcher and the hotkey, which then report no link at all.
3. **Affected component / workflow / platform.** Batch paste, clipboard watcher, hotkey. Desktop. A single link typed into the field is not affected.
4. **Reproduction path / trigger conditions.** Paste a batch that contains such a link, or copy it and press the hotkey.
5. **Technical explanation.** The filter for obvious non-media files is intended and tested, but it looks only at the last path part, also on hosts where that part is a user or track name. The counter for dropped links (`nonMediaCount`) is not shown anywhere in the window. The trailing-character rule has no check for a matching opening bracket.
6. **User impact.** One link silently missing from a large batch is easy to overlook. Such names are rare.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Skip the file filter for hosts the app knows as video sites, and for path parts that start with `@`. Keep a closing bracket when the link contains its opening partner. Show the number of skipped links in the batch panel.
9. **Alternatives considered and risks.** Removing the filter would send images and PDFs from copied text to yt-dlp, which the tests explicitly avoid.
10. **Verification.** Cases in `tests/unit/bulk-urls.test.ts` for the four links and the bracket link, with the existing file cases unchanged.

---

### FUNC-042. "Cancel all" leaves a scheduled automatic retry behind, which starts at the next launch

1. **Finding / Problem.** A failed row that waits for its automatic retry still says that it will retry after "Cancel all". It does not retry in this session, but it does after a restart.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/main/services/QueueService.ts:402` — `this.autoRetry.clearAll()`
   - `src/main/services/download/QueueAutoRetry.ts:77` — `this.timers.clear()` (the time stored on the row stays)
   - `src/main/services/download/QueueAutoRetry.ts:95` — `if (item.status !== QUEUE_STATUS.error || !item.retryAt) continue`
   - After Cancel all: status `error`, `retryAt` still set. After a restart with the time passed: status `running`, one download started.
3. **Affected component / workflow / platform.** Automatic retry, off by default. Desktop.
4. **Reproduction path / trigger conditions.** Turn automatic retry on, let a download fail, press "Cancel all", restart the app.
5. **Technical explanation.** The timer is cleared, but the stored retry time is the source for the timers at the next start.
6. **User impact.** The row promises something that does not come, and a cancelled download starts by itself later.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Let `clearAll` also remove `retryAt` from the rows.
9. **Alternatives considered and risks.** None simpler. The rows must be saved after the change.
10. **Verification.** `tests/unit/queue-service-auto-retry.test.ts`: after Cancel all, no row has `retryAt`, and a restored queue starts nothing.

---

### FUNC-043. "Set location" on a row that is just starting changes the label, not the download

1. **Finding / Problem.** For a short moment a row is still "pending" while its download is already being started. A new folder is accepted then, but the file goes to the old one.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `src/shared/queueActions.ts:65` — `return item.status === 'pending' && !item.lastJobId && !item.tempDir && !item.resumeContext && item.progressPercent === 0`
   - `src/main/services/queueOutputTargetMove.ts:20` — `host.patchItem(item.id, 'changeOutputTarget', prev => ({...prev, outputDir}))`
   - Result: change accepted, row shows the new folder, the download started in the old folder.
3. **Affected component / workflow / platform.** Downloads tab, "Set location". Desktop.
4. **Reproduction path / trigger conditions.** Change the folder of the next waiting row at the moment the previous download ends.
5. **Technical explanation.** The queue tracks starting rows in `spawning`, but the rule for this action does not ask it. A second gap sits in the same line: the file name was shortened for the old folder and is not measured again. With a 180-character title, a deeper Windows folder gave a path of 275 characters (limit 260).
6. **User impact.** "Open folder" opens the wrong place, or the download fails on Windows because the path is too long.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Refuse rows that are starting, and bind the file name again when the folder changes. The second part needs the title data kept on the row.
9. **Alternatives considered and risks.** Moving the file afterwards would hide the race but adds failure cases.
10. **Verification.** `tests/unit/queue-output-target-move.test.ts`: a row in `spawning` is skipped; a deeper folder gives a shorter name.

---

### FUNC-044. Retrying an old failed row skips the "already in the queue" rule

1. **Finding / Problem.** Adding a link that is already waiting or running is refused. Retrying an old failed row of the same link is not, so the same video can download twice at once.
2. **Evidence.** `VERIFIED (reproduced)`: with two downloads allowed, both rows ran at the same time.
   - `src/main/services/QueueService.ts:215` — `const admission = admitAgainstLiveQueue(toAdd, this.items)` (only in `add`)
   - `src/main/services/QueueService.ts:445` — `async retry(itemId: string): Promise<Result<void>> {`
3. **Affected component / workflow / platform.** Queue, Retry. Desktop.
4. **Reproduction path / trigger conditions.** A download fails, the user adds the link again, then also retries the old row.
5. **Technical explanation.** The rule lives in the add path only.
6. **User impact.** Two downloads write towards the same file name; one of them ends as "already downloaded".
7. **Severity.** `P3` Low.
8. **Recommended fix.** In `retry`, look for a live row with the same source key and answer with the same message as `add`.
9. **Alternatives considered and risks.** Removing the old failed row when the link is added again would also work, but hides history.
10. **Verification.** A case in `tests/unit/queue-service-events.test.ts`: retry is refused while a live row with the same link exists.

---

### FUNC-045. A country block set by a rights holder, a private video and an upcoming premiere are not recognised

1. **Finding / Problem.** Several common YouTube answers fall into the kind `unknown`, so the user sees yt-dlp's raw text instead of advice.
2. **Evidence.** `VERIFIED (reproduced)` for the classifier; the exact wording YouTube uses today is `NOT VERIFIED`, because no network calls were made.
   - `packages/ytdlp-errors/src/patterns.ts:59` — `geoBlocked: /available in your country|geo.?restrict(?:ed|ion)|not available from your location/i,`
   - `classifyYtDlpStderr` answers `unknown` for "This video contains content from SME, who has blocked it in your country on copyright grounds", "Video unavailable. This video is private", "This live event will begin in 3 hours." and "Premieres in 2 hours".
3. **Affected component / workflow / platform.** Error texts. Desktop and Android share the package.
4. **Reproduction path / trigger conditions.** Paste a link of one of these kinds.
5. **Technical explanation.** The country pattern matches only the positive wording "available in your country". Nothing covers events that have not begun.
6. **User impact.** The message is in English and technical, and gives no next step.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Add "blocked it in your country" to the country pattern, "This video is private" to the private pattern, and a kind for upcoming events.
9. **Alternatives considered and risks.** Broad patterns could catch other errors; match whole phrases and keep the existing cases.
10. **Verification.** Four cases in `packages/ytdlp-errors/tests/classifier.test.ts`, with texts taken from current yt-dlp output.

---

### FUNC-046. Turning Explore cookies off does not wake rows that wait for the signed-in allowance

1. **Finding / Problem.** Rows held by the pacing of signed-in requests keep waiting after the user switches cookies to "Off", although they could start at once.
2. **Evidence.** `VERIFIED (reproduced)` for a waiting download; for a waiting check by reading.
   - `src/main/services/exploreSignIns.ts:52` — `suspects.onChange(startChanged)` (with the cookie watcher, the only sources of a wake-up)
   - `src/main/ipc/settingsHandlers.ts:82` — `if (data.common?.exploreEnabled !== undefined && updated.common.exploreEnabled === false) {` (closes the view, does not wake the queue; `cookiesMode` has no branch)
   - Result: hold of 660 seconds; 1.5 seconds after the change the scheduler had been woken 0 times, although the row would now be allowed.
3. **Affected component / workflow / platform.** Queue, Settings. Desktop.
4. **Reproduction path / trigger conditions.** Rows wait as in FUNC-019; set cookies to "Off". Any other queue event wakes them sooner.
5. **Technical explanation.** The queue sleeps until the time it was given. Settings are not among the events that make it ask again.
6. **User impact.** Up to 15 minutes of needless waiting.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Send the same wake-up when `cookiesMode`, `exploreEnabled` or `networkPacingPreset` changes.
9. **Alternatives considered and risks.** None simpler; the queue decides each row again anyway.
10. **Verification.** `tests/unit/queue-service-signed-in-pacing.test.ts`: a held row starts at once when cookies are switched off.

---

### FUNC-047. "Sign out of Explore" leaves other tabs on their signed-in pages

1. **Finding / Problem.** Signing out clears the cookies and sends the active tab home. Other open tabs keep the page they show, and their address is stored again as the last page.
2. **Evidence.** `VERIFIED (reproduced)` with the real view host and the repository's fake views.
   - `src/main/services/explore/ExploreViewHost.ts:484` — `if (active.view && !active.atHome) await this.loadInTab(active, this.homeUrl)`
   - `src/main/services/explore/ExploreViewHost.ts:388` — `this.recordActiveTabLastPage(target)`
   - The project's notes promise: `dev-docs/in-app-browser-spec.md:411` — `**Sign out of`, continued on the next line with "forgets the page".
   - After sign-out, the second tab still showed a private playlist page; selecting it stored that address as the last page.
3. **Affected component / workflow / platform.** Explore. Desktop.
4. **Reproduction path / trigger conditions.** Open two tabs, sign in, open a private list in one, select the other, sign out, and go back to the first.
5. **Technical explanation.** The clean-up empties the stored state of tabs without a live page, but leaves live background pages alone.
6. **User impact.** Someone else at the same computer can still read the private page, although the account is signed out. No cookies remain.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Close all tabs on sign-out, or send every tab home.
9. **Alternatives considered and risks.** Reloading the pages would also work but asks each site again. The user loses open pages, which is what signing out suggests.
10. **Verification.** `tests/unit/explore-view-host-last-page.test.ts` with two tabs: after sign-out both are at the start page and nothing is stored.

---

### FUNC-048. Background tabs in Explore: blank after a proxy correction, and a wrong ad-block count

1. **Finding / Problem.** Two parts of Explore were written for one tab. After a wrong proxy address is corrected, a background tab stays blank. The ad-block number belongs to all tabs together, not to the page shown.
2. **Evidence.** Blank tab: `VERIFIED (reproduced)`. Count: `VERIFIED` in code.
   - `src/main/services/explore/ExploreViewHost.ts:167` — `if (tab.resumeUrl !== null) tab.url = tab.resumeUrl`
   - `src/main/services/explore/ExploreViewHost.ts:241` — `await this.whenProxyReady(tab, tab.view, wc => wc.reload())` (reloads the blank page, not the stored address)
   - `src/main/services/explore/ExploreAdBlocker.ts:162` — `if (response.cancel === true || typeof response.redirectURL === 'string') this.blocked += 1`
   - `src/main/services/explore/exploreTabWiring.ts:120` — `cb.onResetBlockedCount()` (any tab's navigation resets the shared number)
   - Reproduction: after the correction the active tab loads its page; the background tab shows `about:blank`, and Reload does not help.
3. **Affected component / workflow / platform.** Explore tabs. Desktop.
4. **Reproduction path / trigger conditions.** Two open tabs, enter an unusable proxy address, correct it, select the other tab. For the count: switch between two tabs with the ad blocker on.
5. **Technical explanation.** Only the active tab gets its stored address loaded; the others are only marked for a reload.
6. **User impact.** An empty page under the right title; a number that means nothing.
7. **Severity.** `P3` Low.
8. **Recommended fix.** When such a tab is selected, load the stored address. Count blocked requests per page.
9. **Alternatives considered and risks.** Loading all refused tabs at once is simpler but heavier. The reload after a theme change must stay as it is. Requests that belong to no page need a rule for the count.
10. **Verification.** `tests/unit/explore-view-host-proxy-refusal.test.ts` with two tabs, and `tests/unit/explore-view-host-tabs.test.ts` for the count.

---

### FUNC-049. "Embed chapters" does nothing for audio-only profiles, and editing the built-in one turns chapters off

1. **Finding / Problem.** The switch is shown for audio profiles, but saving always stores "off". The built-in "Audio only" profile has chapters on until the user edits it.
2. **Evidence.** `VERIFIED (reproduced)`: editor shows `true`, saved value `false`.
   - `src/renderer/src/store/wizard/downloadProfileDraft.ts:365` — `embed: {chapters: showVideo && draft.embedChapters`
   - `src/renderer/src/components/wizard/ProfileAdvancedPanel.tsx:140` — `<SettingSwitch id="profile-output-chapters"`
   - `src/shared/downloadProfiles.ts:11` — `const BUILTIN_PROFILE_EMBED = {chapters: true`
3. **Affected component / workflow / platform.** Profile editor. Desktop.
4. **Reproduction path / trigger conditions.** Edit the built-in "Audio only" profile, change its icon, save.
5. **Technical explanation.** The save step ties chapters to video; the form does not.
6. **User impact.** Podcasts and lectures lose their chapters after an unrelated change.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Save the switch as shown for audio, or hide it where it cannot apply.
9. **Alternatives considered and risks.** Check first that the audio formats offered can hold chapters.
10. **Verification.** `tests/renderer/download-profile-editor.test.tsx`: an audio profile keeps the chapter setting through an edit.

---

### FUNC-050. Two small faults on the Settings screen: the minus button and the search

1. **Finding / Problem.** The minus button of "Downloads at once" and "Links checked at once" goes down to 0, which is refused with an error. The settings search shows an empty card when only a group's heading matches.
2. **Evidence.** Button: `VERIFIED (reproduced)`: 0 shown, then back to 1 with "Could not save your settings." Search: `VERIFIED` in code.
   - `src/renderer/src/components/settings/DownloadSettingsFields.tsx:76` — `const next = Math.min(max, Math.max(0, current + by))`
   - `src/shared/settingLimits.ts:22` — `export const concurrentDownloadsSchema = z.number().int().min(1).max(CONCURRENT_DOWNLOADS_MAX)`
   - `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:311` — `row.toggleAttribute('data-filtered-out', !hit)`
   - `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:316` — `group.toggleAttribute('data-filtered-out', !anyRow && !heading.includes(needle))`
3. **Affected component / workflow / platform.** Settings. Desktop.
4. **Reproduction path / trigger conditions.** Press minus at 1. Search for "pacing".
5. **Technical explanation.** The stepper has a fixed lower limit of 0, because other rows use 0 for "off". The search hides rows one by one and keeps the group for its heading.
6. **User impact.** A needless error; a heading without content.
7. **Severity.** `P3` Low.
8. **Recommended fix.** A lower limit per row. When a heading matches, show all its rows.
9. **Alternatives considered and risks.** None needed; both are small display changes.
10. **Verification.** `tests/renderer/download-connections-setting.test.tsx` for the limit and `tests/renderer/settings-sections.test.tsx` for the search.

---

### FUNC-051. Three small tray faults: "Open" hides the window, the old language stays, and a click on the message does nothing

1. **Finding / Problem.** The tray entry "Open Creelbox" hides a window that is already open. The tray keeps its old language after a change. In the portable Windows build, clicking a message from the tray does nothing.
2. **Evidence.** `VERIFIED` in code.
   - `src/main/services/TrayManager.ts:127` — `{label: mainT(lang, 'tray.menu.open'), click: () => this.toggleWindow()}`
   - `src/main/services/TrayManager.ts:63` — `this.mainWindow.hide()`
   - `src/main/ipc/registerIpcHandlers.ts:75` — `registerAppHandlers({warmupService, binaryManager, languageRef, onLanguageChanged: refreshAppMenu})` (the tray is not told)
   - `src/main/services/TrayManager.ts:99` — `this.tray.displayBalloon({title: 'Creelbox', content: body})` (no listener for a click exists)
3. **Affected component / workflow / platform.** Tray. Windows and Linux; the message only in the portable Windows build.
4. **Reproduction path / trigger conditions.** Put another window in front and choose "Open Creelbox". Change the language and open the tray menu.
5. **Technical explanation.** The entry uses the same show-or-hide action as a click on the icon. The menu is rebuilt only by queue events, the hover text only at start.
6. **User impact.** The menu entry does the opposite of its name.
7. **Severity.** `P3` Low.
8. **Recommended fix.** The entry always shows and focuses the window; share the helper from FUNC-023. Refresh the tray with the language. Show the window on `balloon-click`.
9. **Alternatives considered and risks.** The click on the icon should stay a toggle; a test expects it.
10. **Verification.** `tests/unit/tray-manager.test.ts`: one case for each of the three.

---

### FUNC-052. Profile list: wrong pin display, and the "keep one profile" rule can be bypassed

1. **Finding / Problem.** After a pinned profile is deleted or hidden, the pin strip counts it as "waiting". With no pins left, unpinning one of the shown default profiles pins it instead. Deleting the last visible profile is allowed, although hiding it is not. Editing a custom profile moves it to the end of the list.
2. **Evidence.** `VERIFIED (reproduced)`: one pin shown and one "waiting" after a deletion; unpin on an empty list gives `["best-2160"]`; 0 visible profiles after a deletion; order `A,B,C` becomes `B,C,A` after editing A.
   - `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:58` — `const waiting = Math.max((profilesPrefs?.pinned?.length ?? 0) - pinned.length, 0)`
   - `src/renderer/src/components/wizard/pinnedProfiles.ts:35` — `const current = prefs?.pinned ?? [...fallback]` (an empty list is not treated as "no pins", unlike line 16)
   - `src/shared/downloadProfiles.ts:211` — `if (!enabled && all.filter(profile => profile.enabled).length <= 1) return normalized`
   - `src/shared/downloadProfiles.ts:193` — `return {...normalized, active: shouldActivate ? ref : normalized.active, custom: [...custom, profile]}`
3. **Affected component / workflow / platform.** Settings, Download profiles. Desktop.
4. **Reproduction path / trigger conditions.** Pin two profiles and delete one. Or hide all but one custom profile and delete that one. The changed order shows only while the user has never sorted the list.
5. **Technical explanation.** The stored pin list is never cleaned, and the rule "keep one" sits only in the hide action.
6. **User impact.** Confusing display; with no visible profile, the app silently uses a hidden one.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Drop deleted ids from the pins, count only visible ones, treat an empty list as "no pins", apply "keep one" to deletion, and replace an edited profile in place.
9. **Alternatives considered and risks.** Keep the ids of hidden profiles, so that the pin returns when they are shown again. Fix FUNC-020 first.
10. **Verification.** `tests/renderer/pinned-profiles.test.ts` and `tests/unit/download-profiles.test.ts`, one case for each situation.

---

### FUNC-053. On a network that silently drops traffic, every start waits about a minute although the tools are installed

1. **Finding / Problem.** The start screen looks for newer tools online before it uses the installed ones. If the network neither answers nor refuses, two limits of 30 seconds pass first.
2. **Evidence.** Order: `VERIFIED (reproduced)`: 2.2 time limits passed before the installed copy was considered. Real duration: `LIKELY`.
   - `src/main/services/binary/RuntimeBinaryIndexService.ts:192` — `const remote = await this.fetchRemote(signal)`
   - `src/main/services/binary/RuntimeBinaryIndexService.ts:206` — `const upstream = await this.upstream.load(pinnedYtDlpVersion(fallbackPrimary), signal)`
   - `src/main/services/binary/BinaryDownloader.ts:176` — `export const TEXT_FETCH_DEADLINE_MS = 30_000`
3. **Affected component / workflow / platform.** Start-up. Desktop.
4. **Reproduction path / trigger conditions.** A company or hotel network that drops traffic to GitHub. Being fully offline fails at once and is fine.
5. **Technical explanation.** The two sources are asked one after the other, each with its own limit. After 60 seconds the screen offers Cancel, which leads to the repair screen although a working yt-dlp is on disk.
6. **User impact.** The app seems to hang at every start on such networks.
7. **Severity.** `P3` Low.
8. **Recommended fix.** When a valid copy is installed, use a short limit of a few seconds and refresh in the background.
9. **Alternatives considered and risks.** Asking both sources at once halves the wait only. A background refresh must never replace a program that is running.
10. **Verification.** `tests/unit/runtime-binary-index-service.test.ts`: with an installed copy and a silent network, candidates are known within the short limit.

---

### FUNC-054. A setup that fails without details opens the app as if it were ready

1. **Finding / Problem.** If the tool setup ends with an unexpected error, the user sees one short message and then the normal app, without working tools.
2. **Evidence.** `VERIFIED` in code.
   - `src/renderer/src/store/systemSlice.ts:363` — `warmupBlocking = warmUpResult.ok ? warmUpResult.data.blockingFailures : []`
   - `src/renderer/src/components/system/WarmupSplash.tsx:205` — `const fading = initialized && minPassed && !blocked`
   - `src/renderer/src/components/system/WarmupSplash.tsx:160` — `return <p className="splash-name">{t('splash.warmupFailedNoDiag')}</p>` (never reached)
3. **Affected component / workflow / platform.** Start-up and repair. Desktop.
4. **Reproduction path / trigger conditions.** The folder with the downloaded tools cannot be read (wrong access rights).
5. **Technical explanation.** A failed answer is turned into an empty list of problems, which the start screen reads as "nothing is wrong". A text for this case exists, but the code around it never shows it.
6. **User impact.** The first download fails without a hint at the cause.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Treat a failed answer as blocked and show the existing text with "Try again".
9. **Alternatives considered and risks.** Keep a way to go on, so that Settings and the logs stay reachable.
10. **Verification.** `tests/renderer/warmup-splash.test.tsx`: a failed setup without details shows the message and the button.

---

### FUNC-055. Android: "Best (AV1/VP9)" delivers H.264 up to 1080p

1. **Finding / Problem.** The codec choice and the row's label promise AV1 or VP9. The engine prefers H.264 at the same resolution.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `apps/android/src/ui/InteractiveSheet.tsx:313` — `Best (AV1/VP9)`
   - `apps/android/src/ui/formatName.ts:7` — `export const codecName = (opt: 'best' | 'tv'): string => (opt === 'tv' ? 'MP4 · H.264' : 'AV1 · VP9')`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:582` — `# At one height: what the most players and TVs can play.`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:583` — `_VIDEO_RANK = {"h264": 5, "hevc": 4, "av1": 3, "vp9": 2, "vp8": 1}`
3. **Affected component / workflow / platform.** Interactive sheet, profiles, Downloads list. Android.
4. **Reproduction path / trigger conditions.** Choose "Best (AV1/VP9)" for a normal YouTube video at 1080p or lower.
5. **Technical explanation.** The order in the engine is a deliberate and tested choice for wide playback. The label is wrong. In the other direction, "Smart TV H.264" can deliver another codec when the site has no H.264, and the row keeps "MP4 · H.264".
6. **User impact.** Files are larger than expected, and the shown format is wrong. They play everywhere.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Rename the choice to "Best quality", and show the real codec and height on the finished row. The engine already sends both kinds of facts.
9. **Alternatives considered and risks.** Changing the order would break playback on older phones and TVs.
10. **Verification.** A result test: a finished row shows the codec and height from the engine's answer.

---

### FUNC-056. Android: "Open File" does not tell Android what kind of file it is

1. **Finding / Problem.** The button passes the type "anything" instead of video or audio, so Android offers every app that opens any file.
2. **Evidence.** Missing type: `VERIFIED` in code. What the phone then shows: `LIKELY`, not tried.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:867` — `val mimeType = call.getString("mimeType") ?: "*/*"`
   - `apps/android/src/bridge/installAndroidBridge.ts:625` — `const res = await CreelboxEngine.openSavedUri({uri: targetPath})`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:403` — `put("mimeType", mimeType)` (the type is known after the download, but `apps/android/src/bridge/downloadResults.ts` does not read it)
3. **Affected component / workflow / platform.** Downloads, "Open File". Android.
4. **Reproduction path / trigger conditions.** Finish a download and press "Open File".
5. **Technical explanation.** The type is sent by Kotlin, dropped in TypeScript, and missing again when the file is opened.
6. **User impact.** A long list of unsuitable apps instead of a video player. Choosing "Always" by mistake affects later files.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Store the type on the finished row and pass it on. For older rows, ask Android's `ContentResolver.getType`.
9. **Alternatives considered and risks.** Only asking `ContentResolver` in Kotlin needs no change in the queue; some folder providers answer with a general type.
10. **Verification.** `apps/android/tests/result-continuity.test.tsx`: opening a finished MP4 passes `video/mp4`. By hand on one phone.

---

### FUNC-057. Android: "Resume" on a waiting row does nothing

1. **Finding / Problem.** The details of a queued row show a "Resume" button. Pressing it has no effect.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `apps/android/src/AndroidApp.tsx:1425` — `{selectedQueueItem.status === QUEUE_STATUS.running ? 'Pause' : 'Resume'}`
   - `apps/android/src/bridge/installAndroidBridge.ts:400` — `if (item?.status === QUEUE_STATUS.pausedActive || item?.status === QUEUE_STATUS.pausedHeld) {`
3. **Affected component / workflow / platform.** Downloads, details. Android.
4. **Reproduction path / trigger conditions.** Queue two videos and open the details of the second.
5. **Technical explanation.** The screen knows only "running" and "everything else"; the bridge accepts paused rows only.
6. **User impact.** A button that looks broken. A waiting row cannot be paused from its details.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Show "Pause" for waiting rows as well; the bridge supports it.
9. **Alternatives considered and risks.** None simpler.
10. **Verification.** `apps/android/tests/queue-runs.test.tsx` or the smoke test: a waiting row offers "Pause", and it pauses.

---

### FUNC-058. Android: shared links are not queued as promised, and an unanswered one is replaced by the next

1. **Finding / Problem.** Two texts say that sharing a link to Creelbox queues it at once, without switching apps. In fact the app opens and asks. A second shared link replaces the first question.
2. **Evidence.** `VERIFIED` in code.
   - `apps/android/src/ui/PullScreen.tsx:230` — `anywhere on Android to queue immediately without switching apps.`
   - `apps/android/src/AndroidApp.tsx:947` — `in YouTube, Chrome, or any app to queue a link right away.`
   - `apps/android/src/AndroidApp.tsx:635` — `setSharedUrlSheet(url)` (one place for one link)
3. **Affected component / workflow / platform.** Sharing from other apps. Android.
4. **Reproduction path / trigger conditions.** Share a link, go back without answering, share another one.
5. **Technical explanation.** The sheet holds a single address. Links that arrive before the page is ready are all passed on, but each one overwrites the last.
6. **User impact.** Sharing several videos in a row keeps only the last one.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Keep the shared links in a list and show them one after the other or as a batch. Correct the two texts.
9. **Alternatives considered and risks.** Queuing at once, as the text says, would start requests without a tap; SEC-027 warns against that.
10. **Verification.** `apps/android/tests/android-smoke.test.tsx`: two shared links are both offered.

---

### FUNC-059. Android: the number of found links in Explore can belong to another tab

1. **Finding / Problem.** After switching tabs in Explore, the "N found" button still shows and lists the links of the previous tab.
2. **Evidence.** `VERIFIED` by reading the code.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:344` — `"select" -> {` (switches the tab, starts no new scan and clears nothing)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:139` — `if (tab.id == activeTabId) {` (pages in the background are not scanned)
   - `apps/android/src/ui/ExploreScreen.tsx:157` — `{detectedLinks.length > 0 ? (`
3. **Affected component / workflow / platform.** Explore tabs. Android.
4. **Reproduction path / trigger conditions.** Open a page with videos, open a second tab, switch between them.
5. **Technical explanation.** The app keeps one list for all tabs, and the list has no tab name. A scan that was started before the switch can also arrive after it.
6. **User impact.** The user may download a video from the wrong page.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Send the tab's id with each list, keep one list per tab, and scan again after a switch.
9. **Alternatives considered and risks.** Clearing the list on every switch is simpler, but shows "0 found" until the next scan.
10. **Verification.** A screen test: a list for tab 1 is not shown while tab 2 is active.

---

### FUNC-060. Android: search words with a dot open a broken address

1. **Finding / Problem.** Typing words such as "node.js tutorial" in Explore's address bar opens `https://node.js tutorial` instead of a search.
2. **Evidence.** `VERIFIED (reproduced)`.
   - `apps/android/src/ui/ExploreScreen.tsx:33` — `` if (/^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(trimmed)) return `https://${trimmed}` ``
3. **Affected component / workflow / platform.** Explore address bar. Android.
4. **Reproduction path / trigger conditions.** Type any phrase that begins with a word containing a dot.
5. **Technical explanation.** The pattern checks only the beginning of the text. Text with a space is never an address.
6. **User impact.** An error page instead of results.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Treat text with spaces as a search, or use desktop's address rules, which are already shared: `isExploreAddress` in `src/shared/sites/exploreAddress.ts`.
9. **Alternatives considered and risks.** An end marker in the pattern fixes this case, but not addresses with a path.
10. **Verification.** A table test for the function: words with a dot, a plain host, a host with a path, a full address.

---

### FUNC-061. Android: further small defects

1. **Finding / Problem.** Nine small defects with little effect each. They are grouped, because each needs only a few lines.
2. **Evidence.** `VERIFIED` by reading the code; none was tried on a phone.

   | What happens | Evidence |
   | --- | --- |
   | The "Saved" notification shows the web address when the row had no title yet, although the title is known by then | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:394` — `CreelboxDownloadService.notifyFinished(context, displayTitle, saved.second)` |
   | When joining the tracks fails, the second try can save a lower quality; the row does not say so | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:408` — `if (needsMux) put("height", json.optInt("height", 0))`; `apps/android/src/bridge/downloadResults.ts:32` does not read the height |
   | Cancel at the moment of saving: the file is saved, the row says "Cancelled" | `apps/android/src/bridge/downloadResults.ts:151` — `if (!row \|\| row.status === QUEUE_STATUS.done \|\| row.status === QUEUE_STATUS.cancelled) return null` |
   | "Queued 10 videos" also counts links that were skipped as duplicates | `apps/android/src/AndroidApp.tsx:451` — ``showToast(items.length > 1 ? `Queued ${items.length} videos` `` |
   | A cookies file that cannot be imported gives no message | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:581` — `call.resolve(JSObject().apply { put("cancelled", true) })` |
   | The theme "System" is read once and does not follow a change; the default is dark, while the design says "System" | `apps/android/src/AndroidApp.tsx:103` — `window.matchMedia('(prefers-color-scheme: dark)').matches`; `apps/android/src/AndroidApp.tsx:99` — `return 'dark'`; `dev-docs/android-design.md:73` — ``Default to `System` `` |
   | Pinning a sixth profile silently drops the fifth; hiding a pinned profile is forgotten in the stored pins | `apps/android/src/AndroidApp.tsx:357` — `[...prev.slice(0, 4), id]`; `apps/android/src/AndroidApp.tsx:384` — `setPinnedIds(prev => prev.filter(x => x !== id))` |
   | A failed background download gives no notification, although the channel's text speaks only of "finish or pause"; the filter "Choose format" can never match a row; the details show internal words such as `paused-active` | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxDownloadService.kt:150` — `description = "Notifies when downloads finish or pause."`; `apps/android/src/ui/DownloadsScreen.tsx:22` — `['needs', 'Choose format'],`; `apps/android/src/AndroidApp.tsx:1452` — `{selectedQueueItem.status}</span>` |
   | On Android 8 and 9, the same video in another quality overwrites the old file; from Android 10 on, a number is added | `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1018` — `val target = File(dir, filename)`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1020` — `FileOutputStream(target).use { output ->` |
3. **Affected component / workflow / platform.** Notifications, queue, settings, saving. Android.
4. **Reproduction path / trigger conditions.** As described in each row.
5. **Technical explanation.** Most follow from facts that Kotlin sends and TypeScript does not read, the pattern described in ARCH-007.
6. **User impact.** Unclear texts and small surprises. The last row can replace a better file with a worse one on old phones.
7. **Severity.** `P3` Low.
8. **Recommended fix.** Fix them together with the result type that ARCH-007 proposes, so that title, height, type and folder all arrive on the row. On Android 8 and 9, add a number when the name is taken.
9. **Alternatives considered and risks.** Fixing each alone is possible, but touches the same few functions several times.
10. **Verification.** `apps/android/tests/result-continuity.test.tsx` for title, height and late cancel; `apps/android/tests/android-smoke.test.tsx` for counts, theme and the filter; a Kotlin test for the free file name.

---

## 5. Media Pipeline & Format/Subtitle Preview-vs-Execution Parity Analysis

### 5.1 Desktop

Desktop decides once and passes the decision on. The screen and the job share the same functions, so a difference can arise only where a value is computed twice or is not known yet.

| What the screen shows | What is executed | Same? | Evidence |
|---|---|---|---|
| Format picked for one video | The same format ids | Yes | `VERIFIED (reproduced)`: the project's check `scripts/check-selection-parity.ts` compared 13,860 cases over 30 videos with yt-dlp 2026.08.19; 0 differ. The "smart TV" goal had 0 misses |
| Subtitle tracks for one video | The same tracks | Yes | Same check: 441 cases over 18 videos; 0 differ |
| Quality for playlists and batches | A rule that yt-dlp applies to each video at download time | Not shown per video | By design: the screen shows the rule, not a promise per video. The row reports a lower quality when a site withholds formats |
| Pick after Retry | What the screen shows | Yes, but it is the wrong pick | FUNC-005 |
| File name in the wizard and the queue | The bound name of the job | Yes | The same function `bindJobFilename` serves both; the exceptions are FUNC-039, FUNC-008 and FUNC-009 |
| Automatic captions as ASS | Saved as SRT | Yes | The screen says so. `packages/yt-dlp-bridge/src/workflow.ts:739` — `return input.auto && input.format === 'ass' ? 'srt' : input.format` |
| Embedded subtitles | MKV file | Yes | The screen shows the container |
| Part of a video | The part, without SponsorBlock and chapters, with the times in the name | Yes | Built in `src/main/services/phases/mediaRequest.ts` |
| Expected size | Used for the space check | Yes, when the site names the sizes | Unknown sizes fall back to a fixed minimum of free space |
| Quality in the row when the file already existed | Nothing is downloaded | **No** | FUNC-011 |
| Chapters for sound-only profiles | Never embedded | **No** | FUNC-049 |
| "Best quality" for MP3, M4A, Opus in a profile | 192 kbps | **No** | FUNC-026 |
| Waiting times under "Custom" | None, except 3 seconds for subtitles | **No** | FUNC-024 |

**Stored answer of the link check.** The answer is reused for the download, so the formats are the ones the user saw. It is kept for 24 hours. When it no longer works, one fresh check follows, and yt-dlp then applies the same format ids or rule. This path was read in `src/main/services/phases/VideoPhase.ts` (`runWithInfoJsonFallback`). It works, with the one exception in FUNC-003.

**The project's second check fails on this computer.** `scripts/check-filename-parity.ts`, a part of `bun run check`, stopped before comparing anything: `Why $HOME rules · {title} [{id}]: bind failed (path-too-deep)`. The script works in a temporary folder whose path is too long for the Windows budget. This is the same large reserve as in FUNC-009. File names were therefore compared only by the audit's own smaller scripts, and the check gives no protection to anyone who develops on Windows.

### 5.2 Android

On Android, screen and engine share no code for this. The screen sends a wish (largest height, goal, sound only), and Python chooses the tracks later.

| What the screen shows | What is executed | Same? | Evidence |
|---|---|---|---|
| Six fixed qualities | The best track within the limit | Mostly | The link check returns the real formats (`apps/android/android/app/src/main/python/creelbox_engine.py:521` — `"formats": formats,`), but no screen reads them. When a site offers only larger whole files, one of these is taken; a test expects that |
| "Best (AV1/VP9)" | H.264 first at the same height | **No** | FUNC-055 |
| "Smart TV H.264" | H.264 if there is any, else another codec | Mostly | The row keeps "MP4 · H.264" in both cases |
| Any quality, on a site with separate HLS tracks | Fails | **No** | FUNC-030 |
| Quality, when joining the tracks fails | One second try, maybe at a lower quality | **No** | FUNC-061 |
| English subtitles as `.vtt` | Exactly the track `en`, in any of several formats | **No** | FUNC-034 |
| Number of videos in a list | The first 200 | **No** | FUNC-036 |
| Folder "Save to" | The profile's name after cleaning; Downloads if the folder cannot be written | Mostly | ARCH-007 |
| File name | Title and id, cut to 230 bytes | Not shown before | The pattern stored on the row (`apps/android/src/AndroidApp.tsx:216` — `filenameTemplate: '%(title)s [%(id)s].%(ext)s'`) is never sent to the engine. Both agree today only because both are fixed |

**One change covers most of these rows:** let the engine's answer carry the real height, codec, container, subtitle count and "list was cut", and show them on the finished row and in the Interactive sheet. Kotlin already sends several of these values.

---

## 6. Edge Cases & Failure-Path Resilience Matrix

"Good" means that the user keeps the data and gets a usable message. The last column says how the row was checked.

| Case | Desktop | Android | Checked by |
|---|---|---|---|
| Connection lost during a download | Partial file kept | Held and resumed, or "Failed" with the partial file deleted, depending on which message comes first: FUNC-002 | Run |
| Retry or resume while still offline | Partial file deleted: FUNC-001 | Held until the network returns; good | Run |
| Offline with SponsorBlock on | "Done" without a file: FUNC-003 | Not offered | Run |
| Rate limit (429) | Site is paused, rows wait and show the time; a single Resume loses the partial file: FUNC-001 | Message; the user retries | Run (desktop), code (Android) |
| Bot check on YouTube | Several clients are tried, then advice; FUNC-005 | Advice | Run (desktop), code (Android) |
| Disk full during the download | Own message, partial file kept; the next retry can delete it: FUNC-001 | Not checked before the start: FUNC-029; own message, but the file is deleted: FUNC-002 | Run (desktop), code (Android) |
| Folder not writable | Own message before the start; good | Falls back to Downloads without a word: ARCH-007 | Code |
| yt-dlp ends well but saved nothing | Shown as finished, except for posts with several items: FUNC-003 | Own error `no_output`; good | Code |
| File with the same name exists | "Done", nothing downloaded: FUNC-011; sound removed: FUNC-004 | Android 10+: a number is added; 8 and 9: overwritten: FUNC-061 | Run (desktop), code (Android) |
| Empty or damaged file with the same name | Counts as finished: FUNC-011 | As above | Code |
| Joining or post-processing fails | Partial data kept for a retry; good | One second try, then the file is deleted | Code |
| Pause or cancel during post-processing | Temporary file removed, video kept; good | Cancel while saving: file saved, row "Cancelled": FUNC-061 | Code |
| App ended by force during a download | Rows return as waiting; progress of the last attempt is lost, as documented | Rows return as paused, bytes kept; good | Code |
| Quit during downloads | Asks, saves, stops; good | Not applicable | Code |
| Paused row removed after a restart | Partial file stays: FUNC-013 | Working folder removed; good | Run (desktop), code (Android) |
| Private, deleted, members-only video | Own messages; "This video is private" in one wording is missed: FUNC-045 | Own advice; FUNC-035 | Run |
| Age limit | Sign-in advice; FUNC-018 | Sign-in advice; FUNC-035 | Code |
| Blocked in the country | Recognised in one wording, not in the rights holder's: FUNC-045 | Same package | Run |
| Copy protection (DRM) | Own message, no retry; good | Own message, no retry; good | Code |
| Live stream | Recorded by yt-dlp; the wizard does not mark it as live, and a pause may restart the recording | Not examined | `NOT VERIFIED` |
| Premiere or event that has not begun | yt-dlp's raw text: FUNC-045 | Same package | Run |
| Playlist with failing items | Each item is a row of its own; the others go on; good | Same; but a list that cannot be read stops the batch: FUNC-033 | Code |
| Playlist over the limit | Notice and a way to load more; good | Cut silently at 200: FUNC-036 | Run (Android), code (desktop) |
| Unavailable entries inside a list | Left out or shown as missing; good | Left out; numbers keep their place; good | Code |
| Link with an empty `list=` | Asks about a list that does not exist; small nuisance, no finding | Treated as one video | Run |
| Very long titles, emoji, right-to-left text | Cut at whole characters, within the system's limit; good | Cut at 230 bytes at whole characters; good | Run (desktop), tests read (Android) |
| Names that Windows forbids | Replaced; good | Signs that Android forbids are replaced; good | Code |
| Deep folder on Windows | Names in lists are cut early (at 41 of 104 characters in one example): a trade-off that ADR 0004 accepts. False warning for untitled rows: FUNC-009 | Not applicable | Run |
| Same link added twice | Refused with a message; a retry of an old row gets past it: FUNC-044 | Refused with a message; good | Run |
| Folder scan of a playlist folder | Finds files with `[id]` in the name. Files named by a pattern without the id, and rare types (`aac`, `mka`, `flv`, `ts`, `3gp`), are not found. Documented limits, no finding | Not applicable | Code |
| Cookies file deleted, read-only or damaged | FUNC-016, FUNC-015 | Import fails silently: FUNC-061 | Run (desktop), code (Android) |
| Token page stalls | Link checks blocked: FUNC-014 | Not applicable | Run |
| Four rows paused | Queue stops silently: FUNC-012 | Queue goes on; good | Run (desktop), code (Android) |
| Start without network, tools installed | Starts with the installed tools; good. Traffic dropped silently: FUNC-053 | Starts; good | Code |
| First start without network | Repair screen with Retry; good | Tools are part of the app; good | Code |
| Installed yt-dlp damaged | Size and checksum are checked, fetched again; good | Goes back to the built-in version; good | Code |
| Update fails while installing | Restarts on the old version; good | ARCH-024 | Code |
| Active profile deleted | "Balanced" becomes active; good | First profile becomes active; good | Code |
| Last visible profile deleted | None left: FUNC-052 | Not examined | Run |

---

## 7. Functional Strengths Worth Preserving

These parts work well. A fix for the findings above should not weaken them.

| Strength | Why it matters | Evidence |
|---|---|---|
| Format and subtitle choice is compared with yt-dlp itself | A difference between screen and result is found before release | `scripts/check-selection-parity.ts` |
| Every change of the queue goes through one function, and bulk work schedules once | Few places where a row can end in a wrong state | `src/main/services/QueueService.ts:669` — `if (this.bulkDepth === 0) this.recomputeSchedule()` |
| Rows are marked as waiting before the app quits | Slow stops do not lose rows | `src/main/services/download/queueSuspendForExit.ts:36` — `// pending: a stop that outlasts the quit budget must not leave earlier rows` |
| One damaged row does not lose the queue | Each row is checked on its own | `src/main/stores/QueueStore.ts:187` — `// Each row is migrated and validated on its own: a row this version cannot` |
| Temporary folders are deleted only inside the output folder | A wrong path cannot delete other files | `src/main/services/download/cleanup.ts:19` — `export function isContainedTempDir(tempDir: string, outputDir?: string): boolean {` |
| Edits survive a retry of the link check | Users do not have to choose again | `tests/renderer/wizard-retry-keeps-edits.test.tsx` |
| Each Explore run gets its own cookie file, deleted afterwards | No damage by parallel runs; the model for FUNC-015 | `src/main/services/ExploreSessionService.ts:152` — `async withJar<T>(scope: ExploreCookieScope, fn: (jarPath: string) => Promise<T>): Promise<T> {` |
| Permission to use an account is asked again right before the start | Signing out takes effect at once | `src/main/services/YtDlp.ts:771` — `private async invokeIfStillAuthorized(` |
| An unusable proxy blocks Explore instead of connecting directly | No accidental exposure of the address | `src/main/services/explore/ExploreViewHost.ts:731` — `private refuseProxy(tab: ExploreHostTab, view: WebContentsView): void {` |
| Settings are written in order, and a failed write shows what is really stored | The screen does not lie after an error | `src/renderer/src/store/systemSlice.ts:50` — `let settingsWriteQueue: Promise<void> = Promise.resolve()` |
| Setup stops only when nothing moves for ten minutes | Slow lines can finish | `src/main/services/WarmupService.ts:22` |
| A failed update restarts the old version | The app is never left half closed | `src/main/ipc/registerUpdaterHandlers.ts:152` |
| Android names every run | A late answer from an old run cannot change a new one | `apps/android/src/bridge/installAndroidBridge.ts:292` — `const runId = newRunId()` |
| Android resumes only the same link, item and tracks | No mixed files | `apps/android/android/app/src/main/python/creelbox_engine.py:1062` — `_keep_only_partials_of(source, out_dir, cookiefile)` |
| Android catches up on results it missed | A download that ended while the page was gone is not lost | `apps/android/src/bridge/installAndroidBridge.ts:222` — `const catchUp = async (): Promise<void> => {` |
| Android picks tracks that its own version can join | Fewer failed joins | `apps/android/android/app/src/main/python/creelbox_engine.py:595` — `def _can_mux(container: str, video: str, audio: str, sdk_int: int) -> bool:` |

---

## 8. Open Functional Questions & Runtime Scenarios Requiring Live Verification

### 8.1 Scenarios for a live test

| # | Platform | Scenario | What it decides |
|---|---|---|---|
| 1 | Desktop | Unplug the network during a large download, press Retry while offline, reconnect | Confirms FUNC-001 end to end |
| 2 | Android | Flight mode, and a change from Wi-Fi to mobile data, during a 500 MB download on two phones | How often FUNC-002 happens; which event comes first |
| 3 | Desktop, Windows 11 and GNOME | Hide to the tray, start the app again; minimise and choose "Open Creelbox" | FUNC-023, FUNC-051 |
| 4 | Desktop, Windows build | "Check for updates" with a newer version published | The final text in FUNC-022 |
| 5 | Desktop | Logs of real users: link checks that never start yt-dlp | Severity of FUNC-014 |
| 6 | Desktop | A cookies file with parallel downloads for an hour; a read-only file with the packaged yt-dlp | Frequency of FUNC-015; exit code in FUNC-016 |
| 7 | Desktop | Open a `twitter.com` link in Explore while signed in to X | Whether FUNC-017 repairs itself |
| 8 | Desktop | A Shorts-only and a Topic channel | FUNC-007 |
| 9 | Desktop | Live stream: start, pause, resume, cancel | From yt-dlp's source, a pause seems to restart the recording and a cancel deletes it. No document says what is intended |
| 10 | Desktop | Quit during a download and during joining; look for remaining processes | The quit step waits for the queue to be saved, not for the processes |
| 11 | Desktop | Pull out a USB or network drive during a download | Message and state of the row |
| 12 | Android | Vimeo and two other sites with separate HLS tracks | FUNC-030 |
| 13 | Android | "Open File" after saving to Downloads and to a chosen folder | FUNC-056 |
| 14 | Android | Share a link, answer it, open the app again from "Recents" | Whether the old question returns (`POSSIBLE`, from reading `MainActivity.kt`) |
| 15 | Android | A video filmed upright, after joining | Whether the picture keeps its rotation (`POSSIBLE`; no rotation is set in the code) |
| 16 | Android | Long download with the screen off | Whether the phone sleeps; no wake lock was found |

### 8.2 Not covered

- Neither app was started. Layout, focus, dialogs, notifications, drag and drop and system shortcuts are checked by reading only.
- No live site was contacted, so no statement is made about which sites work today.
- Files not read, or read only in part: `cueDedupe.ts`, `cueOverlap.ts`, `exploreAdBlockEngine.ts`, `SuspectSignInStore.ts`, `signInHandlers.ts`, `ExploreToolbar.tsx`, `ExploreSettingsPanel.tsx`, `ExploreModeNudge.tsx`, `ExploreNotice.tsx`.
- The local control interface was followed only where it shares the intake path. Its security is covered by AUD-001.
- yt-dlp was run as Python source (2026.08.19 for selection and channels, 2026.12.12 for downloads and cookies), not as the packaged program.

### 8.3 Checks run

| Check | Result |
|---|---|
| `scripts/check-selection-parity.ts` with the stored yt-dlp, offline | Passed: 13,860 format cases and 441 subtitle cases, 0 differ |
| `scripts/check-filename-parity.ts` | **Failed** on this Windows computer before comparing: `path-too-deep` (section 5.1) |
| The audit's own scripts with the project's modules | Faults reproduced as marked in section 4. All scripts were outside the repository and have been deleted |
| Texts of 49 languages against English | No wrong placeholders. Three newer texts are missing in all 49: `errors.sourceItemMissing`, `settings.androidWifiOnly.label` and `settings.androidWifiOnly.description` |
| Unit tests, end-to-end tests, builds, Gradle | Not run, as the task requires |

### 8.4 Decisions for the owner

| # | Question | Why it is open |
|---|---|---|
| 1 | What should a second download of the same video do: skip with a notice, ask, or save under another name? | FUNC-011 needs an answer; FUNC-004 needs a guard in any case |
| 2 | Should "Use" on a hidden profile show it again, or be disabled? | FUNC-025 |
| 3 | Should a plain channel link bring only videos, or also Shorts and live streams? | FUNC-007 |
| 4 | Should sharing to the Android app queue at once, as the text says, or ask? | FUNC-058 against SEC-027 |
| 5 | After the six-hour limit, should the Android queue go on when the app is opened (as the plan says) or wait for the user (as the tests say)? | FUNC-028 |
| 6 | Saving an edited profile also makes it the active one, without saying so. Is that wanted for edits as well as for new profiles? | Tests expect it, so it is not a finding |
| 7 | What should pausing a live recording mean? | Scenario 9 |
| 8 | Three stored settings are never read: `rememberLastOutputDir`, `shareInlineCardDismissed` and `shareHighValueBannerDismissed` (`src/shared/schemas.ts:665`, `src/shared/schemas.ts:739`, `src/shared/schemas.ts:740`). Remove or connect them? | No visible effect today |
