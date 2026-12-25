# Creelbox Engineering Audit 09: CI/CD, Build and Release Engineering

| | |
| --- | --- |
| Task | AUD-009 (Phase 1, Wave 5, Part 2) |
| Commit | `39e722d1`, branch `main` |
| Date | 2026-12-24 |
| Method | Read-only: reading workflows, scripts and documents; small scripts that count and compare; the local Git history. No build, test, release, push or network access |
| Earlier reports | `00` to `08`; their findings are referenced, not repeated |

**Evidence classes.** `VERIFIED`: read in the code. `VERIFIED (measured)`: counted by a script. `LIKELY` and `POSSIBLE`: a conclusion, not seen. `NOT VERIFIED`: needs GitHub, a run or a person. `NOT APPLICABLE`: does not exist here.

**Important limit.** This audit did not look at GitHub itself. Settings, stored secrets, results of runs and the existence of other repositories are `NOT VERIFIED`, even where a document describes them. Statements about remote branches come from the local copy, last updated on 2026-12-24.

**Severity.** `P0`: actively exploitable, or no release is possible. `P1`: a wrong release can reach users, a public channel is broken, or a bad release cannot be stopped in an orderly way. `P2`: a clear gap in security, reliability or recovery. `P3`: small, or tidiness.

## 1. Executive CI/CD & Release Summary & Severity Breakdown

### 1.1 Result in short

The pipeline is well above average for a project of this size. All 121 outside actions are fixed to a commit. Rights are small by default. No workflow gives code from a fork access to a secret. A stable release waits for all required checks on exactly the commit that it will publish. The reasons for unusual choices stand next to the code.

The weak points lie at the joints, where one system hands over to another:

1. **Release and website.** Both write to the same branch. The website replaces it completely, so the Flatpak channel is gone after each website publish. In the local copy it is gone now (CICD-001).
2. **Release and Windows workflow.** They are joined by file names, not by commit or test result. After a repeated release, old Windows files can be published (CICD-002).
3. **Release and what comes after it.** Nothing says how to stop or withdraw a bad version, and the channel jobs cannot be repeated safely (CICD-003, CICD-006).
4. **Rules and enforcement.** The good state depends on care. No check looks at the workflow files as a whole (CICD-014).

**Before the next stable release** (14 notes for it already wait in `changelog.d/`): repair or remove the Flatpak channel; make sure that no draft for the tag exists, or that it is empty; write the one-page chapter for failed and bad releases; confirm on GitHub that the outside repositories, the token and the "immutable releases" setting are in place (section 9). SEC-002 and SEC-031 belong to the same list.

### 1.2 Severity breakdown

| Severity | Count | Findings |
| --- | --- | --- |
| `P0` Critical | 0 | – |
| `P1` High | 3 | CICD-001 to CICD-003 |
| `P2` Medium | 11 | CICD-004 to CICD-014 |
| `P3` Low | 13 | CICD-015 to CICD-027 |
| **Total** | **27** | |

### 1.3 Index of findings

| ID | Severity | Evidence | Area | Finding |
| --- | --- | --- | --- | --- |
| CICD-001 | `P1` | `VERIFIED`, `NOT VERIFIED` | Flatpak, website | Publishing the website removes the Flatpak repository that installed copies update from |
| CICD-002 | `P1` | `VERIFIED`, `NOT VERIFIED` | Release, Windows | Old Windows files can be published in a new release, and a failed Windows test then stops nothing |
| CICD-003 | `P1` | `VERIFIED` | All channels | Nothing describes how to withdraw a bad release, and the advice for a failed one contradicts itself |
| CICD-004 | `P2` | `VERIFIED` | Release, Android | Adding Android to an old release builds today's code under the old version number, without any check |
| CICD-005 | `P2` | `VERIFIED`, `NOT VERIFIED` | Release files | The promise that published files never change depends on a setting nobody checks, and two paths break it |
| CICD-006 | `P2` | `VERIFIED`, `NOT VERIFIED` | Scoop, Homebrew, Flatpak | The jobs for Scoop, Homebrew and Flatpak cannot be repeated safely and can put an old version back |
| CICD-007 | `P2` | `VERIFIED` | Flatpak signing | The Flatpak signing key is used inside a container that others can change at any time |
| CICD-008 | `P2` | `VERIFIED`, `LIKELY` | Flatpak build | The Flatpak is built for the first time on release day and can stop the release for all systems |
| CICD-009 | `P2` | `VERIFIED`, `NOT VERIFIED` | Secrets | One broad personal token writes to two outside repositories (formal resolution of R-11) |
| CICD-010 | `P2` | `VERIFIED (measured)` | All workflows | 39 of 53 jobs have no time limit, including the Windows installer test and most of the release |
| CICD-011 | `P2` | `VERIFIED` | Release builds | Release builds run outside code while a token with write access to the repository is present |
| CICD-012 | `P2` | `VERIFIED`, `NOT VERIFIED` | Packages | The check for known security holes counts Electron as a tool, runs only when two files change, and blocks nothing |
| CICD-013 | `P2` | `VERIFIED` | YouTube job | The version name of an outside project is run as a command in a job with write access |
| CICD-014 | `P2` | `VERIFIED` | Workflow files | No check looks at the workflow files as a whole, and one of the few tests checks an empty list |
| CICD-015 | `P3` | `VERIFIED (measured)` | Release | Two release runs can work on the same release at the same time |
| CICD-016 | `P3` | `VERIFIED (measured)`, `POSSIBLE` | Tool versions | The published apps are built with whatever Node the machine brings along |
| CICD-017 | `P3` | `VERIFIED`, `LIKELY` | Scheduled jobs | Scheduled jobs can fail for months without anyone noticing |
| CICD-018 | `P3` | `VERIFIED` | Dependabot | Dependabot does not see several things that the project ships or builds with |
| CICD-019 | `P3` | `VERIFIED`, `NOT VERIFIED` | Release script | The release script trusts one kind of branch protection, and a test version pushes commits directly to `main` |
| CICD-020 | `P3` | `VERIFIED` | Android version | On Android, a test version and the final version have the same internal number |
| CICD-021 | `P3` | `VERIFIED (measured)` | Actions | Most fixed action versions do not say which version they are |
| CICD-022 | `P3` | `VERIFIED`, `NOT VERIFIED` | Workers | The two Cloudflare Workers are never built in CI and are deployed by hand with any tool version |
| CICD-023 | `P3` | `VERIFIED (measured)`, `NOT VERIFIED` | Speed | The workflows that run most often download everything again each time |
| CICD-024 | `P3` | `VERIFIED` | Git hooks | The guard against undoing merged work exists only on the computer of each developer |
| CICD-025 | `P3` | `VERIFIED` | Documents | The documents describe a release with WinGet, npm and four workflows that do not exist |
| CICD-026 | `P3` | `VERIFIED` | Release files | Checksums are made from files that were downloaded again, and there is no parts list for a release |
| CICD-027 | `P3` | `VERIFIED` | Build scripts | Two leftovers in the build scripts invite mistakes |

### 1.4 Suggested order of repair

| Step | Findings | Why together |
| --- | --- | --- |
| 1. Before the next tag | CICD-001, CICD-003, CICD-004, CICD-005 (a) | Small changes and settings; they prevent damage that cannot be undone |
| 2. One test for all workflows | CICD-014, then CICD-007, 010, 011, 013, 015, 021 | The test lists the places, and each repair turns one rule green |
| 3. One release graph | CICD-002, CICD-006, CICD-008, CICD-026 | All change how `release.yml` is put together |
| 4. Tokens | CICD-009 with SEC-031 | One visit to the settings |
| 5. Regular checks | CICD-012, CICD-017, CICD-018 | They share the "open one issue" part |
| 6. The rest | CICD-016, CICD-019, CICD-020, CICD-022 to CICD-025, CICD-027 | Independent of each other. CICD-020 must be done before the first public Android version |

## 2. Prior-Audit CI/CD Cross-Reference (SEC / ARCH / PERF / MOD / PLAT / TEST)

These points are already on file. They keep their numbers; the last column says what this audit adds.

| Earlier finding | Title there | Relation to CI/CD | Added here |
| --- | --- | --- | --- |
| SEC-001 | The Linux AppImage and tar.gz builds run without Chromium's OS sandbox | Set by the packaging script `afterPack.mjs` | Nothing |
| SEC-002 | The signed runtime index cannot work for this fork, and the app silently uses an unsigned path for yt-dlp (R-01) | No workflow in this repository creates, signs or publishes the index | The daily catalogue job most likely fails for this reason (CICD-017); see 6.6 |
| SEC-003 | Desktop updates carry no publisher signature (R-09) | No signing step in `release.yml` or `installer-smoke.yml` | Makes CICD-002, 005 and 011 more serious, because the source of a file is the only protection |
| SEC-013 | Electron fuses leave Node mode, inspector arguments and file privileges on | Packaging settings | Nothing |
| SEC-024 | Android shares more folders than it needs, and local release builds use the debug key (R-03) | `build.gradle`. The release workflow stops when the key is missing, so only local builds are affected | Confirmed at `release.yml` line 262 |
| SEC-030 | Android's downloaded code and build inputs rely on version numbers or same-server hashes | Gradle and Python parts of the Android build | Same theme for the Flatpak image (CICD-007) |
| SEC-031 | The release workflow keeps signing secrets without an approval step | `release.yml` | The manual start also builds the wrong source (CICD-004). The Flatpak key belongs into the same protected environment (CICD-007) |
| SEC-032 | Hardening points in the unreleased control API | No check stops a package with unreleased functions switched on | No workflow that publishes sets the switch; see 5.6 |
| ARCH-013 | Quality gates stop at the edge of `src/` (R-13) | Gaps in what `check` and `android-ci.yml` cover | Dependabot gaps beyond Android (CICD-018) |
| PERF-001 to PERF-032 | (all) | `NOT APPLICABLE`: none concerns the pipeline | No speed or memory check runs in CI; see TEST findings |
| MOD-001 | Electron and Node pins are behind published security releases | Nothing reports this | Cause: CICD-012 and CICD-018 |
| MOD-004 | yt-dlp versions are pinned by hand in four places (R-08) | Updates by hand | Nothing |
| MOD-008 | Overrides silently cancel two dependency updates (R-15) | `check:pins` | Nothing |
| MOD-010 | Profile copy needs administrator rights on Windows | Local tool | Nothing |
| MOD-011 | The test-only check is a broken copy of a Knip feature | A step of the gate | Nothing |
| MOD-015 | Unused Tailwind and template build steps on Android | Android build | Nothing |
| PLAT-013 | No automatic check ever starts the Android app, and the release version is first built on release day | `android-ci.yml`, `release.yml` | The same pattern for Flatpak (CICD-008) |
| PLAT-014 | `check:filename-parity` can never pass on Windows, so neither can `bun run check` | The local gate is weaker on Windows | See 7.2 |
| PLAT-029 | A release can be published without the files that macOS and AppImage updates need | `release.yml` line 603 | `latest.yml` for Windows is not part of the wait either (CICD-002) |
| PLAT-030 | Small desktop differences, collected | Last row: the Flatpak cache is never reused | A second, independent reason (CICD-008) |
| PLAT-038 | No unit test ever runs on macOS | `ci.yml` | Nothing |
| PLAT-039 | Ten unit tests need the right to create symbolic links, which a standard Windows account does not have | Local gate on Windows | See 7.2 |
| PLAT-040 | In a normal Windows shell, `check:shell` fails and other scripts start the wrong `bash` | Local gate on Windows | `check:shell` covers one file only (CICD-014) |
| TEST-001 | Failing Android tests stop neither a merge nor a release | `android-ci.yml` is not a required check | The manual Android path skips the desktop checks too (CICD-004) |
| TEST-002 | Real downloads are tested end to end on Linux only | `e2e-fixtures.yml` | Nothing |
| TEST-014, TEST-015 | The start check still forgives two errors that were allowed only until the first release; The start check reads the log before the interesting lines are written | Used by `startup-gate` in the release | Nothing |
| TEST-018 | The tests use any yt-dlp they find, not the version the app installs | `e2e-fixtures.yml` | Nothing |
| TEST-019 | On Windows, CI leaves out the package tests and the logic of finding tools | `ci.yml` | Nothing |
| TEST-024 | Nobody can see which code the tests run | `ci.yml` | Nothing |
| TEST-033 | Nothing notices when YouTube changes | Scheduled jobs | Scheduled jobs that fail in silence (CICD-017) |
| TEST-037 | Test versions are published without asking for the end-to-end result | `scripts/release.sh`, path for test versions | The same path pushes unreviewed commits (CICD-019) |
| TEST-038 | Some tests and documents promise more than they check | Texts | One more test that cannot fail (CICD-014) |
| R-11 (report 00) | One broad, misnamed release token | `WINGET_TOKEN` | **Closed** by CICD-009 |
| D-01 to D-05, D-11 (report 00) | Documents that do not match the code | Release and CI documents | **Closed** by CICD-025 and section 7.4 |

## 3. Complete 18-Workflow & Composite-Action Audit Matrix

### 3.1 How to read the tables

- **Time limits:** jobs with `timeout-minutes` / jobs with their own machine.
- **Fixed versions:** every outside action in every workflow is fixed to a 40-digit commit; the numbers show uses, and how many carry a version comment.
- **Group:** "PR cancels" means that a pull request stops its older runs, while each commit on `main` always finishes.
- **Fork safety:** what code from a fork can reach. No workflow uses `pull_request_target`.

### 3.2 Triggers, rights and limits

| # | Workflow | Triggers | Rights | Time limits | Group |
| --- | --- | --- | --- | --- | --- |
| 1 | `android-ci.yml` | Push to `main` and pull requests with path filter; by hand | Read | 2 / 2 (15, 35 min) | PR cancels |
| 2 | `ci.yml` | Push to `main`; pull requests | Read | 0 / 4 | PR cancels |
| 3 | `deps-vuln-gate.yml` | Pull requests that change `package.json` or `bun.lock` | Read | 0 / 1 | None |
| 4 | `dev-smoke.yml` | Push to `main`; pull requests; by hand | Read | 2 / 4 (45, 90 min) | PR cancels |
| 5 | `e2e-cold-start.yml` | Push to `main`; pull requests; by hand | Read | 1 / 3 (45 min) | PR cancels |
| 6 | `e2e-fixtures.yml` | Push to `main`; pull requests; by hand; called by 7 | Read | 2 / 4 (30, 30 min) | PR cancels |
| 7 | `e2e-fixtures-nightly.yml` | Daily 02:17 UTC; by hand | None at the top; `notify`: issues write | 0 / 1 (the called jobs have their own) | Only `notify` |
| 8 | `ffmpeg-remux-matrix.yml` | Pull requests; push to `main`; Monday 04:23 UTC; by hand | Read | 2 / 5 (20, 20 min) | PR cancels |
| 9 | `installer-smoke.yml` | Pull requests; push to `main`; tags `v*`; Monday 07:00 UTC; by hand | Read; `publish-windows`: contents write | 0 / 7 | PR cancels |
| 10 | `issue-policy.yml` | Issues | Issues write | 0 / 1 | One per issue |
| 11 | `labeler.yml` | Pull requests from this repository only | `label`: issues and pull requests write | 0 / 1 | None |
| 12 | `main-health.yml` | End of six workflows on `main`; by hand | None at the top; `report`: issues write | 1 / 1 (10 min) | One, never cancelled |
| 13 | `pr-policy.yml` | Pull requests, also when edited | Read | 0 / 1 | PR cancels |
| 14 | `release.yml` | Tags `v*`; by hand with a tag name (Android only) | Read; seven jobs with contents write | 2 / 13 (45, 45 min) | None |
| 15 | `startup-nightly.yml` | Daily 03:00 UTC; by hand | Read; `notify`: issues write | 1 / 2 (45 min) | Only `notify` |
| 16 | `windows-ytdlp-probe-soak.yml` | By hand | Read | 1 / 1 (12 min) | None |
| 17 | `youtube-url-contract.yml` | Monday 06:30 UTC; by hand | `scan`: contents and pull requests write | 0 / 1 | One, never cancelled |
| 18 | `ytdlp-catalogue.yml` | Daily 14:00 UTC; by hand | `catalogue`: contents write | 0 / 1 | One, never cancelled |
| | **Sum** | | | **14 / 53** | |

### 3.3 Versions, stores, fork safety and findings

| # | Workflow | Actions (with comment) | Tools | Stores | Fork safety | Findings |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `android-ci.yml` | 10 (10) | Bun 1.4.2, Node from file, Java 21, Python 3.11 | None | Safe: read only, no secret | CICD-023; TEST-001, ARCH-013 |
| 2 | `ci.yml` | 9 (9) | Bun, Node from file | None | Safe | CICD-010, 014, 023 |
| 3 | `deps-vuln-gate.yml` | 2 (0) | Bun; Node of the machine | None | Safe | CICD-010, 012, 021 |
| 4 | `dev-smoke.yml` | 15 (0) | Bun, Node from file | Packages, FFmpeg | Safe | CICD-010, 021 |
| 5 | `e2e-cold-start.yml` | 6 (1) | Bun; Node of the machine | Packages | Safe | CICD-010, 016, 021 |
| 6 | `e2e-fixtures.yml` | 11 (0) | Bun; Node from file in one of two test jobs | Packages | Safe | CICD-010, 016, 021 |
| 7 | `e2e-fixtures-nightly.yml` | 0 | As 6 | As 6 | Not reachable | CICD-010, 017 |
| 8 | `ffmpeg-remux-matrix.yml` | 9 (1) | Bun; Node of the machine | None | Safe | CICD-010, 016, 021 |
| 9 | `installer-smoke.yml` | 13 (0) | Bun; Node of the machine | None | Safe: the publishing job runs on tags only | CICD-002, 005, 010, 016, 021, 023 |
| 10 | `issue-policy.yml` | 2 (2) | Bun; Node of the machine | None | Safe: text goes through `env:` | CICD-010 |
| 11 | `labeler.yml` | 1 (1) | None | None | Safe: forks are left out by a condition | CICD-010 |
| 12 | `main-health.yml` | 2 (0) | Bun; Node of the machine | None | Safe: uses `workflow_run`, but checks out and runs only code from `main` | CICD-017, 021 |
| 13 | `pr-policy.yml` | 3 (3) | Bun, Node from file | None | Safe: text goes through `env:` | CICD-010, 024 |
| 14 | `release.yml` | 26 (3) | Bun; Node from file in two of the four jobs that run project code; Java 21, Python 3.11 | Flatpak only | Not reachable: tags and manual start need write access | CICD-001 to 011, 015, 016, 020, 021, 026; PLAT-029, SEC-031 |
| 15 | `startup-nightly.yml` | 3 (0) | Bun; Node of the machine | None | Not reachable | CICD-010, 016, 017, 021, 025 |
| 16 | `windows-ytdlp-probe-soak.yml` | 1 (1) | None | None | Not reachable; inputs go through `env:` | None |
| 17 | `youtube-url-contract.yml` | 4 (1) | Bun, Node from file | None | Not reachable by forks; text from yt-dlp is run | CICD-010, 013, 017, 021 |
| 18 | `ytdlp-catalogue.yml` | 3 (0) | Bun, Node from file | None | Not reachable | CICD-010, 017, 021 |

### 3.4 Composite actions

| Action | Used by | Purpose | Result |
| --- | --- | --- | --- |
| `.github/actions/app-changes` | 4, 5, 6, 9 | Decides whether a suite can be skipped | Good. When the question cannot be answered, the suite runs. On `main` it skips only when the run of the previous commit passed. One outside action, fixed and with comment. It skips `flatpak/**`, which nobody else tests (CICD-008) |
| `.github/actions/suite-gate` | 4, 5, 6, 9 | Turns the results of a suite into one required check | Good. Reads the results through `env:`, accepts only `success` when the suite had to run, and fails when the filter itself did not run |

### 3.5 Answers to the direct questions of the task

| Question | Answer |
| --- | --- |
| Outside text in commands? | One real place, `youtube-url-contract.yml` (CICD-013). Titles, texts and branch names of pull requests and issues always go through `env:` |
| `pull_request_target`? | Not used |
| `workflow_run`? | One use, `main-health.yml`; safe |
| Actions not fixed to a commit? | None. One container image is not fixed (CICD-007) |
| Token kept in the Git settings? | In 7 of 40 checkouts, all in `release.yml` (CICD-011) |
| Rights too large? | `build` and `build-android` in the release (CICD-011). `issue-policy.yml` sets its write right for the whole workflow, which has one job, so nothing is lost |
| Stores that a pull request could poison for a release? | No. `release.yml` uses no shared package store |
| Jobs that are skipped and then count as passed? | Solved by `suite-gate`, and by the same logic in `ci.yml` and `ffmpeg-remux-matrix.yml` |

## 4. Detailed CI/CD, Build & Release Findings (CICD-001 through CICD-027, ordered by severity)

The ten fields follow the task. "Verification" names a test that can be written; no test was written or run in this audit. Four new test files are proposed several times:

- `tests/scripts/workflow-policy.test.ts`: rules for all workflow files (CICD-014).
- `tests/scripts/release-graph.test.ts`: the order and the dependencies of the release jobs.
- `tests/scripts/pages-publishers.test.ts`: who may write the branch `gh-pages`.
- `tests/scripts/workflow-docs.test.ts`: documents against files.

### CICD-001: Publishing the website removes the Flatpak repository that installed copies update from

1. **Finding / Pipeline or Release Defect.** Two separate publishers write to the branch `gh-pages`. The release adds a folder `flatpak/`. The website publisher replaces the whole branch with one new commit that has no history and no `flatpak/`. After each website publish the Flatpak install address and the update source are gone.
2. **Evidence.** `VERIFIED` in the local copy of the branch (last fetched on 2026-12-24); the live website is `NOT VERIFIED`.
   - `git ls-tree --name-only origin/gh-pages` lists `.nojekyll`, `assets`, `brand`, `icons`, `index.html`, `screenshots`. There is no `flatpak`.
   - The newest commit there is `2fdb3653` of 2026-12-18, "Publish the website". It has no parent. The local log of that branch shows two forced updates, and both earlier states also lack the folder.
   - `.github/workflows/release.yml:812` — `` # Updates only `flatpak/` on `gh-pages` so the website published from the ``
   - `scripts/install.sh:77` — `https://mfayize.github.io/creelbox/flatpak/${FLATPAK_ID}.flatpakref`
   - `dev-docs/flatpak-repo.md:48` — `` the private `creelbox-web` repo publishes the website to `/` (preserving `flatpak/`) ``
   - The publisher itself lies in the private repository `creelbox-web`. Its code was not available.
3. **Affected workflow / script / platform.** `release.yml`, job `publish-flatpak-repo`; the publish workflow of `creelbox-web`; all Linux users of the Flatpak.
4. **Failure scenario.** A stable release adds `flatpak/`. Some days later the website is published. From then on `scripts/install.sh --flatpak` fails, and `flatpak update` cannot read the repository any more. The reverse order can fail too: if both publish at the same moment, the push of the release job is refused, or its folder is overwritten by the forced push.
5. **Technical explanation.** The release job clones the branch, changes one folder and pushes normally. That respects the website. A forced push of a commit without a parent respects nothing. The document promises that `flatpak/` is kept, but nothing in this repository can enforce or check that.
6. **Impact.** The README offers Flatpak as an install route that does not work today, according to the local copy. Installed copies get no updates, including security updates, and see no clear reason.
7. **Severity.** **P1.** A public channel is broken.
8. **Recommended fix.** Give the Flatpak repository its own home, for example a separate repository with its own Pages site, and change the address before more people install it. If it stays here: the website publisher must fetch the branch, replace only its own files and push without force. In both cases add a check after publishing (below).
9. **Alternatives considered and risks.** Publishing both parts from one Pages workflow works too, but then the website build must be reachable from this public repository. Moving the address later is harder, because every installed copy stores it.
10. **Objective verification.** New `tests/scripts/pages-publishers.test.ts`: only one job in `.github/workflows/*.yml` may push `gh-pages`, and it must not use `--force`. New last step in `publish-flatpak-repo`, and a daily job, that request the file `summary` of the repository and the `.flatpakref` and fail when either is missing. By hand: publish the website once and run `git ls-tree origin/gh-pages flatpak` afterwards.

### CICD-002: Old Windows files can be published in a new release, and a failed Windows test then stops nothing

1. **Finding / Pipeline or Release Defect.** The release and the Windows workflow are joined only by two file names. The release waits until files with these names exist. It does not ask which commit they come from, or whether the Windows tests of this run passed.
2. **Evidence.** `VERIFIED` in the code. That it has happened is `NOT VERIFIED`.
   - `.github/workflows/release.yml:511` — `if echo "$assets" | grep -Fxq "Creelbox-win-x64-Setup.exe" \`
   - `.github/workflows/release.yml:179` — `gh release view "$GITHUB_REF_NAME" --repo "$GITHUB_REPOSITORY" >/dev/null 2>&1 \` An existing draft is reused with all its files.
   - `.github/workflows/installer-smoke.yml:11` — `Smoke gates publish: a failed cold-state`
   - `.github/workflows/installer-smoke.yml:371` — `if: startsWith(github.ref, 'refs/tags/v')` There is no check of the version or of `main` in this workflow.
   - `.github/workflows/installer-smoke.yml:393` — `--clobber overwrites if a stale build`
   - `scripts/release.sh:113` — `Bump package.json version or delete the tag.`
   - Three commits named `release: 1.0.0` exist from 2026-12-15, so repeating a release for the same version is a real case here.
3. **Affected workflow / script / platform.** `release.yml` (`prepare-release`, `publish-release`), `installer-smoke.yml` (`publish-windows`); Windows users, Scoop.
4. **Failure scenario.** A release run fails late, for example in the Flatpak part. The draft already holds the Windows files of this commit. The maintainer fixes the code, deletes the tag and sets it again. The second run finds the old draft. If the new Windows test fails, nothing new is uploaded, but the two names are there. The release is published with the old Windows app under the new source code. If the new Windows build is merely slower, the old files enter `SHA256SUMS`, and the new files replace them after publication (or are refused, if published releases are locked; see CICD-005).
5. **Technical explanation.** GitHub offers no `needs:` across workflows. The authors replaced it with a wait for names. That is safe only as long as each draft starts empty, and nothing empties it. `latest.yml`, the file from which installed apps learn about the update, is not part of the wait either.
6. **Impact.** Windows users get code that belongs to a different commit. In the second variant the checksums do not match: Scoop refuses the install, and the automatic update stops when `latest.yml` and the installer differ.
7. **Severity.** **P1.** It can ship a wrong build, although only after a repeated release.
8. **Recommended fix.** Best: turn the Windows build into a reusable workflow (`workflow_call`), call it from `release.yml` and list it in the `needs:` of `publish-release`. Then the result and the commit are known, and `publish-windows` is not needed any more. Quick version: `prepare-release` deletes all files of an existing draft; `publish-windows` uploads a small file with `${{ github.sha }}` and the run number; `publish-release` waits for this file and compares it.
9. **Alternatives considered and risks.** Asking the API for the result of the Windows run on the same commit is a smaller change, but it keeps two pipelines. Deleting the draft before each run also works, but must never touch a published release: check `isDraft` first.
10. **Objective verification.** Extend `tests/unit/release-asset-names.test.ts` or add `tests/scripts/release-graph.test.ts`: `publish-release` must depend on a job that calls the Windows workflow (or must compare the commit), and only one workflow may start on `v*` tags. Rehearsal with a beta tag in a test copy of the repository: put a wrong file under the Windows name into the draft and expect the release to fail.

### CICD-003: Nothing describes how to withdraw a bad release, and the advice for a failed one contradicts itself

1. **Finding / Pipeline or Release Defect.** The project knows only the way forward. No document or script says what to do when a published version is broken, and three places give different advice for a version that has a tag but was never published.
2. **Evidence.** `VERIFIED`. A search for "rollback", "roll back", "yank", "withdraw" and "revoke" in `dev-docs/`, `AGENTS.md` and `CONTRIBUTING.md` finds no such instruction.
   - `dev-docs/release-runbook.md:103` — `Keep the version. Bumping to the next one instead would leave this version's notes out of every GitHub release`
   - `dev-docs/release-runbook.md:114` — `for a tagged version it stops and keeps the fragments.`
   - `scripts/release.sh:117` — `already on remote. Bump package.json version.`
   - `src/main/ipc/registerUpdaterHandlers.ts:70` — `autoUpdater.allowDowngrade = false`
   - `dev-docs/flatpak-repo.md:46` — `The repo is rebuilt from scratch each release and holds only the latest commit.`
3. **Affected workflow / script / platform.** All release channels.
4. **Failure scenario.** A stable version loses users' queues. Installed desktop apps ask for updates every six hours, and Android asks too. The maintainer must find out under pressure how to stop five channels, in which order, and which steps cannot be undone.
5. **Technical explanation.** Each channel behaves differently; section 5.4 lists them. An installed app never goes back to a lower version, so removing the release only protects people who have not updated. All others need a new, higher version, and that needs the complete release path: translations, notes, all checks, all platforms.
6. **Impact.** A bad release reaches more people for longer than necessary. Improvised steps, above all reusing a tag, lead directly to CICD-002 and CICD-005.
7. **Severity.** **P1.** The effort is small, and the next release is close.
8. **Recommended fix.** Add a chapter "When a release goes wrong" to `dev-docs/release-runbook.md` with three cases. (a) Tagged, not published, no code change needed: re-run the failed jobs. (b) Tagged, not published, code change needed: one single rule, best "take the next number; a number is never used twice", and let `changelog.ts` move the notes. (c) Published and bad: mark the release as pre-release so that "latest" points to the previous one, return the Scoop and Homebrew files to the previous commit, keep Flatpak as it is or publish a higher version, then release a fix. Correct the texts in `release.sh` to match.
9. **Alternatives considered and risks.** A workflow "withdraw release" with a version as input would be faster and testable, but needs the tokens of all channels. Begin with the text. Whether "latest" returns to the older version immediately must be tried once.
10. **Objective verification.** `tests/scripts/release-script.test.ts`: the messages for an existing tag name the chapter and never advise deleting a tag. New `tests/scripts/release-runbook.test.ts`: the chapter exists and names every channel for which `release.yml` has a `publish-*` job. By hand: one rehearsal with a beta version in a test copy.

### CICD-004: Adding Android to an old release builds today's code under the old version number, without any check

1. **Finding / Pipeline or Release Defect.** The manual start of the release workflow is meant to add Android files to an existing release. It builds the branch from which it was started, not the tag that was typed in. It then signs the result with the release key and uploads it to the public release. All checks are skipped.
2. **Evidence.** `VERIFIED` in the code; no such run was seen.
   - `.github/workflows/release.yml:6` — `# Android-only backfill: builds the APKs from the dispatched ref and attaches`
   - `.github/workflows/release.yml:12` — `Existing release tag to attach Android APKs to (e.g. v1.0.0); must match package.json version`
   - `.github/workflows/release.yml:197` — `- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` The step has no `ref:`.
   - `.github/workflows/release.yml:189` — `github.event_name == 'workflow_dispatch' || needs.prepare-release.result == 'success'`
   - The tag `v1.0.0` contains no folder `apps/android/`. `main` is 30 commits ahead of it, and its `package.json` still says 1.0.0. So the documented example is possible only with code that was never released.
   - SEC-031 already notes the missing comparison with `main`. This finding is about the wrong source, which that comparison would not catch.
3. **Affected workflow / script / platform.** `release.yml`, job `build-android`; Android.
4. **Failure scenario.** A maintainer starts the workflow for `v1.0.0` from `main`. The check compares only the two version numbers and passes. The release page then offers a signed "1.0.0" app built from unreleased code that no test in this run has seen.
5. **Technical explanation.** `quality-gate` and `startup-gate` depend on `verify-version`, which is skipped on a manual start. `build-android` is allowed to run all the same. Android tests are not part of the release anyway (TEST-001).
6. **Impact.** Nobody can say which code an installed app contains. The source code offered with the release does not match the program, which also matters for a GPL project.
7. **Severity.** **P2.** It needs a manual step.
8. **Recommended fix.** Remove the manual start: `v1.0.1` will contain Android in the regular way. If it must stay, check out `ref: refs/tags/${{ inputs.tag }}`, stop when `apps/android` is missing there, require success of the Android tests on that commit, and refuse published releases (CICD-005).
9. **Alternatives considered and risks.** Comparing only the commit of the tag with the current one is the smallest repair. Removing the feature loses nothing, because the only release without Android cannot be served correctly.
10. **Objective verification.** `tests/scripts/release-graph.test.ts`: every job of `release.yml` that can run on `workflow_dispatch` and holds a signing secret must check out the tag from the input; or the workflow has no `workflow_dispatch`.

### CICD-005: The promise that published files never change depends on a setting nobody checks, and two paths break it

1. **Finding / Pipeline or Release Defect.** The documents say that GitHub locks each published release ("immutable releases"). Signing of build origin was left out for this reason. Nothing checks that the setting is on. Two parts of the pipeline replace files of a published release, which is impossible if the setting is on and harmful if it is off.
2. **Evidence.** `VERIFIED` in the code; the setting itself is `NOT VERIFIED`.
   - `dev-docs/release-pipeline.md:23` — `Creelbox uses GitHub immutable releases for release asset integrity`
   - `tests/unit/release-asset-names.test.ts:228` — `relies on immutable release attestations instead of workflow provenance attestations`
   - `.github/workflows/release.yml:315` — `gh release upload "$RELEASE_TAG" --repo "$GITHUB_REPOSITORY" --clobber SHA256SUMS` This step runs only for a release that already exists.
   - `.github/workflows/installer-smoke.yml:403` — `--clobber \` The job does not ask whether the release is still a draft.
   - The publishing library behaves differently again: when the release is already public, it writes "GitHub release not created" and "skipped publishing" and ends without an error (`electron-publish` 26.15.3, `gitHubPublisher.js`, lines 81 and 129).
3. **Affected workflow / script / platform.** `release.yml` (`build-android`, `build`), `installer-smoke.yml` (`publish-windows`); all users of direct downloads.
4. **Failure scenario.** Setting off: someone re-runs the Windows workflow of an old tag. New files with other hashes replace the published ones. `SHA256SUMS`, Scoop and `latest.yml` no longer fit. Setting on: the Android path of CICD-004 fails at the upload, after the whole build and with the signing key already in use. Either way, a re-run of `build` for a public release looks green and has uploaded nothing.
5. **Technical explanation.** The setting is per repository and applies only to releases published after it was switched on. A test in this repository checks that no other proof of origin is created, but not that the promised one exists.
6. **Impact.** If the setting is off, no release has a proof of origin, and published files can change silently.
7. **Severity.** **P2.**
8. **Recommended fix.** (a) Check the setting now and note the date. (b) After publishing, let the release job read the release from the API and fail when it is not marked as immutable. (c) Before every upload, stop when the release is no longer a draft. Put this into one small script that both workflows use.
9. **Alternatives considered and risks.** `actions/attest-build-provenance` in addition would prove which workflow built a file, also when the setting is off. It costs one permission per job. The project decided against it on purpose; that decision is fine only with (a) and (b).
10. **Objective verification.** `tests/scripts/workflow-policy.test.ts`: each `gh release upload` in `.github/workflows/*.yml` is preceded in the same job by the draft check, and `publish-release` contains the check for `immutable`. By hand: `gh release view v1.0.0 --json isImmutable`.

### CICD-006: The jobs for Scoop, Homebrew and Flatpak cannot be repeated safely and can put an old version back

1. **Finding / Pipeline or Release Defect.** The three jobs run after the release is public. A second run for the same version fails, and a late run for an older version overwrites a newer one.
2. **Evidence.** `VERIFIED` in the code. Whether the Scoop and Homebrew repositories exist is `NOT VERIFIED`.
   - `.github/workflows/release.yml:904` — `git commit -m "creelbox: bump to ${GITHUB_REF_NAME#v}"` With nothing to commit, `git commit` ends with an error.
   - `.github/workflows/release.yml:999` — `git commit -m "creelbox: bump to ${GITHUB_REF_NAME#v}"`
   - `.github/workflows/release.yml:844` — `git commit -q -m "flatpak: publish repo for ${GITHUB_REF_NAME}"`
   - `.github/workflows/release.yml:830` — `if git clone --depth 1 --branch gh-pages "$REMOTE" pages-repo 2>/dev/null; then` Any error, also a short network fault, counts as "the branch does not exist".
   - No step compares the version with the one already in the target.
   - `FORK_SETUP.md:34` — `But its publish jobs want a Flatpak GPG key, a Scoop bucket and a Homebrew tap this project has none of.`
3. **Affected workflow / script / platform.** `release.yml`: `publish-scoop`, `publish-homebrew`, `publish-flatpak-repo`.
4. **Failure scenario.** (a) `publish-homebrew` fails for 1.0.1 because the token has expired. It is repaired after 1.0.2 is out, and "re-run failed jobs" on the older run writes 1.0.1 into the tap. GitHub allows this for 30 days. (b) The repositories do not exist yet: the release is public, two jobs are red, and the README offers commands that do not work.
5. **Technical explanation.** Each job takes its version from its own tag. The jobs do not look at the state of the target. The Flatpak job is protected by luck in one case: after a failed clone it creates a new branch, and GitHub refuses the push.
6. **Impact.** Users of package managers go back to an older version, or stay on it unnoticed. The overall run is red after success, so people learn to ignore it.
7. **Severity.** **P2.**
8. **Recommended fix.** One small script `scripts/publish-channel.ts` for all three: read the version in the target; stop with success when it is equal; stop with a message when it is higher. Test the targets early: a job at the start of the release that reads both repositories with the token, so a missing repository or an expired token stops the release before anything is public.
9. **Alternatives considered and risks.** `git commit --allow-empty` hides only the first case. A version comparison in shell is error-prone for test versions; a comparison in TypeScript already exists in the Android updater.
10. **Objective verification.** Unit tests for the script with a target that is equal, older, newer and missing. `tests/scripts/release-graph.test.ts`: `prepare-release` depends on the early check of the targets.

### CICD-007: The Flatpak signing key is used inside a container that others can change at any time

1. **Finding / Pipeline or Release Defect.** The job that signs the Flatpak runs in an external container image. The image is named by a changeable tag, not by its fingerprint, and runs with full rights on the machine.
2. **Evidence.** `VERIFIED`.
   - `.github/workflows/release.yml:691` — `image: ghcr.io/flathub-infra/flatpak-github-actions:freedesktop-24.08`
   - `.github/workflows/release.yml:692` — `options: --privileged`
   - `.github/workflows/release.yml:737` — `FLATPAK_GPG_PRIVATE_KEY: ${{ secrets.FLATPAK_GPG_PRIVATE_KEY }}`
   - `dev-docs/flatpak-repo.md:54` — `Every installed copy trusts the key it was installed with and rejects updates signed by any other`
   - All 121 external actions are fixed to a commit; this image is the only one of the building blocks named in the workflows that is not (system packages from `apt-get` aside). Its name says 24.08, while the app is built for the runtime 25.08.
3. **Affected workflow / script / platform.** `release.yml`, job `build-flatpak`; Linux.
4. **Attack scenario.** Someone gains access to the registry of the image, or the maintainers publish a faulty version under the same tag. The next release loads it. It can read the key, which has no passphrase, or change the app before it is signed.
5. **Technical explanation.** GitHub starts the job in the image that the tag names at that moment. `--privileged` is needed by `flatpak-builder` for its own sandbox. The key comes into the same job as the build, although signing is a separate step.
6. **Impact.** A stolen key lets an attacker sign updates for every installed Flatpak. The key cannot be replaced without every user installing again.
7. **Severity.** **P2.** It needs an attack on a third party, but the damage cannot be repaired.
8. **Recommended fix.** Fix the image with `@sha256:…`. Split the job: build without the key, hand the unsigned repository over as an artifact, then sign in a second job on a normal runner with Flatpak from the package manager. Put the second job into a protected environment, together with the Android key (SEC-031).
9. **Alternatives considered and risks.** Only fixing the image is one line and removes most of the risk. A fixed image gets no updates, and the Dependabot settings here do not cover it, so it needs a fixed date for review (CICD-018).
10. **Objective verification.** `tests/scripts/workflow-policy.test.ts`: every `container` image and every `docker://` address contains `@sha256:`; no job with `container:` uses a secret other than `GITHUB_TOKEN`.

### CICD-008: The Flatpak is built for the first time on release day and can stop the release for all systems

1. **Finding / Pipeline or Release Defect.** No workflow builds the Flatpak before a tag is set. Its result is required for publishing, so a fault in this one package keeps the release from Windows, macOS and Android too. The stored build results that should make it faster can never be used.
2. **Evidence.** `VERIFIED` in the code; the cache effect is `LIKELY`, from the documented rules of GitHub.
   - `release.yml` is the only workflow that contains the word `flatpak`. `.github/actions/app-changes/action.yml:80` — `- '!flatpak/**'` also removes these files from the reasons to run a test.
   - `.github/workflows/release.yml:431` — `needs: [build, build-android, upload-flatpak, startup-gate]`
   - `.github/workflows/release.yml:728` — `# Stable across release tags. Previously keyed on github.sha which`
   - PLAT-030 notes that the key of the cache includes the new archive. There is a second reason: GitHub gives a run only caches from its own branch or tag and from the main branch. Nothing fills this cache on `main`, so a new tag always starts empty, even with a corrected key.
   - The former check exists only in the documents: `dev-docs/ci-cd-strategy.md:20` — `Flatpak build validation`
3. **Affected workflow / script / platform.** `release.yml`; `flatpak/**`; `scripts/flatpak/**`; `scripts/render-flatpak-manifest.py`.
4. **Failure scenario.** Someone changes the Flatpak permissions or the Electron version. Weeks later the tag is set, and the Flatpak build fails near the end of the run. The draft is stuck, the tag is used up, and the maintainer is in the situation of CICD-003.
5. **Technical explanation.** `publish-release` needs the Flatpak because its hash is part of `SHA256SUMS`. That is a sound reason, but it makes the least tested package the one that decides.
6. **Impact.** Releases fail late and for reasons that were visible weeks before. PLAT-013 describes the same pattern for Android.
7. **Severity.** **P2.**
8. **Recommended fix.** A workflow "Flatpak" that runs weekly, and on pull requests that touch `flatpak/**`, `scripts/flatpak/**`, `scripts/render-flatpak-manifest.py` or `electron-builder.json5`. It uses `dist:linux:dir`, the same image and a throw-away key. The weekly run on `main` also fills the cache that tags may read.
9. **Alternatives considered and risks.** Publishing without the Flatpak when it fails would unblock the others, but users of the Flatpak would then be left behind without notice, and immutable releases would not allow it to be added.
10. **Objective verification.** `tests/scripts/workflow-policy.test.ts`: each script or manifest that `release.yml` uses for a package is also used by a workflow with a `schedule` or `pull_request` trigger. The second weekly run shows a cache hit in its log.

### CICD-009: One broad personal token writes to two outside repositories (formal resolution of R-11)

1. **Finding / Pipeline or Release Defect.** `WINGET_TOKEN` is a personal token of the old, broad kind with the rights `public_repo` and `workflow`. It updates Scoop and Homebrew. WinGet, which gave it its name, is not used at all.
2. **Evidence.** `VERIFIED` in code and documents. The real type, rights and expiry of the stored token are `NOT VERIFIED`.
   - `dev-docs/release-pipeline.md:31` — `` classic PAT, `public_repo` + `workflow` ``
   - `.github/workflows/release.yml:858` — `token: ${{ secrets.WINGET_TOKEN }}`
   - `.github/workflows/release.yml:917` — `token: ${{ secrets.WINGET_TOKEN }}`
   - `.github/workflows/release.yml:862` — `GH_TOKEN: ${{ secrets.WINGET_TOKEN }}` and the same at line 921. Here it only downloads the public file `SHA256SUMS`, which the built-in token can do.
   - `dev-docs/release-pipeline.md:25` — `This fork does not publish to winget`
   - Neither checkout sets `persist-credentials: false`, so the token stays in the git settings while a script that builds the package file runs.
3. **Affected workflow / script / platform.** `release.yml`: `publish-scoop`, `publish-homebrew`.
4. **Attack scenario.** Changed code in one of these two jobs, or a log that prints the token by mistake, gives write access to every public repository of the owner, including the workflows in this one. The author of a pull request from a fork cannot reach the token; see section 6.2.
5. **Technical explanation.** A classic token cannot be limited to one repository. GitHub's newer tokens and its deploy keys can.
6. **Impact.** The reach is far larger than the task, which is one file in each of two repositories. The name misleads whoever has to replace it.
7. **Severity.** **P2.** This confirms R-11 and closes it as an open question: the risk is real, the token cannot be reached from outside, and the repair is known.
8. **Recommended fix.** Two secrets, `SCOOP_BUCKET_TOKEN` and `HOMEBREW_TAP_TOKEN`. Each is a fine-grained token for one repository with "Contents: write" only, with an end date and a reminder. Use the built-in token for the download. Revoke the old token. Correct the table in `release-pipeline.md` and the comment at `.github/CODEOWNERS:9`.
9. **Alternatives considered and risks.** Deploy keys never expire and belong to one repository, but use SSH. A small GitHub App gives tokens that last one hour and is the cleanest solution, with more setup. Fine-grained tokens expire after at most one year; without the early check of CICD-006 this shows only after publishing.
10. **Objective verification.** `tests/scripts/workflow-policy.test.ts`: a fixed list says which secret may appear in which job; no secret appears in more than one outside target; the name `WINGET_TOKEN` appears nowhere. By hand: the new token is refused when it writes to a third repository.

### CICD-010: 39 of 53 jobs have no time limit, including the Windows installer test and most of the release

1. **Finding / Pipeline or Release Defect.** Without a limit, a job that hangs runs for six hours before GitHub stops it.
2. **Evidence.** `VERIFIED (measured)`: all 18 workflows were read by a script. Of 53 jobs with their own machine, 14 set `timeout-minutes`.
   - Without a limit in `release.yml`: `verify-version`, `quality-gate`, `prepare-release`, `build`, `publish-release`, `fetch-flatpak-source`, `build-flatpak`, `upload-flatpak`, `publish-flatpak-repo`, `publish-scoop`, `publish-homebrew`. Only `startup-gate` and `build-android` have one.
   - Without a limit in `installer-smoke.yml`: all seven jobs. `.github/workflows/installer-smoke.yml:196` — `Start-Process -FilePath $appExe -Wait -PassThru` waits for the app without end.
   - Without a limit in `ci.yml`: all four jobs, among them the one that branch protection requires.
   - `.github/workflows/release.yml:507` — `for i in $(seq 1 90); do` The release waits 15 minutes for Windows, but nothing limits Windows to a matching time.
3. **Affected workflow / script / platform.** All workflows except `android-ci.yml`, `main-health.yml` and `windows-ytdlp-probe-soak.yml`.
4. **Failure scenario.** The installed app shows a message window on the test machine and does not end. The Windows job waits six hours. The release gives up after 15 minutes with "Timed out waiting for Windows artifacts", which points in the wrong direction.
5. **Technical explanation.** GitHub's default is 360 minutes per job. The limit is a single line, and the project already uses it where hangs were seen.
6. **Impact.** Blocked machines, late results, a release that fails for an unclear reason. Costs are small as long as the repository is public.
7. **Severity.** **P2.** The release path is affected.
8. **Recommended fix.** Set `timeout-minutes` everywhere: 5 for small jobs, 20 for tests, 45 for packaging, 25 for each step of the Windows test. Set the waiting time in `publish-release` longer than the longest Windows time, or remove the wait (CICD-002).
9. **Alternatives considered and risks.** Limits that are too short create false failures. Take three times the usual duration from the run history.
10. **Objective verification.** `tests/scripts/workflow-policy.test.ts`: every job with `runs-on` has a numeric `timeout-minutes` of at most 90. Run today, this rule names exactly the 39 jobs.

### CICD-011: Release builds run outside code while a token with write access to the repository is present

1. **Finding / Pipeline or Release Defect.** The job that builds macOS and Linux may write to the repository. It leaves its token in the git settings, then installs all packages and runs the whole build. The token would be needed only for the upload at the end.
2. **Evidence.** `VERIFIED`. No sign of misuse.
   - `.github/workflows/release.yml:327` — `contents: write`
   - `.github/workflows/release.yml:337` — `- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` It lacks `persist-credentials: false`, which 33 of 40 checkouts set.
   - `.github/workflows/release.yml:341` — `- run: bun install --frozen-lockfile`
   - `.github/workflows/release.yml:344` — `GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` This covers type check, bundling and packaging in one command (`package.json:68`).
   - The same workflow shows the better pattern: `.github/workflows/release.yml:652` — `downloads the tarball, so the write token never reaches build-flatpak's`
   - `build-android` also holds `contents: write` during its build, but not in the git settings.
3. **Affected workflow / script / platform.** `release.yml`: `build`, `build-android`; also `verify-version`, `quality-gate`, `publish-release` and `build-flatpak`, which keep a token that they do not need.
4. **Attack scenario.** One of the build packages is taken over and passes the waiting time of seven days. During the release build it reads the token. It can then push to unprotected branches, change any release and its files, or replace the Flatpak folder on `gh-pages`.
5. **Technical explanation.** The code that runs here can change the app itself in any case. But a write token reaches further: to older releases, other branches, and files of other platforms that were built separately.
6. **Impact.** One bad package turns from "this build is bad" into "the whole repository is bad".
7. **Severity.** **P2.**
8. **Recommended fix.** Build with `--publish never` and read-only rights, hand the files over as an artifact, and upload them in a short second job that runs no project code, as Flatpak and Windows already do. Set `persist-credentials: false` in all seven checkouts, with one exception for the two channel jobs that push.
9. **Alternatives considered and risks.** Only adding `persist-credentials: false` helps little, because `GH_TOKEN` stays. electron-builder also writes `latest-mac.yml` and `latest-linux.yml` when it does not publish, so the upload job can take them along; check this once.
10. **Objective verification.** `tests/scripts/workflow-policy.test.ts`: no job that runs `bun install` has `contents: write`, with a short list of reasoned exceptions; each checkout sets `persist-credentials: false` unless the job pushes. Today the first rule names four jobs, the second seven.

### CICD-012: The check for known security holes counts Electron as a tool, runs only when two files change, and blocks nothing

1. **Finding / Pipeline or Release Defect.** Three gaps in one check. (a) Electron, which contains the browser and is shipped to every desktop user, is treated as a building tool, so its holes are listed but never count. (b) New holes are published for packages that do not change; the check sees them only when someone happens to change the package list. (c) Its heading says that it blocks merging, which is not true.
2. **Evidence.** `VERIFIED` in the code; the settings on GitHub are `NOT VERIFIED`.
   - `package.json:219` — `"electron": "45.7.0"` stands under `devDependencies`. `scripts/depsVuln.ts:153` — `runAudit(['--prod'])` The blocking part looks at the other list only.
   - `scripts/depsVuln.ts:163` — `in build/test tooling only (not shipped, not blocking)` This text would also cover a hole in Electron, although Electron is shipped.
   - `.github/workflows/deps-vuln-gate.yml:9` — `pull_request:` This is the only trigger, limited to `package.json` and `bun.lock`.
   - `.github/workflows/deps-vuln-gate.yml:3` — `Blocks merge if`
   - The check is not among the six required ones (`dev-docs/ci-cd-strategy.md`, line "Required checks:"). It could not simply be added: a check with a `paths` filter never reports on other pull requests, and they would wait for ever.
   - `vite.config.ts:45` — `const QUALITY_GATES =` The list does not contain `deps:vuln`, so neither CI nor the release runs it.
   - `scripts/depsVuln.ts:12` — `Acceptances expire (and block again) so they cannot quietly become permanent.` After the date nothing runs that could block. The list is empty today.
   - `apps/android/bun.lock` is a separate package list and is never checked.
   - What works well: a failed query counts as a failure and never as "clean" (`scripts/depsVuln.ts:115`).
3. **Affected workflow / script / platform.** `deps-vuln-gate.yml`, `scripts/depsVuln.ts`, `scripts/dependencyAuditScope.ts`; all apps.
4. **Failure scenario.** A serious hole in the browser part of Electron is published. A pull request changes the package list, the check runs, names Electron under "not shipped" and is green. Or: a hole in another package becomes known, no pull request touches the list for weeks, and the release is built and ships it.
5. **Technical explanation.** The authors limited the trigger to avoid false alarms on unrelated changes. That is right for pull requests, but the other half, a regular look at `main`, was not added. Electron stands under `devDependencies` because electron-builder expects it there; the check draws the wrong conclusion from that place. MOD-001 shows the effect: Electron and Node were behind their security releases, and no check said so.
6. **Impact.** Known holes can ship unnoticed.
7. **Severity.** **P2.**
8. **Recommended fix.** Add a short list of shipped packages (`electron`) that count as shipped wherever they are listed. Add `schedule` (daily) and `workflow_dispatch`, and open or close one issue as `main-health.yml` does. Run `deps:vuln` in the `quality-gate` job of the release. Check `apps/android` too. Correct the comment. For blocking, use the pattern of the other suites: always start, decide inside, report through a gate job.
9. **Alternatives considered and risks.** Dependabot alerts give a similar result without code, if they are switched on (section 9). A new hole without a fix would block a release; the list of accepted cases with reason and end date exists for that.
10. **Objective verification.** `tests/scripts/deps-vuln-gate.test.ts`: a serious hole in `electron` that appears only in the full list blocks. `tests/scripts/deps-vuln-gate-workflow.test.ts`: the workflow has a `schedule`; `release.yml` runs `deps:vuln`; every `bun.lock` in the repository is covered.

### CICD-013: The version name of an outside project is run as a command in a job with write access

1. **Finding / Pipeline or Release Defect.** The weekly YouTube job reads the name of the newest yt-dlp release and writes it unprotected into two shell commands.
2. **Evidence.** `VERIFIED` in the code; practical use needs control over the yt-dlp project.
   - `.github/workflows/youtube-url-contract.yml:68` — `latest=$(gh api repos/yt-dlp/yt-dlp/releases/latest --jq .tag_name)`
   - `.github/workflows/youtube-url-contract.yml:83` — `run: bun run youtube:url-contract --version "${{ steps.release.outputs.latest }}"`
   - `.github/workflows/youtube-url-contract.yml:93` — `from yt-dlp ${{ steps.release.outputs.latest }} (was ${{ steps.release.outputs.recorded }})`
   - `.github/workflows/youtube-url-contract.yml:35` — `contents: write`
   - The project knows the rule: `.github/workflows/pr-policy.yml:52` — `The title and body reach the script through the environment, never the`
   - The other 16 places with `${{ }}` in commands use values that the project controls, such as the release tag, the repository name or a folder on the machine.
3. **Affected workflow / script / platform.** `youtube-url-contract.yml`, job `scan`.
4. **Attack scenario.** Whoever can publish yt-dlp releases creates one whose tag contains `$(…)`. Git allows `$`, brackets and quotes in tag names. GitHub inserts the text before the shell starts, so the command runs in the job.
5. **Technical explanation.** Quotation marks do not help, because the text is inserted before the shell reads them. The checkout does not keep the token, and the two steps do not receive it. But code that runs here can change files that the later step puts into the pull request, and can prepare the machine for that step, which does hold the token.
6. **Impact.** Someone who controls yt-dlp can harm users more directly, because the app runs yt-dlp. So the added risk is small, but it is an unnecessary door into the repository.
7. **Severity.** **P2.** It is the only place where outside text becomes a command; the repair takes minutes.
8. **Recommended fix.** Pass both values through `env:` and use `"$LATEST"`. In the first step, stop unless the name matches `^[0-9]{4}\.[0-9]{2}\.[0-9]{2}(\.[0-9]+)?$`.
9. **Alternatives considered and risks.** Checking the pattern alone would be enough, but the general rule "no `${{ }}` in commands" is easier to test. No risk seen.
10. **Objective verification.** `tests/scripts/workflow-policy.test.ts`: no `run:` contains `${{ steps.`, `${{ github.event.`, `${{ inputs.` or `${{ github.head_ref`. Today this names `youtube-url-contract.yml` and one harmless place in `installer-smoke.yml` (line 116).

### CICD-014: No check looks at the workflow files as a whole, and one of the few tests checks an empty list

1. **Finding / Pipeline or Release Defect.** The rules for workflows (fixed versions, few rights, no outside text in commands, time limits) live in people's heads and in tests for single files. A new workflow or job is covered by none of them.
2. **Evidence.** `VERIFIED`.
   - No file in the repository uses `actionlint` or `zizmor`, the two usual checkers for workflows.
   - Only two test files read the whole folder: `tests/scripts/workflow-concurrency.test.ts` (groups) and `tests/unit/release-asset-names.test.ts` (forbids four outdated action versions). None checks rights, time limits or fixed versions for all workflows.
   - `tests/scripts/workflow-concurrency.test.ts:50` — `for (const file of [] as string[]) {` The test "leaves the publish workflows serialized and never cancelled" cannot fail. `release.yml` publishes and has no such protection (CICD-015).
   - `scripts/check-shell.mjs:23` — `const SCRIPTS = ['scripts/install.sh']` The other 21 shell scripts, `scripts/release.sh` among them, and about 1,170 lines of commands inside workflows are not checked.
   - `tests/scripts/ci-node-version.test.ts:15` — `expect(release).toContain('node-version-file: .node-version')` One place is enough for this test; two release builds without it pass (CICD-016).
3. **Affected workflow / script / platform.** All 18 workflows and both composite actions.
4. **Failure scenario.** A pull request adds a workflow with an action named `@v3`, rights to write everything, and the title of an issue inside a command. All checks are green. Only the reviewer can notice it.
5. **Technical explanation.** Workflow files are code with access to all secrets. The type check, the linter and Knip do not read them.
6. **Impact.** Today's good state is the result of care, not of a rule. CICD-007, 010, 011, 013 and 021 are faults that such a check would have reported.
7. **Severity.** **P2.** It is the basis for keeping all other repairs.
8. **Recommended fix.** One new test, `tests/scripts/workflow-policy.test.ts`, that reads all workflows and composite actions with `js-yaml`, which is already installed. Rules: every `uses:` has a 40-digit commit and a version comment; every `container` a fingerprint; `permissions` is set at the top; every job has a time limit; no outside text in `run:`; `persist-credentials: false`; a fixed list of secrets per job. Exceptions stand in the test with a reason. Then add `actionlint` with ShellCheck to `ci.yml` as a fixed version with a checksum.
9. **Alternatives considered and risks.** `zizmor` finds more kinds of security faults, but is one more tool to maintain. The own test needs no new package and gives most of the value. A prototype of these rules ran during this audit without problems and produced the numbers in this report.
10. **Objective verification.** The test itself, with one deliberately bad sample file per rule that must be reported. In `workflow-concurrency.test.ts`, replace the empty list by `['release.yml']` and check that a list is never empty.

### CICD-015: Two release runs can work on the same release at the same time

1. **Finding / Pipeline or Release Defect.** `release.yml` has no `concurrency` group. A manual run and a tag run, or two tags, are not kept apart.
2. **Evidence.** `VERIFIED (measured)`: six workflows have no group at the top: `deps-vuln-gate.yml`, `e2e-fixtures-nightly.yml`, `labeler.yml`, `release.yml`, `startup-nightly.yml`, `windows-ytdlp-probe-soak.yml`. Only `release.yml` publishes.
   - `.github/workflows/release.yml:310` — `gh release download "$RELEASE_TAG" --repo "$GITHUB_REPOSITORY" --pattern SHA256SUMS --clobber`
   - `.github/workflows/release.yml:905` — `git push`
3. **Affected workflow / script / platform.** `release.yml`.
4. **Failure scenario.** Android files are added by hand while the tag run writes `SHA256SUMS`: the later upload wins, and lines are lost. Or two stable tags are set shortly after each other: both push to the Scoop repository, and the second push is refused.
5. **Technical explanation.** Both cases read a file, change it and write it back without a lock.
6. **Impact.** Rare; visible as a red job or a missing checksum.
7. **Severity.** **P3.**
8. **Recommended fix.** `concurrency: {group: release, cancel-in-progress: false}` at the top of `release.yml`.
9. **Alternatives considered and risks.** A group per tag would allow two tags at once and would not protect the channels. GitHub keeps only one waiting run per group; a third run would replace it.
10. **Objective verification.** `tests/scripts/workflow-concurrency.test.ts`: fill the empty list with `release.yml` (CICD-014).

### CICD-016: The published apps are built with whatever Node the machine brings along

1. **Finding / Pipeline or Release Defect.** The project fixes Node 24.21.0, but the jobs that build the shipped files do not install it. Java, Python and the machine images are not fixed exactly either.
2. **Evidence.** `VERIFIED (measured)` for the missing step; the effect on the result is `POSSIBLE`.
   - Twelve jobs run project scripts without `actions/setup-node`. Among them are `release.yml` `build` and `startup-gate`, and `installer-smoke.yml` `build`, which makes the Windows files.
   - `.github/workflows/release.yml:226` — `python-version: '3.11'` and `.github/workflows/release.yml:221` — `java-version: '21'`: the newest matching version is used.
   - 46 of 53 jobs name `ubuntu-latest`, `windows-latest` or `macos-latest` directly. The others take a name from a list or an input.
   - Good: Bun is fixed at 1.4.2. The number stands in 15 workflow files, `mise.toml` and `package.json`; today all are equal, but no test compares them.
3. **Affected workflow / script / platform.** Desktop builds for all three systems; Android build.
4. **Failure scenario.** GitHub changes the Node version of its machines between the checks and the release. The build tools behave differently, and the released file differs from the tested one.
5. **Technical explanation.** `bun run` starts tools such as `electron-vite` and `electron-builder` with the Node that is installed. The app itself contains Electron's Node and is not affected directly.
6. **Impact.** Results that cannot be repeated, and faults that appear only in the release.
7. **Severity.** **P3.**
8. **Recommended fix.** One composite action `.github/actions/setup` that installs Node from `.node-version` and Bun from `package.json` (`packageManager`), used by every job. This removes 15 copies of the Bun number. Name the machine images exactly for the release (`ubuntu-24.04`, …) and change them on purpose.
9. **Alternatives considered and risks.** Fixed images are switched off by GitHub after some years; a yearly reminder is enough.
10. **Objective verification.** `workflow-policy.test.ts`: every job that runs `bun` uses the composite action, and no workflow contains a Bun number.

### CICD-017: Scheduled jobs can fail for months without anyone noticing

1. **Finding / Pipeline or Release Defect.** Two of the scheduled jobs report failures nowhere except by GitHub's own mail. The two nightly runs report "failed" but not "cancelled". Nothing watches Android CI or the release.
2. **Evidence.** `VERIFIED` in the code; `LIKELY` that the daily catalogue job fails each day.
   - `.github/workflows/ytdlp-catalogue.yml:13` — `- cron: '0 14 * * *'` There is no step that reports a failure. The branch `ytdlp-catalogue`, which this job creates on its first success, does not exist on `origin` in the local copy.
   - `scripts/ytdlp-catalogue/pin.ts:36` — `throw new Error('runtime manifest signature does not verify')` SEC-002 shows that the bundled key does not match this project's index. So this line most likely stops every run.
   - `.github/workflows/startup-nightly.yml:110` — `if: needs.degraded.result == 'failure'`
   - `.github/workflows/e2e-fixtures-nightly.yml:64` — `if: needs.nightly.result == 'failure'` A job that reaches its time limit ends as cancelled, so neither step runs (`LIKELY`).
   - `.github/workflows/main-health.yml:17` — `workflows: [CI, FFmpeg Remux Matrix, E2E Fixtures, E2E Cold Start, Windows Installer, Dev Smoke]`
   - `.github/workflows/youtube-url-contract.yml:100` — `` CI does not run on PRs opened by `GITHUB_TOKEN` ``
3. **Affected workflow / script / platform.** `ytdlp-catalogue.yml`, `youtube-url-contract.yml`, both nightly workflows, `main-health.yml`.
4. **Failure scenario.** The nightly start test hangs on macOS each night. It is stopped after 45 minutes and counts as cancelled. No issue is opened, and people think that the night runs are fine.
5. **Technical explanation.** The steps compare with one word each. `skipped` and `cancelled` match neither.
6. **Impact.** A false feeling of safety. TEST-033 describes the same for YouTube changes.
7. **Severity.** **P3.**
8. **Recommended fix.** Use `!= 'success'` in both nightly workflows. Move "open or close one issue" into a composite action and use it in all scheduled workflows. Switch off `ytdlp-catalogue.yml` until SEC-002 is solved.
9. **Alternatives considered and risks.** GitHub's mail goes only to the person who last changed the schedule, and is easily missed.
10. **Objective verification.** `workflow-policy.test.ts`: each workflow with `schedule` has a report job with `if: always()` that treats every result except `success` as a failure.

### CICD-018: Dependabot does not see several things that the project ships or builds with

1. **Finding / Pipeline or Release Defect.** Updates are proposed for the main package list and for actions only.
2. **Evidence.** `VERIFIED`.
   - `.github/dependabot.yml` has two entries: `bun` in `/` and `github-actions` in `/`.
   - Not covered: the Flatpak container image (CICD-007), Gradle and its plugins in `apps/android/android/`, Python packages for Chaquopy, Flatpak modules, and `apps/android/package.json` (the last one is part of ARCH-013).
   - `.github/dependabot.yml:37` — `- dependency-name: vite-plus` Six build tools are left out completely, for a good reason, but without any reminder.
   - The waiting time for actions is two days (`.github/dependabot.yml:56` — `default-days: 2`), for packages seven. `dev-docs/dependabot-triage.md:9` — `2-day cooldown` gives the wrong number for packages.
3. **Affected workflow / script / platform.** `.github/dependabot.yml`; Android, Flatpak, build tools.
4. **Failure scenario.** Vite+ closes a security hole. No pull request appears, and nobody looks.
5. **Technical explanation.** `ignore` without a version also switches off version updates for good. Whether security updates still come depends on the settings on GitHub.
6. **Impact.** Old parts stay unnoticed. MOD-001 and MOD-004 are examples.
7. **Severity.** **P3.**
8. **Recommended fix.** Add `gradle` for `/apps/android/android` and `bun` for `/apps/android`, both with seven days. Raise the waiting time for actions to seven days. For Vite+, the image and the Python packages: one monthly job that compares with the newest version and opens an issue.
9. **Alternatives considered and risks.** Renovate covers all of these in one tool, including container images in workflows, but would replace a working setup.
10. **Objective verification.** New `tests/scripts/dependabot.test.ts`: each folder with a `bun.lock`, `build.gradle` or `gradle-wrapper.properties` has an entry or a reasoned exception.

### CICD-019: The release script trusts one kind of branch protection, and a test version pushes commits directly to `main`

1. **Finding / Pipeline or Release Defect.** The script asks GitHub which checks are required, but only through the older kind of rule. For a test version it does not ask at all and also pushes local commits.
2. **Evidence.** `VERIFIED` in the code; the kind of rule in use is `NOT VERIFIED`.
   - `scripts/release-gate.ts:73` — `branches/main/protection/required_status_checks`
   - `scripts/release-gate.ts:77` — `refusing to cut an unguarded stable release` An empty answer stops the release, which is right.
   - `scripts/release.sh:79` — `commit(s) ahead of origin/$BRANCH — they will be pushed with the tag.`
   - `scripts/release.sh:177` — `PUSH=(git push --atomic origin "HEAD:refs/heads/$BRANCH" "refs/tags/$TAG")`
   - The missing test result of test versions is TEST-037. New here is the direct push past review.
3. **Affected workflow / script / platform.** `scripts/release.sh`, `scripts/release-gate.ts`.
4. **Failure scenario.** The owner moves to GitHub's newer "rulesets". The next stable release stops with a message about branch protection. Or: a maintainer has an unfinished commit on local `main` and publishes a test version; the commit lands on `main` without review.
5. **Technical explanation.** Required checks from rulesets come from a different address of the API. If direct pushes are forbidden for the owner as well, the test version cannot be published this way at all.
6. **Impact.** A blocked release, or unreviewed code on `main`.
7. **Severity.** **P3.**
8. **Recommended fix.** Read `repos/{repo}/rules/branches/main` too and join both lists. For test versions, apply the same rules as for stable ones: the commit must be on `origin/main`, and only the tag is pushed.
9. **Alternatives considered and risks.** The project says that a test version is made only on request, so it may be simpler to remove the special path.
10. **Objective verification.** `tests/scripts/release-script.test.ts`: a test version with a local commit is refused. `tests/scripts/release-gate.test.ts`: an answer from rulesets only is accepted.

### CICD-020: On Android, a test version and the final version have the same internal number

1. **Finding / Pipeline or Release Defect.** Android decides by an internal number (`versionCode`) which app is newer. `1.1.0-beta.1`, `1.1.0-beta.2` and `1.1.0` all get 1001000.
2. **Evidence.** `VERIFIED`.
   - `.github/workflows/release.yml:211` — `CORE="${VER%%-*}"` cuts off the part after the hyphen.
   - `.github/workflows/release.yml:213` — `CODE=$(( MAJ * 1000000 + MIN * 1000 + PAT ))`
   - `.github/workflows/release.yml:203` — `tag). versionCode is derived from it so every release upgrades the` This is true only for stable versions.
3. **Affected workflow / script / platform.** `release.yml`, job `build-android`; Android.
4. **Failure scenario.** A tester has beta 2 and installs beta 1 by mistake. Android accepts it as the same version and puts older code over newer data.
5. **Technical explanation.** Android refuses only a lower number. Equal numbers are allowed.
6. **Impact.** Small as long as test versions are rare and there is no Play Store, which would refuse a repeated number.
7. **Severity.** **P3.**
8. **Recommended fix.** Add two digits: `core * 100 + n` for `-beta.n` and `core * 100 + 99` for the final version. Do this before the first public Android release, because the number may only grow.
9. **Alternatives considered and risks.** The highest allowed number is 2,100,000,000, so version 20 would be the limit; that is enough. A minor or patch number above 999 would break both formulas; add a check.
10. **Objective verification.** Move the formula to `scripts/androidVersion.ts` with unit tests: beta 1 < beta 2 < final < next patch.

### CICD-021: Most fixed action versions do not say which version they are

1. **Finding / Pipeline or Release Defect.** All outside actions are fixed to a commit, which is right. For most of them the readable version is missing, and one action is used in two versions.
2. **Evidence.** `VERIFIED (measured)`: 121 uses, all with 40 digits; 33 with a comment, 88 without.
   - `.github/workflows/release.yml:28` — `- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1`
   - `.github/workflows/release.yml:775` — `uses: actions/upload-artifact@043fb46d1a93c77aae656e7c1c64a875d1fc6a0a` The other 17 uses have `cf430e030ddbb5b0abf93d22962f4752f3646cd9`.
   - The comments themselves are not exact: `.github/workflows/release.yml:218` — `actions/setup-java@cf277c60eb25467037889841efdb72551f06f6c3 # v4`
   - Whether each number really belongs to the named project was not checked, because that needs the network.
3. **Affected workflow / script / platform.** 11 of 18 workflows.
4. **Failure scenario.** A security notice names `actions/checkout` below a certain version. Nobody can tell from the files whether the project is affected.
5. **Technical explanation.** Dependabot keeps such comments up to date only where they exist.
6. **Impact.** Review takes longer; a changed number is harder to notice.
7. **Severity.** **P3.**
8. **Recommended fix.** Add the full version as a comment everywhere and bring `upload-artifact` to one version.
9. **Alternatives considered and risks.** None. Only comments and one number change.
10. **Objective verification.** `workflow-policy.test.ts`: each `uses:` ends with `# vX.Y.Z`, and each action has one commit only.

### CICD-022: The two Cloudflare Workers are never built in CI and are deployed by hand with any tool version

1. **Finding / Pipeline or Release Defect.** The Workers have good unit tests, but no workflow checks that they can be built or deployed. The instructions load the newest `wrangler` each time.
2. **Evidence.** `VERIFIED`. Whether either Worker is online is `NOT VERIFIED`; the app does not use them today (R-10).
   - `workers/feedback-upload/README.md:52` — `bunx wrangler deploy`
   - `workers/feedback-viewer/README.md:33` — `bunx wrangler deploy`
   - `package.json` does not contain `wrangler`, and no workflow contains the word.
   - `.github/actions/app-changes/action.yml:101` — `- '!workers/**'` This is correct for the app tests; the unit tests in `ci.yml` still run.
3. **Affected workflow / script / platform.** `workers/feedback-upload`, `workers/feedback-viewer`.
4. **Failure scenario.** A setting in `wrangler.jsonc` is wrong. This shows only at the deploy, on the computer of the maintainer, with full account access and a tool version less than a day old. The seven-day rule from `bunfig.toml` may not apply to `bunx` (`NOT VERIFIED`).
5. **Technical explanation.** The project avoids fresh packages everywhere else.
6. **Impact.** None today. Relevant as soon as feedback is switched on.
7. **Severity.** **P3.**
8. **Recommended fix.** Add `wrangler` as a fixed development package, and a CI step `wrangler deploy --dry-run` for both folders. Move the routes away from the upstream domain first (R-10).
9. **Alternatives considered and risks.** Removing the Workers is cleaner if the feedback form is not planned. Automatic deploys would need a new secret and are not worth it.
10. **Objective verification.** The dry run in CI is green without a Cloudflare login.

### CICD-023: The workflows that run most often download everything again each time

1. **Finding / Pipeline or Release Defect.** Three test suites keep the package store between runs. CI, Android CI, the Windows installer and the smaller workflows do not.
2. **Evidence.** `VERIFIED (measured)`; the time saved is `NOT VERIFIED`.
   - `.github/workflows/e2e-fixtures.yml:87` — `key: ubuntu-latest-bun-${{ hashFiles('bun.lock') }}` The same pattern is in `dev-smoke.yml` and `e2e-cold-start.yml`.
   - `.github/workflows/android-ci.yml:134` — `./gradlew assembleDebug --no-daemon` No store for Gradle or for the Python packages of Chaquopy.
   - `release.yml` has no store for packages. That is a strength: nothing from an earlier run can enter a release.
3. **Affected workflow / script / platform.** `ci.yml` (six installs per run), `android-ci.yml`, `installer-smoke.yml`.
4. **Trigger.** Every pull request.
5. **Technical explanation.** GitHub limits caches to 10 GB per repository; old ones are removed first.
6. **Impact.** Waiting time, and more red runs when a server is slow or refuses requests.
7. **Severity.** **P3.**
8. **Recommended fix.** Put the package store into the composite action of CICD-016. For Android use the official Gradle action, which writes its store only on `main`. Keep `release.yml` without any.
9. **Alternatives considered and risks.** A store that pull requests may write does not reach `main`, by GitHub's rules, so the risk is small.
10. **Objective verification.** Compare the median time of `ci.yml` and `android-ci.yml` over 20 runs before and after. `workflow-policy.test.ts`: `release.yml` uses no `actions/cache`.

### CICD-024: The guard against undoing merged work exists only on the computer of each developer

1. **Finding / Pipeline or Release Defect.** A hook refuses a push that would silently undo work on `main`. It can be switched off, and in some copies of the repository it never runs. CI does not repeat the check.
2. **Evidence.** `VERIFIED`.
   - `scripts/check-push.ts:14` — `process.env.CREELBOX_ALLOW_REVERT === '1'`
   - `scripts/check-push.ts:19` — `so the revert check is skipped.`
   - `dev-docs/tooling-contract.md:56` — `` a clone that used husky before keeps pointing at the dead `.husky/_` and runs no hooks ``
   - No file in `.github/` contains `check-push` or `pushGuard`.
   - The first hook needs no counterpart: formatting and lint run again in CI. `scripts/check-commit-fallout.ts` is only an early hint for the same checks.
3. **Affected workflow / script / platform.** `.vite-hooks/pre-push`, `scripts/check-push.ts`.
4. **Failure scenario.** An outside contributor prepares a pull request in a way that puts old files back. Their copy has no hooks. All tests pass, because the old state was fine as well. The merge removes a fix that was on `main`.
5. **Technical explanation.** Hooks are a help, not a barrier. The project wrote this check because the case had happened.
6. **Impact.** A fix can disappear without a red check.
7. **Severity.** **P3.**
8. **Recommended fix.** Run the same function in `pr-policy.yml`, which already has the full history, on the head of the pull request. A line in the description allows a deliberate revert, as the workflow already does for the changelog.
9. **Alternatives considered and risks.** Requiring branches to be up to date before merging helps only partly, because the harmful state is a normal change for Git.
10. **Objective verification.** `tests/scripts/pr-policy-workflow.test.ts`: the workflow calls the check. `tests/unit/push-guard.test.ts` already covers the function.

### CICD-025: The documents describe a release with WinGet, npm and four workflows that do not exist

1. **Finding / Pipeline or Release Defect.** The instructions for releases still contain parts of the upstream project. This finding formally closes `D-01` to `D-05` and `D-11`: all six are confirmed. Section 7.4 lists every line, old and new.
2. **Evidence.** `VERIFIED`.
   - `dev-docs/ci-cd-strategy.md:23` — `release_to_winget.yml`; `dev-docs/ci-cd-strategy.md:20` — `flatpak.yml`; `dev-docs/ci-cd-strategy.md:26` — `runtime-binaries.yml`; `dev-docs/ci-cd-strategy.md:30` — `publish-*.yml`
   - `AGENTS.md:81` — `publishes to GitHub Releases, Scoop, Homebrew, Winget and the Flatpak repo`
   - `CONTRIBUTING.md:31` — `are published to npmjs.com from this repository`
   - `dev-docs/release-pipeline.md:25` — `` has no `release_to_winget.yml` `` contradicts line 8 of the same file.
   - `.github/workflows/startup-nightly.yml:122` — `is unwired, so a red nightly is a real gap` This text goes into issues. The gate has been part of the release for a while: `.github/workflows/release.yml:431`.
3. **Affected workflow / script / platform.** The documents in section 7.4, two workflow texts and one comment in `vite.config.ts`.
4. **Failure scenario.** Someone, or an AI helper that follows `AGENTS.md`, sets a tag `ytdlp-errors-v1.2.0` and waits for a package that never appears.
5. **Technical explanation.** The workflows were removed in the fork, the texts were not. One test keeps the line "Required checks:" correct; nothing compares the rest.
6. **Impact.** Wrong decisions in the middle of a release, when there is little time.
7. **Severity.** **P3.**
8. **Recommended fix.** Correct the lines in section 7.4 in one change. Keep the list of workflows in one place only, `ci-cd-strategy.md`.
9. **Alternatives considered and risks.** Creating the list from the workflow files is possible, but the column "Purpose" must be written by a person.
10. **Objective verification.** New `tests/scripts/workflow-docs.test.ts`: every `*.yml` in `.github/workflows/` appears once in the table of `ci-cd-strategy.md`, and every workflow file named in `AGENTS.md`, `CONTRIBUTING.md` and `dev-docs/*.md` exists.

### CICD-026: Checksums are made from files that were downloaded again, and there is no parts list for a release

1. **Finding / Pipeline or Release Defect.** `SHA256SUMS` proves only that a file equals the one on GitHub, not that it equals the one that was built and tested. There is no machine-readable list of the packages inside the app (SBOM).
2. **Evidence.** `VERIFIED`.
   - `.github/workflows/release.yml:587` — `gh release download "${GITHUB_REF_NAME}" \`
   - `.github/workflows/release.yml:625` — `(cd artifacts && sha256sum * > ../SHA256SUMS)`
   - No workflow or script contains `sbom`, `cyclonedx` or `spdx`. `THIRD_PARTY_NOTICES.txt` names tools and libraries by hand.
3. **Affected workflow / script / platform.** `release.yml`, job `publish-release`.
4. **Failure scenario.** A file in the draft is replaced between build and publishing, by an old run (CICD-002) or by a stolen token (CICD-011). The checksum confirms the wrong file.
5. **Technical explanation.** The jobs run on different machines and hand files over through the draft, which every job with write access can change.
6. **Impact.** A missing second line of defence. After a report about a bad package nobody can quickly say which releases contain it.
7. **Severity.** **P3.**
8. **Recommended fix.** Each build job writes the hashes of its files as an artifact of the run; `publish-release` compares them with the downloaded files. Create a CycloneDX list from `bun.lock` and add it to the release.
9. **Alternatives considered and risks.** Build attestations (CICD-005) would cover the first part as well. A parts list from the package list also names packages that are only bundled in part; that is acceptable.
10. **Objective verification.** `tests/scripts/release-graph.test.ts`: `publish-release` compares hashes before it writes `SHA256SUMS`. Rehearsal: replace a file in the draft and expect a red job.

### CICD-027: Two leftovers in the build scripts invite mistakes

1. **Finding / Pipeline or Release Defect.** One packaging command does not clean up first, and a finished one-time helper can still change releases.
2. **Evidence.** `VERIFIED`.
   - `package.json:64` — `"dist:linux:arm64": "bun run build && ELECTRON_BUILDER_COMPRESSION_LEVEL=5 electron-builder` All 15 other `dist` commands start with `bun run clean`.
   - `scripts/alias-latest-release-assets.sh:4` — `# One-time migration helper for the stable release asset naming change.` It uploads to the newest release and is mentioned nowhere else.
3. **Affected workflow / script / platform.** Local builds for Linux on ARM; maintainers.
4. **Failure scenario.** After a build for tests with `VITE_RELEASE_FLAGS=on`, old files in `dist/` are packed or sent along. Or someone starts the helper and adds files to a published release.
5. **Technical explanation.** `build` overwrites `out/`, but does not remove old files.
6. **Impact.** Small; no workflow uses either one.
7. **Severity.** **P3.**
8. **Recommended fix.** Add `bun run clean &&` and delete the helper.
9. **Alternatives considered and risks.** None.
10. **Objective verification.** `tests/scripts/package-scripts.test.ts`: every `dist*` command starts with `bun run clean`.

## 5. Release Pipeline, Cross-Workflow Synchronization & Rollback Analysis

### 5.1 The path of a stable release

```text
changelog.d/ fragments ─► translation sync pull request ─► commit "release: X" on main
        │
        ▼
scripts/release.sh stable
   clean tree, main, version shape, tag is free
   release-gate.ts: finds the commit, waits for every required check on it
   changelog.ts verify-release, check:i18n:complete
        │  git push refs/tags/vX   (only the tag)
        ├──────────────────────────────────────────────┐
        ▼                                              ▼
release.yml                                     installer-smoke.yml
 verify-version ─► quality-gate                  build ─► cold-smoke, cycle-smoke
   ├─► startup-gate (3 systems)                            │
   └─► prepare-release (one draft)                         ▼
        ├─► build-android                          publish-windows
        └─► build (Linux, macOS)                           │
             └─► fetch-flatpak-source                      │
                  └─► build-flatpak ─► upload-flatpak      │
                                                           │
 publish-release  ◄── waits for two file names in the draft┘
   notes, SHA256SUMS, draft ─► public
   ├─► publish-flatpak-repo   (stable only)
   ├─► publish-scoop          (stable only)
   └─► publish-homebrew       (stable only)
```

### 5.2 Release Flow & Failure/Rollback Matrix

| Stage | What can go wrong | What happens today | How to recover today | Gap |
| --- | --- | --- | --- | --- |
| Release notes: `changelog.d/`, `changelog:assemble`, `check:changelog` | No fragment, broken fragment, version not raised | Stops with a clear text | Repair and run again | None |
| Translations: `check:i18n:complete` | A language is incomplete | Stops in `release.sh` and again in `quality-gate` | Translation pull request first | An urgent repair with new text also needs all languages. No short path is described (CICD-003) |
| `release.sh` + `release-gate.ts` | A check is red, missing or still running | Waits up to 60 minutes; refuses at once when one failed | Re-run the check, or a new commit "release: X" | Reads one kind of branch protection only (CICD-019) |
| Push of the tag | Push refused, or its result is unclear | Removes the local tag only when `origin` surely lacks it | Run again | None; very careful |
| `verify-version` | Tag and version differ; commit not on `main` | Desktop release stops. The Windows workflow continues and fills a draft | Delete tag and draft by hand | Draft with leftovers (CICD-002) |
| `quality-gate` | A test fails | Nothing is built, except on Windows | Re-run, or a new version | "Tagged, but the code must change" is not described (CICD-003) |
| `prepare-release` | A draft exists already | Uses it, with its content | – | Old files stay in it (CICD-002) |
| `build` (Linux, macOS) | Build, upload or start test fails | Draft stays a draft | "Re-run failed jobs"; files are replaced | After publication the same step is green without doing anything (CICD-005) |
| `build-android` | Key missing, Gradle fault, wrong version | Draft stays a draft | Re-run | Built like this for the first time on release day (PLAT-013). No Android test needed (TEST-001) |
| `build-flatpak` | Container, build, key does not match | Draft stays a draft, for all systems | Re-run | First build ever is on release day (CICD-008); key exposed to the container (CICD-007) |
| `startup-gate` | The packaged app does not start | Draft stays a draft | Re-run, or a new version | None; blocks as intended |
| Windows: `build`, `cold-smoke`, `cycle-smoke` | Installer test fails | No Windows files are uploaded; the release gives up after 15 minutes | Re-run Windows, then the release | Blocks only when the draft holds no older files (CICD-002). No time limit (CICD-010) |
| `publish-release` | Windows late, a file missing, notes missing | Stops before publishing | Re-run | `latest*.yml` not checked (PLAT-029). Hashes made from downloaded files (CICD-026) |
| Draft becomes public | – | Installed apps see the version within about six hours | None described | **No way back** (CICD-003). Protection against changes depends on a setting (CICD-005) |
| `publish-flatpak-repo` | Push refused; website replaces the branch | GitHub release is public, Flatpak old or missing | Re-run within 30 days | CICD-001, CICD-006 |
| `publish-scoop`, `publish-homebrew` | Token expired, repository missing, nothing to commit | GitHub release is public, package manager old | Re-run within 30 days | Can put back an older version (CICD-006). Token (CICD-009) |

### 5.3 How the two workflows find each other

| Case | Result today | Good? |
| --- | --- | --- |
| Windows finishes first | Files wait in the draft | Yes |
| The release finishes first | Waits up to 15 minutes | Yes, if Windows is not much slower |
| Windows is much slower | "Timed out"; a re-run works | Acceptable |
| Windows test fails, draft was empty | "Timed out"; nothing is published | Yes, but with a misleading text |
| Windows test fails, draft holds files of an earlier run | Published with the old files | **No** (CICD-002) |
| Release is public, then Windows is run again | Files are replaced, or the upload is refused | **No** (CICD-005) |
| Both start without a draft | `prepare-release` runs after `quality-gate`, and Windows takes longer than that in normal runs. Both look first and create afterwards, so two drafts are possible in theory | Unlikely |
| Tag set by hand on a commit outside `main` | The release stops; Windows builds and fills a draft | Harmless, but leaves a draft |

### 5.4 Withdrawing a release: what each channel allows

| Channel | How users get the version | Way back for people who have not updated | Way back for people who have |
| --- | --- | --- | --- |
| GitHub release, updater on Windows, AppImage, portable, tar.gz, macOS | `releases/latest` | Mark as pre-release, or delete. "Latest" should then point to the version before (`LIKELY`; whether a locked release can still be marked must be tried once) | None. The app never goes back (`allowDowngrade` is off). Only a higher version helps |
| Android | The same address, through the GitHub API | As above | None. Android refuses a lower number |
| Scoop | File in the bucket | Undo the last commit there | Install again; whether an update goes back by itself is `NOT VERIFIED` |
| Homebrew | File in the tap | Undo the last commit there | Uninstall and install again |
| Flatpak | Newest state of the repository | Put back the previous `flatpak-site` artifact of that run, as long as GitHub keeps it (90 days by default) | A higher version. Flatpak treats an older state as a downgrade and does not take it by itself |
| Runtime index (yt-dlp, FFmpeg) | Own repository | Outside this repository; an older index can be published there (`NOT VERIFIED`) | At the next start of the app |

The practical rule for the missing chapter: **stop the spread first, then publish a higher version; never reuse a number.**

### 5.5 Versions and notes

| Topic | Result |
| --- | --- |
| One source for the version | Good: `package.json`. The tag, the desktop apps, the Android name and both package managers are compared with it or made from it |
| Android number | Rises with stable versions, but not with test versions (CICD-020) |
| Notes | Good: made from fragments, checked before the tag and again in the workflow, taken from `main` so that corrections arrive |
| Repeating a version | Possible before the tag. After the tag, `changelog.ts` refuses, and the texts disagree (CICD-003) |
| Test versions | `-beta.N` becomes a pre-release; "latest" does not show it. The checks inside the release workflow and the installer test apply; the required checks on `main`, among them the end-to-end result, are not asked for (TEST-037) |

### 5.6 Can the builds be repeated?

| Question | Answer |
| --- | --- |
| Package versions fixed? | Yes. `bun install --frozen-lockfile` in every workflow, also for Android; Python packages have fixed numbers without hashes (SEC-030) |
| Package install scripts blocked? | Partly. Bun runs install scripts only for packages on its own built-in list; `package.json` sets no `trustedDependencies`. `--ignore-scripts` is not used. New packages wait seven days (`bunfig.toml:5` — `minimumReleaseAge = 604800`) |
| Same tools as in the checks? | Bun yes, Node no (CICD-016) |
| Old files in the result? | No. Each release build starts on a fresh machine and runs `clean`. One local command does not (CICD-027) |
| Same result twice? | Not claimed and not tested (`NOT VERIFIED`) |
| Checksums | `SHA256SUMS` covers 12 files, but proves only equality with GitHub (CICD-026) |
| Proof of origin (SLSA) | Rests on GitHub's immutable releases, not checked (CICD-005) |
| Parts list (SBOM) | None (CICD-026) |
| Unreleased functions switched on by mistake? | No workflow that publishes sets `VITE_RELEASE_FLAGS`; only two test commands do (`package.json:101` and 102). No check of the finished package exists; that is SEC-032 |

## 6. Secrets, Permissions, Supply-Chain & Governance Audit (including R-11)

### 6.1 Secrets

Names only. Whether they are stored on GitHub is `NOT VERIFIED`. "Reach" says what a thief could do.

| Name | Where used | Reach | From a fork? | Protection today | Better |
| --- | --- | --- | --- | --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `release.yml`, `build-android` (line 260) | Signs Android updates for all users; cannot be replaced without a new app | No | Only in one step; the job stops when it is missing | Protected environment with approval (SEC-031) |
| `ANDROID_KEYSTORE_PASSWORD` | Same job (line 273) | Useless without the key file | No | Only in the build step | As above |
| `ANDROID_KEY_ALIAS` | Same job (line 274) | None alone | No | Only in the build step | As above |
| `ANDROID_KEY_PASSWORD` | Same job (line 275) | Useless without the key file | No | Only in the build step | As above |
| `FLATPAK_GPG_PRIVATE_KEY` | `release.yml`, `build-flatpak` (line 737) | Signs Flatpak updates for all users; every user must install again when it changes | No | Read-only job; fingerprint is compared with the public key in the repository | Own signing job, fixed image (CICD-007) |
| `WINGET_TOKEN` | `release.yml`, `publish-scoop` (858, 862) and `publish-homebrew` (917, 921) | Writes to all public repositories of the owner, if it is the documented kind | No | Two short jobs, stable releases only | Two narrow tokens (CICD-009) |
| `GITHUB_TOKEN` (built in) | `release.yml`, seven jobs; `installer-smoke.yml`, `publish-windows`; as `github.token` in others | Limited by `permissions`; ends with the job | Read-only for forks | Rights set in every workflow | Smaller in `build` and `build-android` (CICD-011) |

No other secret is used in any workflow. The Workers have their own secrets at Cloudflare; no workflow touches them.

### 6.2 Can someone outside reach a secret?

No path was found. All own secrets are used in `release.yml` only. It starts by a tag or by hand, and both need write access to the repository. Workflows that run for pull requests use `pull_request`, for which GitHub gives forks no secrets and a read-only token. `main-health.yml` reacts to other workflows, but runs only code from `main`. The remaining risk comes from inside: a stolen account, a bad package during a release build (CICD-011) or a changed container image (CICD-007).

### 6.3 External publishing targets

| Target | Written by | With | Exists? | If it is missing |
| --- | --- | --- | --- | --- |
| GitHub release of this repository | Six jobs in two workflows | `GITHUB_TOKEN` | `v1.0.0` has a tag; the release itself is `NOT VERIFIED` | – |
| Branch `gh-pages`, folder `flatpak/` | `publish-flatpak-repo` | `GITHUB_TOKEN` | Branch yes; **folder missing in the local copy** | Flatpak install and updates fail (CICD-001) |
| Branch `gh-pages`, everything else | Private repository `creelbox-web` | Unknown | Yes, 2026-12-18 | – |
| `MFayizE/scoop-bucket` | `publish-scoop` | `WINGET_TOKEN` | `NOT VERIFIED`; `FORK_SETUP.md:34` says that there is none | Job is red after publishing (CICD-006) |
| `MFayizE/homebrew-creelbox` | `publish-homebrew` | `WINGET_TOKEN` | `NOT VERIFIED`, as above | As above |
| `creelbox-runtime-binaries` | Workflow in that repository | Own key | `NOT VERIFIED` | Apps use another path (SEC-002) |
| WinGet, npm | Nobody | – | `NOT APPLICABLE` | Documents only (CICD-025) |

### 6.4 R-11, formal resolution

| Question from report 00 | Answer |
| --- | --- |
| Is the token really shared? | Yes, by two jobs, four uses |
| Is it needed in all four? | No. Two uses only download a public file |
| Is WinGet involved? | No. The name is left over from the upstream project |
| Can it be reached from a pull request? | No |
| Does it have more rights than needed? | Yes, if it is the documented kind; the stored token itself is `NOT VERIFIED` |
| Result | **Closed as CICD-009, P2.** Replace by one narrow token per target |

### 6.5 Supply chain in short

| Part | State |
| --- | --- |
| Actions | Fixed to commits: yes, all. Readable versions: 33 of 121 (CICD-021) |
| Container | Not fixed (CICD-007) |
| Packages | Lock file everywhere, seven days waiting time. The root `bunfig.toml` has no copy in `apps/android`; whether the waiting time applies there is `NOT VERIFIED` |
| Known holes | Checked only on changes, and Electron never counts (CICD-012) |
| QuickJS for Android | Good: fixed version and hash (`apps/android/scripts/fetch-quickjs.ts`) |
| FFmpeg | Good: approved packages with hash, tested on every system (`ffmpeg-remux-matrix.yml`) |

### 6.6 Workers and runtime index

- **Workers.** No workflow builds or deploys them (CICD-022). They cannot be deployed as they are, because their routes belong to the upstream domain (R-10).
- **Runtime index.** `scripts/build/runtimeBinaryManifest.ts` can create, check and sign the index. **No workflow in this repository calls it.** `dev-docs/runtime-binaries.md` places the workflow in `creelbox-runtime-binaries` and says that it runs daily with the code from `main` of this repository. Two consequences. First, SEC-002 cannot be repaired by a workflow here alone: the public key in the app and the signing key in the other repository must be made to match. Second, a change on `main` can reach users without an app release, so `main` has more weight than a normal development branch.
- `FORK_SETUP.md:23` says that the workflow for runtime binaries was removed, which is right for this repository. A test keeps it that way.

### 6.7 Governance

| Topic | State |
| --- | --- |
| `CODEOWNERS` | Covers everything through the default line. The file itself says that it works only when "Require review from Code Owners" is on (`NOT VERIFIED`). With one owner, nobody can approve the owner's own changes, so the rule either blocks the owner or is bypassed |
| Listed release paths | `/.github/workflows/`, `release.sh`, `electron-builder.json5`. With more owners in future, these should follow: `.github/actions/`, `scripts/release-gate.ts`, `scripts/flatpak/`, `scripts/build/`, `flatpak/`, `package.json`, `apps/android/android/app/build.gradle` |
| Dependabot | Good base, with gaps (CICD-018). The waiting time for packages equals `bunfig.toml` (seven days), as it must |
| Direct pushes to `main` | Used on purpose for documents (`dev-docs/ci-cd-strategy.md`, "Red `main` alert"); `main-health.yml` watches the result |

## 7. Local Git Hooks, Quality Gates & Documentation Drift Review

### 7.1 Hooks

| Hook | Does | Can be skipped by | Repeated in CI? |
| --- | --- | --- | --- |
| `pre-commit`: `vp staged` | Format and lint of changed files | `--no-verify`; hooks not installed | Yes, `check:static` |
| `pre-commit`: `check-commit-fallout.ts` | Lints the whole repository with types, so that a change that breaks another file is seen at once | As above. Findings in files with other open changes never block, on purpose | Yes, by the full checks |
| `pre-push`: `check-push.ts` | Refuses a push that undoes merged work | As above; `CREELBOX_ALLOW_REVERT=1`; no `origin/main`; pushes to `main` | **No** (CICD-024) |

The hooks are installed by `prepare`. In this working copy they are active.

### 7.2 Local gate and CI compared

| Check | `bun run check` locally | CI on pull requests | Release |
| --- | --- | --- | --- |
| 11 static gates (`check:static` to `check:changelog`) | Yes | Yes, `ci.yml` `gates` | Yes, `quality-gate` |
| Unit tests | Yes | Yes: Linux in three parts, Windows in two | Linux |
| Package gate `packages:check` | Yes, last | Linux only (TEST-019) | Linux |
| Vulnerabilities `deps:vuln` | No | Only when two files change (CICD-012) | **No** (CICD-012) |
| Translations complete | No, on purpose (ADR 0017) | Only for the translation pull request | Yes, twice |
| Android type check and tests | No | Only for certain paths, not required (TEST-001, ARCH-013) | **No** |
| Android lint | No | **No** (D-11) | No |
| End-to-end, start and installer tests | No | Yes, required | Start test and installer test |
| Flatpak build | No | **No** (CICD-008) | Yes |
| Workflow files | A few tests for single files | As local | As local (CICD-014) |
| Undoing merged work | Hook only | **No** (CICD-024) | – |

On Windows, `bun run check` cannot pass at present (PLAT-014, PLAT-039, PLAT-040). Contributors there depend on CI, which makes the last column above more important.

### 7.3 `deps-vuln-gate.yml`: special cases

| Case | Behaviour | Good? |
| --- | --- | --- |
| Only `scripts` or the version in `package.json` change | `dependencyAuditScope.ts` compares the package parts only and skips the check | Yes |
| The registry cannot be reached | Red, never "clean" | Yes |
| A hole only in build tools | Listed, does not block | Yes, on purpose |
| A hole in Electron | Counts as a build tool: listed, does not block | **No** (CICD-012) |
| A hole becomes known while nothing changes | Not noticed | **No** (CICD-012) |
| An accepted case passes its end date | Blocks only the next pull request that changes packages, whoever opens it | **No** (CICD-012) |
| A pull request adds an accepted case without changing packages | The check does not start | Acceptable, but the entry is not tried out |
| Android's own package list | Not covered | **No** (CICD-012) |

### 7.4 Documents that do not match

`D-` numbers are from report 00. All six are confirmed and closed by CICD-025.

| ID | Place | Says | Is |
| --- | --- | --- | --- |
| D-01 | `AGENTS.md:16`, `CONTRIBUTING.md:31` to 41, `dev-docs/ci-cd-strategy.md:30`, `dev-docs/tooling-contract.md:66` to 68 and 77 | Two packages are published to npm by `publish-*.yml` | Both are private; no such workflow |
| D-02 | `AGENTS.md:81`, `PRODUCT.md:30`, `dev-docs/README.md:21`, `dev-docs/ci-cd-strategy.md:23` and 64, `dev-docs/release-pipeline.md:8`, 31, 34 and 66 | Releases go to WinGet | They do not; `dev-docs/release-pipeline.md:25` says so |
| D-03 | `dev-docs/ci-cd-strategy.md:20`, 23, 26 and 30 | `flatpak.yml`, `release_to_winget.yml`, `runtime-binaries.yml`, `publish-*.yml` | None exists. Missing in the list: `android-ci.yml`, `ffmpeg-remux-matrix.yml`, `main-health.yml`, `pr-policy.yml`, `issue-policy.yml`, `labeler.yml` |
| D-04 | `CHANGELOG.md`, introduction | "Creelbox has not had a release yet" | `## 1.0.0` and the tag `v1.0.0` exist |
| D-05 | `FORK_SETUP.md:9` | What is left before "a first release" | The first release was tagged on 2026-12-15 |
| D-11 | `vite.config.ts:141` | "typecheck/lint gate in android-ci.yml" | Type check only |
| New | `dev-docs/release-runbook.md:124` and 128 | WinGet runs from `release_to_winget.yml` | Does not exist |
| New | `CONTRIBUTING.md:48` | WinGet as an install channel to name in reports | Only a marker in the code; never published |
| New | `FORK_SETUP.md:34` | No Flatpak key, bucket or tap | A public Flatpak key is in the repository; bucket and tap are `NOT VERIFIED` |
| New | `dev-docs/flatpak-repo.md:48` and 44, `.github/workflows/release.yml:812` | The website publisher keeps `flatpak/` | Not in the local copy of the branch (CICD-001) |
| New | `.github/workflows/startup-nightly.yml:122` | `startup-gate` is not connected | It blocks publishing |
| New | `.github/workflows/deps-vuln-gate.yml:3` | Blocks merging | Not a required check (CICD-012) |
| New | `.github/workflows/ytdlp-catalogue.yml:6` | The index appears at 13:00 UTC | `dev-docs/runtime-binaries.md:24` says 07:17 UTC |
| New | `.github/workflows/installer-smoke.yml:11` | A failed install test blocks the release | Not when the draft holds older files (CICD-002) |
| New | `dev-docs/dependabot-triage.md:9` | "2-day cooldown" | Two days for actions, seven for packages; line 23 is right |
| New | `.github/CODEOWNERS:9`, `dev-docs/release-pipeline.md:34` | The token serves WinGet as well | Scoop and Homebrew only (CICD-009) |

What is right and should be used as the model: the line "Required checks:" in `dev-docs/ci-cd-strategy.md`, which a test compares with the code.

## 8. CI/CD & Release Engineering Strengths Worth Preserving

1. **Every outside action is fixed to a commit.** 121 of 121.
2. **Small rights by default.** Every workflow sets `permissions` at the top, two of them to nothing.
3. **Outside text goes through `env:`.** `pr-policy.yml` and `issue-policy.yml` explain why.
4. **No secret is reachable from a fork.** No `pull_request_target`, and `labeler.yml` leaves forks out.
5. **Required checks cannot pass by being skipped.** `suite-gate` handles this case.
6. **Each commit on `main` gets its own result.** Runs there are never cancelled, and a test guards this rule.
7. **The release tags the tested commit,** not simply the newest one, and waits for its checks.
8. **Everything is collected in a draft;** publishing is the last step, and package managers come after it.
9. **The app is really started before publishing,** on all three desktop systems, and the installer is tested on a fresh machine.
10. **The Flatpak work is split** so that the write token never meets the build. This is the pattern for CICD-011.
11. **Two guards against irreversible mistakes:** the fingerprint of the Flatpak key is compared, and the Android build stops without its key.
12. **The Homebrew file is checked before it is pushed.**
13. **No shared package store in the release,** so earlier runs cannot influence it.
14. **`main-health.yml` runs without installing packages,** so it still reports when a broken package list is the reason.
15. **A failed vulnerability query is a failure,** never "clean".
16. **New packages wait seven days,** in `bunfig.toml` and in Dependabot.
17. **`release.sh` treats an unclear push correctly:** it asks `origin` before it removes the local tag.
18. **Workflows have tests.** Several files in `tests/scripts/` read them. CICD-014 only extends this idea.

## 9. Open CI/CD Questions & GitHub-Side Configuration Requiring Owner Verification

All points are `NOT VERIFIED`. They need a look at GitHub or an answer from the owner.

| # | Question | Where to look | Matters for |
| --- | --- | --- | --- |
| 1 | Does `https://mfayize.github.io/creelbox/flatpak/` answer today? Which source does Pages use? | Settings, Pages; browser | CICD-001 |
| 2 | Does the publish workflow of `creelbox-web` keep `flatpak/`, and does it push with force? | That repository | CICD-001 |
| 3 | Is "immutable releases" on, and since when? Is `v1.0.0` marked as immutable? | Settings, Releases | CICD-005 |
| 4 | Did the release run of `v1.0.0` succeed, with all three channel jobs? | Actions, Release | CICD-006 |
| 5 | Is there a draft release for `v1.0.1`, or an older draft? | Releases | CICD-002 |
| 6 | Do `scoop-bucket` and `homebrew-creelbox` exist, with the expected files? | GitHub | CICD-006 |
| 7 | Which of the six own secrets are stored? | Settings, Secrets | 6.1 |
| 8 | What kind of token is `WINGET_TOKEN`, with which rights and end date? | Developer settings | CICD-009 |
| 9 | Are the six required checks set on `main`? As classic protection or as a ruleset? | Settings, Branches and Rules | CICD-019, CICD-012 |
| 10 | Is review by code owners required? May the owner bypass the rules? | Same place | 6.7, CICD-019 |
| 11 | Are tags `v*` protected against moving and deleting? | Settings, Rules | CICD-002, CICD-003 |
| 12 | Are Dependabot alerts, security updates and secret scanning on? | Settings, Security | CICD-012, CICD-018 |
| 13 | May workflows create pull requests, and what is the default right of `GITHUB_TOKEN`? | Settings, Actions | CICD-011, CICD-017 |
| 14 | Has `ytdlp-catalogue.yml` ever succeeded? | Actions | CICD-017, SEC-002 |
| 15 | Which key signs the index in `creelbox-runtime-binaries`, and does its workflow run? | That repository | SEC-002 |
| 16 | Is a protected environment for signing wanted, although there is only one maintainer? It would add one click per release | Decision | SEC-031, CICD-007 |
| 17 | Is WinGet planned? If not, the code and the documents for it can go | Decision | CICD-025 |
| 18 | Should Flatpak stay a channel before CICD-001 is solved? | Decision | CICD-001 |
