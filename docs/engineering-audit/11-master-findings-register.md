# 11 · Master Findings Register

**Task:** PLAN-001 · **Phase:** 2, consolidation · **Base:** commit `39e722d1` · **Date:** 2026-12-24

This register joins the ten audit reports `01` to `10` and the discovery report `00` into one list. It decides order and dependencies. Details, evidence and test steps stay in the source reports; look them up by source ID. Nothing here is a new finding.

**How to read the tables**

| Column | Values |
|---|---|
| ID | `M-001` and on: first by priority, then by remediation cluster (`RC-01` to `RC-20`), then by gate |
| Prio | `P0` to `P3`, as in the source report unless section 2.4 names a change |
| Conf. | High: the defect is shown in code or by a run. Medium: the defect is shown or likely, but how often or how hard it hits is `LIKELY`, `POSSIBLE` or `NOT VERIFIED`. One exception is explained in its note (DEBT-001). Low: only `POSSIBLE` (none) |
| Evidence | `VERIFIED (reproduced)` and `VERIFIED (measured)` form one class, then `VERIFIED (code)`, `LIKELY`, `POSSIBLE`, `NOT VERIFIED`. After a semicolon: the part with a weaker label. Taken from the source reports |
| Impact | Critical: lost user data without a warning in normal use. High: a main function or a protection fails. Medium: a function is limited, a way around exists. Low: small fault or upkeep |
| Size | `S` up to a day, `M` up to a week, `L` more. Tests included, waiting for owners not |
| Risk | Chance that the repair breaks something else |
| Depends on | Must be done or decided first: other `M` entries, owner decisions `OD` (section 8). An `OD` in brackets touches the entry but does not hold it up |
| Gate | `Pre-v1.0.1` = Pre-v1.0.1 Blocker; `Wave 1` = Wave 1 Quick Win; `Wave 2` = Wave 2 Core Reliability & Security; `Wave 3` = Wave 3 Android & Cross-Platform; `Wave 4` = Wave 4 UI/UX & Accessibility; `Wave 5` = Wave 5 Testing & CI Hardening; `Wave 6` = Wave 6 Post-Release / Deferred |

---

## 1. Executive Consolidation Summary (Raw vs. Deduplicated Counts by Priority, Domain, Platform & Wave)

### 1.1 Result in short

- **361 raw findings became 355 master findings:** 0 `P0`, 17 `P1`, 164 `P2`, 174 `P3`. Six merges removed seven repeats; one collected finding was split in two. No finding was dropped.
- **Few merges were expected.** Reports `02` to `10` each hold a cross-reference to the earlier ones and did not count known faults again. What remained are different faults that share a cause or a file. They stay separate and are tied together by dependencies and clusters.
- **14 entries block the tag `v1.0.1`.** They concern licence duties, the release pipeline, known holes in shipped parts and one open decision on cookies. None is about new features.
- **The largest danger for users is lost data.** Cluster RC-01 holds 12 entries, among them five of the 17 `P1`. Its order is fixed in section 3.3.
- **Smallest repair with the largest effect on Android:** delete one setting, M-074 (PLAT-002). Until then, text from the keyboard bar can run as script in the page that holds the native functions.
- **47 owner decisions are open,** 8 of them before the tag. Each has a default, so work can go on without waiting.

### 1.2 By priority

| Priority | Raw findings | Raised (2.4) | Absorbed by merges (2.5) | Added by the split (2.5) | Master findings |
|---|---|---|---|---|---|
| `P0` | 0 | 0 | 0 | 0 | 0 |
| `P1` | 17 | 0 | 0 | 0 | 17 |
| `P2` | 162 | +1 | 0 | +1 | 164 |
| `P3` | 182 | −1 | −7 | 0 | 174 |
| **Total** | **361** | **0** | **−7** | **+1** | **355** |

### 1.3 By domain

| Domain (first source counts) | Raw findings | Master findings | `P1` | `P2` | `P3` |
|---|---|---|---|---|---|
| Security (`01`) | 33 | 32 | 1 | 11 | 20 |
| Architecture (`02`) | 27 | 27 | 3 | 11 | 13 |
| Performance and reliability (`03`) | 32 | 32 | 0 | 8 | 24 |
| Modernization (`04`) | 22 | 19 | 0 | 7 | 12 |
| Functional (`05`) | 61 | 62 | 4 | 33 | 25 |
| Cross-platform (`06`) | 41 | 41 | 0 | 14 | 27 |
| UI/UX and accessibility (`07`) | 61 | 61 | 1 | 36 | 24 |
| Testing (`08`) | 39 | 39 | 4 | 24 | 11 |
| CI/CD and release (`09`) | 27 | 26 | 3 | 11 | 12 |
| Dependencies, licences, debt (`10`) | 18 | 16 | 1 | 9 | 6 |
| **Total** | **361** | **355** | **17** | **164** | **174** |

A master finding with several sources counts in the domain of its first source. Therefore merged findings move between rows, for example MOD-008 to dependencies.

### 1.4 By platform

| Platform | Raw findings | Master findings | `P1` | `P2` | `P3` |
|---|---|---|---|---|---|
| Desktop, more than one system | 172 | 171 | 6 | 88 | 77 |
| Windows only | 9 | 9 | 1 | 4 | 4 |
| macOS only | 6 | 6 | 0 | 0 | 6 |
| Linux only, with Flatpak | 9 | 9 | 2 | 6 | 1 |
| Android | 102 | 101 | 6 | 48 | 47 |
| Desktop and Android | 15 | 15 | 1 | 6 | 8 |
| Release and CI, all channels | 23 | 23 | 1 | 9 | 13 |
| Contributors and documents | 21 | 19 | 0 | 3 | 16 |
| Cloudflare Workers | 4 | 2 | 0 | 0 | 2 |
| **Total** | **361** | **355** | **17** | **164** | **174** |

### 1.5 By gate and wave

| Gate | Raw findings | Master findings | `P1` | `P2` | `P3` |
|---|---|---|---|---|---|
| Pre-v1.0.1 Blocker | 15 | 14 | 5 | 8 | 1 |
| Wave 1 Quick Win | 37 | 36 | 4 | 19 | 13 |
| Wave 2 Core Reliability & Security | 71 | 71 | 6 | 42 | 23 |
| Wave 3 Android & Cross-Platform | 77 | 76 | 1 | 31 | 44 |
| Wave 4 UI/UX & Accessibility | 65 | 65 | 0 | 35 | 30 |
| Wave 5 Testing & CI Hardening | 52 | 51 | 1 | 26 | 24 |
| Wave 6 Post-Release / Deferred | 44 | 42 | 0 | 3 | 39 |
| **Total** | **361** | **355** | **17** | **164** | **174** |

### 1.6 By remediation cluster

| Cluster | Raw findings | Master findings | `P1` | `P2` | `P3` |
|---|---|---|---|---|---|
| RC-01 Data integrity: queue, partial files, disk space | 12 | 12 | 5 | 6 | 1 |
| RC-02 Queue, retry and network recovery (desktop) | 17 | 17 | 0 | 8 | 9 |
| RC-03 Honest results and media choice (desktop) | 6 | 6 | 1 | 3 | 2 |
| RC-04 Sign-in, cookies and privacy (desktop) | 14 | 14 | 0 | 8 | 6 |
| RC-05 Update trust and install channels | 15 | 15 | 0 | 6 | 9 |
| RC-06 Desktop hardening | 11 | 11 | 1 | 2 | 8 |
| RC-07 Links, lists and the wizard | 12 | 12 | 0 | 5 | 7 |
| RC-08 Start-up, tools, settings and housekeeping | 28 | 28 | 0 | 11 | 17 |
| RC-09 Desktop windows, tray and Explore | 12 | 12 | 0 | 6 | 6 |
| RC-10 Android page security, input and privacy | 10 | 10 | 0 | 5 | 5 |
| RC-11 Android saving, background and network | 14 | 15 | 0 | 5 | 10 |
| RC-12 Android structure, queue and features | 29 | 28 | 1 | 11 | 16 |
| RC-13 Theme, contrast and tokens | 13 | 13 | 1 | 7 | 5 |
| RC-14 Focus, names and lost work (desktop interface) | 28 | 28 | 0 | 17 | 11 |
| RC-15 Android interface and accessibility | 21 | 21 | 0 | 12 | 9 |
| RC-16 Tests and stand-ins | 38 | 38 | 3 | 24 | 11 |
| RC-17 Release and CI pipeline | 25 | 25 | 3 | 10 | 12 |
| RC-18 Dependencies, native parts and licences | 25 | 24 | 1 | 14 | 9 |
| RC-19 Quality gates and contributor computers | 10 | 10 | 1 | 4 | 5 |
| RC-20 Dormant code, dead code and documents | 21 | 16 | 0 | 0 | 16 |
| **Total** | **361** | **355** | **17** | **164** | **174** |

In 1.4 to 1.6 a raw finding is counted where its master finding stands. FUNC-061 is counted once, with items 1 to 8.

---

## 2. Cross-Audit Reconciliation & Orchestrator Rulings Log (Conflicts Resolved, Corrections Applied, Severity Adjustments)

### 2.1 Rules used for merging

1. **Merge** when two reports describe the same defect in the same place and one repair closes both. The highest severity wins.
2. **Link** when defects differ but share a file, a rule or a test. They keep their own numbers and get a dependency or a common cluster.
3. **Split** when a collected finding hides an entry that needs its own priority.
4. **Order:** an entry never depends on an entry of a later gate. A dependency means “must be done first”; “do together” is written in the note.

**Cross-check for missed repeats:** 85 pairs of findings from different reports cite the same line of code but have different master entries. All 85 were compared; none describes the same defect. Typical pairs are a fault and its missing test, or two faults in one function. The closest ones are in section 2.6.

### 2.2 The nine rulings

| Ruling | Applied to | Result in this register |
|---|---|---|
| **1. Android `captureInput`** | M-074 (PLAT-002), M-076 (SEC-028) | Both carry Security and Platform. Deleting `captureInput: true` is in Wave 1, together with M-073 (SEC-009) in the same file. The missing page policy follows in Wave 3 and depends on it. SEC-028 is raised to `P2` (section 2.4) |
| **2. Data integrity** | M-006 (ARCH-001), M-010 (FUNC-001), M-011 (FUNC-002), M-012 (FUNC-004), M-021 (FUNC-013), M-018 (PERF-001), M-023 (UIUX-006), M-022 (FUNC-029), M-020 (PERF-007) | One cluster, RC-01, with a fixed order (section 3.3). M-007 (ARCH-003), M-019 (PERF-002) and M-182 (PERF-011) were added because they save the same queue. The seven tests that expect today’s faults are in section 2.7 |
| **3. FFmpeg 9.0.3** | M-167 (DEBT-004) | Replaces row 27 of the retain table in report `04`. Final state: **upgrade the FFmpeg pins to `9.0.3`**. Report `10` checked the repaired holes against NVD, for example `CVE-2026-154752`. Blocks the tag |
| **4. Cookie encryption** | M-035 (PLAT-001) | `enableCookieEncryption: true` contradicts ADR 0008 on unsigned macOS and on Linux. The entries “cookie encryption” among the strengths of report `01` (section 9.1) and in retain row 4 of report `04` no longer count. **Urgent owner decision before `v1.0.1`:** OD-001 |
| **5. Border of `apps/android`** | M-342 (ARCH-027), M-170 (DEBT-009), M-173 (CICD-012), M-179 (ARCH-013), M-328 (CICD-018) | `apps/android` stays **outside** the root `workspaces`. Repair instead: `apps/android/bunfig.toml` (M-170), `deps:vuln` (M-173), `check:pins` (M-179), Dependabot (M-328). The suggestion of a workspace in DEBT-009 and in point 9 of section 10.2 of report `10` is withdrawn |
| **6. Shared links on Android** | M-250 (SEC-027), M-251 (FUNC-058) | Security wins. The question before queueing stays; the automatic check of an outside link goes; several shared links wait in a list; both misleading texts are corrected. M-251 depends on M-250 |
| **7. Slow text patterns** | M-217 (PERF-017), M-053 (PERF-003) | PERF-017 is tagged Performance and Security (local denial of service). It covers `ClipboardWatcher`, `parseBulkUrls` and `output-events.ts` and comes directly after M-053 |
| **8. Overwrite on Android 8 and 9** | M-080 (FUNC-061 item 9), M-258 (PLAT-032) | Item 9 of FUNC-061 has its own number, title and priority, and lands together with M-258 in Wave 3 |
| **9. Facts** | M-178 (PLAT-014), M-020 (PERF-007), M-022 (FUNC-029), M-044 (SEC-002), M-154 (CICD-004), M-316 (CICD-020) | See section 2.3 |

### 2.3 Corrected facts

| Topic | Earlier statement | Valid from now on | Used in |
|---|---|---|---|
| Name check on Windows | `08` section 2.1: the script reads text in the wrong encoding | PLAT-014: the real Windows limit of 260 characters, with 125 characters held in reserve inside a test folder of 122 characters. 13 characters are left, too few for any name of the check | M-178 |
| Space for an HD download on Android | FUNC-029: up to twice the size | PERF-007: **three times** at the moment of saving. The space check must use 3× until M-020 brings it down to 2× | M-020, M-022 |
| Release 1.0.0 | `09`: release itself `NOT VERIFIED`; documents: no release yet | Public on GitHub since 2026-12-15, for desktop and as Android APK | M-004, M-155, M-340 |
| Version numbers on Android | CICD-020: change the formula before the first public Android release | That moment has passed. The proposed formula still gives higher numbers than 1.0.0 has, so it works if it comes before the first test version | M-316 |
| Source of the public APK | `09`: the tag `v1.0.0` has no folder `apps/android`; `10`: an APK of 1.0.0 is public | Both are true, so the APK was `LIKELY` built from a later commit, on the path that CICD-004 describes. Which commit it was is `NOT VERIFIED` (section 9.1) | M-154, M-004, OD-003 |
| Repository `creelbox-runtime-binaries` | `00`, `01`, `09`: content unknown | Two releases, `ffmpeg-2026.10.19` and `ffmpeg-2026.10.19.2`, program archives only: no signed index, no source, no licence text. Whether an index exists elsewhere stays open | M-044, M-326 |
| Script injection on Android | SEC-028: no injection known | PLAT-002 reproduced one: text from the keyboard bar runs as script in the app page | M-074, M-076 |
| Known holes (OWASP A06) | `01`: `NOT VERIFIED` | Checked in report `10`, section 4: partly met | M-164, M-167, M-169, M-168 |

### 2.4 Severity adjustments

| Entry | Change | Reason |
|---|---|---|
| M-076 (SEC-028) | `P3` → `P2` | Report `01` chose `P3` because no script injection was known. PLAT-002 reproduced one in exactly this page. Removing `captureInput` closes that way in, but the page keeps full access to the native functions with no second line of defence (Ruling 1) |
| M-080 (FUNC-061 item 9) | `P3` → `P2` | The collected finding was `P3` as a whole. This item destroys a finished file without a word, the same kind of harm as FUNC-004 (`P1`). It stays below `P1` because only Android 8 and 9 are affected and it was found by reading (Ruling 8) |

**Absorbed, not raised:** SEC-029 and MOD-008 were `P3` and now belong to a `P2` entry (section 2.5).

**Looked at and left unchanged:**

- M-074 (PLAT-002) stays `P2`. The defect is reproduced, but which keyboards send text this way is `LIKELY`. If the Gboard test in section 9 confirms it, raise it to `P1`. The order does not change: it is in Wave 1 either way.
- M-035 (PLAT-001) stays `P2`. The gate, not the severity, expresses the urgency.
- M-258 (PLAT-032) stays `P3`: it needs an old phone and a chosen folder that has disappeared.
- M-217 (PERF-017) stays `P3`: the cost is measured, harm in practice is `POSSIBLE`.

### 2.5 Merges and the split

| Master | Sources | Why one entry |
|---|---|---|
| M-083 | ARCH-006, SEC-029 (R-02) | Same line: the Android bridge starts from the browser mock. SEC-029 also mentions unchecked stored data; that half is M-262 |
| M-346 | ARCH-023, MOD-011 | Same script, `find-test-only-exports.mjs`, that always reports success |
| M-342 | ARCH-027, MOD-015 (R-18) | Same leftovers of the Capacitor template, partly the same Gradle line |
| M-348 | SEC-033, DEBT-015, CICD-022 (R-10) | Three views of one cause: Workers taken over from the original project and never owned by the fork. One decision closes all |
| M-168 | DEBT-007, MOD-008 (R-15) | Same cause, stated in both reports: an old override wins over a newer, repaired version. All four packages are shipped |
| M-340 | CICD-025, DEBT-018 (D-01 to D-08, D-10 to D-12) | Same cause: documents not updated after the fork. One change corrects all |
| M-271 and M-080 | FUNC-061 | **Split:** items 1 to 8 stay together, item 9 stands alone (Ruling 8) |

### 2.6 Similar findings kept apart on purpose

| Entries | Why not merged |
|---|---|
| M-020 (PERF-007) and M-022 (FUNC-029) | Two repairs: delete the parts earlier, and check the space before the start |
| M-074 (PLAT-002) and M-076 (SEC-028) | A way in, and a missing second line of defence. Ruling 1 asks for a link |
| M-250 (SEC-027) and M-251 (FUNC-058) | One is an unasked request, the other a lost link and a wrong text |
| M-080 (FUNC-061 item 9), M-258 (PLAT-032) and M-253 (PERF-027) | Three ways to lose or damage a file in the same save function on Android: overwritten, deleted, cut off |
| M-019 (PERF-002) and M-182 (PERF-011) | Cost of each save, and a save that gets lost while the file is locked |
| M-211 (SEC-013) and M-216 (MOD-017) | Two fuses can be set now; the third needs another JavaScript runtime and signed builds first |
| M-039 (FUNC-015) and M-040 (FUNC-016) | The private copy solves the first and most of the second; the missing message remains |
| M-103 (UIUX-005) and M-110 (UIUX-024) | Covered by the web page, and missing behaviour of a dialog. The same component solves both |
| M-173 (CICD-012), M-328 (CICD-018) and M-174 (DEBT-006) | Three watchers with different subjects: npm holes, update proposals, native parts |
| M-347 (SEC-032) and M-355 (DEBT-017) | Five gaps in a sleeping feature, and the decision to keep it |
| M-099 (UIUX-022) and M-100 (UIUX-023); M-278 (UIUX-048) and M-279 (UIUX-049) | Same fault on two platforms with separate style sheets |

### 2.7 Seven existing tests that expect today’s faults

From report `08`, section 2.2. They turn red when the fault is repaired. Change each one in the same commit as the repair; a red result there is not a regression.

| Test | Expects | Changes with | In RC-01 |
|---|---|---|---|
| `tests/unit/download-service-disk-full.test.ts:122` | The partial folder is deleted when a retry fails early | M-010 (FUNC-001) | **Yes** |
| `tests/unit/release-asset-names.test.ts:94` | The Linux start file contains `--no-sandbox` | M-014 (SEC-001) | No |
| `tests/unit/settings-store.test.ts:225` | A damaged settings file gives all defaults | M-060 (ARCH-005) | No |
| `tests/unit/ytdlp-args.test.ts:560` | yt-dlp gets the user’s own cookies file | M-039 (FUNC-015) | No |
| `apps/android/tests/storage-permission.test.tsx:188` | A file is opened without its type | M-267 (FUNC-056) | No |
| `apps/android/tests/engine/test_creelbox_engine.py:482` | At most 200 entries are read | M-092 (FUNC-036) | No |
| `apps/android/tests/engine/test_creelbox_engine.py:583` | H.264 wins at the same height | M-266 (FUNC-055) | No |

One of the seven guards the Data Integrity cluster directly. For the rest of the cluster the tests are missing rather than wrong: M-130 (TEST-005), M-131 (TEST-006) and M-132 (TEST-007) fill that gap and run beside the repairs. The browser stand-in also approves the behaviour of M-023; M-151 (TEST-020) corrects it.

---

## 3. Pre-Release (`v1.0.1`) Gate & `P1` Critical-Path Summary

### 3.1 What blocks the tag

An entry blocks the tag when one of these is true: each copy handed out breaks a licence duty or repeats a false public statement; the act of releasing can do damage that cannot be undone; a known hole in a shipped part has a finished repair; or each further release makes the way back harder.

| Step | Entry | Prio | Done when | Size | Decision |
|---|---|---|---|---|---|
| 1 | M-155 (CICD-005) | P2 | The setting “immutable releases” is checked and dated; an upload stops when the release is no longer a draft | S | – |
| 2 | M-003 (CICD-003) | P1 | The runbook has one chapter for failed and for bad releases, with one rule for numbers | S | OD-004 |
| 3 | M-154 (CICD-004) | P2 | The manual start that adds Android files to an old release is removed | S | (OD-003) |
| 4 | M-002 (CICD-002) | P1 | Old files in a draft are deleted first, and the Windows files carry the commit of this run | M | – |
| 5 | M-001 (CICD-001) | P1 | Publishing the website no longer removes the Flatpak repository, or Flatpak is paused | M | OD-002 |
| 6 | M-005 (TEST-001) | P1 | The three Android test suites run in the release job before the APK is built (step a) | S | (OD-021) |
| 7 | M-164 (MOD-001) | P2 | Electron 45.8.2 and Node 24.24.0 are in, the start check passes on all systems | S | OD-006 |
| 8 | M-167 (DEBT-004) | P2 | FFmpeg packages 9.0.3 are published with source and licence, remux matrix passed, pins changed | M | OD-005, OD-006 |
| 9 | M-168 (DEBT-007) | P2 | The overrides for `fast-uri` and `ip-address` are gone; `js-yaml` and `postcss` match their direct pins | S | – |
| 10 | M-166 (DEBT-003) | P2 | The original author’s copyright notice stands where four documents promise it | S | (OD-047) |
| 11 | M-165 (DEBT-002) | P2 | The three wrong statements in the notices are corrected (the generated list may follow) | M | (OD-046) |
| 12 | M-004 (DEBT-001) | P1 | Every package carries the GPL text; the Android app shows notices and a link to its source | S | (OD-003) |
| 13 | M-035 (PLAT-001) | P2 | The owner has decided, the setting and ADR 0008 say the same, the release note tells users what happens | S | OD-001 |
| 14 | M-194 (SEC-022) | P3 | The README says what really happens with Explore cookies | S | OD-007 |

Steps 1 to 6 protect the release itself, 7 to 9 are updates, 10 to 14 are texts and one decision. They can run side by side, except that step 12 should pack the texts of steps 10 and 11.

**Not blockers, but recommended for the same version** (OD-008): Wave 1, above all M-006 (ARCH-001), M-007 (ARCH-003), M-074 (PLAT-002) and M-073 (SEC-009). The other data-loss `P1` entries are not blockers because 1.0.0 already has them and v1.0.1 would not make them worse. M-169 (DEBT-005) joins if the tag comes after 2026-12-30.

### 3.2 The 17 `P1` entries in order

| Order | Entry | Title | Gate | Waits for | Protected by |
|---|---|---|---|---|---|
| 1 | M-001 (CICD-001) | Publishing the website removes the Flatpak repository that installed copies update from | Pre-v1.0.1 | OD-002 | Check after publishing |
| 2 | M-002 (CICD-002) | Old Windows files can be published in a new release, and a failed Windows test then stops nothing | Pre-v1.0.1 | – | Workflow rule, M-163 |
| 3 | M-003 (CICD-003) | Nothing describes how to withdraw a bad release, and the advice for a failed one contradicts itself | Pre-v1.0.1 | OD-004 | Document only |
| 4 | M-004 (DEBT-001) | Published apps do not carry the licence texts that must travel with them | Pre-v1.0.1 | (OD-003) | Check of package content |
| 5 | M-005 (TEST-001) | Failing Android tests stop neither a merge nor a release | Pre-v1.0.1 | (OD-021) | Is a check itself |
| 6 | M-006 (ARCH-001) | Pausing a download that waits for its retry can stop all queue saving | Wave 1 | (OD-008) | M-130 |
| 7 | M-007 (ARCH-003) | Android saves only the oldest 150 rows | Wave 1 | (OD-008) | New test for 151 and more rows |
| 8 | M-008 (UIUX-001) | In the light theme, links and "active" icons are lime on white and cannot be read | Wave 1 | OD-009 | Contrast test, M-140 |
| 9 | M-009 (TEST-004) | The Android engine is never tested with a real yt-dlp | Wave 1 | – | Is a check itself |
| 10 | M-010 (FUNC-001) | A resume or retry that fails early deletes everything already downloaded | Wave 2 | M-006 | M-131, M-132 |
| 11 | M-011 (FUNC-002) | A failed download loses its partial file, and a lost connection can count as a failure | Wave 2 | – | Engine tests; phone test (section 9) |
| 12 | M-012 (FUNC-004) | A "video without sound" download removes the sound from a file the user already has | Wave 2 | OD-014 | New test in the pipeline tests |
| 13 | M-013 (FUNC-003) | With SponsorBlock on, a failed download can be shown as "Done" with no file | Wave 2 | – | New case beside `video-phase.test.ts:389`; M-148 |
| 14 | M-014 (SEC-001) | Linux AppImage and tar.gz run without the OS sandbox | Wave 2 | OD-011 | Changed test (section 2.7) |
| 15 | M-015 (ARCH-002) | A channel link blocks the Android queue, because link rules are copied | Wave 2 | OD-018 | Shared cases of `classifyUrlIntent` |
| 16 | M-016 (TEST-003) | The Android code that saves the user's file has no test | Wave 3 | M-005, OD-021 | Is a check itself |
| 17 | M-017 (TEST-002) | Real downloads are tested end to end on Linux only | Wave 5 | OD-034 | Is a check itself |

### 3.3 Data Integrity order (Ruling 2, cluster RC-01)

| Step | Entries | What changes | Why in this place |
|---|---|---|---|
| 1 | M-006 (ARCH-001), M-007 (ARCH-003), with M-130 (TEST-005) | A bad row no longer stops saving; Android keeps every unfinished row; the user is told when saving fails | All later steps write to the same rows. Wave 1, small |
| 2 | M-010 (FUNC-001), M-021 (FUNC-013), M-018 (PERF-001), with M-132 (TEST-007) and M-131 (TEST-006) | One rule for desktop: when partial data is kept, when it is deleted, and where it lies | Report `03` and report `05` both ask for one change. Kept alone, PERF-001 would be undone by FUNC-001, and FUNC-001 needs the clean-up of FUNC-013. Change `download-service-disk-full.test.ts:122` here |
| 3 | M-012 (FUNC-004) | A file that was already there is never changed in place | Independent, but M-034 needs the same mark |
| 4 | M-023 (UIUX-006) | “Clear completed” removes finished rows only; “Cancel all” asks; Undo | Undo must delay the deletion that step 2 has put in order. Decision OD-015 |
| 5 | M-011 (FUNC-002), M-020 (PERF-007), M-022 (FUNC-029) | Android: keep partial data, free the parts after joining, check 3× and later 2× the size before the start | Same clean-up code. The number in the space check depends on M-020 |
| 6 | M-019 (PERF-002), M-182 (PERF-011) | Joined saving, no blocking when the file is locked | Last, because a new way of saving must not carry over the fault of step 1. Decision OD-017 |

Step 5 is native Android code and can run beside steps 2 to 4. M-253 (PERF-027), M-254 (PERF-028), M-258 (PLAT-032) and M-080 (FUNC-061 item 9) continue it in Wave 3.

### 3.4 Waves

| Gate | Entries | Goal | Starts when |
|---|---|---|---|
| Pre-v1.0.1 Blocker | 14 | Lawful, repeatable and reversible release | Now |
| Wave 1 Quick Win | 36 | Small repairs (all size `S`) that need no other work first, or only a blocker | Together with the blockers or right after |
| Wave 2 Core Reliability & Security | 71 | No lost work, honest results, tighter inner walls on desktop; Android data loss | Step 1 of section 3.3 is done |
| Wave 3 Android & Cross-Platform | 76 | Android structure and background work, install channels, special systems | M-179 (ARCH-013) is the first entry: gates before large changes |
| Wave 4 UI/UX & Accessibility | 65 | Light theme, focus, names, Android sheets | M-139 (TEST-021) and M-140 (TEST-023) come first, so that each repair is protected |
| Wave 5 Testing & CI Hardening | 51 | Trustworthy tests, one release graph, watchers | M-163 (CICD-014) first; it lists the places for the others. May run beside Waves 2 to 4 |
| Wave 6 Post-Release / Deferred | 42 | Triggers from section 8.3 of report `04`, certificates, dormant parts, “measure first” items | A trigger or a decision |

### 3.5 Entries that others wait for

| Entry | Needed by |
|---|---|
| M-044 (SEC-002) Signed runtime index cannot work for the fork; unsigned path used for yt-dlp | M-145, M-200, M-201, M-240, M-320 |
| M-163 (CICD-014) No check looks at the workflow files as a whole, and one of the few tests checks an empty list | M-158, M-161, M-162, M-322 |
| M-006 (ARCH-001) Pausing a download that waits for its retry can stop all queue saving | M-010, M-019, M-130 |
| M-007 (ARCH-003) Android saves only the oldest 150 rows | M-093, M-254, M-262 |
| M-011 (FUNC-002) A failed download loses its partial file, and a lost connection can count as a failure | M-020, M-081, M-258 |
| M-019 (PERF-002) The whole queue file is rewritten on every change | M-182, M-190, M-305 |
| M-049 (SEC-004) IPC trust decided by URL, and skipped by three updater handlers | M-133, M-212, M-351 |
| M-067 (FUNC-023) Starting Creelbox again does not bring back a window hidden in the tray | M-071, M-206, M-243 |
| M-083 (ARCH-006) The production Android app is built on the development mock | M-093, M-276, M-341 |

111 dependencies link 159 of the 355 entries; the others stand alone. The graph has no cycle. Its longest chain has 5 entries: M-006 (ARCH-001) → M-010 (FUNC-001) → M-021 (FUNC-013) → M-018 (PERF-001) → M-131 (TEST-006).

---

## 4. Master Findings Register — `P1` High Priority (`M-NNN` full attribute table)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-001 | CICD-001 | Publishing the website removes the Flatpak repository that installed copies update from | CI/CD · Linux (Flatpak, website) | P1 | Medium | VERIFIED (code); part NOT VERIFIED | High | M | Medium | OD-002 | Pre-v1.0.1 | – |
| M-002 | CICD-002 | Old Windows files can be published in a new release, and a failed Windows test then stops nothing | CI/CD · Windows (release) | P1 | Medium | VERIFIED (code); part NOT VERIFIED | High | M | Medium | – | Pre-v1.0.1 | Quick version is enough for the tag: empty old drafts, compare the commit |
| M-003 | CICD-003 | Nothing describes how to withdraw a bad release, and the advice for a failed one contradicts itself | CI/CD · Release and CI | P1 | High | VERIFIED (code) | High | S | Low | OD-004 | Pre-v1.0.1 | – |
| M-004 | DEBT-001 | Published apps do not carry the licence texts that must travel with them | Dependencies · Desktop + Android | P1 | High | VERIFIED (measured); part LIKELY | High | S | Low | (OD-003) | Pre-v1.0.1 | Confidence stays High: the gap was seen in published files; only the content of the two Linux packages is `LIKELY` |
| M-005 | TEST-001 | Failing Android tests stop neither a merge nor a release | Testing · Android | P1 | High | VERIFIED (code) | High | S | Low | (OD-021) | Pre-v1.0.1 | Step (a), tests in the release job, blocks the tag. The merge gate (b, c) follows with M-180 |
| M-006 | ARCH-001 | Pausing a download that waits for its retry can stop all queue saving | Architecture · Desktop | P1 | High | VERIFIED (reproduced) | Critical | S | Low | (OD-008) | Wave 1 | **Ruling 2**, step 1 |
| M-007 | ARCH-003 | Android saves only the oldest 150 rows | Architecture · Android | P1 | High | VERIFIED (code) | Critical | S | Low | (OD-008) | Wave 1 | Same cluster as Ruling 2 |
| M-008 | UIUX-001 | In the light theme, links and "active" icons are lime on white and cannot be read | UI/UX · Desktop | P1 | High | VERIFIED (measured) | High | S | Low | OD-009 | Wave 1 | – |
| M-009 | TEST-004 | The Android engine is never tested with a real yt-dlp | Testing · Android | P1 | High | VERIFIED (code) | High | S | Low | – | Wave 1 | Safety net for every later Android change |
| M-010 | FUNC-001 | A resume or retry that fails early deletes everything already downloaded | Functional · Desktop | P1 | High | VERIFIED (reproduced) | Critical | M | High | M-006 | Wave 2 | **Ruling 2**, step 2. Red test: `download-service-disk-full.test.ts:122` |
| M-011 | FUNC-002 | A failed download loses its partial file, and a lost connection can count as a failure | Functional · Android | P1 | Medium | VERIFIED (reproduced); on a phone NOT VERIFIED | Critical | M | High | – | Wave 2 | **Ruling 2**, step 5 |
| M-012 | FUNC-004 | A "video without sound" download removes the sound from a file the user already has | Functional · Desktop | P1 | High | VERIFIED (reproduced) | Critical | S | Medium | OD-014 | Wave 2 | **Ruling 2**, step 3 |
| M-013 | FUNC-003 | With SponsorBlock on, a failed download can be shown as "Done" with no file | Functional · Desktop | P1 | High | VERIFIED (reproduced) | High | S | Medium | – | Wave 2 | – |
| M-014 | SEC-001 | Linux AppImage and tar.gz run without the OS sandbox | Security · Linux (AppImage, tar.gz) | P1 | High | VERIFIED (code) | High | M | Medium | OD-011 | Wave 2 | Red test: `release-asset-names.test.ts:94` |
| M-015 | ARCH-002 | A channel link blocks the Android queue, because link rules are copied | Architecture · Android | P1 | Medium | VERIFIED (code); delay NOT VERIFIED | High | M | Medium | OD-018 | Wave 2 | – |
| M-016 | TEST-003 | The Android code that saves the user's file has no test | Testing · Android | P1 | High | VERIFIED (measured) | High | L | Medium | M-005, OD-021 | Wave 3 | – |
| M-017 | TEST-002 | Real downloads are tested end to end on Linux only | Testing · Desktop | P1 | Medium | VERIFIED (code); effect LIKELY | High | M | Medium | OD-034 | Wave 5 | – |

### 4.1 What closes each `P1`

| Entry | Repair in one sentence (details in the source report) |
|---|---|
| M-001 (CICD-001) | Give the Flatpak repository its own home, or let the website publisher replace only its own files, and check the address after publishing |
| M-002 (CICD-002) | Call the Windows build from the release workflow and make publishing depend on it; until then empty old drafts and compare the commit |
| M-003 (CICD-003) | Describe three cases in the runbook: failed without a code change, failed with one, and published but bad |
| M-004 (DEBT-001) | Pack the licence into every desktop build, and licence, notices and a source link into the Android app |
| M-005 (TEST-001) | Run the three Android suites in the release job; later one required Android gate for merges |
| M-006 (ARCH-001) | Accept paused rows with resume data, check rows one by one when saving, and tell the user when a save fails |
| M-007 (ARCH-003) | Keep every unfinished row and only limit the finished ones; confirm a result after its row is saved |
| M-008 (UIUX-001) | Use the existing dark green token for links and active icons in the light theme, with an underline |
| M-009 (TEST-004) | Check option names, format choices, file names and clients against the yt-dlp version that Android ships, without network |
| M-010 (FUNC-001) | Keep a folder with partial data for every kind of failure that ADR 0001 calls resumable |
| M-011 (FUNC-002) | Keep the working folder for the same kinds, and treat a lost connection as a wait, not as a failure |
| M-012 (FUNC-004) | Mark files that were already there and skip every step that changes a file in place |
| M-013 (FUNC-003) | Report “Done” only when a final media file exists |
| M-014 (SEC-001) | Test at start whether the system sandbox works; switch it off only where it does not, with a clear notice |
| M-015 (ARCH-002) | Use the shared link rules on Android, refuse collections in the queue command, limit list reading in the engine |
| M-016 (TEST-003) | Move building the result and saving the file into two testable classes; add one emulator job |
| M-017 (TEST-002) | Tag 8 to 10 core tests, run them on Windows for each pull request and on macOS every night |

---

## 5. Master Findings Register — `P2` Medium Priority (grouped by Remediation Cluster, full attribute tables)

164 entries. `P1` entries of the same cluster are in section 4; section 1.6 shows how they spread.

### 5.1 RC-01 Data integrity: queue, partial files, disk space (6)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-018 | PERF-001 | After a crash, running downloads start again from zero | Performance · Desktop | P2 | High | VERIFIED (reproduced) | High | S | Medium | M-010, M-021 | Wave 2 | **Ruling 2**, step 2: one change with M-010 and M-021 |
| M-019 | PERF-002 | The whole queue file is rewritten on every change | Performance · Desktop | P2 | High | VERIFIED (measured) | Medium | M | High | M-006, M-130, OD-017 | Wave 2 | – |
| M-020 | PERF-007 | HD downloads need three times their size when saving | Performance · Android | P2 | High | VERIFIED (code) | Medium | S | Medium | M-011 | Wave 2 | **Rulings 2 and 9**, step 5: 3× peak falls to 2× |
| M-021 | FUNC-013 | Cancelling or removing a paused download after a restart leaves its partial file on disk | Functional · Desktop | P2 | High | VERIFIED (reproduced) | High | S | Low | M-010 | Wave 2 | **Ruling 2**, step 2 |
| M-022 | FUNC-029 | Android: free space is not checked before a download | Functional · Android | P2 | High | VERIFIED (code) | Medium | M | Medium | M-020 | Wave 2 | **Rulings 2 and 9**, step 5: check 3×, not 2×, until M-020 is done |
| M-023 | UIUX-006 | "Clear completed" also deletes failed and cancelled downloads, and "Cancel all" runs without a question | UI/UX · Desktop | P2 | High | VERIFIED (code) | High | M | Medium | M-021, OD-015 | Wave 2 | **Ruling 2**, step 4 |

### 5.2 RC-02 Queue, retry and network recovery (desktop) (8)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-024 | PERF-005 | Direct downloads retry only three times and without a pause | Performance · Desktop | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | S | Low | – | Wave 1 | – |
| M-025 | FUNC-010 | "Retry Failed" and both Retry buttons in the details panel do nothing for links that failed while being checked | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 1 | – |
| M-026 | ARCH-011 | The interface discards refused commands, and one Retry button does nothing | Architecture · Desktop | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 2 | – |
| M-027 | PERF-004 | A lost connection turns the rest of the queue into errors | Performance · Desktop | P2 | Medium | VERIFIED (reproduced); pace NOT VERIFIED | Medium | M | Medium | M-024 | Wave 2 | – |
| M-028 | PERF-006 | A dead connection can hold the queue for ever when FFmpeg downloads | Performance · Desktop | P2 | Medium | VERIFIED (code); endless wait LIKELY | High | M | Medium | OD-020 | Wave 2 | – |
| M-029 | FUNC-012 | Four downloads paused one by one stop the whole queue without an explanation | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Medium | – | Wave 2 | – |
| M-030 | FUNC-014 | A YouTube token page that never finishes loading blocks all background link checks until a restart | Functional · Desktop | P2 | Medium | VERIFIED (reproduced); frequency LIKELY | High | S | Medium | – | Wave 2 | – |
| M-031 | FUNC-019 | Signed-in downloads can wait about ten minutes without a reason on screen | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | M | Low | – | Wave 2 | – |

### 5.3 RC-03 Honest results and media choice (desktop) (3)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-032 | FUNC-005 | Retry after a limited link check keeps the poor automatic pick, or saves the video without sound | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | M | Medium | – | Wave 2 | – |
| M-033 | FUNC-009 | On Windows, list items without a title lose the user's file name pattern and show a false "folder too deep" warning | Functional · Windows | P2 | High | VERIFIED (reproduced) | Medium | S | Medium | – | Wave 2 | – |
| M-034 | FUNC-011 | Downloading the same video again in another quality says "Done" but downloads nothing | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | M | Low | M-012, OD-014 | Wave 2 | – |

### 5.4 RC-04 Sign-in, cookies and privacy (desktop) (8)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-035 | PLAT-001 | Cookie encryption is switched on, although the project decided against it because of macOS and Linux | Cross-platform · macOS, Linux | P2 | Medium | VERIFIED (code); effect LIKELY | High | S | Medium | OD-001 | Pre-v1.0.1 | **Ruling 4.** Not a strength; owner decides before the tag |
| M-036 | SEC-008 | The user's public IP address is written to the log and stays in "Save diagnostics" | Security · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 1 | – |
| M-037 | SEC-006 | Cookie file holds the sign-ins of every other site | Security · Desktop | P2 | High | VERIFIED (code) | Medium | M | Medium | OD-013 | Wave 2 | – |
| M-038 | SEC-007 | Thumbnails bypass the user's proxy and reveal the real IP address | Security · Desktop | P2 | High | VERIFIED (code) | Medium | S | Medium | – | Wave 2 | – |
| M-039 | FUNC-015 | The user's own cookies file is rewritten by every run and can be destroyed when two runs end together | Functional · Desktop | P2 | High | VERIFIED (reproduced) | High | S | Medium | – | Wave 2 | Red test: `ytdlp-args.test.ts:560` |
| M-040 | FUNC-016 | A missing cookies file gives no message, and a read-only one makes every link fail | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | M-039 | Wave 2 | – |
| M-041 | FUNC-017 | Links on `twitter.com` and `instagr.am` do not use the sign-in from `x.com` and `instagram.com` | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Medium | M-037, OD-013 | Wave 2 | – |
| M-042 | FUNC-018 | "Sign in in Explore" does not open the site when Explore shows its start page | Functional · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 2 | – |

### 5.5 RC-05 Update trust and install channels (6)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-043 | PLAT-012 | The tar.gz version can overwrite another program's AppImage when it updates | Cross-platform · Linux (tar.gz) | P2 | Medium | VERIFIED (code); frequency LIKELY | High | S | Medium | – | Wave 1 | – |
| M-044 | SEC-002 | Signed runtime index cannot work for the fork; unsigned path used for yt-dlp | Security · Desktop | P2 | Medium | VERIFIED (code); published index NOT VERIFIED | High | M | Medium | OD-012 | Wave 2 | The two fork releases on GitHub hold FFmpeg archives only (Ruling 9) |
| M-045 | FUNC-022 | "Check for updates" says "Up to date" although an update exists | Functional · Windows, briefly macOS | P2 | Medium | VERIFIED (reproduced); screen text LIKELY | Medium | S | Low | – | Wave 2 | – |
| M-046 | SEC-011 | The Android updater does not check what it is about to install | Security · Android | P2 | High | VERIFIED (code) | Medium | M | Medium | – | Wave 3 | – |
| M-047 | PLAT-011 | Installs from Scoop are never recognised, so the update notice sends their users around Scoop | Cross-platform · Windows (Scoop) | P2 | High | VERIFIED (code) | Medium | S | Medium | – | Wave 3 | – |
| M-048 | SEC-003 | Desktop updates carry no publisher signature | Security · Windows, macOS | P2 | High | VERIFIED (code) | High | L | Medium | OD-012, OD-036 | Wave 6 | Interim step: sign the update metadata with the key from M-044 |

### 5.6 RC-06 Desktop hardening (2)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-049 | SEC-004 | IPC trust decided by URL, and skipped by three updater handlers | Security · Desktop | P2 | Medium | VERIFIED (code); attack NOT VERIFIED | Medium | S | Medium | – | Wave 2 | – |
| M-050 | SEC-005 | Renderer can choose which program the main process runs | Security · Desktop | P2 | High | VERIFIED (code) | Medium | M | Medium | – | Wave 2 | – |

### 5.7 RC-07 Links, lists and the wizard (5)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-051 | FUNC-008 | Batch links whose title is not loaded yet are saved under their web address | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 1 | – |
| M-052 | ARCH-009 | A late link check pulls the user back into the wizard | Architecture · Desktop | P2 | High | VERIFIED (code) | Medium | M | Medium | OD-016 | Wave 2 | – |
| M-053 | PERF-003 | The link field cleans every pasted link again on each key press | Performance · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 2 | **Ruling 7:** first of the pair |
| M-054 | FUNC-006 | Retry after a batch of playlists fails joins the pasted links into one broken address | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 2 | – |
| M-055 | FUNC-007 | Channels without a Videos tab cannot be loaded | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Medium | OD-018 | Wave 2 | – |

### 5.8 RC-08 Start-up, tools, settings and housekeeping (11)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-056 | FUNC-020 | Pinned profiles are lost at every restart | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 1 | – |
| M-057 | FUNC-024 | "Custom" gentle downloads show waiting times that are not used | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 1 | – |
| M-058 | FUNC-026 | "Best quality" for MP3, M4A and Opus profiles is saved as 192 kbps | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 1 | – |
| M-059 | ARCH-004 | A startup error leaves an invisible app that blocks the next launch | Architecture · Desktop | P2 | Medium | VERIFIED (code); trigger LIKELY | High | S | Low | – | Wave 2 | – |
| M-060 | ARCH-005 | One invalid value resets all 68 common settings | Architecture · Desktop | P2 | High | VERIFIED (reproduced) | High | M | Medium | – | Wave 2 | Red test: `settings-store.test.ts:225` |
| M-061 | ARCH-008 | One drawing error blanks the whole window | Architecture · Desktop + Android | P2 | High | VERIFIED (code) | High | S | Low | – | Wave 2 | – |
| M-062 | ARCH-010 | Six settings writes go around the queue, and an old folder comes back | Architecture · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 2 | – |
| M-063 | FUNC-021 | The file name field in Settings swallows spaces and cannot be cleared | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 2 | – |
| M-064 | FUNC-025 | "Use" on a hidden profile silently activates another one | Functional · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Low | OD-019 | Wave 2 | – |
| M-065 | FUNC-027 | A manually chosen yt-dlp or FFmpeg cannot be reset once it works | Functional · Desktop | P2 | High | VERIFIED (code) | Medium | M | Low | M-050 | Wave 2 | – |
| M-066 | PLAT-007 | A setup lock left behind can block the tool download at every start, most likely in the Flatpak | Cross-platform · Desktop (Flatpak first, all desktops) | P2 | Medium | VERIFIED (reproduced); Flatpak LIKELY | High | M | Medium | – | Wave 3 | – |

### 5.9 RC-09 Desktop windows, tray and Explore (6)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-067 | FUNC-023 | Starting Creelbox again does not bring back a window hidden in the tray | Functional · Windows, Linux | P2 | Medium | VERIFIED (code); visible effect LIKELY | Medium | S | Low | – | Wave 1 | – |
| M-068 | PLAT-006 | Explore covers the navigation on right-to-left systems | Cross-platform · Desktop | P2 | Medium | VERIFIED (reproduced); in the app LIKELY | High | S | Low | – | Wave 1 | – |
| M-069 | PLAT-009 | In the Flatpak, videos in Explore have no sound | Cross-platform · Linux (Flatpak) | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | S | Low | – | Wave 1 | – |
| M-070 | PLAT-005 | The smallest allowed window is taller than the screen of many laptops | Cross-platform · Desktop | P2 | High | VERIFIED (reproduced) | Medium | S | Medium | – | Wave 3 | – |
| M-071 | PLAT-008 | On Linux, "keep running in the tray" can hide the window where no tray icon exists | Cross-platform · Linux (Flatpak, GNOME) | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | S | Medium | M-067 | Wave 3 | – |
| M-072 | PLAT-010 | On Wayland the global shortcut can be dead while the app shows it as active | Cross-platform · Linux (Wayland) | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | M | Low | OD-029 | Wave 3 | – |

### 5.10 RC-10 Android page security, input and privacy (5)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-073 | SEC-009 | WebView debugging is switched on in Android release builds | Security · Android | P2 | High | VERIFIED (code) | Medium | S | Low | (OD-008) | Wave 1 | Same file as M-074: `capacitor.config.ts` |
| M-074 | PLAT-002 | Keyboard text is lost or runs as script in the page with the native bridge (`captureInput: true`) | Cross-platform + Security · Android | P2 | Medium | VERIFIED (reproduced); keyboards LIKELY | High | S | Medium | (OD-008) | Wave 1 | **Ruling 1.** Domains: Platform + Security. Delete the setting |
| M-075 | SEC-010 | Two "clear" actions on Android leave the data behind | Security · Android | P2 | High | VERIFIED (code) | Medium | M | Medium | M-077 | Wave 3 | – |
| M-076 | SEC-028 | The Android app page has powerful plugins and no content security policy | Security + Cross-platform · Android | P2 | High | VERIFIED (code) | High | M | Medium | M-074 | Wave 3 | **Ruling 1.** Raised from P3 (section 2.4). Domains: Security + Platform |
| M-077 | MOD-005 | Explore shares the app's own WebView profile | Modernization · Android | P2 | High | VERIFIED (code) | Medium | M | High | – | Wave 3 | – |

### 5.11 RC-11 Android saving, background and network (5)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-078 | ARCH-007 | The Android bridge reports failures and fallbacks as plain success | Architecture · Android | P2 | High | VERIFIED (code) | Medium | M | Medium | – | Wave 3 | Its cut-off file row is closed by M-253 |
| M-079 | PERF-008 | Pause and cancel do not work while the server is silent | Performance · Android | P2 | Medium | VERIFIED (measured); frequency LIKELY | Medium | M | High | – | Wave 3 | – |
| M-080 | FUNC-061 (item 9) | Android 8 and 9: the same video in another quality silently overwrites the finished file | Functional + Cross-platform · Android 8–9 | P2 | High | VERIFIED (code) | High | S | Medium | – | Wave 3 | **Ruling 8.** Raised from P3 (section 2.4). Lands with M-258 and M-253 |
| M-081 | PLAT-003 | Android: with the app in the background, "Wi-Fi only" does not notice a change to mobile data | Cross-platform · Android | P2 | High | VERIFIED (code) | Medium | M | Medium | M-011 | Wave 3 | – |
| M-082 | PLAT-004 | Android: nothing keeps the processor awake during a download with the screen off | Cross-platform · Android | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | S | Low | – | Wave 3 | – |

### 5.12 RC-12 Android structure, queue and features (11)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-083 | ARCH-006, SEC-029 | The production Android app is built on the development mock | Architecture + Security · Android | P2 | High | VERIFIED (code) | Medium | L | High | M-179 | Wave 3 | SEC-029 (P3) keeps the higher level. Its stored-data half is in M-262 |
| M-084 | ARCH-014 | `AndroidApp.tsx` is one 1,346-line component | Architecture · Android | P2 | High | VERIFIED (code) | Medium | L | High | M-015, M-179 | Wave 3 | – |
| M-085 | MOD-003 | Android declares no usable minimum WebView version | Modernization · Android | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | S | Low | OD-026 | Wave 3 | – |
| M-086 | FUNC-028 | After the six-hour limit, cancelling the stopped row leaves the queue stuck | Functional · Android | P2 | High | VERIFIED (reproduced) | Medium | S | Medium | OD-024 | Wave 3 | – |
| M-087 | FUNC-030 | Sites that serve picture and sound only as separate HLS streams cannot be downloaded as video | Functional · Android | P2 | Medium | VERIFIED (reproduced); sites LIKELY | Medium | M | Medium | – | Wave 3 | – |
| M-088 | FUNC-032 | "Interactive" with several pasted links takes the first and erases the others | Functional · Android | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 3 | – |
| M-089 | FUNC-033 | One playlist that cannot be read stops the whole batch | Functional · Android | P2 | High | VERIFIED (code) | Medium | S | Medium | – | Wave 3 | – |
| M-090 | FUNC-034 | English subtitles are missed when the site calls them `en-US`, `en-GB` or `eng` | Functional · Android | P2 | High | VERIFIED (reproduced) | Medium | M | Medium | M-078 | Wave 3 | – |
| M-091 | FUNC-035 | With a cookies file imported, a sign-in error gives the wrong advice for other sites | Functional · Android | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 3 | – |
| M-092 | FUNC-036 | Playlists with more than 200 videos are cut without a word | Functional · Android | P2 | High | VERIFIED (reproduced) | Medium | M | Low | M-015, OD-023 | Wave 3 | Red test: `test_creelbox_engine.py:482` |
| M-093 | MOD-007 | Queue and settings live in storage that Android may clear | Modernization · Android | P2 | High | VERIFIED (code) | Medium | L | High | M-007, M-083, M-262, OD-022 | Wave 6 | – |

### 5.13 RC-13 Theme, contrast and tokens (7)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-094 | UIUX-017 | In the dark theme the red confirmation button has text with too little contrast | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 1 | – |
| M-095 | UIUX-018 | Error and warning labels do not reach the required contrast in the light theme | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | M-008 | Wave 4 | – |
| M-096 | UIUX-019 | In the light theme a switch that is on is a lime shape with an invisible knob | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | OD-032 | Wave 4 | – |
| M-097 | UIUX-020 | In the light theme the chosen quality looks almost the same as the others | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | OD-032 | Wave 4 | – |
| M-098 | UIUX-021 | Empty checkboxes, "off" switches and input fields are hardly visible against their background | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | OD-032 | Wave 4 | – |
| M-099 | UIUX-022 | Four fields and the column handles lose their focus mark in the light theme | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 4 | – |
| M-100 | UIUX-023 | In the light theme, focus marks and switches are drawn in lime on white | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 4 | – |

### 5.14 RC-14 Focus, names and lost work (desktop interface) (17)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-101 | UIUX-037 | One button in Downloads has no name, and two show only an icon without a hint | UI/UX · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 1 | – |
| M-102 | UIUX-002 | Each step of the wizard, and many list actions, throw away the keyboard focus | UI/UX · Desktop | P2 | High | VERIFIED (measured) | High | M | Medium | M-289 | Wave 4 | – |
| M-103 | UIUX-005 | Explore: below about 960 px the list of found videos opens behind the web page | UI/UX · Desktop | P2 | Medium | LIKELY | Medium | S | Medium | M-110 | Wave 4 | – |
| M-104 | UIUX-007 | One press of Escape throws away all changes in the profile editor | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | OD-015 | Wave 4 | – |
| M-105 | UIUX-008 | Deleting or resetting a profile happens at once, and the button does not say which profile | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | OD-015 | Wave 4 | – |
| M-106 | UIUX-009 | The "back" link of the wizard deletes the loaded playlist, while the navigation bar keeps it | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Medium | M-052, OD-016 | Wave 4 | – |
| M-107 | UIUX-011 | In the playlist list, each second checkbox does nothing with the space bar | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Medium | – | Wave 4 | – |
| M-108 | UIUX-012 | Several fields have no name, and their errors are not linked to them | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 4 | – |
| M-109 | UIUX-013 | The result of a link check is not announced | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | M-102 | Wave 4 | – |
| M-110 | UIUX-024 | Two side panels cover the screen but do not behave as dialogs for keyboard and screen reader | UI/UX · Desktop | P2 | High | VERIFIED (code) | Medium | M | Medium | – | Wave 4 | – |
| M-111 | UIUX-025 | The start and repair screen leaves the hidden app behind it in the Tab order | UI/UX · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 4 | – |
| M-112 | UIUX-026 | "Interface size" does not change dialogs, menus, hints and messages, and the layout does not react to it | UI/UX · Desktop | P2 | High | VERIFIED (code) | Medium | M | Medium | M-113 | Wave 4 | – |
| M-113 | UIUX-027 | Large dialogs can be higher than the window, and then their buttons cannot be reached | UI/UX · Desktop | P2 | Medium | LIKELY | Medium | S | Low | – | Wave 4 | – |
| M-114 | UIUX-029 | Buttons are grey without saying why, also "Save" in the profile editor | UI/UX · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 4 | – |
| M-115 | UIUX-034 | The card view of Downloads has a list role that hides its buttons from screen readers | UI/UX · Desktop | P2 | High | VERIFIED (code) | Medium | M | Medium | – | Wave 4 | – |
| M-116 | UIUX-035 | The Downloads table does not tell a screen reader how it is sorted | UI/UX · Desktop | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 4 | – |
| M-117 | UIUX-036 | Pinned profiles cannot be reordered with the keyboard, although the card says how | UI/UX · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Low | – | Wave 4 | – |

### 5.15 RC-15 Android interface and accessibility (12)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-118 | FUNC-031 | Back leaves the app instead of going one step back | Functional · Android | P2 | High | VERIFIED (code) | Medium | M | Medium | – | Wave 3 | – |
| M-119 | UIUX-003 | TalkBack does not say which filter, format, profile or tab is chosen | UI/UX · Android | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 4 | – |
| M-120 | UIUX-004 | Sheets and dialogs do not take the focus, and the page behind them stays reachable | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | M | Medium | – | Wave 4 | – |
| M-121 | UIUX-010 | System buttons and the keyboard can cover the end of sheets, Settings and Explore's bar | UI/UX · Android | P2 | Medium | LIKELY | Medium | S | Low | M-297 | Wave 4 | – |
| M-122 | UIUX-014 | Progress, loading and results are not announced | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | M | Low | – | Wave 4 | – |
| M-123 | UIUX-015 | Explore shows neither loading nor errors, and has no reload button | UI/UX · Android | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 4 | – |
| M-124 | UIUX-016 | Explore's address field shows a few letters and stops following the input after "Go" | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | M | Low | – | Wave 4 | – |
| M-125 | UIUX-028 | With the largest text size, labels collide and a question can lose its buttons | UI/UX · Android | P2 | Medium | LIKELY | Medium | S | Low | – | Wave 4 | – |
| M-126 | UIUX-030 | "Quick Pull" looks idle while a playlist is being read | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 4 | – |
| M-127 | UIUX-031 | Why a download waits is not read aloud, not in its details, and cut with larger text | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 4 | – |
| M-128 | UIUX-032 | Error messages disappear after 2.6 seconds | UI/UX · Android | P2 | High | VERIFIED (code) | Medium | S | Low | OD-030 | Wave 4 | – |
| M-129 | UIUX-033 | The main button of Explore is about 29 dp high instead of 48 | UI/UX · Android | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 4 | – |

### 5.16 RC-16 Tests and stand-ins (24)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-130 | TEST-005 | No test lets the queue file fail to save or load | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Low | M-006 | Wave 2 | – |
| M-131 | TEST-006 | No test ends the app the hard way | Testing · Desktop | P2 | High | VERIFIED (code) | Medium | M | Low | M-018, M-132 | Wave 2 | – |
| M-132 | TEST-007 | The tests cannot tell "continued" from "downloaded again" | Testing · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 2 | – |
| M-133 | TEST-010 | Half of the IPC handlers have no test, and no test sends a refused caller through one | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Low | M-049 | Wave 2 | – |
| M-134 | TEST-011 | The locked-down window settings are checked for Explore only; for two other windows the test stand-in hides them | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Wave 2 | – |
| M-135 | TEST-025 | Start, Back button, shared links and Explore's native side are run by no test | Testing · Android | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 3 | – |
| M-136 | TEST-026 | The Android stand-ins have drifted from the real app parts, and nothing can notice | Testing · Android | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 3 | – |
| M-137 | TEST-027 | The format list, subtitles and progress are untested on both sides | Testing · Android | P2 | High | VERIFIED (measured) | Medium | M | Low | M-009 | Wave 3 | – |
| M-138 | TEST-028 | The test "matches ABI-specific APK assets" does not check which file is chosen | Testing · Android | P2 | High | VERIFIED (code) | Medium | S | Low | M-046 | Wave 3 | – |
| M-139 | TEST-021 | Window tests set text and clicks directly, never like a user | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Low | – | Wave 4 | Do first in Wave 4 |
| M-140 | TEST-023 | No automatic accessibility check runs on a rendered screen | Testing · Desktop + Android | P2 | High | VERIFIED (measured) | Medium | M | Low | OD-032, OD-033 | Wave 4 | Do first in Wave 4 |
| M-141 | TEST-008 | The "integration" tests of the download service run a simulation that is built into the app | Testing · Desktop | P2 | High | VERIFIED (code) | Medium | L | Medium | – | Wave 5 | – |
| M-142 | TEST-009 | The download service is faked 24 times by hand, each copy without type checks | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Low | – | Wave 5 | – |
| M-143 | TEST-012 | Upgrades are tested with one old file and an empty profile | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Low | M-056, M-060 | Wave 5 | – |
| M-144 | TEST-013 | The start of the app (787 lines) is tested by searching its source text | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | L | Medium | – | Wave 5 | – |
| M-145 | TEST-014 | The start check still forgives two errors that were allowed only until the first release | Testing · Desktop | P2 | Medium | VERIFIED (code); today's log NOT VERIFIED | Medium | S | Low | M-044, OD-012 | Wave 5 | – |
| M-146 | TEST-015 | The start check reads the log before the interesting lines are written | Testing · Desktop | P2 | Medium | VERIFIED (code); race LIKELY | Medium | S | Low | – | Wave 5 | – |
| M-147 | TEST-016 | Tests for "reaches the main screen" pass while the start screen still covers it | Testing · Desktop | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | S | Low | – | Wave 5 | – |
| M-148 | TEST-017 | The end-to-end tests know one kind of video and other retry rules than users get | Testing · Desktop | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 5 | – |
| M-149 | TEST-018 | The tests use any yt-dlp they find, not the version the app installs | Testing · Desktop | P2 | Medium | VERIFIED (code); effect LIKELY | Medium | S | Low | M-172 | Wave 5 | – |
| M-150 | TEST-019 | On Windows, CI leaves out the package tests and the logic of finding tools | Testing · Windows | P2 | High | VERIFIED (measured) | Medium | M | Low | OD-034 | Wave 5 | – |
| M-151 | TEST-020 | The preview's stand-in follows other queue rules than the app, and a browser test approves them | Testing · Desktop | P2 | High | VERIFIED (code) | Medium | M | Medium | M-023, OD-015 | Wave 5 | – |
| M-152 | TEST-022 | The stand-in for the main process accepts everything and saves nothing | Testing · Desktop | P2 | High | VERIFIED (measured) | Medium | M | Low | – | Wave 5 | – |
| M-153 | TEST-024 | Nobody can see which code the tests run | Testing · Desktop + Android | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 5 | – |

### 5.17 RC-17 Release and CI pipeline (10)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-154 | CICD-004 | Adding Android to an old release builds today's code under the old version number, without any check | CI/CD · Android (release) | P2 | High | VERIFIED (code) | High | S | Low | (OD-003) | Pre-v1.0.1 | Remove the manual start. See the 1.0.0 APK note in section 2.3 |
| M-155 | CICD-005 | The promise that published files never change depends on a setting nobody checks, and two paths break it | CI/CD · Release and CI | P2 | Medium | VERIFIED (code); part NOT VERIFIED | Medium | S | Low | – | Pre-v1.0.1 | Steps (a) and (c) before the tag |
| M-156 | CICD-013 | The version name of an outside project is run as a command in a job with write access | CI/CD · Release and CI | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 1 | – |
| M-157 | CICD-006 | The jobs for Scoop, Homebrew and Flatpak cannot be repeated safely and can put an old version back | CI/CD · Release and CI (Scoop, Homebrew, Flatpak) | P2 | Medium | VERIFIED (code); part NOT VERIFIED | Medium | M | Medium | – | Wave 5 | – |
| M-158 | CICD-007 | The Flatpak signing key is used inside a container that others can change at any time | CI/CD · Linux (Flatpak signing) | P2 | High | VERIFIED (code) | High | M | Medium | M-163, M-317, OD-035 | Wave 5 | The image fingerprint alone is one line and can go earlier |
| M-159 | CICD-008 | The Flatpak is built for the first time on release day and can stop the release for all systems | CI/CD · Linux (Flatpak build) | P2 | Medium | VERIFIED (code); part LIKELY | Medium | M | Low | – | Wave 5 | – |
| M-160 | CICD-009 | One broad personal token writes to two outside repositories | CI/CD · Release and CI | P2 | Medium | VERIFIED (code); part NOT VERIFIED | Medium | S | Low | OD-010 | Wave 5 | Closes R-11 |
| M-161 | CICD-010 | 39 of 53 jobs have no time limit, including the Windows installer test and most of the release | CI/CD · Release and CI | P2 | High | VERIFIED (measured) | Medium | S | Low | M-163 | Wave 5 | – |
| M-162 | CICD-011 | Release builds run outside code while a token with write access to the repository is present | CI/CD · Release and CI | P2 | High | VERIFIED (code) | Medium | M | Medium | M-163 | Wave 5 | – |
| M-163 | CICD-014 | No check looks at the workflow files as a whole, and one of the few tests checks an empty list | CI/CD · Release and CI | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 5 | – |

### 5.18 RC-18 Dependencies, native parts and licences (14)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-164 | MOD-001 | Electron and Node pins are behind published security releases | Modernization · Desktop | P2 | High | VERIFIED (code) | High | S | Medium | OD-006 | Pre-v1.0.1 | Electron 45.8.2 passes the 7-day rule on 2026-12-25 |
| M-165 | DEBT-002 | The notices name 16 of 189 shipped npm packages, and three statements in them are wrong | Dependencies · Desktop + Android | P2 | High | VERIFIED (measured) | Medium | M | Low | (OD-046) | Pre-v1.0.1 | Correct the wrong statements before the tag; the generated list may follow |
| M-166 | DEBT-003 | Four documents promise the original author's copyright notice, but it is in neither file they name | Dependencies · Desktop + Android | P2 | High | VERIFIED (measured) | Medium | S | Low | (OD-047) | Pre-v1.0.1 | – |
| M-167 | DEBT-004 | FFmpeg is pinned to 9.0.2: upgrade the pins to 9.0.3 | Dependencies · Desktop | P2 | Medium | VERIFIED (measured); part POSSIBLE | High | M | Medium | OD-005, OD-006 | Pre-v1.0.1 | **Ruling 3:** replaces retain row 27 of report `04`. Repairs, for example, `CVE-2026-154752` |
| M-168 | DEBT-007, MOD-008 | Old overrides hold shipped packages back: two on vulnerable versions, two against newer direct pins | Dependencies + Modernization · Desktop | P2 | High | VERIFIED (measured) | Medium | S | Low | – | Pre-v1.0.1 | MOD-008 (P3) keeps the higher level |
| M-169 | DEBT-005 | QuickJS-ng 0.18.0 in the Android app misses security repairs, and its makers will not announce them | Dependencies · Android | P2 | Medium | VERIFIED (code); part POSSIBLE | Medium | S | Low | OD-006 | Wave 1 | Possible from 2026-12-30; joins v1.0.1 if the tag comes later |
| M-170 | DEBT-009 | The seven-day waiting rule does not apply to the Android packages | Dependencies · Android | P2 | High | VERIFIED (measured) | Medium | S | Low | OD-006 | Wave 1 | **Ruling 5:** add `apps/android/bunfig.toml`; checks follow in M-179, M-173, M-328 |
| M-171 | MOD-002 | Two Electron APIs in use are removed in Electron 46 and 47 | Modernization · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | M-164, (OD-038) | Wave 2 | – |
| M-172 | MOD-004 | yt-dlp versions are pinned by hand in four places | Modernization · Desktop + Android | P2 | High | VERIFIED (code) | Medium | M | Low | – | Wave 5 | – |
| M-173 | CICD-012 | The check for known security holes counts Electron as a tool, runs only when two files change, and blocks nothing | CI/CD · Release and CI | P2 | Medium | VERIFIED (code); part NOT VERIFIED | Medium | M | Low | – | Wave 5 | **Ruling 5:** takes `deps:vuln` to `apps/android` |
| M-174 | DEBT-006 | No check looks at the native parts that Creelbox ships | Dependencies · Release and CI | P2 | High | VERIFIED (measured) | Medium | M | Low | M-173 | Wave 5 | – |
| M-175 | DEBT-008 | The `brace-expansion` override breaks three installed versions of `minimatch` | Dependencies · Contributors and documents | P2 | Medium | VERIFIED (measured); part POSSIBLE | Medium | S | Medium | – | Wave 5 | – |
| M-176 | DEBT-010 | 46 published holes in build and test tools, two of them critical; 22 can be closed now | Dependencies · Contributors and documents | P2 | High | VERIFIED (measured) | Medium | M | Low | M-175 | Wave 5 | – |
| M-177 | MOD-006 | Python 3.11 reaches end of life in October 2027 | Modernization · Android | P2 | Medium | VERIFIED (code); drop date LIKELY | Medium | M | Medium | – | Wave 6 | Due in the first half of 2027 |

### 5.19 RC-19 Quality gates and contributor computers (4)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-178 | PLAT-014 | `check:filename-parity` can never pass on Windows | Cross-platform · Windows contributors | P2 | High | VERIFIED (reproduced) | Medium | S | Low | – | Wave 1 | **Ruling 9:** cause is the 260-character path limit |
| M-179 | ARCH-013 | Quality gates stop at the edge of `src/` | Architecture · Android, packages | P2 | High | VERIFIED (code) | Medium | M | Low | OD-021 | Wave 3 | Opens Wave 3. **Ruling 5:** takes `check:pins` to `apps/android` |
| M-180 | PLAT-013 | No automatic check ever starts the Android app, and the release version is first built on release day | Cross-platform · Android | P2 | High | VERIFIED (code) | High | M | Low | M-005, OD-021 | Wave 3 | – |
| M-181 | ARCH-012 | The layer rule of ADR 0005 is neither built nor checked | Architecture · Desktop | P2 | High | VERIFIED (code) | Medium | S | Low | – | Wave 5 | – |

---

## 6. Master Findings Register — `P3` Low Priority & Deferred Technical Debt (grouped by Domain/Cluster, full attribute tables)

174 entries. 39 of them are deferred to Wave 6; the others travel with a larger repair in the same place.

### 6.1 RC-01 Data integrity: queue, partial files, disk space (1)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-182 | PERF-011 | A locked queue file freezes the app for a second per save | Performance · Windows | P3 | Medium | VERIFIED (measured); frequency POSSIBLE | Low | S | Medium | M-019 | Wave 2 | – |

### 6.2 RC-02 Queue, retry and network recovery (desktop) (9)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-183 | FUNC-042 | "Cancel all" leaves a scheduled automatic retry behind, which starts at the next launch | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 1 | – |
| M-184 | ARCH-019 | Four narrow races: stale row numbers in "Clear finished", token page, profile edits, first snapshot | Architecture · Desktop | P3 | Medium | VERIFIED (code); parts LIKELY or POSSIBLE | Low | M | Medium | – | Wave 2 | – |
| M-185 | PERF-012 | A signed-in link check waits inside its slot and then reports a false time-out | Performance · Desktop | P3 | High | VERIFIED (code) | Low | S | Medium | M-031 | Wave 2 | – |
| M-186 | PERF-013 | The title search throws a complete link check away | Performance · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 2 | – |
| M-187 | FUNC-044 | Retrying an old failed row skips the "already in the queue" rule | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 2 | – |
| M-188 | FUNC-046 | Turning Explore cookies off does not wake rows that wait for the signed-in allowance | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | M-031 | Wave 2 | – |
| M-189 | PLAT-015 | After a crash or forced quit on macOS and Linux, FFmpeg can keep downloading unseen | Cross-platform · macOS, Linux | P3 | Medium | LIKELY | Medium | M | Medium | – | Wave 3 | – |
| M-190 | PERF-023 | Three small reliability faults, collected | Performance · Desktop | P3 | Medium | VERIFIED (reproduced); one part POSSIBLE | Low | S | Low | M-019, OD-017 | Wave 6 | – |
| M-191 | FUNC-043 | "Set location" on a row that is just starting changes the label, not the download | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Medium | – | Wave 6 | – |

### 6.3 RC-03 Honest results and media choice (desktop) (2)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-192 | FUNC-045 | A country block set by a rights holder, a private video and an upcoming premiere are not recognised | Functional · Desktop + Android | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 2 | – |
| M-193 | PLAT-024 | On USB sticks with FAT32, files over 4 GB fail at the end without a usable message | Cross-platform · Desktop | P3 | Medium | VERIFIED (reproduced); texts LIKELY | Low | S | Low | – | Wave 3 | – |

### 6.4 RC-04 Sign-in, cookies and privacy (desktop) (6)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-194 | SEC-022 | The README's privacy statements do not match the code | Security · Contributors and documents | P3 | High | VERIFIED (code) | Low | S | Low | OD-007 | Pre-v1.0.1 | Closes D-09. Text only |
| M-195 | SEC-023 | An unset analytics choice counts as consent | Security · Desktop | P3 | High | VERIFIED (code); no harm today | Low | S | Low | – | Wave 1 | – |
| M-196 | SEC-016 | Proxy passwords and playback tokens are stored and passed in plain text | Security · Desktop | P3 | High | VERIFIED (code) | Low | M | Medium | – | Wave 2 | – |
| M-197 | SEC-017 | Logs hold full links, arguments and some unredacted values | Security · Desktop | P3 | High | VERIFIED (code) | Low | M | Low | M-036 | Wave 2 | – |
| M-198 | FUNC-047 | "Sign out of Explore" leaves other tabs on their signed-in pages | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 2 | – |
| M-199 | PLAT-023 | Browser cookies: unusual places not found or explained | Cross-platform · Linux, macOS | P3 | Medium | VERIFIED (code); macOS LIKELY | Low | M | Low | – | Wave 3 | – |

### 6.5 RC-05 Update trust and install channels (9)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-200 | SEC-019 | The runtime index accepts older signed versions and unlimited sizes | Security · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | M-044, OD-012 | Wave 2 | – |
| M-201 | SEC-030 | Android's downloaded code and build inputs rely on version numbers or same-server hashes | Security · Android | P3 | High | VERIFIED (code) | Low | M | Low | M-044, OD-012 | Wave 3 | – |
| M-202 | PLAT-016 | The macOS updater always fails when Creelbox is on another volume | Cross-platform · macOS | P3 | Medium | LIKELY | Low | S | Medium | – | Wave 3 | – |
| M-203 | PLAT-017 | The macOS updater installs a version that cannot start if no matching one was published | Cross-platform · macOS | P3 | High | VERIFIED (code) | Medium | S | Low | – | Wave 3 | – |
| M-204 | PLAT-018 | macOS: any Homebrew installation on the computer makes every copy a "Homebrew copy" | Cross-platform · macOS | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 3 | – |
| M-205 | PLAT-019 | Update in a protected folder stops work, then fails | Cross-platform · Linux (AppImage) | P3 | Medium | VERIFIED (code); restart LIKELY | Medium | S | Medium | M-043 | Wave 3 | – |
| M-206 | PLAT-020 | Starting the portable version a second time deletes files under the running one | Cross-platform · Windows (portable, Scoop) | P3 | Medium | LIKELY | Low | S | Low | M-067 | Wave 3 | – |
| M-207 | PLAT-021 | Windows: running Setup or the uninstaller by hand ends the app without saving | Cross-platform · Windows (installer) | P3 | High | VERIFIED (code) | Low | M | Medium | – | Wave 3 | – |
| M-208 | MOD-018 | Own macOS updater, needed only while builds are unsigned | Modernization · macOS | P3 | High | VERIFIED (code) | Low | M | Medium | M-048, OD-036 | Wave 6 | – |

### 6.6 RC-06 Desktop hardening (8)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-209 | SEC-015 | CSP allows an unused third party; no permission rules on the main window | Security · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 1 | – |
| M-210 | SEC-012 | Development switches honoured in packaged builds | Security · Desktop | P3 | High | VERIFIED (code) | Low | M | Medium | – | Wave 2 | – |
| M-211 | SEC-013 | Two hardening fuses (inspector arguments, file privileges) stay at Electron's permissive defaults | Security · Desktop | P3 | High | VERIFIED (code) | Low | S | Medium | – | Wave 2 | `runAsNode` half is tracked in M-216 |
| M-212 | SEC-014 | Some raw IPC handlers accept paths and strings with weak checks | Security · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | M-049 | Wave 2 | – |
| M-213 | SEC-018 | Two helper requests and yt-dlp itself can be steered to local network addresses | Security · Desktop + Android | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 2 | – |
| M-214 | SEC-020 | System tools are started by bare name | Security · Desktop | P3 | Medium | VERIFIED (code); hijack POSSIBLE | Low | S | Low | – | Wave 2 | – |
| M-215 | SEC-021 | Ad-block lists are trusted without a signature | Security · Desktop | P3 | High | VERIFIED (code) | Low | M | Low | – | Wave 6 | – |
| M-216 | MOD-017 | Electron doubles as yt-dlp's Node, which keeps the `runAsNode` fuse open | Modernization · Desktop | P3 | Medium | VERIFIED (code); speed NOT VERIFIED | Low | L | High | M-048, M-211, OD-036 | Wave 6 | Also holds the `runAsNode` half of SEC-013 |

### 6.7 RC-07 Links, lists and the wizard (7)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-217 | PERF-017 | Some text patterns need seconds for unusual text | Performance + Security · Desktop | P3 | Medium | VERIFIED (measured); harm POSSIBLE | Medium | S | Medium | M-053 | Wave 2 | **Ruling 7:** Performance + Security (local DoS). Covers `ClipboardWatcher`, `parseBulkUrls` and `output-events.ts`; lands with M-053 |
| M-218 | FUNC-040 | The same link is cleaned differently in the window and in the background process | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | M-053 | Wave 2 | – |
| M-219 | FUNC-041 | Batch paste drops or damages some valid links without saying so | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | M-217 | Wave 2 | – |
| M-220 | FUNC-038 | The remove button in the batch list does nothing for links that share a line | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 4 | – |
| M-221 | FUNC-039 | The file name shown on the link tab ignores the global file name pattern | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 4 | – |
| M-222 | PERF-021 | Reading a large playlist answer costs more than it should | Performance · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 6 | – |
| M-223 | FUNC-037 | A loaded range of a playlist is numbered from 1 | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 6 | – |

### 6.8 RC-08 Start-up, tools, settings and housekeeping (17)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-224 | PERF-010 | While rows wait for a site, every progress report writes a long log line | Performance · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 1 | – |
| M-225 | ARCH-018 | Two copies of "the tools are ready" can disagree | Architecture · Desktop | P3 | High | VERIFIED (code) | Low | S | Medium | – | Wave 2 | – |
| M-226 | ARCH-020 | Window and main process can disagree about settings | Architecture · Desktop | P3 | High | VERIFIED (code) | Low | M | Medium | M-062 | Wave 2 | – |
| M-227 | FUNC-053 | On a network that silently drops traffic, every start waits about a minute although the tools are installed | Functional · Desktop | P3 | Medium | VERIFIED (reproduced); duration LIKELY | Low | S | Medium | – | Wave 2 | – |
| M-228 | FUNC-054 | A setup that fails without details opens the app as if it were ready | Functional · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 2 | – |
| M-229 | PLAT-022 | On Windows, one busy moment of the virus scanner can fail the tool setup | Cross-platform · Windows | P3 | Medium | LIKELY | Low | S | Low | – | Wave 3 | – |
| M-230 | FUNC-049 | "Embed chapters" does nothing for audio-only profiles, and editing the built-in one turns chapters off | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 4 | – |
| M-231 | FUNC-050 | Two small faults on the Settings screen: the minus button and the search | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 4 | – |
| M-232 | FUNC-052 | Profile list: wrong pin display, and the "keep one profile" rule can be bypassed | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | M-056 | Wave 4 | – |
| M-233 | PERF-009 | Old yt-dlp versions are never deleted, and each is stored twice | Performance · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 6 | – |
| M-234 | PERF-014 | Saved link details are cleaned up only when the app starts | Performance · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | M-186 | Wave 6 | – |
| M-235 | PERF-015 | Saved playlist lists are never deleted, and the whole file is read after each finished video | Performance · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 6 | – |
| M-236 | PERF-016 | A damaged FFmpeg with the right size is never replaced | Performance · Desktop | P3 | Medium | VERIFIED (code); trigger POSSIBLE | Low | S | Low | – | Wave 6 | – |
| M-237 | PERF-018 | The window waits for the queue and three other steps | Performance · Desktop | P3 | High | VERIFIED (measured) | Low | M | High | M-059, OD-017 | Wave 6 | Measure first |
| M-238 | PERF-019 | Every start loads the YouTube home page in a hidden window, also for people who do not use YouTube | Performance · Desktop | P3 | Medium | VERIFIED (code); cost NOT VERIFIED | Low | S | Low | M-030, OD-041 | Wave 6 | Measure first |
| M-239 | PERF-022 | "Save diagnostics" blocks the app for about a second | Performance · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 6 | – |
| M-240 | MOD-016 | The download client ignores the system and app proxy | Modernization · Desktop | P3 | Medium | VERIFIED (code); effect LIKELY | Low | M | Medium | M-044 | Wave 6 | – |

### 6.9 RC-09 Desktop windows, tray and Explore (6)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-241 | PLAT-025 | Windows and Linux: Ctrl+W closes the whole app and Ctrl+R reloads it | Cross-platform · Windows, Linux | P3 | Medium | VERIFIED (reproduced); in the app LIKELY | Low | S | Low | – | Wave 3 | – |
| M-242 | PLAT-030 | Small desktop differences, collected | Cross-platform · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | (OD-044) | Wave 3 | Its Flatpak cache row belongs to M-159, its right-to-left row to M-292 |
| M-243 | FUNC-051 | Three small tray faults: "Open" hides the window, the old language stays, and a click on the message does nothing | Functional · Windows, Linux | P3 | High | VERIFIED (code) | Low | S | Low | M-067 | Wave 4 | – |
| M-244 | PLAT-026 | The macOS menu bar is half English in every other language | Cross-platform · macOS | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 4 | – |
| M-245 | PERF-020 | Explore tabs have no limit and are rarely released | Performance · Desktop | P3 | Medium | VERIFIED (code); memory NOT VERIFIED | Low | M | Medium | – | Wave 6 | Measure first |
| M-246 | FUNC-048 | Background tabs in Explore: blank after a proxy correction, and a wrong ad-block count | Functional · Desktop | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 6 | – |

### 6.10 RC-10 Android page security, input and privacy (5)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-247 | SEC-024 | Android shares more folders than it needs, and local release builds use the debug key | Security · Android | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 3 | – |
| M-248 | SEC-025 | Android backups include website storage | Security · Android | P3 | Medium | VERIFIED (code); content LIKELY | Low | S | Low | OD-025 | Wave 3 | – |
| M-249 | SEC-026 | Android diagnostics are saved without redaction | Security · Android | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 3 | – |
| M-250 | SEC-027 | On Android, a link from outside can start a request without a tap | Security · Android | P3 | High | VERIFIED (code) | Medium | S | Low | – | Wave 3 | **Ruling 6:** no request before a tap; question before queueing stays |
| M-251 | FUNC-058 | Shared links are not queued as promised, and an unanswered one is replaced by the next | Functional · Android | P3 | High | VERIFIED (code) | Low | S | Low | M-250 | Wave 3 | **Ruling 6:** queue several shared links, correct both texts |

### 6.11 RC-11 Android saving, background and network (10)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-252 | PERF-024 | Cancelled link checks keep threads that downloads need | Performance · Android | P3 | High | VERIFIED (measured) | Low | S | Medium | M-079 | Wave 3 | – |
| M-253 | PERF-027 | A failed save leaves a cut-off video under its final name | Performance · Android | P3 | High | VERIFIED (code) | Medium | S | Low | M-080 | Wave 3 | Same save function as M-080 and M-258: unique name first, then delete only the file of this run |
| M-254 | PERF-028 | Android: working folders that no row refers to are never deleted by themselves | Performance · Android | P3 | High | VERIFIED (code) | Low | S | Medium | M-007 | Wave 3 | – |
| M-255 | PERF-030 | "Clear temporary files" also deletes files in use | Performance · Android | P3 | Medium | VERIFIED (code); damage POSSIBLE | Low | S | Low | – | Wave 3 | – |
| M-256 | MOD-013 | Two old Android request patterns give wrong answers | Modernization · Android | P3 | Medium | VERIFIED (code); folder effect POSSIBLE | Low | S | Low | – | Wave 3 | – |
| M-257 | PLAT-031 | Android: two different answers to "is there a connection?" | Cross-platform · Android | P3 | Medium | VERIFIED (code); effect LIKELY | Low | S | Low | M-081 | Wave 3 | – |
| M-258 | PLAT-032 | Android 8 and 9: if the chosen folder is gone, the finished download is deleted | Cross-platform · Android 8–9 | P3 | High | VERIFIED (code) | High | M | Medium | M-011 | Wave 3 | **Ruling 8.** Stays P3: needs an old phone and a missing folder |
| M-259 | PLAT-033 | Android: less common file types are announced as MP4 or M4A, which can change the file name | Cross-platform · Android | P3 | Medium | VERIFIED (reproduced); names LIKELY | Low | S | Low | – | Wave 3 | – |
| M-260 | PLAT-034 | Android: a folder with other capital letters leads to a new numbered folder for each file | Cross-platform · Android | P3 | Medium | VERIFIED (code); names LIKELY | Low | S | Low | – | Wave 3 | – |
| M-261 | MOD-019 | Downloads run under a service type limited to six hours | Modernization · Android | P3 | High | VERIFIED (code) | Low | M | High | OD-024, OD-043 | Wave 6 | – |

### 6.12 RC-12 Android structure, queue and features (16)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-262 | ARCH-015 | Android's stored data has no version and little validation | Architecture · Android | P3 | High | VERIFIED (code) | Low | S | Medium | M-007 | Wave 3 | – |
| M-263 | ARCH-024 | The Kotlin–Python–TypeScript contract is loose text; small Android defects | Architecture · Android | P3 | Medium | VERIFIED (code); parts LIKELY | Low | M | Medium | – | Wave 3 | – |
| M-264 | PERF-025 | Losing or regaining the network saves the queue once per row | Performance · Android | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 3 | – |
| M-265 | MOD-014 | Unknown and ageing options in the Android engine | Modernization · Android | P3 | High | VERIFIED (code) | Low | S | Low | M-009 | Wave 3 | – |
| M-266 | FUNC-055 | Android: "Best (AV1/VP9)" delivers H.264 up to 1080p | Functional · Android | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 3 | Red test: `test_creelbox_engine.py:583` |
| M-267 | FUNC-056 | "Open File" does not tell Android what kind of file it is | Functional · Android | P3 | Medium | VERIFIED (code); visible effect LIKELY | Low | S | Low | – | Wave 3 | Red test: `storage-permission.test.tsx:188` |
| M-268 | FUNC-057 | Android: "Resume" on a waiting row does nothing | Functional · Android | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 3 | – |
| M-269 | FUNC-059 | The number of found links in Explore can belong to another tab | Functional · Android | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 3 | – |
| M-270 | FUNC-060 | Android: search words with a dot open a broken address | Functional · Android | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 3 | – |
| M-271 | FUNC-061 (items 1–8) | Eight further small Android defects (notifications, counts, theme, pins, cookies message) | Functional · Android | P3 | High | VERIFIED (code) | Low | S | Low | M-078 | Wave 3 | Items 1 to 8. Item 9 is M-080 |
| M-272 | PLAT-036 | Android: Explore lacks full-screen video, file selection and app links, and goes on playing in the background | Cross-platform · Android | P3 | Medium | VERIFIED (code); effects LIKELY | Low | M | Medium | OD-027 | Wave 3 | – |
| M-273 | PLAT-037 | Small Android differences, collected | Cross-platform · Android | P3 | High | VERIFIED (code); effects vary | Low | S | Low | – | Wave 3 | – |
| M-274 | PERF-026 | Android: each progress report draws every row of the Downloads list again | Performance · Android | P3 | High | VERIFIED (measured) | Low | M | Low | M-084, OD-042 | Wave 6 | Measure first |
| M-275 | PERF-029 | Explore tabs have no limit and ignore low memory | Performance · Android | P3 | Medium | VERIFIED (code); effect LIKELY | Low | M | Medium | M-263, OD-042 | Wave 6 | Measure first |
| M-276 | PERF-031 | Android: small costs at start and in memory, collected | Performance · Android | P3 | Medium | VERIFIED (code); effect NOT VERIFIED | Low | S | Low | M-083, OD-042 | Wave 6 | Measure first |
| M-277 | MOD-020 | The platform muxer blocks AV1 in MP4 before Android 14 | Modernization · Android | P3 | Medium | VERIFIED (code); gain LIKELY | Low | M | Medium | – | Wave 6 | – |

### 6.13 RC-13 Theme, contrast and tokens (5)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-278 | UIUX-048 | The small grey text is just below the contrast limit on most surfaces other than a card | UI/UX · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 4 | – |
| M-279 | UIUX-049 | Placeholders and small labels are slightly below the contrast limit | UI/UX · Android | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 4 | – |
| M-280 | UIUX-053 | Users of the light theme may see one dark frame at the start | UI/UX · Desktop | P3 | Medium | LIKELY | Low | S | Low | – | Wave 4 | – |
| M-281 | UIUX-058 | Android has its own colours, and some names mean something else than on the desktop | UI/UX · Android | P3 | High | VERIFIED (measured) | Low | M | Low | OD-031 | Wave 4 | – |
| M-282 | UIUX-059 | Leftovers in the desktop styles, and small breaks of the design rules, collected | UI/UX · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 4 | – |

### 6.14 RC-14 Focus, names and lost work (desktop interface) (11)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-283 | UIUX-041 | Settings shows "Saved ✓" also when saving failed | UI/UX · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | M-026 | Wave 4 | – |
| M-284 | UIUX-042 | "Cancel" in the shortcut recorder does nothing when it is clicked | UI/UX · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 4 | – |
| M-285 | UIUX-043 | An own waiting time that is not allowed stays on screen but is not saved | UI/UX · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | M-057 | Wave 4 | – |
| M-286 | UIUX-044 | The reason of a failed update is cut off after one line | UI/UX · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 4 | – |
| M-287 | UIUX-045 | Long texts are cut without a way to read the rest | UI/UX · Desktop | P3 | High | VERIFIED (code) | Low | M | Low | – | Wave 4 | – |
| M-288 | UIUX-046 | The review step has three main buttons with three names for the same action | UI/UX · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 4 | – |
| M-289 | UIUX-047 | Headings do not say on which step or screen the user is | UI/UX · Desktop | P3 | High | VERIFIED (measured) | Low | M | Low | – | Wave 4 | – |
| M-290 | UIUX-051 | Explore: page tabs and list boxes have the look of standard controls but not their behaviour | UI/UX · Desktop | P3 | High | VERIFIED (code) | Low | M | Low | – | Wave 4 | – |
| M-291 | UIUX-052 | Hints close when the pointer moves onto them | UI/UX · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 4 | – |
| M-292 | UIUX-054 | A few details stay on the left side in right-to-left languages | UI/UX · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 4 | – |
| M-293 | UIUX-060 | Small points in the wizard and the profiles, collected | UI/UX · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 4 | – |

### 6.15 RC-15 Android interface and accessibility (9)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-294 | UIUX-038 | Closing the search in Downloads leaves the list filtered | UI/UX · Android | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 1 | – |
| M-295 | UIUX-050 | With "remove animations" the endless animations run faster instead of stopping | UI/UX · Android | P3 | Medium | LIKELY | Low | S | Low | – | Wave 1 | – |
| M-296 | PLAT-035 | Android: changing the font size restarts the page, and an old shared link comes back | Cross-platform · Android | P3 | Medium | VERIFIED (code); restart LIKELY | Low | S | Low | – | Wave 3 | – |
| M-297 | MOD-021 | Three mechanisms handle system bars and the keyboard | Modernization · Android | P3 | High | VERIFIED (code) | Low | S | Medium | M-074 | Wave 4 | – |
| M-298 | UIUX-039 | In the playlist sheet, "All" ignores the filter, and a filter without result shows nothing | UI/UX · Android | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 4 | – |
| M-299 | UIUX-040 | Three gaps in questions and Undo | UI/UX · Android | P3 | High | VERIFIED (measured) | Low | S | Low | OD-015 | Wave 4 | – |
| M-300 | UIUX-055 | On tablets and sideways, messages in Explore are hidden behind the web page | UI/UX · Android | P3 | Medium | LIKELY | Low | S | Low | – | Wave 4 | – |
| M-301 | UIUX-056 | System bars and browser-drawn parts follow the phone's theme, not the app's | UI/UX · Android | P3 | Medium | LIKELY | Low | S | Low | – | Wave 4 | – |
| M-302 | UIUX-061 | Small breaks of the Android design rules, collected | UI/UX · Android | P3 | High | VERIFIED (code) | Low | M | Low | OD-031 | Wave 4 | – |

### 6.16 RC-16 Tests and stand-ins (11)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-303 | PLAT-038 | No unit test ever runs on macOS | Cross-platform · macOS | P3 | High | VERIFIED (code) | Low | S | Low | OD-034 | Wave 5 | – |
| M-304 | TEST-029 | A failed end-to-end test leaves almost nothing to look at | Testing · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 5 | – |
| M-305 | TEST-031 | Tests count the saves of single commands, but not of a whole download, a batch or a network change | Testing · Desktop + Android | P3 | High | VERIFIED (code) | Low | S | Low | M-019, M-264 | Wave 5 | – |
| M-306 | TEST-032 | 26 tests wait a few milliseconds and then check that nothing happened | Testing · Desktop | P3 | High | VERIFIED (measured) | Low | M | Low | – | Wave 5 | – |
| M-307 | TEST-033 | Nothing notices when YouTube changes | Testing · Desktop + Android | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 5 | – |
| M-308 | TEST-034 | Android queue tests can influence each other | Testing · Android | P3 | Medium | VERIFIED (code); more cases LIKELY | Low | S | Low | M-136 | Wave 5 | – |
| M-309 | TEST-035 | Every test file loads the window's tools, and nothing limits the number of workers | Testing · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 5 | – |
| M-310 | TEST-036 | The shared setup does not stop real network calls or error messages from React | Testing · Desktop | P3 | High | VERIFIED (code) | Low | S | Medium | – | Wave 5 | – |
| M-311 | TEST-038 | Some tests and documents promise more than they check | Testing · Desktop + Android | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 5 | – |
| M-312 | TEST-030 | The access check of the feedback viewer is tested only without a token | Testing · Workers | P3 | High | VERIFIED (code) | Low | S | Low | M-348, OD-037 | Wave 6 | Only if the Workers stay |
| M-313 | TEST-039 | Small points in the root tests | Testing · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 6 | – |

### 6.17 RC-17 Release and CI pipeline (12)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-314 | PLAT-029 | A release can be published without the files that macOS and AppImage updates need | Cross-platform · macOS, AppImage updates | P3 | High | VERIFIED (code) | Medium | S | Low | – | Wave 1 | – |
| M-315 | CICD-015 | Two release runs can work on the same release at the same time | CI/CD · Release and CI | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 1 | – |
| M-316 | CICD-020 | On Android, a test version and the final version have the same internal number | CI/CD · Android (release) | P3 | High | VERIFIED (code) | Low | S | Low | (OD-043) | Wave 1 | 1.0.0 for Android is already public: change before the first test version (section 2.3) |
| M-317 | SEC-031 | The release workflow keeps signing secrets without an approval step | Security · Release and CI | P3 | Medium | VERIFIED (code); settings NOT VERIFIED | Low | M | Low | OD-035 | Wave 5 | – |
| M-318 | TEST-037 | Test versions are published without asking for the end-to-end result | Testing · Release and CI | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 5 | – |
| M-319 | CICD-016 | The published apps are built with whatever Node the machine brings along | CI/CD · Release and CI | P3 | Medium | VERIFIED (measured); part POSSIBLE | Low | M | Medium | – | Wave 5 | – |
| M-320 | CICD-017 | Scheduled jobs can fail for months without anyone noticing | CI/CD · Release and CI | P3 | Medium | VERIFIED (code); part LIKELY | Low | S | Low | M-044, OD-012 | Wave 5 | – |
| M-321 | CICD-019 | The release script trusts one kind of branch protection, and a test version pushes commits directly to `main` | CI/CD · Release and CI | P3 | Medium | VERIFIED (code); part NOT VERIFIED | Low | S | Low | – | Wave 5 | – |
| M-322 | CICD-021 | Most fixed action versions do not say which version they are | CI/CD · Release and CI | P3 | High | VERIFIED (measured) | Low | S | Low | M-163 | Wave 5 | – |
| M-323 | CICD-023 | The workflows that run most often download everything again each time | CI/CD · Release and CI | P3 | Medium | VERIFIED (measured); part NOT VERIFIED | Low | S | Low | M-319 | Wave 5 | – |
| M-324 | CICD-026 | Checksums are made from files that were downloaded again, and there is no parts list for a release | CI/CD · Release and CI | P3 | High | VERIFIED (code) | Low | M | Low | M-002 | Wave 5 | – |
| M-325 | CICD-027 | Two leftovers in the build scripts invite mistakes | CI/CD · Release and CI | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 6 | – |

### 6.18 RC-18 Dependencies, native parts and licences (9)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-326 | DEBT-014 | The project's own FFmpeg downloads offer no source code or licence text; both exist only at the original project | Dependencies · Desktop | P3 | High | VERIFIED (measured) | Low | S | Low | M-167, OD-005 | Wave 1 | – |
| M-327 | MOD-009 | Node type definitions are two major versions ahead | Modernization · Contributors and documents | P3 | High | VERIFIED (code); no harm today | Low | S | Low | – | Wave 5 | – |
| M-328 | CICD-018 | Dependabot does not see several things that the project ships or builds with | CI/CD · Release and CI | P3 | High | VERIFIED (code) | Low | S | Low | OD-021 | Wave 5 | **Ruling 5:** takes Dependabot to `apps/android` |
| M-329 | DEBT-011 | Eleven overrides do nothing useful, and one does not do what it says | Dependencies · Contributors and documents | P3 | High | VERIFIED (measured) | Low | S | Low | M-168 | Wave 5 | – |
| M-330 | PERF-032 | Every font is shipped twice, in a format that no supported browser needs | Performance · Desktop + Android | P3 | High | VERIFIED (measured) | Low | S | Low | – | Wave 6 | – |
| M-331 | MOD-012 | A leftover switch hides TypeScript 7 blockers | Modernization · Contributors and documents | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 6 | – |
| M-332 | DEBT-012 | Updating a direct package leaves old nested copies behind, also in shipped code | Dependencies · Desktop | P3 | High | VERIFIED (measured) | Low | S | Medium | M-168, M-175 | Wave 6 | – |
| M-333 | DEBT-013 | Python, OpenSSL and SQLite in the Android app can be updated only when Chaquopy is | Dependencies · Android | P3 | Medium | VERIFIED (measured); part POSSIBLE | Low | S | Low | M-174 | Wave 6 | – |
| M-334 | DEBT-016 | A few large, old or broken packages are kept for very small jobs | Dependencies · Contributors and documents | P3 | High | VERIFIED (measured) | Low | M | Low | M-346 | Wave 6 | `madge` goes with M-346, the window library with M-354 |

### 6.19 RC-19 Quality gates and contributor computers (5)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-335 | MOD-010 | Profile copy needs administrator rights on Windows | Modernization · Windows contributors | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 1 | – |
| M-336 | PLAT-041 | On Windows, `CLAUDE.md` is a nine-letter text file, so one coding assistant works without the project's rules | Cross-platform · Windows contributors | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 1 | – |
| M-337 | PLAT-039 | Ten unit tests need the right to create symbolic links, which a standard Windows account does not have | Cross-platform · Windows contributors | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 5 | – |
| M-338 | PLAT-040 | In a normal Windows shell, `check:shell` fails and other scripts start the wrong `bash` | Cross-platform · Windows contributors | P3 | High | VERIFIED (reproduced) | Low | S | Low | – | Wave 5 | – |
| M-339 | CICD-024 | The guard against undoing merged work exists only on the computer of each developer | CI/CD · Release and CI | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 5 | – |

### 6.20 RC-20 Dormant code, dead code and documents (16)

| ID | Source | Title | Domain · platform | Prio | Conf. | Evidence | Impact | Size | Risk | Depends on | Gate | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M-340 | CICD-025, DEBT-018 | Release, dependency and fork documents describe an earlier state (WinGet, npm, four workflows that do not exist) | CI/CD + Dependencies · Contributors and documents | P3 | High | VERIFIED (code) | Low | S | Low | OD-010, (OD-047) | Wave 1 | Closes D-01 to D-08 and D-10 to D-12 |
| M-341 | ARCH-025 | Android's architecture is not recorded, and its plan contradicts the code | Architecture · Contributors and documents | P3 | High | VERIFIED (code) | Low | S | Low | M-083, OD-022, (OD-040) | Wave 3 | – |
| M-342 | ARCH-027, MOD-015 | Android template leftovers: example tests, Google plugin, unused Tailwind step, unreferenced scripts | Architecture + Modernization · Android | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 3 | **Ruling 5:** the boundary itself stays |
| M-343 | PLAT-027 | Uninstalling leaves sign-ins and tools behind, and the Linux script names a folder that does not exist | Cross-platform · Contributors and documents | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 3 | – |
| M-344 | PLAT-028 | The install instructions do not match what the packages support | Cross-platform · Contributors and documents | P3 | Medium | VERIFIED (code); macOS LIKELY | Low | S | Low | M-047, OD-028 | Wave 3 | – |
| M-345 | UIUX-057 | Half of `DESIGN.md` still describes the look that was removed | UI/UX · Contributors and documents | P3 | High | VERIFIED (code) | Low | M | Low | M-095, M-098 | Wave 4 | – |
| M-346 | ARCH-023, MOD-011 | The test-only check can never report anything (broken copy of a Knip feature); dead code remains | Architecture + Modernization · Contributors and documents | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 5 | – |
| M-347 | SEC-032 | Hardening points in the unreleased control API | Security · Desktop | P3 | High | VERIFIED (code); latent | Low | M | Low | M-355, OD-038 | Wave 6 | Closes by itself if the feature is removed |
| M-348 | SEC-033, DEBT-015, CICD-022 | The Cloudflare Workers are unowned leftovers: upstream's address, loose limits, no own package, no CI build | Security + Dependencies + CI/CD · Workers | P3 | High | VERIFIED (code); latent | Low | S | Low | OD-037 | Wave 6 | Size `S` to remove, `M` to keep |
| M-349 | ARCH-016 | `types.ts` and `schemas.ts` are catch-alls, pinned at the size limit | Architecture · Desktop + Android | P3 | High | VERIFIED (code) | Low | M | Medium | OD-045 | Wave 6 | – |
| M-350 | ARCH-017 | Recovery decisions live in several places | Architecture · Desktop | P3 | High | VERIFIED (code) | Low | M | Medium | OD-040 | Wave 6 | – |
| M-351 | ARCH-021 | IPC handlers follow three error conventions | Architecture · Desktop | P3 | High | VERIFIED (code) | Low | M | Medium | M-049 | Wave 6 | – |
| M-352 | ARCH-022 | Half of the bridge planner is unused, and its publishing notes are wrong | Architecture · Contributors and documents | P3 | High | VERIFIED (code) | Low | M | Low | OD-039 | Wave 6 | – |
| M-353 | ARCH-026 | Type strictness differs between packages and app | Architecture · Desktop + Android | P3 | High | VERIFIED (code) | Low | M | Low | – | Wave 6 | – |
| M-354 | MOD-022 | Window position relies on a library last released in 2018 | Modernization · Desktop | P3 | High | VERIFIED (code) | Low | S | Low | – | Wave 6 | – |
| M-355 | DEBT-017 | The switched-off agent control costs about 12,800 lines of upkeep | Dependencies · Desktop | P3 | High | VERIFIED (measured) | Low | S | Medium | OD-038 | Wave 6 | Size `S` to remove, `L` to ship |

---

## 7. Complete Source-to-Master Traceability Index (All 361 Phase 1 IDs + `R-01`..`R-18` + `D-01`..`D-12`)

Each source ID has one master. FUNC-061 is the only one with two. Partial overlaps are in section 7.11.

### 7.1 SEC-001 to SEC-033 (33)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| SEC-001 | M-014 | SEC-002 | M-044 | SEC-003 | M-048 | SEC-004 | M-049 | SEC-005 | M-050 |
| SEC-006 | M-037 | SEC-007 | M-038 | SEC-008 | M-036 | SEC-009 | M-073 | SEC-010 | M-075 |
| SEC-011 | M-046 | SEC-012 | M-210 | SEC-013 | M-211 | SEC-014 | M-212 | SEC-015 | M-209 |
| SEC-016 | M-196 | SEC-017 | M-197 | SEC-018 | M-213 | SEC-019 | M-200 | SEC-020 | M-214 |
| SEC-021 | M-215 | SEC-022 | M-194 | SEC-023 | M-195 | SEC-024 | M-247 | SEC-025 | M-248 |
| SEC-026 | M-249 | SEC-027 | M-250 | SEC-028 | M-076 | SEC-029 | M-083 | SEC-030 | M-201 |
| SEC-031 | M-317 | SEC-032 | M-347 | SEC-033 | M-348 |  |  |  |  |

### 7.2 ARCH-001 to ARCH-027 (27)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| ARCH-001 | M-006 | ARCH-002 | M-015 | ARCH-003 | M-007 | ARCH-004 | M-059 | ARCH-005 | M-060 |
| ARCH-006 | M-083 | ARCH-007 | M-078 | ARCH-008 | M-061 | ARCH-009 | M-052 | ARCH-010 | M-062 |
| ARCH-011 | M-026 | ARCH-012 | M-181 | ARCH-013 | M-179 | ARCH-014 | M-084 | ARCH-015 | M-262 |
| ARCH-016 | M-349 | ARCH-017 | M-350 | ARCH-018 | M-225 | ARCH-019 | M-184 | ARCH-020 | M-226 |
| ARCH-021 | M-351 | ARCH-022 | M-352 | ARCH-023 | M-346 | ARCH-024 | M-263 | ARCH-025 | M-341 |
| ARCH-026 | M-353 | ARCH-027 | M-342 |  |  |  |  |  |  |

### 7.3 PERF-001 to PERF-032 (32)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| PERF-001 | M-018 | PERF-002 | M-019 | PERF-003 | M-053 | PERF-004 | M-027 | PERF-005 | M-024 |
| PERF-006 | M-028 | PERF-007 | M-020 | PERF-008 | M-079 | PERF-009 | M-233 | PERF-010 | M-224 |
| PERF-011 | M-182 | PERF-012 | M-185 | PERF-013 | M-186 | PERF-014 | M-234 | PERF-015 | M-235 |
| PERF-016 | M-236 | PERF-017 | M-217 | PERF-018 | M-237 | PERF-019 | M-238 | PERF-020 | M-245 |
| PERF-021 | M-222 | PERF-022 | M-239 | PERF-023 | M-190 | PERF-024 | M-252 | PERF-025 | M-264 |
| PERF-026 | M-274 | PERF-027 | M-253 | PERF-028 | M-254 | PERF-029 | M-275 | PERF-030 | M-255 |
| PERF-031 | M-276 | PERF-032 | M-330 |  |  |  |  |  |  |

### 7.4 MOD-001 to MOD-022 (22)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| MOD-001 | M-164 | MOD-002 | M-171 | MOD-003 | M-085 | MOD-004 | M-172 | MOD-005 | M-077 |
| MOD-006 | M-177 | MOD-007 | M-093 | MOD-008 | M-168 | MOD-009 | M-327 | MOD-010 | M-335 |
| MOD-011 | M-346 | MOD-012 | M-331 | MOD-013 | M-256 | MOD-014 | M-265 | MOD-015 | M-342 |
| MOD-016 | M-240 | MOD-017 | M-216 | MOD-018 | M-208 | MOD-019 | M-261 | MOD-020 | M-277 |
| MOD-021 | M-297 | MOD-022 | M-354 |  |  |  |  |  |  |

### 7.5 FUNC-001 to FUNC-061 (61)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| FUNC-001 | M-010 | FUNC-002 | M-011 | FUNC-003 | M-013 | FUNC-004 | M-012 | FUNC-005 | M-032 |
| FUNC-006 | M-054 | FUNC-007 | M-055 | FUNC-008 | M-051 | FUNC-009 | M-033 | FUNC-010 | M-025 |
| FUNC-011 | M-034 | FUNC-012 | M-029 | FUNC-013 | M-021 | FUNC-014 | M-030 | FUNC-015 | M-039 |
| FUNC-016 | M-040 | FUNC-017 | M-041 | FUNC-018 | M-042 | FUNC-019 | M-031 | FUNC-020 | M-056 |
| FUNC-021 | M-063 | FUNC-022 | M-045 | FUNC-023 | M-067 | FUNC-024 | M-057 | FUNC-025 | M-064 |
| FUNC-026 | M-058 | FUNC-027 | M-065 | FUNC-028 | M-086 | FUNC-029 | M-022 | FUNC-030 | M-087 |
| FUNC-031 | M-118 | FUNC-032 | M-088 | FUNC-033 | M-089 | FUNC-034 | M-090 | FUNC-035 | M-091 |
| FUNC-036 | M-092 | FUNC-037 | M-223 | FUNC-038 | M-220 | FUNC-039 | M-221 | FUNC-040 | M-218 |
| FUNC-041 | M-219 | FUNC-042 | M-183 | FUNC-043 | M-191 | FUNC-044 | M-187 | FUNC-045 | M-192 |
| FUNC-046 | M-188 | FUNC-047 | M-198 | FUNC-048 | M-246 | FUNC-049 | M-230 | FUNC-050 | M-231 |
| FUNC-051 | M-243 | FUNC-052 | M-232 | FUNC-053 | M-227 | FUNC-054 | M-228 | FUNC-055 | M-266 |
| FUNC-056 | M-267 | FUNC-057 | M-268 | FUNC-058 | M-251 | FUNC-059 | M-269 | FUNC-060 | M-270 |
| FUNC-061 | M-271, M-080 |  |  |  |  |  |  |  |  |

### 7.6 PLAT-001 to PLAT-041 (41)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| PLAT-001 | M-035 | PLAT-002 | M-074 | PLAT-003 | M-081 | PLAT-004 | M-082 | PLAT-005 | M-070 |
| PLAT-006 | M-068 | PLAT-007 | M-066 | PLAT-008 | M-071 | PLAT-009 | M-069 | PLAT-010 | M-072 |
| PLAT-011 | M-047 | PLAT-012 | M-043 | PLAT-013 | M-180 | PLAT-014 | M-178 | PLAT-015 | M-189 |
| PLAT-016 | M-202 | PLAT-017 | M-203 | PLAT-018 | M-204 | PLAT-019 | M-205 | PLAT-020 | M-206 |
| PLAT-021 | M-207 | PLAT-022 | M-229 | PLAT-023 | M-199 | PLAT-024 | M-193 | PLAT-025 | M-241 |
| PLAT-026 | M-244 | PLAT-027 | M-343 | PLAT-028 | M-344 | PLAT-029 | M-314 | PLAT-030 | M-242 |
| PLAT-031 | M-257 | PLAT-032 | M-258 | PLAT-033 | M-259 | PLAT-034 | M-260 | PLAT-035 | M-296 |
| PLAT-036 | M-272 | PLAT-037 | M-273 | PLAT-038 | M-303 | PLAT-039 | M-337 | PLAT-040 | M-338 |
| PLAT-041 | M-336 |  |  |  |  |  |  |  |  |

### 7.7 UIUX-001 to UIUX-061 (61)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| UIUX-001 | M-008 | UIUX-002 | M-102 | UIUX-003 | M-119 | UIUX-004 | M-120 | UIUX-005 | M-103 |
| UIUX-006 | M-023 | UIUX-007 | M-104 | UIUX-008 | M-105 | UIUX-009 | M-106 | UIUX-010 | M-121 |
| UIUX-011 | M-107 | UIUX-012 | M-108 | UIUX-013 | M-109 | UIUX-014 | M-122 | UIUX-015 | M-123 |
| UIUX-016 | M-124 | UIUX-017 | M-094 | UIUX-018 | M-095 | UIUX-019 | M-096 | UIUX-020 | M-097 |
| UIUX-021 | M-098 | UIUX-022 | M-099 | UIUX-023 | M-100 | UIUX-024 | M-110 | UIUX-025 | M-111 |
| UIUX-026 | M-112 | UIUX-027 | M-113 | UIUX-028 | M-125 | UIUX-029 | M-114 | UIUX-030 | M-126 |
| UIUX-031 | M-127 | UIUX-032 | M-128 | UIUX-033 | M-129 | UIUX-034 | M-115 | UIUX-035 | M-116 |
| UIUX-036 | M-117 | UIUX-037 | M-101 | UIUX-038 | M-294 | UIUX-039 | M-298 | UIUX-040 | M-299 |
| UIUX-041 | M-283 | UIUX-042 | M-284 | UIUX-043 | M-285 | UIUX-044 | M-286 | UIUX-045 | M-287 |
| UIUX-046 | M-288 | UIUX-047 | M-289 | UIUX-048 | M-278 | UIUX-049 | M-279 | UIUX-050 | M-295 |
| UIUX-051 | M-290 | UIUX-052 | M-291 | UIUX-053 | M-280 | UIUX-054 | M-292 | UIUX-055 | M-300 |
| UIUX-056 | M-301 | UIUX-057 | M-345 | UIUX-058 | M-281 | UIUX-059 | M-282 | UIUX-060 | M-293 |
| UIUX-061 | M-302 |  |  |  |  |  |  |  |  |

### 7.8 TEST-001 to TEST-039 (39)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| TEST-001 | M-005 | TEST-002 | M-017 | TEST-003 | M-016 | TEST-004 | M-009 | TEST-005 | M-130 |
| TEST-006 | M-131 | TEST-007 | M-132 | TEST-008 | M-141 | TEST-009 | M-142 | TEST-010 | M-133 |
| TEST-011 | M-134 | TEST-012 | M-143 | TEST-013 | M-144 | TEST-014 | M-145 | TEST-015 | M-146 |
| TEST-016 | M-147 | TEST-017 | M-148 | TEST-018 | M-149 | TEST-019 | M-150 | TEST-020 | M-151 |
| TEST-021 | M-139 | TEST-022 | M-152 | TEST-023 | M-140 | TEST-024 | M-153 | TEST-025 | M-135 |
| TEST-026 | M-136 | TEST-027 | M-137 | TEST-028 | M-138 | TEST-029 | M-304 | TEST-030 | M-312 |
| TEST-031 | M-305 | TEST-032 | M-306 | TEST-033 | M-307 | TEST-034 | M-308 | TEST-035 | M-309 |
| TEST-036 | M-310 | TEST-037 | M-318 | TEST-038 | M-311 | TEST-039 | M-313 |  |  |

### 7.9 CICD-001 to CICD-027 (27)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| CICD-001 | M-001 | CICD-002 | M-002 | CICD-003 | M-003 | CICD-004 | M-154 | CICD-005 | M-155 |
| CICD-006 | M-157 | CICD-007 | M-158 | CICD-008 | M-159 | CICD-009 | M-160 | CICD-010 | M-161 |
| CICD-011 | M-162 | CICD-012 | M-173 | CICD-013 | M-156 | CICD-014 | M-163 | CICD-015 | M-315 |
| CICD-016 | M-319 | CICD-017 | M-320 | CICD-018 | M-328 | CICD-019 | M-321 | CICD-020 | M-316 |
| CICD-021 | M-322 | CICD-022 | M-348 | CICD-023 | M-323 | CICD-024 | M-339 | CICD-025 | M-340 |
| CICD-026 | M-324 | CICD-027 | M-325 |  |  |  |  |  |  |

### 7.10 DEBT-001 to DEBT-018 (18)

| Source | Master | Source | Master | Source | Master | Source | Master | Source | Master |
|---|---|---|---|---|---|---|---|---|---|
| DEBT-001 | M-004 | DEBT-002 | M-165 | DEBT-003 | M-166 | DEBT-004 | M-167 | DEBT-005 | M-169 |
| DEBT-006 | M-174 | DEBT-007 | M-168 | DEBT-008 | M-175 | DEBT-009 | M-170 | DEBT-010 | M-176 |
| DEBT-011 | M-329 | DEBT-012 | M-332 | DEBT-013 | M-333 | DEBT-014 | M-326 | DEBT-015 | M-348 |
| DEBT-016 | M-334 | DEBT-017 | M-355 | DEBT-018 | M-340 |  |  |  |  |

### 7.11 Partial overlaps

| Source | Main master | Part handled elsewhere |
|---|---|---|
| SEC-029 | M-083 | Unchecked stored data: M-262 |
| SEC-013 | M-211 | `runAsNode`: M-216 |
| ARCH-007 | M-078 | Cut-off file after a failed copy: M-253 |
| PLAT-030 | M-242 | Flatpak build store: M-159; right-to-left details: M-292 |
| DEBT-016 | M-334 | `madge`: M-346; window library: M-354 |
| DEBT-009 | M-170 | Advisory check: M-173; pin check: M-179; Dependabot: M-328 |
| ARCH-022 | M-352 | Wrong publishing notes (D-01): M-340 |
| MOD-013 | M-256 | “Notifications enabled” shown after a refusal: M-078 |

### 7.12 Discovery risks `R-01` to `R-18`

| Source | Master | Note |
|---|---|---|
| R-01 | M-044 | – |
| R-02 | M-083 | – |
| R-03 | M-073, M-046, M-247 | `config.xml` part refuted in `01` section 1.3 |
| R-04 | M-179, M-005, M-173, M-328, M-170 | One gate per entry |
| R-05 | M-049, M-212 | – |
| R-06 | M-210 | – |
| R-07 | M-007, M-262 | Data loss and missing checks |
| R-08 | M-172 | – |
| R-09 | M-048 | – |
| R-10 | M-348 | – |
| R-11 | M-160 | – |
| R-12 | M-178, M-335, M-337, M-338 | Memory need of the checks: M-309 |
| R-13 | M-179, M-084, M-349 | – |
| R-14 | M-209 | – |
| R-15 | M-168 | – |
| R-16 | M-327 | – |
| R-17 | M-195 | – |
| R-18 | M-342 | – |

### 7.13 Document mismatches `D-01` to `D-12`

| Source | Master | Subject |
|---|---|---|
| D-01 | M-340 | npm publishing |
| D-02 | M-340 | WinGet |
| D-03 | M-340 | Workflow list |
| D-04 | M-340 | “No release yet” in the changelog |
| D-05 | M-340 | State of `FORK_SETUP.md` |
| D-06 | M-340 | Heartbeat default |
| D-07 | M-340 | Explore “planned” |
| D-08 | M-340 | Android missing in `PRODUCT.md` |
| D-09 | M-194 | README on Explore cookies |
| D-10 | M-340 | Comment on FFmpeg sources |
| D-11 | M-340, M-179 | Android lint gate that does not exist: text, and the gate itself |
| D-12 | M-340 | `jsdom` version |

---

## 8. Deduplicated Owner Decision Register (`OD-001`..`OD-NNN`)

47 open decisions. **Default** is the recommendation if the owner wants to go on without delay. The code in the last column names the question: `06-D1` is question 1 in the owner section of report `06` (`01` 10.2, `02` 10.2, `03` 9.2, `04` 8.2, `05` 8.4, `06` 10.4, `07` 9.3, `08` 9.1, `09` 9, `10` 10.2); `00-Q7` is question 7 in section 13 of report `00`.

### 8.1 Blocking Before Next Release (`v1.0.1`)

| ID | Decision | Affects | Options | Default | Asked in |
|---|---|---|---|---|---|
| OD-001 | Explore cookie encryption on unsigned builds (**urgent, Ruling 4**) | M-035 | (a) Off everywhere, as ADR 0008 says. (b) On for Windows only, set per platform in the packaging step. (c) On everywhere, with a changed ADR 0008 and an explanation in the app before the macOS prompt | **(a)**, with a release note: users of 1.0.0 must sign in to Explore once more. Move to (b) later if wanted | `06-D1` |
| OD-002 | Home of the Flatpak repository, and whether Flatpak stays a channel until this is solved | M-001 | (a) Own repository with its own Pages site. (b) Stay on `gh-pages`, with a website publisher that keeps `flatpak/`. (c) Pause the channel | **(a)**. If it is not ready at the tag: (c) for v1.0.1, and take Flatpak out of the jobs that a release waits for | `09-D18` |
| OD-003 | What happens to the public 1.0.0 release | M-004, M-154 | (a) Add links to licence, notices and source, and name the commit of the APK. (b) Repair only the next version. (c) Also withdraw the APK | **(a)**; it costs minutes | `10-D1` |
| OD-004 | Rule for a version that failed or was withdrawn | M-003 | (a) A number is never used twice; take the next one. (b) A tag may be moved while nothing is published | **(a)** | CICD-003 |
| OD-005 | Who builds and publishes the FFmpeg packages from 9.0.3 on | M-167, M-326 | (a) The fork, with source and licence text beside the files. (b) The original project, copied by the fork | **(a)** | `10-D3` |
| OD-006 | May a security repair of a native part skip the seven-day wait | M-164, M-167, M-169, M-170 | (a) Yes, with a written reason. (b) No exceptions | **(a)**, the rule Dependabot already follows for npm | `10-D2` |
| OD-007 | What the README promises about Explore cookies | M-194 | (a) Say what happens: read and copied on this computer, sent only to the site being downloaded, never to Creelbox. (b) Remove the statement | **(a)**, with the text proposed in SEC-022 | `01-D6` `00-Q8` |
| OD-008 | Content of v1.0.1 | M-006, M-007, M-073, M-074 | (a) Blockers only. (b) Blockers and Wave 1. (c) Also the whole Data Integrity cluster | **(b)**. Wave 1 holds the two queue-loss repairs (M-006 (ARCH-001), M-007 (ARCH-003)) and the two one-line Android security repairs | Raised by this register |

### 8.2 Blocking Before Specific Remediation Waves

| ID | Before | Decision | Affects | Options | Default | Asked in |
|---|---|---|---|---|---|---|
| OD-009 | Wave 1 | Colour of links in the light theme | M-008 | (a) Existing dark green, underlined. (b) A new brand colour for text | **(a)** | `07-D1` |
| OD-010 | Wave 1 | Is WinGet planned | M-160, M-340 | (a) No: remove code, token name and texts. (b) Yes: write the workflow | **(a)** | `09-D17` |
| OD-011 | Wave 2 | Linux builds without the system sandbox | M-014 | (a) Test at start: keep the sandbox where it works, warn where it does not, Explore off by default there. (b) Leave as it is | **(a)** | `01-D1` |
| OD-012 | Wave 2 | Who holds the new key for the runtime index, and when the index is published | M-044, M-048, M-145, M-200, M-201, M-320 | (a) One named owner, offline with a backup, used only in a protected release step. (b) A CI secret. (c) Give up the index and check yt-dlp’s own signature | **(a)** | `01-D2` `08-D6` |
| OD-013 | Wave 2 | Which cookies a download may take along | M-037, M-041 | (a) Narrow, as on Android: only the site of the link and its known sister addresses; amend ADR 0011. (b) Wide, as today | **(a)** on both platforms | `02-D1` |
| OD-014 | Wave 2 | Second download of the same video | M-012, M-034 | (a) Skip with a notice and “save under another name”. (b) Ask each time. (c) Always add a number | **(a)**. The guard in M-012 (FUNC-004) is needed in every case | `05-D1` |
| OD-015 | Wave 2 | “Clear completed”, Undo or question | M-023, M-104, M-105, M-151, M-299 | (a) Clear only finished rows; Undo for removing; a question for “Cancel all” and for unsaved edits. (b) Questions everywhere. (c) Change only the text | **(a)** on both platforms | `07-D2` `08-D4` |
| OD-016 | Wave 2 | A link check that ends after the user left the wizard | M-052, M-106 | (a) Keep the result, stay on the screen. (b) Jump back, as today | **(a)** | `02-D4` |
| OD-017 | Wave 2 | Largest queue to plan for, and a history file for finished rows | M-019, M-190, M-237 | (a) 500 rows, joined saving, no history file. (b) 2,000 rows and more, other storage. (c) Move old finished rows out | **(a)** | `03-D1` `03-D2` |
| OD-018 | Wave 2 | What a plain channel link brings | M-015, M-055 | (a) Videos only, with a second try when the channel has no Videos tab. (b) Let yt-dlp choose, with Shorts and live streams | **(a)**: smallest change | `05-D3` |
| OD-019 | Wave 2 | Profile rules: “Use” on a hidden profile; an edited profile becomes active | M-064 | (a) “Use” shows the profile again; saving an edit does not change the active one. (b) Disable “Use”; keep today’s rule for edits | “Use” shows the profile again. Edits: keep today’s behaviour, the tests expect it | `05-D2` `05-D6` |
| OD-020 | Wave 2 | What pausing a live recording means | M-028 | (a) No Pause for live streams; “Stop” keeps what is recorded. (b) As today, described in the help | Keep today’s behaviour until the live test in section 9 has run, then **(a)** | `05-D7` |
| OD-021 | Wave 3 | Is Android a first-class product, who owns its quality gates, and is its CI required for a merge | M-005, M-016, M-179, M-180, M-328 | (a) Yes: required gate, one named owner, one recorded phone test per release. (b) Best effort, marked as beta | **(a)**; an APK is already public. Step (a) of M-005 (TEST-001) does not wait for this answer | `00-Q7` `02-D8` `08-D1` `08-D2` |
| OD-022 | Wave 3 | Where Android keeps its queue | M-093, M-341 | (a) In the page for now, limits written down; native files after M-083 (ARCH-006). (b) Native files at once | **(a)** | `02-D2` |
| OD-023 | Wave 3 | Pauses between requests to a site on Android | M-092 | (a) Reuse the desktop rules. (b) None, as today | **(a)**, when long lists are supported | `02-D3` |
| OD-024 | Wave 3 | After Android’s six-hour limit | M-086, M-261 | (a) Wait for the user, with a visible “Resume” line. (b) Go on when the app is opened | **(a)**; the tests already say so | `05-D5` |
| OD-025 | Wave 3 | Website sign-ins in Android backups | M-248 | (a) Leave them out. (b) Keep them | **(a)** | `01-D5` |
| OD-026 | Wave 3 | Oldest WebView | M-085 | (a) 120. (b) 110, with one code change | **(a)** | `04-D1` |
| OD-027 | Wave 3 | May a video in Android’s Explore go on in the background | M-272 | (a) No, pause it. (b) Yes, with a notification | **(a)** | `06-D6` |
| OD-028 | Wave 3 | 32-bit phones, and the list of systems the project promises | M-344 | (a) Promise only what CI starts or a person tests; Android 64-bit only. (b) Add 32-bit Android, ARM Linux and Windows on ARM | **(a)** | `06-D4` `06-D5` |
| OD-029 | Wave 3 | Ctrl+Shift+D switched on by default | M-072 | (a) Keep. (b) Off until the user chooses a key | **(a)**; `PRODUCT.md` names it on purpose. Look again with M-072 (PLAT-010) | `06-D2` |
| OD-030 | Wave 4 | How long messages stay on Android | M-128 | (a) Errors stay until closed; other times follow the setting of the system. (b) Fixed five seconds | **(a)** | `07-D5` |
| OD-031 | Wave 4 | Android colours and status badges that differ from the design document | M-281, M-302 | (a) Take the desktop values and add the icons. (b) Write the differences down as wanted | **(a)** | `07-D4` `07-D6` |
| OD-032 | Wave 4 | Do contrast limits for control edges and states (WCAG 1.4.11) block a merge | M-096, M-097, M-098, M-140 | (a) Yes, with a list of known faults that may only shrink. (b) Text only | **(a)** | `07-D3` |
| OD-033 | Wave 4 | `axe-core` (MPL-2.0) as a development tool | M-140 | (a) Accept. (b) Refuse, own checks only | **(a)**; it is not shipped | `08-D5` |
| OD-034 | Wave 5 | More CI time for end-to-end tests on Windows and macOS | M-017, M-150, M-303 | (a) Windows for each pull request, macOS every night. (b) Both every night only | **(a)**; two weeks as information, then required | `08-D3` |
| OD-035 | Wave 5 | Protected environment for signing with a single maintainer | M-158, M-317 | (a) Yes, one more click per release. (b) No | **(a)** | `09-D16` |

### 8.3 Long-Term Product / Governance Decisions

| ID | Decision | Affects | Options | Default | Asked in |
|---|---|---|---|---|---|
| OD-036 | Certificates for Windows and Apple | M-048, M-208, M-216 | (a) Buy both before a wide launch. (b) Apple only. (c) None, sign the update metadata instead | **(a)**; until then (c) | `00-Q10` `01-D3` `04-D2` |
| OD-037 | Cloudflare Workers and the way to collect feedback | M-312, M-348 | (a) Remove them, feedback through GitHub issues. (b) Move them to an own account. (c) No feedback | **(a)**; Git keeps the code | `00-Q5` `01-D4` `10-D5` |
| OD-038 | Agent control and the `creelbox://` link scheme | M-171, M-347, M-355 | (a) Remove. (b) Ship by a fixed date, after M-347 (SEC-032). (c) Leave switched off | Set a date now; without one, **(a)** | `00-Q9` `10-D4` |
| OD-039 | Will `yt-dlp-bridge` be published again | M-352 | (a) No: remove the unused half. (b) Yes | **(a)** | `02-D5` |
| OD-040 | Two open decision records: ADR 0018 (recovery) and the `warmupReport` flag of ADR 0021 | M-341, M-350 | (a) Build only the shared sign-in decision and close 0018; correct 0021 to match the code. (b) Build both as written | **(a)** | `02-D6` `02-D7` |
| OD-041 | Load YouTube at every start | M-238 | (a) Only if YouTube was used lately. (b) Always | **(a)** | `03-D3` |
| OD-042 | Lowest phone for Android measurements | M-274, M-275, M-276 | (a) 3 to 4 GB of memory, Android 10. (b) Newer only | **(a)** | `03-D4` |
| OD-043 | Google Play | M-261, M-316 | (a) Not now. (b) Yes: 16 KB pages, `dataSync` rules and version numbers become duties | **(a)**, but repair M-316 (CICD-020) now, because the number may only grow | `04-D3` |
| OD-044 | A system message when a desktop download ends | M-242 | (a) Yes, can be switched off. (b) No | **(a)**, after Wave 4 | `06-D3` |
| OD-045 | Three stored settings that nothing reads | M-349 | (a) Remove. (b) Connect | **(a)**, with the schema split | `05-D8` |
| OD-046 | LGPL-3.0-only rules for link cleaning | M-165 | (a) Accept for good. (b) Replace, to keep a later licence change open | **(a)** | `10-D6` |
| OD-047 | Closed edition in ADR 0012, and a trademark search for “Creelbox” | M-166, M-340 | (a) Strike the passage; order the search now. (b) Leave both | **(a)**; the name is already public | `10-D7` `10-D8` |

### 8.4 Settled, no answer needed

| Question | Was asked in | Answer |
|---|---|---|
| `apps/android` as a workspace of the root project | `10-D9` | Ruling 5: **no**, it stays outside |
| Shared links on Android: queue at once or ask | `05-D4` | Ruling 6: **ask** |
| FFmpeg: keep 9.0.2 or upgrade | `04` retain row 27 | Ruling 3: **upgrade to 9.0.3** |

---

## 9. Consolidated Runtime, Device, Accessibility & GitHub Verification Backlog (for Phase 4/6)

109 checks. **When:** `Tag` before `v1.0.1`; `Fix` together with the repair in Phase 4; `P6` integration test in Phase 6; `If kept` only when the feature stays. The codes name the row in the source report: `C` open checks, `M` untested combinations (`06` 10.2), `S` suspicions without a finding (`03` 9.1, `06` 10.3), `A` assistive technology (`07` 9.2). A suspicion is not a finding; it becomes one only if the check fails.

### 9.1 GitHub, release and hosting settings (12)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-001 | Does the public Flatpak address answer? Which source does Pages use? Does the publisher in `creelbox-web` keep `flatpak/`, and does it push with force? Does a private repository affect this code? | M-001 | Tag | `09-C1` `09-C2` `00-Q6` |
| VB-002 | Is “immutable releases” on, since when, and is `v1.0.0` marked as immutable? | M-155 | Tag | `09-C3` |
| VB-003 | Did the 1.0.0 release run succeed with all three channel jobs? Do `scoop-bucket` and `homebrew-creelbox` hold the expected files? | M-157 | Tag | `09-C4` `09-C6` `00-Q3` `00-Q4` |
| VB-004 | Is there a draft for v1.0.1, or an older one? | M-002 | Tag | `09-C5` |
| VB-005 | From which commit was the public 1.0.0 APK built? Who signed the published Windows, macOS and Android files? | M-154, M-004, M-048, M-046 | Tag | `01-C2` |
| VB-006 | Which of the six secrets are stored? Kind, rights and end date of `WINGET_TOKEN` | M-160, M-317 | Tag | `09-C7` `09-C8` |
| VB-007 | Are the six required checks set on `main`, as classic protection or as a ruleset? Is Android CI among them? Code-owner review, bypass, release environments, account protection | M-321, M-005, M-317, M-048 | Tag | `09-C9` `09-C10` `00-Q2` `01-C7` |
| VB-008 | Are tags `v*` protected against moving and deleting? | M-002, M-003 | Tag | `09-C11` |
| VB-009 | Are Dependabot alerts, security updates and secret scanning on? | M-173, M-328 | Tag | `09-C12` `10-C8` |
| VB-010 | May workflows create pull requests? Default right of `GITHUB_TOKEN` | M-162, M-320 | Fix | `09-C13` |
| VB-011 | Is any signed index published outside the two FFmpeg releases, with which key? Has `ytdlp-catalogue.yml` ever succeeded? | M-044, M-320 | Fix | `09-C14` `09-C15` `01-C1` `00-Q1` |
| VB-012 | Are the Workers deployed, who owns the account, how long are files kept? | M-348 | Fix | `01-C6` |

### 9.2 Windows (8)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-013 | Lock `settings.json`, then start the app | M-059 | Fix | `02-C3` |
| VB-014 | 1366 × 768, and 1920 × 1080 at 150 %: start, close, start again | M-070 | Fix | `06-C5` |
| VB-015 | System language Hebrew, open Explore; repeat on a Mac and look at the window buttons | M-068 | Fix | `06-C4` |
| VB-016 | Install through Scoop, publish a newer version, read the notice | M-047 | Fix | `06-C9` |
| VB-017 | Hide to the tray, start again; minimise, “Open Creelbox”. Also on GNOME | M-067, M-243, M-071 | Fix | `05-C3` |
| VB-018 | “Check for updates” with a newer version published | M-045 | P6 | `05-C4` |
| VB-019 | Windows on ARM; several screens with different scaling; unplug a screen | M-070, M-344 | P6 | `06-M4` `06-M9` |
| VB-020 | Who can open the control pipe? | M-347 | If kept | `01-C5` |

### 9.3 macOS (4)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-021 | Install 1.0.0, sign in to Explore, install the next build over it; choose “Allow” once and “Deny” once | M-035 | Tag | `06-C1` |
| VB-022 | End the app by force during a live recording, look for FFmpeg. Also on Linux | M-189 | Fix | `06-C8` |
| VB-023 | Intel Mac, and the Intel version on an Apple processor | M-203 | P6 | `06-M3` |
| VB-024 | Does the permission for messages survive an unsigned update? Lowest macOS version of Electron 45 | M-035, M-203, M-344 | P6 | `06-S4` `06-S5` |

### 9.4 Linux and Flatpak (7)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-025 | Does Chromium’s sandbox work for this app on current distributions? | M-014 | Fix | `01-C4` |
| VB-026 | Flatpak on GNOME: close during the first tool download and start again; play a video; close to the tray | M-066, M-069, M-071 | Fix | `06-C6` |
| VB-027 | GNOME and KDE on Wayland: question at the first start, shortcut from another program, text received | M-072 | Fix | `06-C7` `06-M6` |
| VB-028 | Flatpak: four downloads with 4 GB of memory; queue saved at shutdown; security keys in Explore | M-066, M-069 | P6 | `06-S1` `06-S2` `06-S6` |
| VB-029 | Update an AppImage that was started through a link | M-043, M-205 | Fix | `06-S3` |
| VB-030 | Flatpak on KDE; ARM Linux; oldest Linux that works | M-071, M-344 | P6 | `06-M5` `06-M7` `06-M10` |
| VB-031 | Does `getSelectedStorageBackend` describe the asynchronous storage? Test without a keyring | M-171 | Fix | `04-C3` |

### 9.5 All desktops, live behaviour (16)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-032 | Unplug the network during a large download, press Retry offline, reconnect; a break of 5 to 10 seconds; time until one row fails offline | M-010, M-027, M-024 | Fix | `05-C1` `03-C8` `03-C9` |
| VB-033 | Silent HLS server: does FFmpeg wait for ever on each system? | M-028 | Fix | `03-C10` |
| VB-034 | Live stream: start, pause, resume, cancel | M-028 | Fix | `05-C9` |
| VB-035 | Quit during a download and during joining, also with a run that ignores the stop signal; remaining processes, time needed | M-189, M-131 | Fix | `05-C10` `02-C8` `03-C11` |
| VB-036 | Cookies file: parallel downloads for an hour; a read-only file with the packaged yt-dlp | M-039, M-040 | Fix | `05-C6` |
| VB-037 | `twitter.com` link in Explore while signed in to X | M-041 | Fix | `05-C7` |
| VB-038 | A Shorts-only channel and a Topic channel | M-055 | Fix | `05-C8` |
| VB-039 | Logs of real users: link checks that never start yt-dlp | M-030 | P6 | `05-C5` |
| VB-040 | Slow link check, then open Downloads; edit a profile, change the folder, cancel | M-052, M-062 | Fix | `02-C4` `02-C5` |
| VB-041 | Thumbnails with a proxy set, in a packet capture | M-038 | Fix | `01-C10` |
| VB-042 | Which other sites print the IP address in media links? | M-036 | P6 | `01-C11` |
| VB-043 | Pull out a USB or network drive during a download | M-193, M-026 | P6 | `05-C11` |
| VB-044 | Queue saving on a hard disk, with a virus scanner and in a synchronised folder | M-019, M-182 | Fix | `03-C6` `03-S3` |
| VB-045 | `net.fetch` with manual redirects | M-240 | Fix | `04-C7` |
| VB-046 | Full screen of videos in Explore | M-272 | P6 | `06-S7` |
| VB-047 | A real update from one version to the next on every channel | M-047, M-043, M-202, M-204, M-205, M-314 | P6 | `06-M8` |

### 9.6 Android devices (17)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-048 | Gboard: paste from the bar, swipe, emoji, Arabic, two lines. Before and after the setting is removed | M-074, M-297 | Fix | `06-C2` |
| VB-049 | Published APK: does it accept a remote debugger? | M-073 | Fix | `01-C3` |
| VB-050 | “Wi-Fi only”, large download, screen off, Wi-Fi off: data use, time, battery | M-081, M-082 | Fix | `06-C3` `05-C16` `03-C18` |
| VB-051 | Flight mode, and Wi-Fi to mobile data, during 500 MB on two phones: order of events, are connections closed? | M-011, M-079 | Fix | `05-C2` `03-C15` |
| VB-052 | A channel with over 500 videos with “audio only”; a Mix list | M-015 | Fix | `02-C1` `02-C2` |
| VB-053 | Highest storage use and time for joining and saving 2 to 4 GB | M-020, M-022 | Fix | `03-C17` |
| VB-054 | Android 8, 10 and 14: save an `.mkv`; a card folder with other capital letters; the same video twice in two qualities; folder removed; disk full | M-259, M-260, M-080, M-258, M-253 | Fix | `06-C10` |
| VB-055 | A server that sends one byte every 10 seconds; `kill -9` right after “Saved” | M-079, M-007 | Fix | `03-S1` `03-S2` |
| VB-056 | `chrome://crash` in Explore | M-263 | Fix | `02-C6` |
| VB-057 | Share a link, answer it, reopen the app from the list of recent apps | M-296, M-251 | Fix | `02-C7` `05-C14` |
| VB-058 | Vimeo and two more sites with separate HLS tracks | M-087 | Fix | `05-C12` |
| VB-059 | “Open File” from Downloads and from a chosen folder; open the chosen folder on Android 11 and later | M-267, M-256 | Fix | `05-C13` `04-C6` |
| VB-060 | A video filmed upright after joining; Media3’s muxer with the app’s files | M-277 | P6 | `05-C15` `04-C9` |
| VB-061 | Android 8 with its original WebView; oldest WebView with separate profiles and its folder | M-085, M-077 | Fix | `04-C4` `04-C5` |
| VB-062 | Content of a real backup | M-248 | Fix | `01-C9` |
| VB-063 | Can a page’s service worker avoid the ad-blocker? Does Capacitor’s script run under the new policy? | M-076 | Fix | `01-C12` |
| VB-064 | Start on every version from 8 to 17, on `x86_64` and ChromeOS; 16 KB page check of the release APK | M-180, M-016 | P6 | `06-M1` `06-M2` `04-C8` `00-Q15` |

### 9.7 Live performance baselines (10)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-065 | Desktop: start to visible window and to usable page, 10 cold and 10 warm starts | M-237 | P6 | `03-C1` |
| VB-066 | Desktop: memory of all processes, idle, 500 rows, 4 downloads, 1 / 5 / 12 Explore tabs | M-245 | P6 | `03-C2` |
| VB-067 | Desktop: hidden YouTube window, with and without | M-238 | P6 | `03-C3` |
| VB-068 | Desktop: delay of the main process with 4 downloads and 500 rows; drawing time of queue and playlist with 500 / 2,000 rows (no frame above 50 ms) | M-019 | P6 | `03-C4` `03-C5` |
| VB-069 | Desktop: progress reports per second on a fast and a slow line | M-224 | Fix | `03-C7` |
| VB-070 | Desktop: size of link details after 50 typical links | M-234 | P6 | `03-C12` |
| VB-071 | Android: cold start to the first picture and to the first link | M-276 | P6 | `03-C13` |
| VB-072 | Android: cost of one progress report and one network change with 150, 200 and 500 rows | M-274, M-264 | P6 | `03-C14` |
| VB-073 | Android: memory with 1, 5, 10 and 20 tabs | M-275 | P6 | `03-C16` |
| VB-074 | Time to solve the player script: Android per video; QuickJS against Electron on a slow computer | M-216, M-169 | P6 | `03-C19` `04-C2` |

### 9.8 Visual checks in the running app (13)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-075 | Window 760 px wide: is the list of found videos covered by the page? | M-103 | Fix | `07-C1` |
| VB-076 | Interface size 125 % and 150 % in format step, Downloads, Settings | M-112 | Fix | `07-C2` |
| VB-077 | Page zoom 200 % in the smallest window: About, Share, What’s new, Playlist range | M-113 | Fix | `07-C3` |
| VB-078 | Dark frame at the start in the light theme, recorded at 60 frames per second | M-280 | Fix | `07-C4` |
| VB-079 | Focus from toolbar into the page and back; Escape in cinema mode; next Tab after “Continue” | M-102, M-290 | Fix | `07-C5` `07-C14` |
| VB-080 | Light theme after the colour changes: kit page, both themes, both reading directions | M-008, M-096, M-097 | Fix | `07-C6` |
| VB-081 | Arabic: Downloads table, messages, profile editor | M-292 | Fix | `07-C7` |
| VB-082 | Android: system buttons and keyboard over sheets, Settings and Explore’s bar; phone upright and sideways, tablet | M-121 | Fix | `07-C8` |
| VB-083 | Android: text size 130, 150 and 200 % at 360 px | M-125 | Fix | `07-C9` |
| VB-084 | Android: “Remove animations” during a download and a link check | M-295 | Fix | `07-C10` |
| VB-085 | Android tablet: is the message after “Pull” visible? | M-300 | Fix | `07-C11` |
| VB-086 | Android: phone light with app dark, and the reverse | M-301 | Fix | `07-C12` |
| VB-087 | Cut texts at 720 px in German, Russian and Finnish | M-287 | Fix | `07-C13` |

### 9.9 Assistive technology (8)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-088 | NVDA and Narrator: are the buttons inside a download card announced? | M-115 | Fix | `07-A1` |
| VB-089 | NVDA: header names, sort state, messages when a column moves | M-116 | Fix | `07-A2` |
| VB-090 | NVDA, VoiceOver: how often is progress of the start screen announced? Is the loading text of a playlist read each second? | M-111, M-109 | Fix | `07-A3` `07-A9` |
| VB-091 | VoiceOver: reach the page in Explore and leave it. TalkBack: the same on Android | M-290, M-123 | P6 | `07-A4` `07-A8` |
| VB-092 | Windows contrast themes: chosen chips, switches, focus ring | M-096, M-097 | P6 | `07-A5` |
| VB-093 | TalkBack: does it stay inside a sheet, is the opening announced? | M-120 | Fix | `07-A6` |
| VB-094 | TalkBack: messages that appear with their element; “Undo” within 5 seconds | M-122, M-128 | Fix | `07-A7` |
| VB-095 | NVDA: are errors of “Quick Download” read? What is said when shortcut recording starts? | M-282, M-284 | Fix | `07-A10` `07-A11` |

### 9.10 Test and tool runs (14)

| ID | Check | Belongs to | When | Source |
|---|---|---|---|---|
| VB-096 | Full local gate and the blocked checks of report `00` on a computer with at least 8 GB of free memory and JDK 21 | M-178, M-337, M-338 | P6 | `00-Q16` |
| VB-097 | Coverage of lines and branches in all languages | M-153 | Fix | `08-C1` `00-Q17` |
| VB-098 | Core end-to-end tests on Windows and macOS: result and time; do yt-dlp or FFmpeg survive a cancel on Windows? | M-017, M-150 | Fix | `08-C2` `08-C3` |
| VB-099 | Options and format choices that the real yt-dlp refuses | M-009 | Fix | `08-C4` |
| VB-100 | Stored start log of CI: the two excused lines, the update check | M-145, M-146 | Fix | `08-C5` `08-C6` |
| VB-101 | Both tests for damaged files with a start screen that stays | M-147 | Fix | `08-C7` |
| VB-102 | Random failures in the nightly history; Android queue tests in random order | M-306, M-308 | Fix | `08-C8` `08-C11` |
| VB-103 | Unit tests that use the network or print React errors | M-310 | Fix | `08-C9` |
| VB-104 | Peak memory and time of `bun run test`, before and after | M-309 | Fix | `08-C10` |
| VB-105 | The 16 rule tests under `tools/` | M-313 | Fix | `08-C12` |
| VB-106 | Parity checks with yt-dlp 2026.12.12 | M-172 | Fix | `04-C1` |
| VB-107 | Lockfile after the change: Node 26 types from another package? Does the squirrel entry follow? | M-327, M-329 | Fix | `04-C10` `10-C6` |
| VB-108 | `ffmpeg -decoders` for LCEVC in the remux matrix with 9.0.3 | M-167 | Tag | `10-C2` |
| VB-109 | Bundler report: which npm packages reach the app? Content of Flatpak platform 25.08; the FSF’s view on BlueOak-1.0.0 | M-165, M-174 | Fix | `10-C4` `10-C5` `10-C7` |

### 9.11 Closed questions

| Question | Source | Answer |
|---|---|---|
| Android functions without a native version | `00-Q11` | Answered: 40, listed in `02` section 6.3 (M-083 (ARCH-006)) |
| Raw handlers without a check | `00-Q12` | Answered in `01` section 5.3 (M-049 (SEC-004), M-212 (SEC-014)) |
| Can R-05 and R-06 be reached in a packaged build? | `00-Q13` | Answered in `01` section 1.3: R-05 only after another flaw, R-06 only by a program of the same user |
| Known holes in dependencies | `00-Q14` `01-C8` | Answered by `10` section 4 |
| Can a published hole in Node, FFmpeg or Chromium be reached through Creelbox? | `04-C11` `10-C1` `10-C3` | Not needed: M-164 (MOD-001) and M-167 (DEBT-004) update all three |

### 9.12 Rules for Phase 4 and Phase 6

- Every repair lands with a test that fails without it (report `08`, section 1.4).
- The limits for automatic counting checks in section 9.3 of report `03` belong to the repairs they protect.
- A check with a bad result changes confidence or priority here first; then the order is reviewed.
- When an entry is closed, note the commit beside its `M` number. Numbers are never reused.
