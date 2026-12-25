# 03: Performance and Reliability Audit

| | |
|---|---|
| **Task** | AUD-003 |
| **Project** | Creelbox (fork of Arroxy): desktop app and Android app |
| **Commit** | `39e722d1`, branch `main` |
| **Method** | The code of the hot paths was read. Pure modules of the project were then run in small scripts outside the repository, with invented data, on one Windows 11 computer. Creelbox itself was not started, nothing was built, and there was no network access |
| **Input** | `00-project-discovery.md` (DISC-001), `01-security-audit.md` (AUD-001), `02-architecture-audit.md` (AUD-002), `04-modernization-audit.md` (AUD-004), `05-functional-audit.md` (AUD-005), `06-platform-audit.md` (AUD-006) |

**How to read the evidence labels**

| Label | Meaning in this report |
|---|---|
| `VERIFIED (measured)` | The time, size or number was measured with the project's real code or its real library |
| `VERIFIED (reproduced)` | The faulty result was produced with the project's real code and a fake surrounding |
| `VERIFIED` | Follows directly from the code that was read; it was not run |
| `LIKELY` | The code supports it, but one step depends on a program or system that was not run |
| `POSSIBLE` | A suspicion that needs a test |
| `NOT VERIFIED` | Not checked, with the reason given |
| `NOT APPLICABLE` | Does not concern this project |

No finding was observed in a running Creelbox. Numbers marked "calculated" are the product of measured values, not measurements.

---

## 1. Executive Performance & Reliability Summary & Severity Breakdown (`P0`–`P3`)

### 1.1 Verdict

**The app is built to work with large queues, and most hot paths are fast. The weak points are elsewhere: how often it saves, and what it does when a connection fails.** No finding loses finished files or makes normal use impossible, so there is no `P0` and no `P1`.

**Four patterns explain most findings:**

- **Too much work for a small change.** The desktop rewrites the whole queue file at each change: 26 ms with 150 rows, 49 ms with 500, 192 ms with 2,000, and 13 times for one download (PERF-002). The link field cleans all links again at each key: 127 to 152 ms with 500 links (PERF-003). Android saves the queue once per row when the connection changes (PERF-025).
- **Connection problems are not seen as such.** The desktop queue starts one row after another while the computer is offline (PERF-004), retries a direct transfer three times without a pause (PERF-005), and does not notice when FFmpeg waits for a dead connection (PERF-006). On Android, "Pause" and "Cancel" do nothing while the server is silent (PERF-008).
- **A crash costs more than intended.** After a crash or power cut, running downloads start from zero although their data is still on disk and the project's own decision says they must continue (PERF-001).
- **Some things are never cleaned up:** old yt-dlp versions (PERF-009), playlist lists (PERF-015), Android working folders without a row (PERF-028), and tabs in Explore (PERF-020, PERF-029).

**One earlier finding needs a correction:** an HD download on Android needs three times its size while saving, not twice as stated in FUNC-029 (PERF-007).

**What this audit cannot say:** how fast the app feels. Start time, memory, drawing and everything on a phone need a running app and a clean release build. The builds on this computer are older than the audited commit, and the desktop one contains test switches (section 5.1). Section 9 lists 19 measurements.

### 1.2 Severity

| Severity | Desktop | Android | Both | Total |
|---|---|---|---|---|
| `P0` Critical | 0 | 0 | 0 | 0 |
| `P1` High | 0 | 0 | 0 | 0 |
| `P2` Medium | 6 | 2 | 0 | 8 |
| `P3` Low | 15 | 8 | 1 | 24 |
| **Total** | **21** | **10** | **1** | **32** |

How severity was set: `P1` loses or damages user data in normal use, or makes normal use impossible. `P2` breaks or clearly slows a normal workflow at a realistic size. `P3` is small, rare, or matters only at an extreme size. Findings whose cost could not be measured without a running app were given the lower level.

### 1.3 Suggested order of work

| Step | Findings | Why together |
|---|---|---|
| 1. Saving the queue | PERF-002, PERF-011, part (a) of PERF-023, with ARCH-001 | One function. The biggest gain for large queues, and ARCH-001 must not be carried over into the new version |
| 2. Partial files after a crash | PERF-001, with FUNC-001 and FUNC-013 | All three decide when a partial file is kept |
| 3. Lost connections, desktop | PERF-005 first (one argument), then PERF-004, PERF-006 | Same tests: a local server that refuses, stops or stays silent |
| 4. Link field | PERF-003, PERF-017 | Same files and tests |
| 5. Android download | PERF-007, PERF-027, PERF-008, PERF-024, with FUNC-002 and FUNC-029 | Same part of the native code; needs one round of device tests |
| 6. Small clean-ups, a few lines each | PERF-010, PERF-009, PERF-015, PERF-014, PERF-013, PERF-032, PERF-025, PERF-030, PERF-028 | Independent of each other, low risk, easy to test |
| 7. Measure first, then decide | PERF-019, PERF-020, PERF-029, PERF-026, PERF-018, PERF-031 | The benefit is not proven without numbers from a running app |
| 8. When there is time | PERF-012, PERF-016, PERF-021, PERF-022, rest of PERF-023 | Rare or small |

### 1.4 All findings

| ID | Severity | Classification | Platform | Finding |
|---|---|---|---|---|
| PERF-001 | `P2` | `VERIFIED (reproduced)` | Desktop | After a crash, running downloads start again from zero |
| PERF-002 | `P2` | `VERIFIED (measured)` | Desktop | The whole queue file is rewritten on every change |
| PERF-003 | `P2` | `VERIFIED (measured)` | Desktop | The link field cleans every pasted link again on each key press |
| PERF-004 | `P2` | `VERIFIED (reproduced)` queue; pace `NOT VERIFIED` | Desktop | A lost connection turns the rest of the queue into errors |
| PERF-005 | `P2` | `VERIFIED` arguments; effect `LIKELY` | Desktop | Direct downloads retry only three times and without a pause |
| PERF-006 | `P2` | `VERIFIED` no limit; endless wait `LIKELY` | Desktop | A dead connection can hold the queue for ever when FFmpeg downloads |
| PERF-007 | `P2` | `VERIFIED` | Android | HD downloads need three times their size when saving |
| PERF-008 | `P2` | `VERIFIED (measured)` scaled; frequency `LIKELY` | Android | Pause and cancel do not work while the server is silent |
| PERF-009 | `P3` | `VERIFIED` | Desktop | Old yt-dlp versions are never deleted, and each is stored twice |
| PERF-010 | `P3` | `VERIFIED (measured)` | Desktop | While rows wait for a site, every progress report writes a long log line |
| PERF-011 | `P3` | `VERIFIED (measured)`; frequency `POSSIBLE` | Desktop | A locked queue file freezes the app for a second per save |
| PERF-012 | `P3` | `VERIFIED` in code | Desktop | A signed-in link check waits inside its slot and then reports a false time-out |
| PERF-013 | `P3` | `VERIFIED` in code | Desktop | The title search throws a complete link check away |
| PERF-014 | `P3` | `VERIFIED` | Desktop | Saved link details are cleaned only at start |
| PERF-015 | `P3` | `VERIFIED (measured)` | Desktop | Saved playlist lists are never deleted |
| PERF-016 | `P3` | `VERIFIED` in code; trigger `POSSIBLE` | Desktop | A damaged FFmpeg with the right size is never replaced |
| PERF-017 | `P3` | `VERIFIED (measured)` cost; harm `POSSIBLE` | Desktop | Some text patterns need seconds for unusual text |
| PERF-018 | `P3` | `VERIFIED (measured)` in part | Desktop | The window waits for the queue and three other steps |
| PERF-019 | `P3` | `VERIFIED` in code; cost `NOT VERIFIED` | Desktop | Every start loads YouTube in a hidden window |
| PERF-020 | `P3` | `VERIFIED` in code; memory `NOT VERIFIED` | Desktop | Explore tabs have no limit and are rarely released |
| PERF-021 | `P3` | `VERIFIED (measured)` | Desktop | Reading a large playlist answer costs more than it should |
| PERF-022 | `P3` | `VERIFIED (measured)` | Desktop | "Save diagnostics" blocks the app for about a second |
| PERF-023 | `P3` | `VERIFIED (reproduced)`, one part `POSSIBLE` | Desktop | Three small reliability faults |
| PERF-024 | `P3` | `VERIFIED (measured)` | Android | Cancelled link checks keep threads that downloads need |
| PERF-025 | `P3` | `VERIFIED (measured)` | Android | Losing or regaining the network saves the queue once per row |
| PERF-026 | `P3` | `VERIFIED (measured)` on a desktop | Android | Each progress report draws the whole list again |
| PERF-027 | `P3` | `VERIFIED` | Android | A failed save leaves a cut-off video under its final name |
| PERF-028 | `P3` | `VERIFIED` | Android | Working folders without a row are never deleted |
| PERF-029 | `P3` | `VERIFIED` in code; effect `LIKELY` | Android | Explore tabs have no limit and ignore low memory |
| PERF-030 | `P3` | `VERIFIED` in code; damage `POSSIBLE` | Android | "Clear temporary files" also deletes files in use |
| PERF-031 | `P3` | `VERIFIED`; effect `NOT VERIFIED` | Android | Small costs at start and in memory |
| PERF-032 | `P3` | `VERIFIED (measured)` | Desktop + Android | Every font is shipped twice |

---

## 2. Prior-Audit Performance & Reliability Cross-Reference (`SEC` / `ARCH` / `MOD` / `FUNC` / `PLAT`)

These points were found by earlier audits. They belong to performance or reliability as well, but are **not** repeated as findings here. The last column says what this audit adds.

| ID | Topic for performance or reliability | What this audit adds |
|---|---|---|
| ARCH-001 | One invalid row stops all queue saving | PERF-002 and PERF-011 change the same function; fix them together |
| ARCH-002 | A channel link reads every upload before the first download (Android) | Nothing new; see the Android limits in section 7 |
| ARCH-003, MOD-007 | Android saves only 150 rows, in storage that the system may clear | Cost of saving on Android: section 3.7 |
| ARCH-004 | A start error leaves an invisible app | PERF-018 touches the same code |
| ARCH-005, ARCH-015 | One bad value or an unreadable file resets settings or the whole queue | The write itself is safe on the desktop; see the file table in section 7.4 |
| ARCH-007, ARCH-024 | Android reports failures as success; a crashed Explore page ends the app | Not repeated |
| ARCH-008 | One drawing error blanks the window | Not repeated |
| ARCH-014 | `AndroidApp.tsx` is one large component | Measured cost of drawing it: section 3.7 |
| ARCH-017 | Decisions after a failure are spread over eight modules | PERF-004, PERF-005 and PERF-006 are three gaps that a single place would have shown |
| ARCH-018, ARCH-019 | Two copies of "tools are ready"; four narrow races | No further race was found in the reviewed parts |
| MOD-002 | Two Electron functions disappear in versions 46 and 47 | No effect on speed |
| MOD-016, MOD-018 | Download client ignores the proxy; own macOS updater | The macOS update starts again from zero after a break (section 7.1) |
| MOD-019, FUNC-028 | Six-hour limit of the Android service | Not repeated |
| FUNC-001, FUNC-013 | A retry deletes the partial file; cancel after a restart leaves it | PERF-001 must be fixed together with both |
| FUNC-002, FUNC-029 | Android: partial file lost after a failure; free space not checked | See the Android part of section 7 |
| FUNC-014 | A stuck token page blocks all link checks | PERF-019 is about the cost of the same page at start, PERF-012 about another way to block the slots |
| FUNC-015 | The user's cookies file can be destroyed by parallel runs | Not repeated |
| FUNC-019 | Signed-in rows wait long without a reason on screen | PERF-012 is a different cause with a similar picture |
| FUNC-040, FUNC-041 | Links are cleaned differently in window and main process | The fix of PERF-003 must not widen that gap |
| FUNC-042 | "Cancel all" leaves an automatic retry behind | PERF-023 covers the many saves of such retries |
| FUNC-053 | Every start waits a minute on a network that drops traffic | Confirmed as the longest known start delay; no second finding |
| PLAT-003, PLAT-031 | Android: change to mobile data not noticed; two answers to "connected?" | PERF-004 is the desktop counterpart |
| PLAT-004 | Android: nothing keeps the processor awake | Not repeated |
| PLAT-007 | A setup lock left behind blocks the tool download | Not repeated |
| PLAT-015 | FFmpeg can live on after a crash (macOS, Linux) | PERF-001 describes the state of the queue after the same crash |
| PLAT-021 | Setup ends the app without saving | One of the triggers of PERF-001 |
| PLAT-022 | A virus scanner can fail the tool setup | PERF-011 is the same effect on the queue file |
| SEC-002, SEC-019 | Tool index: wrong key, old versions and unlimited size accepted | PERF-009: what was loaded is never removed |
| SEC-010 | "Clear" on Android leaves data behind | See the limits table in section 6 |
| SEC-017, SEC-026 | Content of the logs | Only the amount and cost of logging are covered here: PERF-010, PERF-022 |
| SEC-018 | Answers of a helper request have no size limit | Not repeated |
| SEC-022 | Privacy statements | PERF-019: the same request, seen as cost |
| R-12 | Memory needed by the project's own checks | Not repeated; concerns developers only |

---

## 3. Quantitative Baselines & Pure-Module Micro-Benchmark Results

### 3.1 Conditions

| Point | Value |
|---|---|
| Computer | Windows 11 Home 10.0.26300, x64, SSD |
| Runtime | Node.js v22.17.0 (V8 12.4.254.21-node.26). The project pins 24.21.0; Electron 45.7.0 brings its own newer V8, so absolute times in the app will differ |
| Bundling of the scripts | Bun 1.4.5 (the project pins 1.4.2) |
| Method | Real project modules, copied by a bundler into scripts outside the repository. `electron` and `electron-log` were replaced by empty stand-ins, except where the text names the real library |
| Repetitions | 7 to 300 per case, at least 3 for the largest ones. "Median (p95)". With fewer than 20 repetitions, p95 is the slowest run |
| Accuracy | Other programs ran on the computer. Two runs of the same case differed by a factor of up to 2. Use the numbers for sizes and growth, not for comparing single milliseconds |
| Not included | Drawing by React, Electron's message transport, a slow disk, a virus scanner |

### 3.2 Link parsing and cleaning

`parseBulkUrls` (`src/shared/bulkUrls.ts:198`), `cleanUrl` (`src/shared/cleanUrl.ts`), `cleanDeckPasteText` (`src/renderer/src/components/wizard/urlDeckHelpers.ts:8`). Input: mixed YouTube links with tracking parts, one per line. Two values mean two runs; the higher one was taken while the computer was busy.

| Measurement | 100 links (7 KB) | 500 links (33 KB) | 2,000 links (134 KB) |
|---|---|---|---|
| Cold process, first call, simple cleaner | 5.9 ms | 15.2 ms | 49.1 ms |
| Warm, simple cleaner, median (p95) | 3.0 (10.6) ms | 7.9 (12.9) ms | 25.4 (31.8) ms |
| Warm, complete cleaner, median | 35 to 37 ms | 138 to 152 ms | 332 to 672 ms |
| Warm, complete cleaner, p95 | 91 to 99 ms | 169 to 271 ms | 774 to 890 ms |
| Paste clean-up, median | 32 to 79 ms | 184 to 542 ms | 715 to 1,273 ms |

Loading the complete cleaner: 10 to 11 ms once, about 0.9 MB of memory. The kept result of 2,000 parsed links: 0.4 MB. Upper limit of the input, 512 KB of short links, simple cleaner: 162 to 181 ms.

### 3.3 Queue

Rows are realistic YouTube rows with a 1080p profile; half are finished and hold one file each. "Save" is the complete path of `QueueStore.save` with the real `conf` 16.0.0 on an SSD.

| Measurement, median (p95) | 150 rows | 500 rows | 2,000 rows |
|---|---|---|---|
| File size on disk | 218 KB | 728 KB | 2,914 KB |
| Schema check of all rows | 13.7 (20.8) ms | 10.4 (14.4) ms | 37.8 (47.6) ms |
| JSON text of all rows | 2.6 (4.7) ms | 6.9 (10.1) ms | 25.7 (29.9) ms |
| **One complete save** | **26 (42) ms** | **49 (62) ms** | **192 (239) ms** |
| Processor time of one save | 30 ms | 42 ms | 204 ms |
| Read and check at start | 32 (40) ms | 59 (74) ms | 168 (212) ms |
| One progress report in the main process | 0.01 (0.02) ms | 0.03 (0.04) ms | 0.13 (0.16) ms |
| Window: `applyQueueProjectionBatch`, 4 changed rows | 0.06 (0.10) ms | 0.17 (0.22) ms | 0.45 (0.92) ms |
| Window: `filterQueue` without a filter | 0.01 (0.06) ms | 0.02 (0.05) ms | 0.14 (0.37) ms |
| Window: `filterQueue` with search text | 0.6 (1.7) ms | 1.1 (1.5) ms | 5.3 (9.2) ms |
| Window: `queueSites` | 0.3 (0.5) ms | 0.8 (1.1) ms | 3.7 (5.9) ms |
| Window: `queueGroupCounts` | 0.03 (0.06) ms | 0.04 (0.05) ms | 0.17 (0.41) ms |

2,000 rows need 4.0 MB of memory. The first series (150 rows) includes the warm-up of the engine, so its schema check looks slower than the one with 500 rows.

| Number of complete queue saves | Result |
|---|---|
| One merged download, 440 progress reports | 13 (2 at the start, 11 for stages and files, 0 for progress) |
| Titles of 100 rows that had none | 101 |
| "Clear finished" with 2,000 rows | 1 save, 2,000 messages to the window, 149 ms (500 rows: 19 ms) |
| Restart with 50 / 200 overdue automatic retries | 101 / 401 |

### 3.4 Formats and progress lines

| Measurement, median (p95) | Result |
|---|---|
| Profile choice (`prepareForSort`, `sortFormats`, `selectFormats`), 50 / 100 / 400 formats | 1.6 (4.9) / 2.3 (3.4) / 9.2 (16.6) ms |
| `sortFormatsByQuality`, 50 / 100 / 400 formats | 0.07 (0.16) / 0.11 (0.18) / 0.81 (1.39) ms |
| `ProgressParser.consume`, 10,000 progress lines, one call each | 169 (297) ms, that is 0.017 ms per line |
| The same as one block of text | 96 (134) ms |
| 10,000 other yt-dlp lines / 10,000 FFmpeg status lines | 55 (79) / 73 (86) ms |
| Memory left after 320,000 lines | 1.8 MB |

### 3.5 Reading files and answers

| Measurement, median | Result |
|---|---|
| Playlist lists, one save, 10 / 50 / 200 lists of 200 videos | 21 / 52 / 230 ms (0.3 / 1.3 / 5.1 MB) |
| Playlist lists, one read | 3 / 11 / 72 ms |
| Link check answer with 200 / 1,000 / 5,000 entries, put together from 64 KB pieces | 2.3 / 47 / 394 ms |
| SHA-256 of 18 MB / 36 MB, file already in memory | 109 / 202 ms |
| `redactDiagnosticLog`, 1 / 5 / 10 MB of log text | 129 / 560 / 1,042 ms |
| Save while another process holds the file (Windows) | 1,016 ms, then an error |

### 3.6 Safety of the text patterns

Each pattern was run on text built to be as slow as possible. Below 10 ms for 8,000 characters counts as harmless.

| Pattern or function | 2,000 characters | 8,000 | 32,000 | Verdict |
|---|---|---|---|---|
| `parseBulkUrls`, run of `!` before a letter | 7.6 ms | 91.8 ms | 1,464 ms | Quadratic, PERF-017 |
| `parseBulkUrls`, run of `/` | 4.7 ms | 77.3 ms | 1,310 ms | Quadratic, PERF-017 |
| `parseBulkUrls`, `!)` repeated | 8.8 ms | 80.6 ms | 1,795 ms | Quadratic, PERF-017 |
| `classifyClipboardText`, run of `!` | 7.2 ms | 122 ms | 1,554 ms | Quadratic, PERF-017 |
| yt-dlp line "already downloaded", spaces only | 5,156 ms | not run | not run | Cubic, PERF-017 |
| `parseBulkUrls`, commas, parameters, plain text | below 9 ms | below 9 ms | below 9 ms | Harmless |
| yt-dlp error patterns: worst of 288 combinations (`chunkTransferFailure`, a run of digits) | not listed | 84 ms | 5,878 ms at 64,000 | Quadratic, but only for lines far longer than real ones |
| The other yt-dlp error patterns, worst case | not listed | not listed | 102 ms | Harmless |
| FFmpeg status line | not listed | not listed | 160 ms | Harmless |
| `redactDiagnosticLog`, built to be slow | below 1.2 ms | below 1.2 ms | 1.2 ms | Harmless |

### 3.7 Android code, measured on the desktop computer

These numbers show growth and proportion only. A phone may be several times slower: `NOT VERIFIED`. Python 3.11.0 and yt-dlp 2026.12.12 were used for the engine; the page ran in a simulated browser (jsdom) with React 19.3.1.

| Rows | One save of the queue | Connection lost: all rows held | One progress report, Downloads tab open | The same, other tab open |
|---|---|---|---|---|
| 10 | 0.06 ms | 0.7 ms | 2.1 (3.7) ms | 2.3 (7.1) ms |
| 50 | 0.29 ms | 16 ms | 2.0 (3.6) ms | 1.7 (6.3) ms |
| 150 | 1.23 ms | 156 ms | 5.0 (8.6) ms | 0.8 (1.4) ms |
| 200 | 0.80 ms | 198 ms | 12.4 (18.4) ms | 0.8 (1.3) ms |
| 500 | 1.04 ms | 689 ms | 21.8 (33.7) ms | 0.7 (1.1) ms |

A save does not grow beyond 150 rows, because only 150 are stored (ARCH-003). The browser storage was replaced by a stand-in, so writing to the real one is not included.

| Measurement | Result |
|---|---|
| Thread free after cancelling a link check, silent server, real limit of 25 s | 25.1 s (one run) |
| Thread free after cancelling a download, silent server, limit shortened to 3 s | 11.0 s (one run) |
| Progress reports per second, direct file at 1 / 5 / 20 MB/s | 1.3 / 1.6 / 5.0 |
| Progress reports per second, HLS at 5 / 20 MB/s | 7.4 / 8.8 |
| Loading the engine, then yt-dlp (5 runs) | 208 to 346 ms, then 556 to 961 ms |
| First check which site a link belongs to | 41 to 47 ms for YouTube, 452 to 590 ms for an unknown site; later 4 to 6 ms |
| Start with an installed yt-dlp update, without and with compiled Python files | 817 to 1,022 ms and 557 to 667 ms |
| Reading the page's script (1.34 MB), without running it | 90 ms (median of 15) |

### 3.8 The workloads named in the task, one by one (desktop)

| Workload | Result | Verdict |
|---|---|---|
| Queue of 500 to 2,000 rows | Filtering and updating stay below 10 ms. Saving takes 49 to 192 ms each time | PERF-002; drawing `NOT VERIFIED` |
| Playlist picker with 1,000 videos | Answer put together in 47 ms, only visible rows are drawn. The default limit is 100 videos | No finding; drawing `NOT VERIFIED` |
| 500 pasted links | 138 to 152 ms for each key press | PERF-003 |
| 4 downloads at once | At most about 80 small messages per second to the window: 40 changed rows, 40 progress events, 2 speed messages (calculated from the limits in the code). Reading the output and updating the rows costs below 2 % of one core even with 2,000 rows (calculated) | No finding; the saves of PERF-002 are the only noticeable part |

---

## 4. Detailed Performance & Reliability Findings

Ordered by severity. "Calculated" marks numbers that were not measured directly.

### PERF-001. After a crash or power cut, every running download starts again from zero, although its partial file is still there

1. **Finding / Reliability problem.** While a download runs, its row does not store where the partial file lies. If the app ends without its normal shutdown, the next start puts the row back to "waiting" and begins in a new folder. The old folder is left alone and later deleted.
2. **Evidence.** `VERIFIED (reproduced)` with the real state functions and the real clean-up function: a row at 90 % was saved without any link to its folder; the folder was kept at first and deleted after 13 hours.
   - `src/shared/queueTransition.ts:61` — `return {...item, status: QUEUE_STATUS.running, lastJobId: evt.lastJobId, error: null, progressPercent: 0, progressDetail: null, resumeContext: undefined}` (no folder is noted)
   - `src/main/services/download/QueueResumeLifecycle.ts:97` — `lastJobId: wasRunning ? undefined : item.lastJobId}` (the last trace is dropped)
   - `src/main/services/download/startupTempSweep.ts:14` — `on restart it starts over into a fresh directory under a new` (the clean-up treats this as intended)
   - `docs/adr/0001-two-state-pause-and-partial-file-resume.md:3` — `A paused or interrupted job must be able to continue rather than restart, even` (the decision says the opposite)
   - `src/main/services/download/queueSuspendForExit.ts:27` — `the next launch continues them on its own, as it does rows a` (another comment that expects crash rows to continue)
   - `src/main/services/download/startupTempSweep.ts:37` — `const DEFAULT_MAX_AGE_MS = 12 * 60 * 60 * 1000`
3. **Affected component / layer / platform.** Queue saving and temporary folders, Desktop, all systems.
4. **Workload / trigger.** A crash, a power cut, "End task", or a setup program that ends the app (PLAT-021), while up to eight downloads run. A normal quit and a Windows shutdown are safe.
5. **Technical explanation.** Only pausing writes the folder into the row. A row that was paused once before keeps it; all others do not. yt-dlp could continue the partial file, but it is started in an empty folder.
6. **Impact.** For large files or slow lines, hours of transfer are lost and the data is loaded twice. The abandoned folder uses the space a second time, until the first start that comes at least 12 hours later.
7. **Severity.** `P2`. Nothing finished is lost, but the documented promise is broken in exactly the case it was made for.
8. **Recommended fix.** Write the folder into the row as soon as it exists (one patch after `setupTempDir`) and keep it when a running row is put back to waiting. Then the clean-up keeps the folder and yt-dlp continues, as after a pause.
9. **Alternatives and risks.** *Calculate the folder from the old job number* works too (`src/main/services/download/jobTempDir.ts:10` uses its first eight characters) but ties two parts together. Risks: FUNC-001 deletes the kept file after a failed attempt and FUNC-013 leaves it after a cancel, so all three belong in one change. A second running copy of the app must not take the folder.
10. **Verification and measurement.** Unit test: started, progress, `prepareItemForPersistence` gives a row with its folder, and `collectLiveTempDirs` contains it. Live test: end the process at 50 % of a 500 MB file, start again; less than 5 % is loaded a second time.

### PERF-002. Every change to the queue rewrites the whole queue file, and the main process stands still while it does

1. **Finding / Problem.** The queue is saved as one file. Each change of one row checks all rows again, reads the old file, writes a new one and waits until the disk confirms it. All of this blocks the main process, which also serves the window, the tray and all running downloads.
2. **Evidence.** `VERIFIED (measured)` with the real `QueueService`, `QueueStore` steps and `conf` 16.0.0 in plain Node.
   - `src/main/services/QueueService.ts:632` — `if (!isProgressOnlyMutation(mutation)) this.persist()`
   - `src/main/services/QueueService.ts:655` — `this.persist()` (every patch of a row)
   - `src/main/services/QueueService.ts:780` — `if (this.bulkDepth > 0 && !force) return` (the only case in which saves are joined)
   - `src/main/stores/QueueStore.ts:178` — `const result = queueArraySchema.safeParse(toStore)`
   - `src/main/stores/QueueStore.ts:183` — `this.store.set({items: result.data, schedulerPaused})`
   - `node_modules/.bun/conf@16.0.0/node_modules/conf/dist/source/index.js:833` — `const store = this.#readStore();` (`set` first reads and parses the old file)
   - `node_modules/.bun/conf@16.0.0/node_modules/conf/dist/source/index.js:1258` — `atomicWriteFileSync(atomicWritePath(this.path), data, { mode });`
   - `src/main/services/download/queueTitleBackfill.ts:123` — `this.deps.patch(target.itemId, 'title-backfill'` (one patch, so one save, for each title)

   | Rows | File | One save, median | One save, p95 |
   |---|---|---|---|
   | 150 | 218 KB | 26 ms | 42 ms |
   | 500 | 728 KB | 49 ms | 62 ms |
   | 2,000 | 2.9 MB | 192 ms | 239 ms |

   Number of saves, counted with a fake store: **13** for one normal merged download (2 at the start, 11 for its stages and files), **101** for loading the titles of 100 rows that had none.
3. **Affected component / layer / platform.** Queue service and queue store, main process, Desktop.
4. **Workload / trigger.** Any queue. It becomes noticeable from about 500 rows, because one save then takes three frames of a 60 Hz screen. Finished rows count too: they stay until the user clears them or turns on automatic removal.
5. **Technical explanation.** The cost of one change is O(rows) for checking, reading, writing and flushing, although one row changed. For a batch it is O(rows²): 500 links whose titles load one after another cause about 500 saves of up to 49 ms, together about 24 seconds of blocked main process, spread over the title loading. At 2,000 rows it is about 2,000 × 192 ms, or six minutes. The code already knows the price: progress reports are kept away from the disk for this reason (`src/main/services/QueueService.ts:631` — `synchronously on the main process, once per yt-dlp progress redraw.`).
6. **Impact.** Short hangs of window actions, tray and downloads while a large queue works; more disk writing than needed. The measurement comes from a fast SSD. A hard disk or a virus scanner makes each save slower; how much is `NOT VERIFIED`.
7. **Severity.** `P2`. Clearly slows a normal batch at 500 rows and more. No data is lost.
8. **Recommended fix.** Join saves: mark the queue as changed and write once after a short wait (for example 250 ms, at most 1 second). Write at once for the changes that must survive a crash (row added, removed, finished, paused) and on quit; `suspendQueueForExit` already offers a place for that. Then replace the `conf` write by the project's own asynchronous "temporary file, then rename" pattern (see `ProbeVerdictCache`).
9. **Alternatives and risks.** *Checking only the changed row* removes about a fifth of the time but not the disk part. *SQLite or one file per row* scales best but needs a migration and a new dependency. Risk of joining: a crash loses at most the last second of stage texts, which are reset at the next start anyway. ARCH-001 (one invalid row stops all saving) must be fixed in the same place, or the joined save fails as well.
10. **Verification and measurement.** Unit test with a counting store: one merged download causes at most 5 saves, 100 loaded titles at most 10. Benchmark: total blocked time for 500 loaded titles below 500 ms, before about 24 s. In the live app: event loop delay (`perf_hooks.monitorEventLoopDelay`) p99 below 50 ms with 500 rows and 4 downloads.

### PERF-003. The link field reads and cleans every pasted link again on each key press

1. **Finding / Problem.** The start page keeps a preview of the links in its text field. Each change of the text, even one letter, finds, cleans and checks all links again. With many links, typing lags behind.
2. **Evidence.** `VERIFIED (measured)` for the pure functions; the drawing of the page comes on top and is `NOT VERIFIED`.
   - `src/renderer/src/components/wizard/UrlStreamDeck.tsx:95` — `const preview = useMemo(() => buildBulkUrlPreview(wizardUrl), [wizardUrl])`
   - `src/renderer/src/components/wizard/bulkUrlPreview.ts:16` — `const parsed = parseBulkUrls(raw)`
   - `src/shared/bulkUrls.ts:209` — `const cleaned = cleanUrl(trimUrlToken(match[0]))`
   - `src/renderer/src/components/wizard/urlDeckHelpers.ts:9` — `const kind = classifyPastedText(raw).kind` (a paste reads all links, then line 18 cleans them again)
   - `src/renderer/src/App.tsx:173` — `const timer = setTimeout(() => void ensureCleanUrlReady(), 1200)` (from then on the slower, complete cleaner is used)

   | Links in the field | One key press, median of two runs | One paste (extra step) |
   |---|---|---|
   | 100 | 35 to 37 ms | 32 to 79 ms |
   | 500 | 138 to 152 ms | 184 to 542 ms |
   | 2,000 | 332 to 672 ms | 715 to 1,273 ms |

   Typing one more 28-character link under 500 links took 3.6 seconds of pure calculation, 127 ms for each key.
3. **Affected component / layer / platform.** Link page, window process, Desktop.
4. **Workload / trigger.** 100 links are borderline, 500 links clearly slow. The batch feature is made for such lists.
5. **Technical explanation.** The cost is O(all links) per key, about 0.15 to 0.3 ms per link with the complete cleaner. `useMemo` helps only while the text stays the same. A paste goes through the list three times: to classify it, to clean it, and for the new preview.
6. **Impact.** Letters appear late, and the window does not react for up to a second when a long list is pasted or edited.
7. **Severity.** `P2`. A normal task of the start page at a size the app is meant for.
8. **Recommended fix.** Remember the result of `cleanUrl` per link in a small map with a limit (for example the last 5,000 links). Then only the changed line costs anything. In addition, calculate the preview with `useDeferredValue`, so letters always come first.
9. **Alternatives and risks.** *Waiting 150 ms after the last key* is simple but lets the preview lag, and the paste stays slow. *A worker* is more work than needed here. Risk of the map: it must be emptied once when the complete cleaner replaces the simple one, or old results stay.
10. **Verification and measurement.** Benchmark as in section 3: with 500 known links, one more key below 10 ms (before: about 130 ms), a paste of 500 links below 200 ms. Unit test: the same text gives the same result before and after the complete cleaner has loaded.

### PERF-004. When the connection is lost, the queue starts one waiting row after another and lets each of them fail

1. **Finding / Reliability problem.** The desktop queue does not know that the computer is offline. After a row fails with a network error, the next one starts half a second later and fails as well.
2. **Evidence.** The queue's behaviour: `VERIFIED (reproduced)` with the real `QueueService` and downloads that fail at once: 5 of 50 rows were "Failed" after 2.5 seconds. How long a real row needs to fail: `NOT VERIFIED`.
   - `src/shared/constants.ts:112` — `export const INTER_JOB_SLEEP_MS = 500`
   - `src/main/services/QueueService.ts:550` — `if (item.lane === 'normal') this.sleep.arm()` (the same short pause after every kind of error)
   - `src/main/index.ts:382` — `queueService.setAutoRetryAttempts(initialSettings.common.autoRetryAttempts ?? 0)` (automatic retries are off by default)
   - `src/shared/autoRetry.ts:32` — `export const AUTO_RETRY_BACKOFF_MS = [30_000, 60_000, 120_000, 300_000] as const`
   - A search for `isOnline` in `src/main` finds nothing.
3. **Affected component / layer / platform.** Queue planning, Desktop. Android holds waiting rows when there is no connection.
4. **Workload / trigger.** A long queue that runs unattended, for example overnight, and an outage that lasts longer than one row needs to fail.
5. **Technical explanation.** A brake exists only for "too many requests". Network errors are counted per row, not for the queue. With three automatic retries the waiting times cover only 210 seconds.
6. **Impact.** After a short outage a playlist can consist of failed rows. The user finds them the next morning and must retry all of them.
7. **Severity.** `P2`. Unattended queues are a main use of the app.
8. **Recommended fix.** After network errors on two rows in a row, stop starting new ones, show "waiting for the connection", and try one row again after 30 seconds, then after longer pauses up to five minutes. Electron's `net.isOnline()` can shorten the wait.
9. **Alternatives and risks.** *Only `net.isOnline()`* is not enough: it says "online" when the router works but the line behind it is dead. Risk: one dead site must not stop the others, so the two failures must come from different sites, or be confirmed by the check.
10. **Verification and measurement.** The same script as above: at most 2 rows failed, 48 still waiting, and all of them start after the fake connection returns.

### PERF-005. A normal download survives only three connection errors, with no pause between them

1. **Finding / Reliability problem.** The app tells yt-dlp to wait between retries, but only for downloads made of many small pieces. A direct file transfer retries at once. In the usual flow it may do so three times, so a break of a few seconds can end the download.
2. **Evidence.** Arguments: `VERIFIED`. The effect on a real transfer: `LIKELY`, not run.
   - `packages/yt-dlp-bridge/src/workflow.ts:196` — `retrySleep: 'fragment:exp=1:20'` (only the type `fragment`)
   - `packages/yt-dlp-bridge/src/workflow.ts:210` — `export const INFO_JSON_DOWNLOAD_RETRY_POLICY: DownloadRetryPolicy = {retries: 3,`
   - `packages/yt-dlp-bridge/src/workflow.ts:342` — `(loadInfoJsonPath ? INFO_JSON_DOWNLOAD_RETRY_POLICY : DEFAULT_DOWNLOAD_RETRY_POLICY)`
   - `packages/yt-dlp-bridge/src/generated/ytdlp-options.json:659` — `the type of retry (http (default), fragment, file_access, extractor)`
   - `src/main/services/phases/VideoPhase.ts:288` — `|| hasMediaTransferStarted(active) ||` (once data has arrived, the second attempt with a fresh link is not made)
3. **Affected component / layer / platform.** Download arguments in the yt-dlp bridge, Desktop.
4. **Workload / trigger.** A change of Wi-Fi, a VPN that reconnects, or a router restart during a direct transfer that uses the saved link details.
5. **Technical explanation.** If the system reports "no route" or "name not found", each attempt fails within milliseconds, so four attempts are used up almost at once. Only a silent loss waits, four times 15 seconds. The comment above the constant explains the low number on purpose (a dead server should fail fast) but does not mention the missing pause.
6. **Impact.** The row fails although the connection is back seconds later. The partial file stays, but the user must press Retry, and FUNC-001 can then delete it.
7. **Severity.** `P2`.
8. **Recommended fix.** Pass a second value, `--retry-sleep http:exp=1:20`; the option may be repeated. With three retries it bridges 7 seconds. Raising the number to 6 bridges about 50 seconds.
9. **Alternatives and risks.** *Rely on automatic retries of the queue*: they are off by default and start at 30 seconds. Risk: a really dead link fails about 50 seconds later than today.
10. **Verification and measurement.** Unit test: the plan contains both sleep values. Local test server that refuses connections for 10 seconds in the middle of a file: the download finishes without a failed row (before: fails).

### PERF-006. When FFmpeg does the downloading, a dead connection can hold the queue for ever

1. **Finding / Reliability problem.** For live streams and for parts of a video, yt-dlp hands the transfer to FFmpeg. The app's time limits do not reach FFmpeg, and the app itself does not watch whether anything still arrives.
2. **Evidence.** Missing limit: `VERIFIED`. Endless waiting: `LIKELY`, because FFmpeg has no reading limit for network streams by default; it was not run.
   - `src/main/services/YtDlp.ts:734` — `timeoutMs: validOverride ?? (isProbe ? PROBE_TIMEOUT_MS : undefined),` (a limit for link checks only)
   - `packages/yt-dlp-bridge/src/workflow.ts:720` — `pushRepeated(args, '--download-sections', input.downloadSections ?? [])`
   - `src/shared/constants.ts:110` — `export const NORMAL_LANE_CAP = 1`
   - `src/main/services/DownloadService.ts:511` — `Drain LIFO disposables (process kills, tempDir removals, watchdog` (a comment names a watchdog; none exists in `src/main`)
3. **Affected component / layer / platform.** Download phase, Desktop.
4. **Workload / trigger.** A part of a video or a live stream is loading, and the connection dies without a message: the laptop slept, the network changed, a VPN ended.
5. **Technical explanation.** yt-dlp's own transfers are safe: a silent loss ends after 1 to 7 minutes, one piece after at most about 13. FFmpeg's stream has no such end. The row stays "running" and keeps the only normal place, so nothing behind it starts.
6. **Impact.** The whole queue stands still until the user notices and cancels the row.
7. **Severity.** `P2`. Less common than normal downloads, but the effect has no end and no message.
8. **Recommended fix.** A watchdog in `DownloadService`: if for five minutes neither a line arrives nor a file in the job's folder grows, stop the run and treat it as a network error that can continue.
9. **Alternatives and risks.** *FFmpeg's own option* (`-rw_timeout` through `--downloader-args`) is smaller, but does not cover other causes. Risk: joining a very large file can be silent; the check of the growing file covers that, and phases without a transfer must be left out.
10. **Verification and measurement.** Local HLS server that stops sending after 10 seconds: the row ends within six minutes and the next one starts (before: never). A silent joining step of ten minutes is not interrupted.

### PERF-007. Android: an HD download needs three times its size at the moment of saving

1. **Finding / Resource problem.** For HD the app loads picture and sound separately, joins them into a new file, and copies that file to the target folder. The two loaded parts are deleted only after the copy. For a short time all three exist.
2. **Evidence.** `VERIFIED` in code. This **corrects FUNC-029**, which speaks of twice the size.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:446` — `val merged = File(stagingDir, if (isWebm) "merged.webm" else "merged.mp4")` (written next to the two parts)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:390` — `val saved = saveOutputFile(finalStagedFile, filename, mimeType, subfolder, treeUri)` (the third copy)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:427` — `if (!failed || halt?.keepsPartial != true) stagingDir.deleteRecursively()` (the first clean-up)
3. **Affected component / layer / platform.** Joining and saving in the native part, all Android versions.
4. **Workload / trigger.** Every video with separate tracks. A 2 GB video needs about 6 GB free and writes about 6 GB (calculated).
5. **Technical explanation.** Parts (1 ×) + joined file (1 ×) + saved copy (1 ×). Only the last one is wanted.
6. **Impact.** "Phone full" in the very last step, after all data was loaded. Then everything is deleted (FUNC-002). More writing also costs time and battery.
7. **Severity.** `P2`. Phones with little free space are common, and the loss comes at the end.
8. **Recommended fix.** Delete the two parts as soon as joining has succeeded; that lowers the peak to twice the size. The check asked for in FUNC-029 must use three times the size until then.
9. **Alternatives and risks.** *Join directly into the target file* (possible from Android 8 for the Downloads folder) needs the space only twice from the start, but not every chosen folder allows it. Risk: if joining fails, the parts are still needed for the second attempt, so delete only after success.
10. **Verification and measurement.** Kotlin test: when saving starts, the parts are gone. On a device: highest use of the working folder plus target folder for a 500 MB video; before about 1.5 GB, after about 1 GB.

### PERF-008. Android: pause and cancel have no effect while the server is silent, and nothing else starts meanwhile

1. **Finding / Reliability problem.** The app stops a download only when new data arrives. If the server or network is silent, "Pause" and "Cancel" change the row at once, but the download goes on waiting in the background and keeps the only place.
2. **Evidence.** Mechanism `VERIFIED (measured)` with the real engine and a silent local server, time limit shortened to 3 seconds: the thread was free **11.0 seconds after** the cancel, after three more requests. With the real limits this gives up to about 120 seconds (calculated).
   - `apps/android/android/app/src/main/python/creelbox_engine.py:808` — `if stopped() and not complete:` (inside the function that is called when data arrives)
   - `apps/android/android/app/src/main/python/creelbox_engine.py:851` — `"socket_timeout": 30,`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:852` — `"retries": 3,`
   - `apps/android/src/bridge/installAndroidBridge.ts:259` — `if (!reconciled || activeItemId !== null) return` (one download at a time)
3. **Affected component / layer / platform.** Python engine and queue of the Android app.
4. **Workload / trigger.** A weak mobile connection that stops without being closed. The user sees no progress, pauses or cancels, and tries again.
5. **Technical explanation.** The stop is only a mark. yt-dlp waits up to 30 seconds for data, then tries again up to three times, and never looks at the mark in between: (3 + 1) × 30 s. For videos made of pieces the number of attempts is higher.
6. **Impact.** "Resume" and the next rows do nothing for up to two minutes, exactly when the user tries to help. The screen does not say why.
7. **Severity.** `P2`. Dead spots are normal on phones. How often Android closes such connections itself is `NOT VERIFIED`; that would make the case rarer.
8. **Recommended fix.** Look at the mark between two attempts (yt-dlp accepts a function for the waiting time) and shorten the reading limit to about 10 seconds. Better: close the open connection when the stop arrives.
9. **Alternatives and risks.** *Free the place at once and let the old run end by itself* is quick, but two runs could then write into the same folder. Risk of a shorter limit: slow servers get more failed attempts; raise the number of attempts at the same time.
10. **Verification and measurement.** Python test with a silent local server: the call returns within 2 seconds after the stop (before: 11 seconds with the shortened limit).

### PERF-009. Old yt-dlp versions are never deleted, and each version is stored twice

1. **Finding / Resource problem.** Each new yt-dlp version goes into its own folder, and the downloaded file also stays in a download store. Nothing removes either of them. For FFmpeg the app does both.
2. **Evidence.** `VERIFIED` in code. The growth on a real installation is calculated, because user folders were not opened.
   - `src/main/services/binary/RuntimeBinaryMaterializer.ts:109` — `const finalDir = path.join(options.cacheRoot, 'artifacts', cacheKey)`
   - `src/main/services/binary/RuntimeBinaryMaterializer.ts:170` — `cacheRoot: path.join(options.cacheRoot, 'blobs'),`
   - `src/main/services/binary/FfmpegPackageMaterializer.ts:128` — `await removeCachedArtifact(artifact.cacheRoot, artifact.key)` (the only call in the app)
   - `src/main/services/binary/FfmpegPackageMaterializer.ts:165` — `async prune(active: FfmpegPackageEntry, options: {cacheRoot: string}): Promise<string[]> {` (exists for FFmpeg only)
   - `src/main/services/binary/BundledRuntimeBinaryIndex.ts:11` — `mirrors: [], size: 23634477,`

   | System | One version | Added per update (two copies) | After 12 updates |
   |---|---|---|---|
   | Windows | 23.6 MB | 47 MB | 0.6 GB |
   | macOS | 37.5 MB | 75 MB | 0.9 GB |
   | Linux | 41.1 MB | 82 MB | 1.0 GB |
3. **Affected component / layer / platform.** Tool setup, Desktop.
4. **Workload / trigger.** Every yt-dlp update. The app looks for one at each start, and yt-dlp publishes often.
5. **Technical explanation.** The number of versions grows without a limit. When the app is offline, `validManagedArtifactCacheEntries` also reads and hashes **every** stored version, one after another, before it tries the newest one (`src/main/services/BinaryManager.ts:576`). A hash of 36 MB took 202 ms, so 24 versions on Linux need about 6 seconds (calculated).
6. **Impact.** A hidden folder that grows by up to a gigabyte a year, and a slower start without a connection.
7. **Severity.** `P3`. No function breaks, but it affects every user and is easy to fix.
8. **Recommended fix.** After a successful version check, keep the active and one earlier version, as for FFmpeg, and remove the download copy after installing. Offline, sort by date first and hash only until one works.
9. **Alternatives and risks.** *Links instead of copies* save half but still grow. Risk: another running copy of the app may use the old version; on Windows deleting then fails harmlessly and is repeated at the next start.
10. **Verification and measurement.** Unit test: after five installed versions, two folders and no download copies are left. Test for the offline path: with ten versions exactly one is hashed.

### PERF-010. While rows wait for a site, every progress report writes a long log line

1. **Finding / Problem.** After each progress report the queue decides again what to start. If rows are held back by a site limit, it writes an information line that lists them. This fills the log within minutes and pushes out everything useful.
2. **Evidence.** `VERIFIED (measured)` with the real `QueueService` and the real log library.
   - `src/main/services/QueueService.ts:669` — `if (this.bulkDepth === 0) this.recomputeSchedule()` (after every change, progress included)
   - `src/main/services/QueueService.ts:715` — `if (spawned.length > 0 || armSleep || held.length > 0) {`
   - `src/main/services/QueueService.ts:716` — `sleepUntil: this.sleep.deadline, armSleep, siteHeld: held,`
   - `src/main/utils/logFile.ts:7` — `export const LOG_FILE_MAX_BYTES = 5 * 1024 * 1024` (one older file is kept)
   - `src/shared/sites/signedInPacing.ts:10` — `{atOnce: 2, spacingMs: 5000, jitterMs: 2000, windowMs: 60 * 60_000, perWindow: 120`
   - 25 held rows give 1.4 KB per report, 200 or more give 4.8 KB (the log library prints at most 100 entries of a list). About 1,100 reports fill one 5 MB file. With one download at a time, the default, there are no such lines.
3. **Affected component / layer / platform.** Queue planning and log file, main process, Desktop.
4. **Workload / trigger.** "At the same time" set to 2 or more, plus one of these: a site is in its waiting time after "too many requests" while another site downloads; or rows use the Explore sign-in, of which only 2 run at once and 120 per hour. With the setting at 3 or more and a long signed-in queue, this is the normal state for the whole session.
5. **Technical explanation.** yt-dlp reports progress "several times a second", as a comment in the code says (`src/main/services/download/progressParser.ts:31`). Each report goes through the whole queue, O(rows), and writes to the log synchronously: 1.4 ms per report with 200 held rows, 2 ms with 1,000. The progress lines themselves are thinned out for exactly this reason; this line is not.
6. **Impact.** "Save diagnostics" then contains almost only this line. At 5 reports per second both files are overwritten in about 7 minutes (calculated), so an earlier fault can no longer be found.
7. **Severity.** `P3`. It needs a setting that is not the default, and it harms fault finding, not downloads.
8. **Recommended fix.** Do not plan again after a progress report; it cannot free a place. Log the number of held rows and the first three ids, and only when the result differs from the last one.
9. **Alternatives and risks.** *Lower the level to "debug"* does not help, because the file takes all levels. Risk of skipping the planning: a held row must still start on time; `siteHold.sync` and `sleep.sync` set their own timers, so a test must prove it.
10. **Verification and measurement.** Unit test: 1,000 progress reports with 500 held rows write at most one such line, and the held row starts when its time comes. Before: 1,000 lines and 4.8 MB.

### PERF-011. On Windows, a queue file held by another program freezes the app for one second per save, and that save is lost

1. **Finding / Reliability problem.** If another program has the file open, the save library tries again without a pause for one second, then gives up. The main process does nothing else during that second. The app only writes a log line.
2. **Evidence.** `VERIFIED (measured)` with the real library and a second process that held the file: 1,016 and 1,010 ms with the processor busy all the time, then `EPERM`. Without the lock: 8 to 17 ms.
   - `node_modules/.bun/stubborn-utils@1.0.2/node_modules/stubborn-utils/dist/retryify_sync.js:9` — `while (true) {`
   - `node_modules/.bun/atomically@2.1.1/node_modules/atomically/dist/index.js:189` — `fs.retry.renameSync(retryOptions)(tempPath, filePath);`
   - `src/main/services/QueueService.ts:782` — `logger.error('Queue persist failed'`
3. **Affected component / layer / platform.** All six stores of the main process, most of all the queue. Windows.
4. **Workload / trigger.** A backup, synchronisation or virus scanner opens the file without allowing others to replace it. How often this happens is `POSSIBLE` only.
5. **Technical explanation.** Because of PERF-002 there are many saves in a row. If the lock lasts five seconds, five saves can block one after another. The old file stays intact, which is good.
6. **Impact.** Short freezes, and after a crash at that moment an older queue. The next successful save repairs the state.
7. **Severity.** `P3`.
8. **Recommended fix.** Part of the fix of PERF-002: an asynchronous save with short waits, and one more attempt later if it failed.
9. **Alternatives and risks.** *A shorter time limit* reduces the freeze but loses more saves. Risk: two asynchronous saves must not overtake each other; run them one after another.
10. **Verification and measurement.** Repeat the measurement with the lock: delay of the event loop below 50 ms, and the newest state is on disk within two seconds after the lock ends.

### PERF-012. A signed-in link check can wait up to six minutes in its slot, block other sites, and then report a false "timed out"

1. **Finding / Reliability problem.** Of the runs that use the Explore sign-in, two per site may run at once, and a long download counts as one. A link check for the same site waits for a free place, but keeps its own slot for link checks while it waits.
2. **Evidence.** `VERIFIED` in code; the times follow from constants.
   - `src/main/services/SignedInPacer.ts:7` — `launches. A slot is held for the whole launch, so a long download keeps it.`
   - `src/main/services/YtDlp.ts:793` — `return {...probeTimedOut(), heldBeforeLaunch: true}`
   - `src/main/services/ProbeService.ts:131` — `result.error.error.raw === PROBE_TIMEOUT_MESSAGE` (looks like a slow link, so it is tried again)
   - `src/main/services/ProbeSlots.ts:113` — `value = await task()` (the slot is free only after this)
   - `src/shared/constants.ts:117` — `export const DEFAULT_CONCURRENT_PROBES = 2`
3. **Affected component / layer / platform.** Link checks, Desktop.
4. **Workload / trigger.** Two long signed-in downloads from one site, then two new links of that site and any link of another site.
5. **Technical explanation.** 180 seconds of waiting, one repetition, another 180 seconds. Two such checks use both background slots, so checks for all other sites stand still. FUNC-014 (a stuck token page) and FUNC-019 (a used-up allowance) have the same effect through other causes.
6. **Impact.** Rows stay on "checking" for minutes and then show a time-out that never took place.
7. **Severity.** `P3`. It needs signed-in downloads and a changed setting for parallel downloads, or a priority row.
8. **Recommended fix.** Return "the site is full" to the waiting list, as already happens for the spacing (`pacedUntil`), and never repeat a check that was held before it started.
9. **Alternatives and risks.** *Do not count downloads against the limit* would weaken the protection of the user's account. Risk: a check must not be overtaken for ever; the list is ordered by arrival, which prevents it.
10. **Verification and measurement.** Unit test with two busy places: a check for another site starts at once, and the waiting check starts within one second after a place is free, without a time-out.

### PERF-013. Looking up a missing title does a complete link check, and the download then does it again

1. **Finding / Performance problem.** Rows without a title get one in the background. For this the app runs a full link check, keeps only the title and forgets the rest. When the row starts, yt-dlp asks the site for the same data again.
2. **Evidence.** `VERIFIED` in code.
   - `src/main/services/download/titleBackfillProbe.ts:19` — `return title === '' ? {kind: 'none'} : {kind: 'found', title}`
   - `src/main/services/ProbeService.ts:479` — `? await this.probeInfoJsonCache?.write(rawForCache,` (the answer was already saved to a file)
3. **Affected component / layer / platform.** Title search and link checks, Desktop.
4. **Workload / trigger.** Playlist rows without titles that wait in the queue, for example while it is paused. The search stops while downloads run.
5. **Technical explanation.** For n such rows there are 2 × n requests instead of n, and n saved files that no row knows. They stay until PERF-014 removes them.
6. **Impact.** More requests to the site, which brings its limit closer, and a slower start of each row.
7. **Severity.** `P3`.
8. **Recommended fix.** Return the reference to the saved answer together with the title and store both in the row, as the link page does.
9. **Alternatives and risks.** *A cheaper request only for the title* exists for some sites only. Risk: the saved answer is valid for one day and was made without a sign-in; the existing checks for both must apply.
10. **Verification and measurement.** Unit test: a row whose title was looked up starts with `--load-info-json`. The site is asked once per video instead of twice: count the runs without that option for 20 such rows, 20 instead of 40.

### PERF-014. Saved link details are cleaned up only when the app starts

1. **Finding / Problem.** Each link check stores the full answer of yt-dlp as a file. Files older than a day are deleted, but only at the start of the app. An app that stays open in the tray collects them without a limit.
2. **Evidence.** `VERIFIED` in code. The usual size of a file is `NOT VERIFIED`, because it needs real answers.
   - `src/main/services/ProbeInfoJsonCache.ts:26` — ``await writeFile(this.pathFor(id), `${JSON.stringify(info)}\n`, 'utf8')``
   - `src/main/services/ProbeInfoJsonCache.ts:9` — `const DEFAULT_TTL_MS = 24 * 60 * 60 * 1_000`
   - `src/main/index.ts:715` — `void probeInfoJsonCache.sweepExpired().catch(` (the only call)
   - `src/main/services/download/queueArtifactCleanup.ts:27` — `await this.probeInfoJsonCache?.delete(item.probeInfoJsonRef)` (rows that finish or leave the queue clean up after themselves)
3. **Affected component / layer / platform.** Store of link details, Desktop.
4. **Workload / trigger.** Links that are looked at but not downloaded, in an app that runs for days or weeks. "Keep running in the tray" makes this normal.
5. **Technical explanation.** Files of queued rows are removed with the row. Files of links that never became a row wait for the next start. There is no limit by number or size.
6. **Impact.** Disk space only, and it ends at the next start.
7. **Severity.** `P3`.
8. **Recommended fix.** Run the same clean-up every six hours with a timer that does not keep the app alive, and keep at most 500 files. Skip files that a queue row still names. PERF-013 should be fixed first, because it leaves such files behind.
9. **Alternatives and risks.** *Deleting on leaving the link page* misses crashes and background checks. Risk: a row that waits for more than a day needs its file; today such a file is removed at the next start and the link is checked again, so nothing breaks.
10. **Verification and measurement.** Unit test with a false clock: 1,000 files, 25 hours later, no restart: only files of queued rows are left.

### PERF-015. Saved playlist lists are never deleted, and the whole file is read after each finished video

1. **Finding / Problem.** For each playlist the app stores its full list of videos, so it can write an M3U file. Nothing ever removes such a list. All lists share one file, which is read and written as a whole.
2. **Evidence.** `VERIFIED (measured)` for the cost, `VERIFIED` for the missing clean-up.
   - `src/main/stores/PlaylistManifestStore.ts:21` — `const byGroup = {...this.store.get('byGroup'), [parsed.data.playlistGroupId]: parsed.data}`
   - `src/main/stores/PlaylistManifestStore.ts:37` — `async remove(playlistGroupId: string): Promise<void> {` (no code outside the tests calls it)
   - `src/main/services/download/QueuePlaylistM3u.ts:39` — `const manifest = this.deps.manifestStore.get(playlistGroupId)`

   | Stored playlists, 200 videos each | File | One new playlist | One read |
   |---|---|---|---|
   | 10 | 0.3 MB | 21 ms | 3 ms |
   | 50 | 1.3 MB | 52 ms | 11 ms |
   | 200 | 5.1 MB | 230 ms | 72 ms |
3. **Affected component / layer / platform.** Playlist list store, main process, Desktop.
4. **Workload / trigger.** Regular use of playlists over months. After 200 playlists, each finished playlist video costs a blocked main process of about 72 ms.
5. **Technical explanation.** The file grows without limit: O(all playlists ever used) for each read. The list is needed only while rows of that playlist are in the queue.
6. **Impact.** Slowly growing pauses and a file that also keeps the titles of all playlists for good, even after the queue was cleared.
7. **Severity.** `P3`. Small for most users, but it only ever gets worse.
8. **Recommended fix.** Call `remove` when the last row of a playlist leaves the queue, and drop lists without a row at start.
9. **Alternatives and risks.** *A limit of 50 lists* is simpler, but could drop a list that is still needed. Risk: the last M3U file may still be written while the last row leaves; delete the list only after that write has ended.
10. **Verification and measurement.** Unit test: after the last row of a playlist is removed, the store has no entry for it. A start with 200 lists and an empty queue leaves an empty store.

### PERF-016. A damaged FFmpeg that still has the right size is never replaced

1. **Finding / Reliability problem.** The app takes an installed FFmpeg as good if the file sizes match. If the content is damaged, FFmpeg does not start, but the app does not load it again. "Repair" does not help either.
2. **Evidence.** `VERIFIED` in code; the cause is `POSSIBLE`.
   - `src/main/services/binary/FfmpegPackageMaterializer.ts:192` — `if (!stat.isFile() || stat.size !== file.size) return false`
   - `src/main/services/binary/FfmpegPackageMaterializer.ts:118` — `await fsPromises.rename(stageDir, rootDir)` (the data is not flushed to disk before)
   - `src/main/services/WarmupService.ts:81` — `this.deps.binaryManager.invalidateResolved()` (repair only forgets what was found)
   - `src/main/services/binary/RuntimeBinaryMaterializer.ts:160` — `return (await sha256ForFile(executablePath)) === metadata.executableSha256` (yt-dlp is checked completely)
3. **Affected component / layer / platform.** Tool setup, Desktop.
4. **Workload / trigger.** A power cut shortly after the first setup, or a disk fault.
5. **Technical explanation.** Checking about 170 MB at each start was avoided on purpose, which is right. What is missing is the way back when the program then fails its version check.
6. **Impact.** The app uses another package or the system's FFmpeg if there is one. Otherwise setup fails at every start until the user deletes a hidden folder.
7. **Severity.** `P3`.
8. **Recommended fix.** If a managed FFmpeg fails its version check, compare its hash once; if it differs, delete the folder and install it again, at most once per start.
9. **Alternatives and risks.** *Hash at each start* costs about one second per 170 MB (calculated from the measured 36 MB in 202 ms). Risk: a virus scanner that blocks the program must not cause a new download each time, hence the hash check first.
10. **Verification and measurement.** Test: replace `ffmpeg` by zeros of the same size; the next start installs it again and downloads exactly once.

### PERF-017. Some text patterns need seconds for unusual text, and two of them run in the main process

1. **Finding / Problem.** Four expressions that search links and yt-dlp lines become very slow when the text contains long runs of the same character. Doubling the length makes them four or eight times slower. While they run, the process does nothing else.
2. **Evidence.** `VERIFIED (measured)` for the time, `POSSIBLE` for harm in daily use.
   - `src/shared/bulkUrls.ts:37` — `const TRAILING_SENTENCE_MARKS_RE = /[!?]+$/`
   - `src/shared/bulkUrls.ts:174` — `const lastPathSegment = decodedPathname(parsed).replace(/\/+$/, '')`
   - `src/shared/bulkUrls.ts:157` — `const next = trimSentenceMarks(trimPossessive(stripTrailingPunctuation(trimmed)))` (cuts one piece per round, each round reads the whole link again)
   - `src/shared/bulkUrls.ts:35` — `const MAX_BULK_URL_INPUT_CHARS = 512 * 1024`
   - `packages/yt-dlp-bridge/src/output-events.ts:43` — `/^\[download\]\s+(.+?)\s+has already been downloaded$/`
   - `src/main/services/ClipboardWatcher.ts:142` — `if (classifyClipboardText(text).kind === 'none') return`
   - `src/shared/constants.ts:83` — `clipboardWatchEnabled: true,`

   | Text | 2,000 characters | 8,000 | 32,000 | 128,000 |
   |---|---|---|---|---|
   | A link with a long run of `!` and a letter after it | 8 ms | 92 ms | 1.5 s | 20 s |
   | A link with a long run of `/` | 5 ms | 77 ms | 1.3 s | 17 s |
   | `!)` repeated after a link | 9 ms | 81 ms | 1.8 s | 14 s |
   | Clipboard check with the `!` run | 7 ms | 122 ms | 1.6 s | 29 s |

   The yt-dlp line with spaces only: 100 spaces 6 ms, 500 spaces 99 ms, 1,000 spaces 528 ms, 2,000 spaces 5.2 s.
3. **Affected component / layer / platform.** Clipboard watcher and global shortcut (main process), link field (window), reader of yt-dlp output (main process). Desktop. The shared yt-dlp patterns were tested too: the worst one needs 84 ms for 8,000 characters in one line and 5.9 s for 64,000, far beyond any real message.
4. **Workload / trigger.** Clipboard text with a link that continues for tens of thousands of characters without a space, for example a broken copy or a page that puts such a text there on purpose. Copy it, then switch to Creelbox. Normal lists are harmless: 512 KB of short links need 0.2 s.
5. **Technical explanation.** An expression that may start at every character and has to reach the end of the text is O(n²). The yt-dlp line has three such parts and is O(n³). The limit of 512 KB is made for many links, not for a single long one.
6. **Impact.** The app stands still for seconds, together with running downloads' progress. No data is lost.
7. **Severity.** `P3`. Real links are shorter than 2,000 characters. File names limit the yt-dlp line to a few hundred characters.
8. **Recommended fix.** Skip links longer than 8,192 characters before any other check. Replace the two end patterns by a loop from the end, as `stripTrailingPunctuation` already does. For the yt-dlp line, test the fixed start and end of the text and cut out the middle.
9. **Alternatives and risks.** *A smaller total limit* would cut long but valid lists. Risk: a few signed media links are very long; 8,192 characters leaves room for them.
10. **Verification and measurement.** Unit test: the four texts above with 128,000 characters finish in under 50 ms each (before: up to 29 s), and all existing link tests still pass.

### PERF-018. The window appears only after settings, cookies, sign-ins and the whole queue have been read one after another

1. **Finding / Problem.** Four steps run in a row before the app creates its window. The longest one grows with the number of rows in the queue.
2. **Evidence.** Order: `VERIFIED`. Queue part: `VERIFIED (measured)`. The total time until the window appears: `NOT VERIFIED`.
   - `src/main/index.ts:293` — `let initialSettings = await settingsStore.get()`
   - `src/main/index.ts:340` — `await exploreSession.sweepJars()`
   - `src/main/index.ts:342` — `const signIns = await createExploreSignIns({`
   - `src/main/index.ts:384` — `await queueService.init()`
   - `src/main/index.ts:450` — `const mainWindow = createMainWindow(`
   - Reading and checking the queue file: 150 rows 32 ms, 500 rows 59 ms, 2,000 rows 168 ms (median of 10).
   - `src/main/index.ts:457` — `log.info('theme:startup', {uiTheme: initialSettings.common.uiTheme ?? null` (the log already holds the time since the process started)
3. **Affected component / layer / platform.** Start of the main process, Desktop.
4. **Workload / trigger.** Every start; the queue part matters from about 1,000 rows.
5. **Technical explanation.** The queue file is read twice and each row is checked by the schema: O(rows). The main program is one file of 4.3 MB that is loaded as a whole (stale build, see 5.1).
6. **Impact.** Up to 0.2 seconds more until something is visible. Small compared with the start of Electron itself.
7. **Severity.** `P3`.
8. **Recommended fix.** Create the window directly after the settings are read, since only the theme and language are needed for it. Load the queue while the page loads, and register the message handlers before the page can call them. Do this only together with ARCH-004, which is about errors in the same phase.
9. **Alternatives and risks.** *Leave it*: acceptable below 500 rows. Risk: the order protects the cookie clean-up from the first downloads (the comment at line 338 says so); that part must stay before `queueService.init()`.
10. **Verification and measurement.** `msSinceProcessStart` of the line `theme:startup`, median of 10 cold starts on a release build with 0 and 2,000 rows. Target: a difference below 30 ms.

### PERF-019. Every start loads the YouTube home page in a hidden window, also for people who do not use YouTube

1. **Finding / Problem.** At each start the app opens an invisible window of 1280 × 720, loads the YouTube home page in it, takes a token from it and closes it. This happens before anyone has entered a link.
2. **Evidence.** `VERIFIED` in code. Memory, network traffic and time: `NOT VERIFIED`, because no Electron window was opened.
   - `src/main/services/WarmupService.ts:207` — `tokenService.warmUp(AbortSignal.any([userSignal, AbortSignal.timeout(TOKEN_WARMUP_BUDGET_MS)])).catch(err => {`
   - `src/main/services/WarmupService.ts:35` — `const TOKEN_WARMUP_BUDGET_MS = 30 * 1000`
   - `src/main/token/providers/HiddenWindowTokenProvider.ts:67` — `this.hiddenWindow = new BrowserWindow({show: false, width: 1280, height: 720`
   - `src/main/token/providers/HiddenWindowTokenProvider.ts:11` — `const YOUTUBE_URL = 'https://www.youtube.com?themeRefresh=1'`
3. **Affected component / layer / platform.** Start-up and token service, Desktop.
4. **Workload / trigger.** Every start without a usable stored token.
5. **Technical explanation.** A second page process competes with the first drawing of the app and the tool check. The start screen does not wait for it, which is good. The window closes when the token is there or after 30 seconds.
6. **Impact.** Extra memory and network use during the busiest seconds, most noticeable on computers with little memory or a metered connection. The privacy side belongs to SEC-022; the endless wait of a stuck page to FUNC-014.
7. **Severity.** `P3` until measured.
8. **Recommended fix.** Warm up only if YouTube was used recently: a YouTube row in the queue, or a successful YouTube link within the last days. Otherwise start it when the first YouTube link appears in the field; the code can already do that on demand.
9. **Alternatives and risks.** *Waiting until the app is idle* spreads the load but keeps the traffic. Risk: the first YouTube link after a break takes some seconds longer.
10. **Verification and measurement.** Measure on a real build with and without the warm-up: peak memory of all processes, bytes received in the first 60 seconds, time until the window can be used. Unit test: without a YouTube history, `warmUp` is not called.

### PERF-020. Explore keeps every opened tab in memory, and the release of unused tabs is off and very narrow

1. **Finding / Problem.** Each used Explore tab is a full browser page. There is no upper limit. A function that releases unused tabs exists, but it is off by default and works only for the YouTube start page and search results.
2. **Evidence.** `VERIFIED` in code. Memory per tab: `NOT VERIFIED`.
   - `src/main/services/explore/ExploreViewHost.ts:371` — `this.tabs = [...this.tabs, tab]`
   - `src/shared/exploreIdleUnload.ts:4` — `return common.exploreIdleUnload === true`
   - `src/shared/sites/youtube.ts:183` — `idleUnloadPaths: ['/', '/results'],`
   - `src/main/services/explore/ExploreViewHost.ts:559` — `if (this.active || !isExploreIdleUnloadOn(this.deps.settings())) return` (never while Explore is open)
3. **Affected component / layer / platform.** Explore, Desktop. The Android tabs are covered in section 6.
4. **Workload / trigger.** Ten or more video pages opened in tabs, which is a normal way to collect videos.
5. **Technical explanation.** Memory grows with each tab and falls only when the tab is closed. Watch pages, the most expensive ones, are left out of the release on purpose because comments and the player position would be lost.
6. **Impact.** High memory use on small computers while downloads run at the same time.
7. **Severity.** `P3` until measured.
8. **Recommended fix.** Release background tabs, not the active one, that were not used for 15 minutes and play nothing, once more than six tabs are loaded. The snapshot code for this exists. Show the tab as before and load it again on a click.
9. **Alternatives and risks.** *A fixed limit with a message* is simpler but annoys. *Turning the existing option on by default* helps little, because of the two paths. Risk: text typed into a page is lost; keep pages with typed text.
10. **Verification and measurement.** Live test: open 12 video tabs, wait 20 minutes, compare the memory of all processes. Target: no more than six loaded pages.

### PERF-021. Reading the answer for a very large playlist gets slower with the square of its size

1. **Finding / Performance problem.** yt-dlp answers a link check with one very long line. The app receives it in pieces of 64 KB and searches everything received so far for a line end, again for each piece.
2. **Evidence.** `VERIFIED (measured)` with the real reader and invented playlist data of about 1.1 KB per entry.
   - `packages/yt-dlp-bridge/src/runner.ts:83` — `pending += text`
   - `packages/yt-dlp-bridge/src/runner.ts:90` — `const boundary = Math.max(pending.lastIndexOf('\n'), pending.lastIndexOf('\r'))`

   | Playlist entries | Size | Processor time | Longest single step (p95) |
   |---|---|---|---|
   | 200 | 0.2 MB | 2 ms | not visible |
   | 1,000 | 1.1 MB | 47 ms | not measured separately |
   | 5,000 (the highest limit) | 5.4 MB | 394 ms | 21 ms |
   | 10,000 (not reachable) | 10.9 MB | 2,257 ms | not measured separately |
3. **Affected component / layer / platform.** yt-dlp bridge, main process, Desktop.
4. **Workload / trigger.** The limit for playlists raised from 100 to several thousand, or a single video with an unusually large answer.
5. **Technical explanation.** The line end comes only at the very end, so the search covers the whole text each time: O(n²) for n pieces.
6. **Impact.** None at the default limit. At the highest limit about 0.4 seconds, spread over 85 short steps, while the network part takes much longer.
7. **Severity.** `P3`.
8. **Recommended fix.** Collect the pieces in a list, search only the new piece, and join once. A trial version gave the same output in 30 ms instead of 1,119 ms for 5.5 MB.
9. **Alternatives and risks.** *Start the search at the old length* is one line and removes the search, but not the joining of long texts. Risk: a line end that is split between two pieces (`\r` and `\n`) must be handled as today.
10. **Verification and measurement.** Existing reader tests plus a comparison with random piece sizes. Benchmark: 5 MB below 50 ms.

### PERF-022. "Save diagnostics" blocks the main process for about a second when the logs are full

1. **Finding / Problem.** The function reads both log files, joins them to one text and removes private data in a single step. Nothing else can run during that step.
2. **Evidence.** `VERIFIED (measured)` with log-like text: 1 MB 129 ms, 5 MB 560 ms, 10 MB 1,042 ms. An earlier 1 MB sample with more quotation marks took 711 ms.
   - `src/main/services/DiagnosticsFile.ts:39` — `await fs.writeFile(filePath, redactDiagnosticLog(content), 'utf8')`
   - `src/main/services/diagnosticRedaction.ts:26` — `export function redactDiagnosticLog(value: string): string {`
   - `src/main/utils/logFile.ts:7` — `export const LOG_FILE_MAX_BYTES = 5 * 1024 * 1024`
3. **Affected component / layer / platform.** Diagnostics, main process, Desktop.
4. **Workload / trigger.** Two full log files, so up to 10 MB. PERF-010 makes this state more frequent.
5. **Technical explanation.** The text is split at each quotation mark, and about ten expressions run over each piece: O(size × expressions), without a pause.
6. **Impact.** One click freezes the window and the progress of running downloads for one second or more. Rare and harmless.
7. **Severity.** `P3`.
8. **Recommended fix.** Work through the text in blocks of 256 KB that end at a line break, and give way (`setImmediate`) between them.
9. **Alternatives and risks.** *A worker thread* is cleaner but needs its own bundle entry. Risk: a block must never end inside a line, or a secret could be cut in two and missed.
10. **Verification and measurement.** Unit test: the result in blocks equals the result in one piece for a 10 MB sample. Longest single block below 50 ms.

### PERF-023. Three small reliability faults, collected

1. **Finding / Problem.** (a) Overdue automatic retries all fire at once after a restart and each saves the queue twice. (b) An answer of yt-dlp above 32 million characters is cut and then reported as unreadable. (c) At start, all finished files are looked up on disk at the same time.
2. **Evidence.** (a) and (b) `VERIFIED (reproduced)`, (c) `VERIFIED` in code, its effect `POSSIBLE`.
   - (a) `src/main/services/download/QueueAutoRetry.ts:129` — `this.deps.patch(itemId, 'autoRetry:clearSchedule'`; 50 overdue rows caused 101 saves, 200 rows 401. Only one download started, so there is no rush of downloads.
   - (b) `src/main/services/ytDlpOutputBuffer.ts:1` — `const MAX_YTDLP_STDOUT_CHARS = 32 * 1024 * 1024`; tried with 33.8 MB.
   - (c) `src/main/services/download/queueArtifactDiskCheck.ts:28` — `const patches = await Promise.all(`
3. **Affected component / layer / platform.** Queue start and link checks, Desktop.
4. **Workload / trigger.** (a) Automatic retries turned on and many failed rows when the app was closed. (b) Only unusual videos; playlists are limited to 5,000 entries. (c) Many finished rows on a network drive that does not answer.
5. **Technical explanation.** (a) 401 saves at about 26 ms (200 rows) block the main process for about ten seconds in total. (b) The limit protects the memory, which is right, but the message hides the reason. (c) Node uses four threads for files; four lookups that hang block every other file access.
6. **Impact.** A slow start in (a) and (c), a misleading message in (b).
7. **Severity.** `P3`.
8. **Recommended fix.** (a) Fire all overdue retries inside one `inBulk`. (b) Report "answer too large". (c) At most two lookups at once.
9. **Alternatives and risks.** For (a) the joined save of PERF-002 is enough. (c) A limit makes the check slower with 2,000 rows on a normal disk, but it runs in the background.
10. **Verification and measurement.** (a) 200 overdue rows cause at most 3 saves. (b) A 33 MB answer gives its own error text. (c) With a fake lookup that never ends, another file read finishes within one second.

### PERF-024. Android: cancelled link checks keep their threads, which downloads need as well

1. **Finding / Reliability problem.** Link checks and downloads share four threads. A cancelled check goes on until yt-dlp comes back by itself. Four such checks leave no thread for a download. This answers the open point in section 7.3 of `02-architecture-audit.md`.
2. **Evidence.** `VERIFIED (measured)` with the app's own limit of 25 seconds and a silent local server: the thread was free 25.1 seconds after the cancel (one run).
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1038` — `private val executor = Executors.newFixedThreadPool(4, engineThreads("creelbox-engine"))`
   - `apps/android/android/app/src/main/python/creelbox_engine.py:473` — `if is_cancelled():` (asked only after yt-dlp has answered)
   - `apps/android/src/ui/InteractiveSheet.tsx:117` — `void window.appApi.downloads.probeCancelOwned(ownerKey)` (each change between "whole playlist" and "this video" cancels one check and starts another)
3. **Affected component / layer / platform.** Native part and Python engine, Android.
4. **Workload / trigger.** A stalled connection and four cancelled checks within half a minute.
5. **Technical explanation.** The number of threads is limited, which is right, but the waiting list is not, and quick and long work are mixed. A waiting check also holds back the installation of a yt-dlp update.
6. **Impact.** The next download shows "running" but does nothing for up to 25 seconds, or longer.
7. **Severity.** `P3`.
8. **Recommended fix.** Give downloads their own thread. Stop checks as in PERF-008.
9. **Alternatives and risks.** *More threads* only move the limit. Risk: none for the data; the two kinds of work already use separate folders.
10. **Verification and measurement.** Kotlin test: four blocked checks, then a task for a download; it starts at once.

### PERF-025. Android: each change of the network saves the whole queue once for every row

1. **Finding / Performance problem.** When the connection goes away, all waiting rows are marked one by one, and each mark stores the complete queue. When it returns, the same happens again.
2. **Evidence.** `VERIFIED (measured)` on a desktop with the project's storage code and a stand-in for the browser storage.
   - `apps/android/src/bridge/installAndroidBridge.ts:185` — `setQueueItem(heldForNetwork(row, detail))`
   - `apps/android/src/bridge/installAndroidBridge.ts:189` — `for (const row of queueItems.filter(i => isHeldFor(i, reason))) setQueueItem(released(row))`
   - `apps/android/src/bridge/queueStorage.ts:40` — `JSON.stringify(snapshot.slice(0, 150))`

   | Waiting rows | Time, connection lost | Time, connection back | Text written each time |
   |---|---|---|---|
   | 50 | 16 ms | 19 ms | 2.7 million characters |
   | 150 | 156 ms | 155 ms | 24 million |
   | 200 | 198 ms | 170 ms | 32 million |
   | 500 | 689 ms | 538 ms | 81 million |
3. **Affected component / layer / platform.** Queue of the Android page.
4. **Workload / trigger.** 100 waiting rows or more, and a connection that comes and goes, for example on a train.
5. **Technical explanation.** n rows × the text of up to 150 rows: O(n²) up to 150 rows. A phone is slower than the test computer, and the real storage adds to it; both `NOT VERIFIED`.
6. **Impact.** The page stands still for a moment at each change, and the phone's storage is written far more than needed.
7. **Severity.** `P3`; `P2` if a mid-range phone shows more than half a second.
8. **Recommended fix.** Change all rows first, then store and announce once. The same for the storage permission (line 285).
9. **Alternatives and risks.** *Use the delayed save of 600 ms that progress already uses*: simple, but a kill right after the change would lose it. Keep one immediate save at the end.
10. **Verification and measurement.** Unit test that counts calls of `setItem`: 200 waiting rows cause 1 call (before: 200).

### PERF-026. Android: each progress report draws every row of the Downloads list again

1. **Finding / Performance problem.** One changed percentage makes React go through the whole app and all rows. The list has no limit for the number of rows that are drawn.
2. **Evidence.** `VERIFIED (measured)` with the real `AndroidApp` in a simulated page on a desktop, without layout and painting.
   - `apps/android/src/AndroidApp.tsx:616` — `setQueueItems(prev => prev.map(row => (row.id === item.id ?`
   - `apps/android/src/AndroidApp.tsx:845` — `onPause={id => void window.appApi.queue.cmd.pause({itemId: id})}` (a new function each time, so nothing can be skipped)
   - `apps/android/src/ui/DownloadsScreen.tsx:128` — `{filtered.map(it => {`

   | Rows | Downloads tab open, median (p95) | Other tab open |
   |---|---|---|
   | 50 | 2.0 (3.6) ms | 1.7 ms |
   | 150 | 5.0 (8.6) ms | 0.8 ms |
   | 200 | 12.4 (18.4) ms | 0.8 ms |
   | 500 | 21.8 (33.7) ms | 0.7 ms |

   The engine sent 1.3 to 8.8 reports per second in local tests.
3. **Affected component / layer / platform.** Downloads tab, Android page.
4. **Workload / trigger.** 200 rows or more with the Downloads tab open during a download.
5. **Technical explanation.** O(rows) for each report. The style `content-visibility: auto` already saves painting for hidden rows, but not React's work. The size of `AndroidApp.tsx` (ARCH-014) makes it harder to see.
6. **Impact.** On the test computer 2 to 11 % of one core at 200 rows. A phone may be several times slower, which would be visible when scrolling: `NOT VERIFIED`.
7. **Severity.** `P3`.
8. **Recommended fix.** Make the row its own memoised component and give it unchanging functions. Then only the changed row is drawn.
9. **Alternatives and risks.** *Keep progress outside the list* saves even more but is a larger change. *Draw only visible rows* is not needed first. Risk: a row must still react to changed settings, so pass them explicitly.
10. **Verification and measurement.** Test that counts drawings: one report draws one row. Repeat the table; target below 3 ms at 200 rows.

### PERF-027. Android: if saving breaks off, a cut-off video stays in the user's folder under its final name

1. **Finding / Reliability problem.** When copying into a chosen folder fails, the incomplete file is not removed. On Android 8 and 9 the same is true for the Downloads folder. From Android 10 on, the Downloads folder is handled correctly.
2. **Evidence.** `VERIFIED` in code.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:965` — `val targetDoc = folder.createFile(mimeType, filename)`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:971` — `input.copyTo(stream, bufferSize = 64 * 1024)` (nothing deletes `targetDoc` after an error)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1018` — `val target = File(dir, filename)` (Android 8 and 9)
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1010` — `resolver.delete(uri, null, null)` (the correct way, Android 10 and later)
3. **Affected component / layer / platform.** Saving, Android; chosen folder on all versions.
4. **Workload / trigger.** The storage gets full, which PERF-007 makes likely, or a memory card is removed.
5. **Technical explanation.** The file is created under its final name before the first byte is written. Many players open a cut-off file and simply stop early.
6. **Impact.** The user has a file that looks complete. If the app then falls back to the Downloads folder (ARCH-007), there are two files with the same name in two places.
7. **Severity.** `P3`.
8. **Recommended fix.** Delete the target when an error occurs.
9. **Alternatives and risks.** *Copy under a temporary name and rename at the end* also covers a killed app, but some folder providers cannot rename. Risk: delete only the file that this run created.
10. **Verification and measurement.** Kotlin test with a source that fails halfway: no file is left in the target folder.

### PERF-028. Android: working folders that no row refers to are never deleted by themselves

1. **Finding / Resource problem.** Partial downloads lie in a private folder, one per row. If the row disappears without a cancel, the folder stays for good.
2. **Evidence.** `VERIFIED` in code.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:437` — `private fun stagingDirOf(jobId: String) = File(File(context.filesDir, "staging")`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1046` — `files.sweep()` (left-over cookie files are swept at start; the working folders have nothing like it)
   - `apps/android/android/app/src/main/java/com/creelbox/app/TempCache.kt:16` — `staging.listFiles()?.forEach { dir -> session.whenIdle(dir.name) { dir.deleteRecursively() } }` (only when the user presses "Clear temporary files")
3. **Affected component / layer / platform.** Private storage of the Android app.
4. **Workload / trigger.** A paused row that falls out of the stored queue (ARCH-003, more than 150 rows), or cleared page storage (MOD-007).
5. **Technical explanation.** The native part does not know the queue, and the page does not know the folders. Each left-over can be as large as the video. FUNC-013 is the desktop case with a different cause.
6. **Impact.** Storage that is used without a visible reason, until the user finds the button in the settings.
7. **Severity.** `P3`.
8. **Recommended fix.** After the queue was loaded, the page sends the known job ids; the native part deletes all other folders that have no active run.
9. **Alternatives and risks.** *Delete by age* (30 days) needs no exchange, but keeps large files for a month. Risk: if loading the queue failed, nothing may be deleted.
10. **Verification and measurement.** Kotlin test with one known, one unknown and one active folder: only the unknown one is deleted.

### PERF-029. Android: Explore tabs have no limit, and the app does not react when memory gets short

1. **Finding / Resource problem.** Each Explore tab is a live web page. Their number is not limited, unused ones are not released, and the app ignores Android's signal that memory is running out.
2. **Evidence.** Code `VERIFIED`; the effect on a phone `LIKELY`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:81` — `val wv = WebView(context)`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:341` — `createTab(newId, url)` (no check of the number)
   - `dev-docs/android-plan.md:298` — `What ports with caveats: browsing, tabs, navigation policy, idle unload, last-page` (planned, not built)
   - A search for `onTrimMemory` and `onLowMemory` in the Kotlin sources finds nothing.
3. **Affected component / layer / platform.** Explore on Android.
4. **Workload / trigger.** Several video pages opened in new tabs while a download runs.
5. **Technical explanation.** All tabs usually share one page process. If Android ends it, ARCH-024 applies: the whole app ends, together with its downloads.
6. **Impact.** Slow phone, and in the worst case an interrupted download.
7. **Severity.** `P3` until measured.
8. **Recommended fix.** Keep the active tab and the last two loaded, remember only the address of the others, and release them on `onTrimMemory`. Handle the end of the page process (ARCH-024) first.
9. **Alternatives and risks.** *A fixed limit of tabs* is easier but gives the user a message instead of a solution. Risk: text typed into a released page is lost.
10. **Verification and measurement.** `adb shell dumpsys meminfo` with 1, 5, 10 and 20 tabs. Target: from the fourth tab on, memory grows by less than 10 MB per tab.

### PERF-030. Android: "Clear temporary files" also deletes files in use, and the update file is never removed

1. **Finding / Reliability problem.** The button spares running downloads, but empties the cache folder completely. An app update that is being loaded lies there. After a successful update, its installation file stays.
2. **Evidence.** Code `VERIFIED`, damage `POSSIBLE`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/TempCache.kt:17` — `cacheDir.listFiles()?.forEach { it.deleteRecursively() }`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:753` — `val apkFile = File(context.cacheDir, "creelbox-update.apk")`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:806` — `apkFile.delete()` (only after an error)
3. **Affected component / layer / platform.** Settings and updater, Android.
4. **Workload / trigger.** Pressing the button while an update is loading; or simply having updated once.
5. **Technical explanation.** The web pages of the app also keep their cache in this folder by Android's default (not checked on a device). Files that are deleted under a running program lead to errors that are hard to explain.
6. **Impact.** A broken update download, and wasted space until the next clearing. Android may delete the cache folder by itself when space is short.
7. **Severity.** `P3`.
8. **Recommended fix.** Leave out an update that is loading, clear the page cache with `WebView.clearCache(true)`, and delete an update file at the next start.
9. **Alternatives and risks.** *Refuse the button during an update* is enough as a first step. Risk: none.
10. **Verification and measurement.** Two more cases in the existing test of `TempCache`: a loading update survives, an old update file is gone after a start.

### PERF-031. Android: small costs at start and in memory, collected

1. **Finding / Performance problem.** (a) The first picture waits for a chain of calls into the native part. (b) The Downloads list asks for all preview pictures at once. (c) The log lines of removed rows stay in memory.
2. **Evidence.** `VERIFIED` in code. No time was measured on a phone.
   - (a) `apps/android/src/main.tsx:31` — `await startCapacitorRuntime({`, before `apps/android/src/main.tsx:46` — `createRoot(rootElement).render(`
   - (b) `apps/android/src/ui/DownloadsScreen.tsx:134` — `<img src={it.thumbnail} alt="" />`; the playlist window does it right: `apps/android/src/ui/InteractiveSheet.tsx:276` — `loading="lazy"`
   - (c) `apps/android/src/bridge/installAndroidBridge.ts:54` — `const jobLogsById = new Map<string, string[]>()` (up to 80 lines per row, kept until the restart)
3. **Affected component / layer / platform.** Android page.
4. **Workload / trigger.** (a) Every start. (b) 200 rows with pictures: 200 requests, none of them delayed. (c) Hundreds of downloads without a restart.
5. **Technical explanation.** (a) The calls run one after another and have no time limit. The stand-in for the browser on which the Android app is built (ARCH-006) adds 180 to 200 ms of loading on a desktop. (b) Pictures also load on mobile data, although "Wi-Fi only" is set. (c) 80 lines × number of rows.
6. **Impact.** A later first picture, some mobile data, a few megabytes of memory.
7. **Severity.** `P3`.
8. **Recommended fix.** (a) Draw first, then call the native part. (b) `loading="lazy" decoding="async"`. (c) Delete the lines together with the row.
9. **Alternatives and risks.** For (a): the back button and shared links must be connected before the user can act; keep a small queue for events that come early.
10. **Verification and measurement.** (a) `adb shell am start -W` before and after, 10 cold starts. (b) With 200 rows, fewer than 20 requests before scrolling. (c) Unit test: a removed row has no log.

### PERF-032. Every font is shipped twice, in a format that no supported browser needs

1. **Finding / Problem.** The font packages add each font as WOFF2 and as the older WOFF. Chromium and Android's WebView always take WOFF2. The second copy is never loaded.
2. **Evidence.** `VERIFIED (measured)` on the build outputs on disk, both older than the audited commit.
   - `src/renderer/src/styles.css:2` — `@import '@fontsource/inter-tight/400.css';`
   - `apps/android/src/main.tsx:3` — `import '@fontsource/inter-tight/400.css'`
   - Desktop: 57 WOFF files, 964,364 bytes. Android: 45 WOFF files, 748,952 bytes, that is 28 % of the 2,707,888 bytes of web files in the app.
3. **Affected component / layer / platform.** Build of the window (Desktop) and of the Android page.
4. **Workload / trigger.** Every download and installation of the app.
5. **Technical explanation.** The style sheet names both files and the browser takes the first one it knows. The bundler cannot know that and copies both.
6. **Impact.** Larger packages only. No effect on speed or memory. On Android it is a small part next to the engine, on the desktop next to Electron even smaller.
7. **Severity.** `P3`.
8. **Recommended fix.** Remove the WOFF source from the style sheets with a small build step (about ten lines in the two Vite configurations) that applies to `@fontsource` files.
9. **Alternatives and risks.** *Own `@font-face` rules* give full control but must be maintained by hand. Risk: none, since Chromium has read WOFF2 for more than ten years.
10. **Verification and measurement.** No `*.woff` file in `out/renderer` and `apps/android/dist` after a build, and the pages still show Inter Tight.

---

## 5. Startup, Bundle Footprint & Caching Analysis (Desktop & Android)

### 5.1 The builds on disk do not match the audited commit

| Build | Made | State | Use in this report |
|---|---|---|---|
| `out/` (desktop) | 2026-12-23, 05:49 | **Stale and test-flagged.** 22 commits older than `39e722d1`; 37 shipped files changed since (574 lines added, 210 removed). `01-security-audit.md` found release switches turned on that a normal build leaves off | Sizes as an order of magnitude only |
| `apps/android/dist/` | 2026-12-24, 00:46 | **Stale by one commit** (#120: 4 web files, 23 lines added, 5 removed) | Sizes are close to the real ones, but not exact |
| `dist/` (unpacked desktop app) | 2026-12-11 | **Old** | Total size only |

None of these is a baseline for a release. The first task of the profiling phase is a clean release build of a fixed commit (section 9).

### 5.2 Desktop: size of the parts (stale build)

| Part | Size | Remark |
|---|---|---|
| Main process, `index.js` | 4.26 MB | One file, not minified, loaded as a whole. Largest shares: own services 0.54 MB, domain list for link cleaning 0.31 MB, schema checker of `conf` 0.22 MB, file type list 0.20 MB, Zod 0.19 MB |
| Main process, 52 further files | 6.14 MB | Languages and the link cleaner; loaded only when needed |
| Preload script | 20.7 KB | Small |
| Window: script files for the first page | 3.08 MB in 39 files (0.75 MB compressed) | Reading two of the largest: 45 ms (1.2 MB) and 24 ms (0.7 MB), compile step only, measured in Node |
| Window: all script files | 10.45 MB in 142 files | Mostly languages; one is loaded |
| Window: style sheets | 0.32 MB | |
| Window: fonts | 0.73 MB WOFF2 and 0.96 MB WOFF | The WOFF part is never used, PERF-032 |
| Whole unpacked app | 395 MB | Electron and FFmpeg are the bulk. Own code is about 6 % |

The language texts are shipped twice, once for the main process and once for the window. That costs about 6 MB on disk and no time, because each side loads one language.

### 5.3 Desktop: order of the start

| Step | Waits for | Cost |
|---|---|---|
| 1. Settings, cookies, sign-ins, queue | One after another, before the window exists | Queue: 32 / 59 / 168 ms for 150 / 500 / 2,000 rows (PERF-018) |
| 2. Window and page | Step 1 | `NOT VERIFIED` |
| 3. Tool check (yt-dlp and FFmpeg at the same time) | Page | yt-dlp is hashed at each start: about 0.1 to 0.25 s for 24 to 41 MB (calculated). FFmpeg is checked by size only. The result of the version check is remembered for 7 days |
| 4. YouTube token in a hidden window | Nothing waits for it | `NOT VERIFIED` (PERF-019) |
| 5. Complete link cleaner | 1.2 s after the page | 10 ms |
| 6. Clean-up of old files, daily report, update check | After the window | Not in the way |

The splash screen depends on step 3 only. The longest known delay there is FUNC-053, the shortest path is a single remembered check.

### 5.4 Desktop: caches

| Cache | Useful? | Weak point |
|---|---|---|
| Version checks of the tools, 7 days | Yes, saves two program starts per launch | None found: compares path, size and time of the file |
| Link details, 24 hours | Yes, saves a second request per download | PERF-014, PERF-013 |
| YouTube token | Yes | FUNC-014 |
| Tool index | Per session, plus 24 hours for the fallback | Loaded completely each time; FUNC-053 |
| Cleaned links | **Missing** | PERF-003 |
| Thumbnails | Chromium's own cache | No limit set by the app |

### 5.5 Android

| Part (local build, stale by one commit) | Size |
|---|---|
| Web files in total | 2.71 MB |
| Script | 1.34 MB in one file (0.37 MB compressed) |
| Style sheet | 0.05 MB |
| Fonts | 0.56 MB WOFF2 and 0.75 MB WOFF; the WOFF part is never used (PERF-032) |

The test package on disk (34.6 MB, two processor types) is a debug build and no measure for a release.

**Start.** The page connects the back button and shared links before it draws anything (PERF-031). Python starts only when the first link is checked or loaded, never on the main thread; that is right. The first link therefore pays for loading Python and yt-dlp, 0.8 to 1.3 seconds on the desktop computer and more on a phone. An installed yt-dlp update can cost another 0.3 seconds if Android does not keep the compiled files.

**Caches.** yt-dlp 2026.12.12 has a store for the prepared YouTube player script, but it is switched off inside yt-dlp, so the script is prepared again for each video. Pictures are kept by the WebView. There is no cache for link checks: a retry asks the site again.

---

## 6. Resource & Cache Lifecycle Bounds Matrix

"Bounded" means that a fixed upper limit or a reliable clean-up exists. "Risk" is the risk that is left. Sizes of real user folders were not looked at.

### 6.1 Desktop: files and folders

| Resource | Bounded? | Clean-up | Risk |
|---|---|---|---|
| `queue.json` | **No** | By the user, or "remove finished" (off by default) | Each save gets slower, PERF-002 |
| `settings.json`, `suspect-sign-ins.json`, `warmup-report.json` | Yes, fixed content | Overwritten | Low |
| `recent-jobs.json` | Yes, 30 entries | Oldest dropped | Low |
| `playlist-manifests.json` | **No** | None | PERF-015 |
| `local-clients.json` (unreleased function) | By the number of clients | When a client is removed | Low |
| `probe-verdicts.json` | Yes, few entries | 7 days | Low |
| Link details (`*.info.json`) | **Only by age** | With the row; others after 24 h, but only at start | PERF-014 |
| Cookie files of single runs | Yes | After the run and at start | Low; content see `01-security-audit.md` |
| yt-dlp versions and their download copies | **No** | None | PERF-009 |
| FFmpeg packages | Yes, active and one earlier | After a successful start | PERF-016 |
| Setup folders (`stage-…`) and locks | Yes in normal use | At the end of the setup | After a crash the folder stays; locks: PLAT-007 |
| `.creelbox-temp` in the download folder | Yes | With the job; left-overs at start after 12 h | PERF-001, FUNC-013 |
| Log files | Yes, 2 × 5 MB | Rotation | Content is pushed out, PERF-010 |
| Diagnostics files in Downloads | **No** | By the user | Low, only made on request |
| Ad-block list | Yes, one file | Weekly | Low |
| Explore browsing data, cache of Chromium | By Chromium | "Clear" in the settings | Size `NOT VERIFIED` |

### 6.2 Desktop: memory, windows and processes

| Resource | Bounded? | Released | Risk |
|---|---|---|---|
| Queue rows in memory | By the queue, 2 KB per row | When removed | Low |
| Job logs | Yes, 40 jobs × 400 lines | Oldest job | Low |
| Final files per job | Yes, 500 | Oldest | Low |
| Output of yt-dlp | Yes, 32 million and 2 million characters | End of the run | PERF-023 (message only) |
| Pending progress and speed values | Yes, one per active row | Flushed or dropped with the row | Low |
| Timers for retry, removal, waiting times | Yes, one per row or site | Fired or cleared | PERF-023 |
| M3U write chains, signed-in counters, link check controllers | Yes | When finished | Low; the code comments show that this was thought through |
| Parsed links of the link field | Yes, by 512 KB of text | With the field | Time, not memory: PERF-003 |
| Main window | One | With the app | Low |
| Hidden YouTube window | One | After the token or 30 s | PERF-019 |
| Explore tabs | **No** | When closed; automatic release off by default | PERF-020 |
| Download processes | Yes, 11 at most (8 and 3) | Two-step stop, 5 s limit at quit | PLAT-015 after a crash |
| Link check processes | Yes, 6 at most (4 and 2) | 180 s limit | PERF-012 |
| FFmpeg as downloader | Number yes, **time no** | By the user | PERF-006 |

### 6.3 Android

| Resource | Bounded? | Clean-up | Risk |
|---|---|---|---|
| Working folders (`files/staging`) | **No** | End of the run, or by hand | PERF-007, PERF-028 |
| Stored results (`files/download-results`) | Yes, 200 entries, 30 days | When taken over, and at each access | Low |
| Cookie files of single runs | Yes | After the run and at first use after a start | Low |
| Imported cookies | One per file name | By hand | SEC-010 |
| yt-dlp updates | Yes, about 3 versions of 10 to 11 MB | At start and at installation | Low |
| App update file | Yes, one file | Only after an error, or by hand | PERF-030 |
| WebView: cache, cookies, page storage | By Android | Partly by hand | SEC-010 |
| Stored queue | Yes, 150 rows | None | ARCH-003 |
| Queue in memory | **No** | By the user | PERF-026 |
| Log lines of rows | 80 per row, **rows without limit** | Only at restart | PERF-031 |
| Stop marks | Yes, 256 | Oldest | Low |
| Engine threads | Yes, 4; the waiting list is **not** limited | None | PERF-024 |
| Explore tabs | **No** | When closed | PERF-029 |
| Buffer for joining tracks | Yes, 2 to 64 MB | End of joining | Low |
| Unfinished entry in Downloads (Android 10 and later) | Yes, one per save | Deleted after an error | After a kill Android removes it later |
| Download service | One | When the queue is empty | MOD-019, PLAT-004 |

---

## 7. Concurrency, Backpressure & Fault-Recovery Resilience Review

### 7.1 Desktop: how much runs at once, and for how long

| Part | At once | Time limit | Repetitions | Can be stopped | Gap |
|---|---|---|---|---|---|
| Downloads | 1 (setting: up to 8), plus 3 by the priority button | None | yt-dlp: 20, or 3 with saved link details; 20 per piece with 1 to 20 s between them. Queue: 0 (setting: up to 10) after 30, 60, 120 and 300 s | Yes, whole process group | PERF-004, PERF-005, PERF-006 |
| Link checks | 2 in the background (up to 4), 2 more from the link page | 180 s each | 1 after a time-out, 1 after a temporary fault | Yes | PERF-012, FUNC-014 |
| Details of many links (link page) | 2 | 180 s each | As above | Yes | None |
| Title search | 1 | 180 s | None | Yes | PERF-013 |
| Signed-in runs | 2 per site | Waits up to 180 s for a place | 5 s ± 2 s apart, 120 per hour, 6 per job | Yes | PERF-012 |
| Waiting time after "too many requests" | Per site | 60 s, doubling to 15 minutes, random part | Not applicable | "Try now" | Forgotten at restart |
| Download of yt-dlp and FFmpeg | 1 per tool | 60 s without data, 10 minutes per attempt | 5, counted anew when data arrived; continues where it stopped | Yes | PLAT-007 |
| Tool index | 2 small files | 30 s | 2 | Yes | FUNC-053 |
| Sizes of formats | 8 | 4 s in total | None | Yes | None |
| Short links | 1, up to 8 steps | 15 s in total | None | Yes | The name lookup itself cannot be stopped |
| App update check | 1, every 6 hours | Library default | Next time | No | macOS update starts from zero after a break |
| Ad-block lists | 1 per week | 30 s per file | Next time | No | The old list stays in use |

### 7.2 Desktop: is too much data held back properly?

| Stream | Brake | Judgement |
|---|---|---|
| yt-dlp to main process | Read line by line, 32 million characters at most | Good; PERF-021 for very large answers |
| Main process to window: progress | 100 ms per row, newest wins | Good |
| Main process to window: speed | One message per 500 ms for all rows | Good |
| Window: changes of the queue | Joined once per drawn frame | Good |
| Main process to disk: queue | None, except inside `inBulk` | **Weak**, PERF-002 |
| Main process to log | Progress lines thinned to 10 % steps | Good, with one hole: PERF-010 |
| Window: link field | None | **Weak**, PERF-003 |
| Removing many rows | One message per row | Acceptable: 2,000 messages, joined by the window |

### 7.3 Desktop: what happens when something breaks

| Event | Result today | Reference |
|---|---|---|
| Normal quit, shutdown of Windows | Running rows continue at the next start | Good |
| Crash or power cut | Queue kept, running downloads start from zero | PERF-001 |
| Crash while the queue is written | Old or new file, never half of one | Good |
| Connection lost for seconds | Often a failed row for direct transfers | PERF-005 |
| Connection lost for longer | One row after another fails | PERF-004 |
| Connection dead without a message | yt-dlp ends after 1 to 13 minutes (calculated from its limits); FFmpeg waits for ever | PERF-006 |
| Disk full | Error with its own text, partial file kept, queue file intact | Good |
| yt-dlp damaged | Found by its hash and loaded again | Good |
| FFmpeg damaged | Not repaired | PERF-016 |
| Many overdue retries at start | Only the allowed number of downloads starts, many saves | PERF-023 |

### 7.4 Desktop: how safely each file is written

"Store" means `electron-store` 12 with `conf` 16 and `atomically`: temporary file, flush to disk, rename. An unreadable file is replaced by the defaults without a copy (ARCH-005).

| File | Way of writing | If it is damaged |
|---|---|---|
| `queue.json` | Store | All rows lost; one bad row loses only that row |
| `settings.json` | Store | Defaults, per section or completely |
| `recent-jobs.json`, `playlist-manifests.json`, `suspect-sign-ins.json`, `warmup-report.json` | Store | Empty |
| `local-clients.json`, `control.json` (unreleased function) | Temporary file and rename, no flush | Moved aside, or ignored |
| `probe-verdicts.json` | Temporary file and rename, no flush | Empty, one more check |
| Tool index and its signature | Two separate renames | Signature does not match, built-in index is used |
| `upstream-ytdlp-index.json`, `engine.bin` (ad blocker) | Written directly | Loaded again |
| Link details, cookie files of a run | Written directly under a new random name | Name is given out only after writing; swept at start |
| yt-dlp, FFmpeg | Own folder, then rename, no flush | yt-dlp by hash, FFmpeg by size (PERF-016) |
| `window-state.json` | Written directly | Default size (MOD-022) |
| `main.log` | Appended | Not applicable |

Only two of these files hold something the user cannot get back: `queue.json` and `settings.json`. Both are written safely.

### 7.5 Android

| Part | At once | Time limit | Repetitions | Can be stopped | Gap |
|---|---|---|---|---|---|
| Downloads | 1 | 30 s without data | 3, and 5 per piece | Only when data arrives | PERF-008 |
| Link checks | Up to 4, shared with downloads | 25 s without data | By yt-dlp | Only at the end | PERF-024, ARCH-002 |
| Joining picture and sound | With the download | None | One more attempt with other formats | At each sample | PERF-007 |
| Saving | With the download | None | Falls back to Downloads (ARCH-007) | No | PERF-027 |
| Short links | 1, up to 8 steps | 15 s in total | None | Yes | None |
| Queue and connection | One place for all rows | Holds rows when offline | Goes on when the connection is back | Yes | PERF-025, PLAT-003 |

| Event | Result today | Reference |
|---|---|---|
| Page restarted during a download | Native part goes on, the result is stored and handed over later | Good |
| App killed during a download | Row starts again; partial file see FUNC-002 | Not repeated |
| yt-dlp update does not work | After two failed starts the earlier version is used | Good |
| Result file unreadable | Skipped, the others are read | Good |
| Storage full | Error at the end, everything deleted | PERF-007, FUNC-002 |
| Storage full while copying into a chosen folder | Cut-off file stays | PERF-027 |

The storage of the page (queue and settings) has no protection comparable to the desktop files; that is ARCH-003, ARCH-015 and MOD-007.

---

## 8. Performance & Reliability Strengths Worth Preserving

The basis is better than the number of findings suggests. These parts should survive any change:

**Desktop**

- **Progress never touches the disk.** 440 progress reports caused no save at all. `src/main/services/QueueService.ts:632` — `if (!isProgressOnlyMutation(mutation)) this.persist()`
- **Messages to the window are limited.** At most one per row and 100 ms, the newest value wins (`src/main/services/download/QueueProgressCoalescer.ts:19` — `enqueue(item: QueueItem): void {`), and one speed message every 500 ms (`src/main/services/QueueTransferBridge.ts:26` — `export const QUEUE_TRANSFER_TICK_MS = 500`).
- **Rows are found without a search,** through an index by id and by job (`src/main/services/download/QueueItemIndex.ts:4` — `export class QueueItemIndex {`).
- **Large actions save once.** `inBulk` joins "Clear finished" for 2,000 rows into a single save.
- **Long lists are drawn only where visible:** queue table, queue cards, playlist picker and profile list (`src/renderer/src/components/queue/QueueManagerTab.tsx:266` — `const rowVirtualizer = useVirtualizer({count: rows.length`). The preview of pasted links stops at 200 rows (`src/renderer/src/components/wizard/bulkUrlPreview.ts:3` — `export const BULK_URL_PREVIEW_LIMIT = 200`).
- **Memory of a long session is limited by design.** Job logs keep 400 lines for 40 jobs (`src/main/services/download/queueJobLog.ts:18` — `export const QUEUE_LOG_MAX_JOBS = 40`), final files 500 entries (`src/main/services/finalArtifactTargets.ts:4` — `constructor(private readonly limit = 500) {}`), recent jobs 30 (`src/main/stores/RecentJobsStore.ts:4` — `const MAX_JOBS = 30`), and yt-dlp's output 32 million characters (`src/main/services/ytDlpOutputBuffer.ts:1` — `const MAX_YTDLP_STDOUT_CHARS = 32 * 1024 * 1024`).
- **Stopping is thorough:** two seconds to end properly, then the whole process group is ended (`src/main/utils/process.ts:64` — `export const TERMINATE_GRACE_MS = 2_000`), and a stopped run answers within five (`src/main/services/YtDlp.ts:151` — `const STOPPED_RUN_EXIT_GRACE_MS = 5000`).
- **A normal quit keeps everything:** running rows are marked before they are stopped, with a limit of five seconds (`src/main/quitGate.ts:40` — `const DEFAULT_STOP_BUDGET_MS = 5000`).
- **Too many requests are handled well:** one waiting time per site, doubling with a random part, up to 15 minutes, shared by link checks and downloads (`src/main/services/SiteRequestState.ts:35` — `const ceiling = Math.min(RATE_LIMIT_CAP_MS,`).
- **Tool downloads continue after a break** and give up only when nothing arrives (`src/main/services/binary/BinaryDownloader.ts:483` — `(partialSize > startByte ? 0 : partialRetryAttempt) + 1`). FFmpeg keeps one earlier version (`src/main/services/binary/FfmpegPackageMaterializer.ts:49` — `const KEEP_PREVIOUS_VERSIONS = 1`).
- **The clipboard is read only while the window is in front** (`src/main/services/ClipboardWatcher.ts:102` — `const shouldPoll = this.enabled && this.window.isFocused() && this.window.isVisible()`).
- **Expensive parts load late:** languages, dialogs and the link cleaner are separate pieces.

**Android**

- **The main thread stays free.** Python starts only on engine threads, and "Cancel" has its own thread (`apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:1039` — `private val cancelExecutor = Executors.newSingleThreadExecutor(engineThreads("creelbox-cancel"))`).
- **A finished download is not forgotten when the page restarts.** The native part writes each result to disk and flushes it before renaming (`apps/android/android/app/src/main/java/com/creelbox/app/DownloadJournal.kt:32` — `it.fd.sync()`), with a limit of 200 entries (`apps/android/android/app/src/main/java/com/creelbox/app/DownloadJournal.kt:13` — `private val maxEntries: Int = 200,`).
- **A bad yt-dlp update heals itself:** replaced in one step (`apps/android/android/app/src/main/python/creelbox_updates.py:191` — `os.replace(path + ".new", path)`) and dropped after two failed starts (`apps/android/android/app/src/main/python/creelbox_updates.py:41` — `_MAX_STARTS = 2`).
- **Reports are limited:** 12 per second from Python (`apps/android/android/app/src/main/python/creelbox_engine.py:790` — `if not force and (now - last_emit) < 0.08:`) and 2 per second for the notification (`apps/android/android/app/src/main/java/com/creelbox/app/CreelboxDownloadService.kt:85` — `private const val NOTIF_THROTTLE_MS = 500L`).
- **Joining works piece by piece** with a buffer of 2 to 64 MB, never with a whole file in memory, and can be stopped at each piece (`apps/android/android/app/src/main/java/com/creelbox/app/MuxScheduler.kt:67` — `if (isCancelled()) throw MergeStopped()`).
- **Progress is saved at most every 600 ms** and once more when the page is hidden (`apps/android/src/bridge/queueStorage.ts:60` — `window.addEventListener('pagehide', flushPersistedQueue)`).
- **Nothing polls.** No repeating timer exists in the Android page; changes of the network arrive as events. The search for links in Explore runs once per page, 900 ms after it changed.

**Measured and not a problem.** These places look suspicious in the code, but the numbers do not support a finding:

| Place | Why it looks slow | Measured |
|---|---|---|
| The window goes through the whole queue for each batch of changes | O(rows), up to ten times per second | About 6 ms in total with 2,000 rows, without drawing |
| `queueSites` sorts all sites at each drawing of the toolbar | O(rows), not remembered | 3.7 ms with 2,000 rows |
| `QueueItemIndex.removeAt` renumbers all later rows | O(n²) for "Clear finished" | 149 ms for 2,000 rows, once |
| Each progress report plans the queue again | O(rows) per report | 0.13 ms with 2,000 rows; only the log line is a problem (PERF-010) |
| Profile choice sorts all formats | Called for each link | 2.3 ms for 100 formats |
| Reading yt-dlp's output line by line | Many expressions per line | 0.017 ms per line; four downloads with ten lines per second need below 0.1 % of one core (calculated) |

---

## 9. Open Performance Questions & Live Profiling Baselines Needed in Phase 4/6

### 9.1 Metrics that stay `NOT VERIFIED` until a live measurement

| No. | Platform | Metric | Why it could not be measured here | How to measure |
|---|---|---|---|---|
| 1 | Desktop | Time from start to the visible window and to the usable page | Needs Electron and a release build | `msSinceProcessStart` in the log line `theme:startup`, plus a mark at the end of the splash screen; 10 cold and 10 warm starts |
| 2 | Desktop | Memory of all processes: idle, 500 rows, 4 downloads, 1 / 5 / 12 Explore tabs | Needs Electron | `app.getAppMetrics()` every 5 s |
| 3 | Desktop | Cost of the hidden YouTube window: memory, network, processor | Needs Electron and network | As 2, with and without the warm-up |
| 4 | Desktop | Drawing time of queue table and playlist picker with 500 / 2,000 rows | Pure functions only were measured | React Profiler and the frame view of the developer tools; target: no frame above 50 ms |
| 5 | Desktop | Delay of the main process under load | Saving was measured alone | `monitorEventLoopDelay`, 4 downloads, 500 rows, loading titles |
| 6 | Desktop | Saving on a hard disk, with a virus scanner, in a synchronised folder | One SSD only | The queue benchmark of section 3.3 on such computers |
| 7 | Desktop | Real number of progress reports per second | yt-dlp was not run | Count for a fast and a slow line; decides how quickly PERF-010 acts |
| 8 | Desktop | How long one row needs to fail offline, with and without saved link details | Needs network control | Decides how many rows PERF-004 costs per hour |
| 9 | Desktop | Behaviour of a 5 to 10 second break during a direct transfer | Needs yt-dlp | Local test server, PERF-005 |
| 10 | Desktop | Whether FFmpeg really waits for ever, per system | Needs FFmpeg and a silent server | Local HLS server, PERF-006 |
| 11 | Desktop | Four downloads stopped within the 5 seconds of a quit | Needs a running app | Time stamps of `suspendForExit` in the log |
| 12 | Desktop | Real size of link details, for example with 200 subtitle languages | Needs network | Size of the files after 50 typical links |

| No. | Platform | Metric | Why it could not be measured here | How to measure |
|---|---|---|---|---|
| 13 | Android | Cold start to the first picture; time of the first link | Needs a device | `adb shell am start -W`, log times of the engine |
| 14 | Android | Cost of one progress report and of a network change on a phone | Desktop numbers only | Performance view of `chrome://inspect` with 150, 200 and 500 rows |
| 15 | Android | Whether Android closes connections when Wi-Fi is lost | Decides how often PERF-008 occurs | Airplane mode during a download |
| 16 | Android | Memory with 1, 5, 10 and 20 tabs | Needs a device | `adb shell dumpsys meminfo` |
| 17 | Android | Highest use of storage and time for joining and saving 2 to 4 GB | Needs a device | `du` on the working folder every second |
| 18 | Android | Battery use per GB, screen off | Needs a device | Battery Historian; together with PLAT-004 |
| 19 | Android | Time for solving the player script per YouTube video | Needs network | Log times |

**Suspicions that were not turned into findings** (`POSSIBLE`):

- **Android: a server that sends almost nothing.** The limit of 30 seconds starts again with each byte, and there is no lowest speed. One such server could hold the only place for a very long time. The helper program that solves YouTube's scripts has no time limit either. Test: local server that sends one byte every 10 seconds.
- **Android: a result confirmed too early.** The page confirms a result directly after `setItem` (`apps/android/src/bridge/installAndroidBridge.ts:217` — `void acknowledgeResult(result)`). It is not known whether the browser has written the data to disk by then. This belongs to ARCH-003, which already asks for a later confirmation. Test: `kill -9` right after "Saved".
- **Desktop: work that is lost in a synchronised folder.** Programs such as OneDrive may lock files in the download folder. PERF-011 shows the effect for the queue file only.

### 9.2 Questions for the project owner

1. **How large should a queue be allowed to get?** The code comments speak of 290 rows, the brief of this audit of 2,000. With a target of 500 rows, joined saving is enough. With 2,000 or more, a different way of storing should be considered.
2. **May finished rows be moved out of the queue file** (into a history) after some days? That would keep the file small without any new technique.
3. **Is loading YouTube at each start wanted,** also for people who never use it? The answer decides PERF-019 and touches SEC-022.
4. **Which phone is the lower limit** for the Android measurements? A phone with 3 to 4 GB of memory and Android 10 is suggested.

### 9.3 Proposed limits for automatic checks

These need no running app and could be unit tests or small benchmarks in the existing test setup. Counting is better than timing, because counts do not vary between computers.

| Check | Limit | Protects |
|---|---|---|
| Queue saves for one merged download | at most 5 | PERF-002 |
| Queue saves for 100 loaded titles | at most 10 | PERF-002 |
| `cleanUrl` calls for one more key press under 500 links | at most 1 | PERF-003 |
| Log lines for 1,000 progress reports with held rows | at most 1 | PERF-010 |
| Link and output patterns with 128,000 unfavourable characters | below 50 ms each | PERF-017 |
| Rows failed after an outage with 50 waiting rows | at most 2 | PERF-004 |
| A row saved while running names its folder | always | PERF-001 |
| yt-dlp versions kept after five updates | 2 | PERF-009 |
| Size of `index.js` (main) and of the first page | + 5 % against the last release | Section 5 |
