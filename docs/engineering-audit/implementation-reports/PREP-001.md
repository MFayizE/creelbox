# PREP-001: Skills for the coding agents

| | |
|---|---|
| Project | Creelbox (desktop and Android) |
| Based on | commit `39e722d1`, branch `main` |
| Written | 2026-12-24 |
| Result | 21 checked third-party skills and 1 project skill, linked for Claude Code |
| State | Nothing is committed. No application code, workflow, `package.json`, lockfile or report `00` to `12` was changed |

Pins, licences, changes and rejected sources: `docs/engineering-audit/skills-manifest.md`.

---

## 1. What was there before

- `.agents/` held one tracked file, `mcp.json`. `.agents/skills/` and `.claude/skills/` were empty. So there was no project skill that could be overwritten.
- `skills-lock.json` names four third-party skills (`jscpd`, `react-best-practices`, `shadcn`, `vercel-react-best-practices`). None was installed on this computer.
- `bun run agents:sync` links every folder in `.agents/skills/` that has a `SKILL.md` into `.claude/skills/`. It worked on this Windows computer without a change.
- There is no `.agent/` folder (singular), and nothing in the repository names one.

## 2. What was done

1. The nine source repositories were downloaded as archives of an exact commit into a temporary folder outside the repository. No `npx skills add`, no global install.
2. Every skill was checked (manifest, section 3). Unsafe parts were left out or changed (manifest, section 4).
3. A script made the changed copies. It stops when a text that it should change is not found exactly as often as expected, so no change was skipped without notice.
4. The copies were checked again, then placed in `.agents/skills/`. Each has an `UPSTREAM.md` with its source, pin, licence and changes.
5. `creelbox-phase4-guardrails` was written (106 lines). It separates what is true today from what a later task brings.
6. `.gitignore` got two lines, so that Git tracks the project skill. `dev-docs/agent-setup.md` asks for this.
7. `bun run agents:sync` made 22 links.
8. The temporary folder was deleted.

### Files

| File | Change | Tracked by Git |
|---|---|---|
| `.gitignore` | Two lines added | Yes, changed |
| `.agents/skills/creelbox-phase4-guardrails/SKILL.md` | New | Will be, not committed yet |
| `.agents/skills/<21 names>/` | New, 226 files, about 1.4 MB | No, ignored |
| `.claude/skills/<22 names>` | New links | No, ignored |
| `docs/engineering-audit/skills-manifest.md` | New | Not committed |
| `docs/engineering-audit/implementation-reports/PREP-001.md` | New | Not committed |

`git status --short` at the end:

```text
 M .gitignore
?? .agents/skills/
?? docs/engineering-audit/
```

Git shows `.agents/skills/` as one line. The only file in it that Git sees is the project skill.

---

## 3. Decisions

| Decision | Reason | Other way that was not taken |
|---|---|---|
| Keep `.agents/skills/` and `.claude/skills/` | `scripts/agents-sync.ts`, `.gitignore` and `dev-docs/agent-setup.md` are built on them | A second folder `.agent/`: no tool here reads it |
| Third-party skills stay on the computer, not in Git | `AGENTS.md`: "never committed". Four of them have a share-alike licence | Commit them: needs a change of `AGENTS.md` and a decision on the licence |
| `skills-lock.json` stays as it is | Its tool stores no commit and takes the newest version | Add 21 entries: the next restore would replace the checked files |
| `insecure-defaults` from an older commit | The newest version is not a skill any more | Leave it out: the brief asks for it |
| Folder names `vercel-react-best-practices` and `vercel-composition-patterns` | The name in the skill must match the folder | Rename inside the skill: breaks the link to its source |
| Pre-approval of `Bash` and `Write` removed | A review skill must not run commands without a question | Leave it: the brief asks to strip wide approvals |

---

## 4. Which skill for which task

**Every task:** start with `creelbox-phase4-guardrails`. End with `verification-before-completion`. For code also use `karpathy-guidelines`.
**A fault that you do not understand yet:** `systematic-debugging`, in every wave.
**Rule of thumb:** at most three more skills for one task. The table names them.

| Wave | Tasks | Skills |
|---|---|---|
| **Gate 0** | IMP-001, IMP-002 | `github-actions-security`, `bash-secure-scripting` |
| | IMP-003, IMP-004 | `supply-chain-risk-auditor` (ask the owner first), `differential-review` |
| | IMP-005 | None beyond the base |
| | IMP-006 | `insecure-defaults`, `differential-review` |
| **Wave 1** | IMP-007, IMP-008, IMP-012 to IMP-015 | `tdd`, `systematic-debugging` |
| | IMP-009, IMP-016 | `insecure-defaults` |
| | IMP-010 | `design-system-a11y`, `web-design-guidelines` |
| | IMP-011 | `testing-best-practices`, `python-secure-coding` |
| | IMP-017 | `mobile-a11y`, `a11y-code-review` |
| | IMP-018 | `github-actions-security` |
| | IMP-019 | `supply-chain-risk-auditor` (ask the owner first) |
| | IMP-020 | None beyond the base |
| **Wave 2** | IMP-021 to IMP-030, IMP-036, IMP-037 | `tdd`, `systematic-debugging` |
| | IMP-031, IMP-032 | `insecure-defaults`, `sharp-edges`, `differential-review`; for the Android engine also `python-secure-coding` |
| | IMP-033, IMP-035 | `sharp-edges`, `differential-review` |
| | IMP-034 | `insecure-defaults`, `bash-secure-scripting` (Linux launcher), `differential-review` |
| **Wave 3** | IMP-038 | `github-actions-security` |
| | IMP-039, IMP-043, IMP-046 | `tdd`, `systematic-debugging` |
| | IMP-040, IMP-041 | `tdd`, `vercel-composition-patterns`, `vercel-react-best-practices` |
| | IMP-042 | `tdd`, `sharp-edges` |
| | IMP-044, IMP-045 | `insecure-defaults`, `differential-review` |
| | IMP-047 | `python-secure-coding`, `testing-best-practices` |
| | IMP-048 to IMP-050 | `systematic-debugging` |
| **Wave 4** | IMP-051 | `a11y-testing-coach`, `webapp-testing`, `testing-best-practices` |
| | IMP-052 | `design-system-a11y`, `web-design-guidelines` |
| | IMP-053 to IMP-055 | `a11y-code-review`, `web-design-guidelines`, `vercel-composition-patterns` |
| | IMP-056 | `tdd`, `web-design-guidelines` |
| | IMP-057 | `design-system-a11y`, `mobile-a11y` |
| | IMP-058 | `mobile-a11y`, `a11y-code-review` |
| **Wave 5** | IMP-059 to IMP-061 | `github-actions-security`, `bash-secure-scripting`, `differential-review` |
| | IMP-062 | `supply-chain-risk-auditor` (ask the owner first) |
| | IMP-063, IMP-064 | `webapp-testing`, `testing-best-practices` |
| | IMP-065, IMP-066 | `testing-best-practices` |
| | IMP-067 | `systematic-debugging` |
| **Wave 6** | IMP-068, IMP-069 | `github-actions-security` |
| | IMP-070, IMP-081 | `sharp-edges`; for components in IMP-081 also `vercel-composition-patterns` |
| | IMP-071, IMP-073, IMP-078, IMP-079 | `tdd` |
| | IMP-072, IMP-074 | `python-secure-coding`; for IMP-072 also `supply-chain-risk-auditor` |
| | IMP-075 to IMP-077 | `vercel-react-best-practices`, only after measuring |
| | IMP-080 | `supply-chain-risk-auditor`, `github-actions-security` |

`skill-creator` is for changes to skills, not for a roadmap task.

**How to start a skill.** In Claude Code a skill starts by itself when the task matches its description, or with `/<name>`. Codex and OpenCode read `.agents/skills/` directly. A brief for a task can name its skills in one line, for example: "Use `creelbox-phase4-guardrails`, `tdd` and `verification-before-completion`."

**First task, IMP-007:** `creelbox-phase4-guardrails`, `systematic-debugging`, `tdd`, `verification-before-completion`.

---

## 5. Sync on this Windows computer

```text
$ bun run agents:sync
$ bun scripts/agents-sync.ts
agents:sync complete
```

- Exit code 0. A second run gave the same output and changed nothing.
- `.claude/skills/` has 22 entries. All are junctions, and each leads to the folder of the same name in `.agents/skills/`.
- The generated files `.mcp.json`, `opencode.jsonc` and `.codex/config.toml` have the same content as before.
- `git status` shows nothing of `.claude/skills/`.
- The running Claude Code session listed all 22 skills right after the sync.

---

## 6. Checks

This computer has Node 22.17.0. The repository asks for Node 24 (`.node-version`). Node 22 cannot load a `.ts` file by itself, so two checks were run twice: once as they are, and once with `NODE_OPTIONS=--experimental-strip-types`. "Before" is the result of the same command before any change.

### 6.1 Checks that the brief asks for

| Command | Before | After |
|---|---|---|
| `bun run agents:sync` | – | Exit 0, twice |
| `bunx vp test run tests/unit/agents-sync.test.ts` | Exit 1: 5 failed, 7 passed | Exit 1: the same 5 failed, 7 passed |
| `bun run check:tooling-contract` | Exit 1 (Node 22) | Exit 1 (Node 22) |
| The same with type stripping | Exit 0 | Exit 0 |
| `bun run check:loc` | Exit 0 | Exit 0 |
| `bunx vp fmt --check` | Exit 0 | Exit 0 |
| `bunx vp lint --deny-warnings` | Exit 1 (Node 22) | Exit 1 (Node 22) |
| The same with type stripping | Exit 0 | Exit 0 |
| Frontmatter, names, links, risk patterns (own read-only script) | – | Exit 0: 22 skills, 227 files, 0 failures |
| `python -X utf8 .agents/skills/skill-creator/scripts/quick_validate.py .agents/skills/creelbox-phase4-guardrails` | – | Exit 0 |

The 5 failed tests need the right to create file links, which a standard Windows account does not have (PLAT-039):

```text
Test Files  1 failed (1)
     Tests  5 failed | 7 passed (12)
Error: EPERM: operation not permitted, symlink 'mine.md' -> '<temporary folder>/CLAUDE.local.md'
```

Output of the other commands:

```text
[tooling-contract] OK - 4 workspace packages checked.
[check:loc] OK — 740 files, all ≤ 800 LOC
All matched files use the correct format.
Finished in 1451ms on 1756 files using 8 threads.
22 skills 227 files description chars 9310 failures 0
Skill is valid!
```

`check:tooling-contract` and `vp lint` on Node 22 without the option:

```text
code: 'ERR_UNKNOWN_FILE_EXTENSION'
TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".ts" for <repo>/tools/oxlint/anti-slop/index.ts
```

### 6.2 The full gate, which `AGENTS.md` asks for

`bun run check` ends with exit 1 on this computer. It stops at the first gate that fails and cancels the others, so they were run one by one.

| Gate | Result |
|---|---|
| `check:shell`, `check:loc`, `check:changelog`, `check:tooling-contract`, `check:locales`, `build:readme`, `check:app`, `check:pins` | Exit 0 |
| `check:static` (format, lint and types) | Exit 0: no warnings, lint errors or type errors in 1632 files |
| `check:tooling-parity` | Exit 0 alone (cancelled in the full gate) |
| `check:selection-parity` | Exit 0 alone: 0 differences (cancelled in the full gate) |
| `check:filename-parity` | Exit 1. Known: it can never pass on Windows (`M-178`, planned as IMP-012) |
| `knip` | Exit 1: `RangeError: Array buffer allocation failed`. Not enough memory; report `06` notes the same for this check |
| Unit tests | 12 known Windows failures and 102 failures from Node 22, see below |
| `packages:check`, parts `errors:check`, `control:check`, `packages:verify-metadata` | Exit 0 |
| `packages:check`, part `bridge:check` | Exit 1: 1 failed, 424 passed. The test needs the repository and the temporary folder on the same drive, see below |
| `packages:check`, part `mcp:check` | Exit 1: 1 test over its time limit of 5 seconds under load. The test file passed twice when run again alone (29 passed, 4 skipped) |

Unit tests, in three parts:

| Failed | Where | Cause |
|---|---|---|
| 10 | `agents-sync` (5), `ffmpeg-package-materializer` (4), `readme-relative-links` (1) | No right to create links (PLAT-039) |
| 2 | `startup-provision-profile` | `robocopy /COPYALL` needs administrator rights (MOD-010) |
| 102 | `subtitle-selection-parity` | Node 22 does not know the pattern `(?-i:…)`: `SyntaxError: Invalid regular expression`. Node 24 does |
| 5 | `i18n-english-only`, `push-guard`, `store-selector-guard` | Time limit while the computer was at 100 % load. All 15 tests of these files passed when run again alone |
| 5, and 4 files that did not start | Eight files in `tests/renderer/` | Same. All passed when run again; `download-profiles-home` needed a third try, because its worker did not start in time |

**New fault, found on the way.** `packages/yt-dlp-bridge/tests/subtitle-report.test.ts:68` expects a path on the drive of the repository, but gets one on the drive of the temporary folder:

```text
AssertionError: expected 'C:\elsewhere\Clip.en.srt' to be 'E:\elsewhere\Clip.en.srt'
```

It is not in the register `11`. It fails only on Windows, when the two folders are on different drives. The test makes the wrong assumption; no fault of the app was seen. It fits to IMP-012. It was not repaired here.

The rest of the unit tests passed: 9,580 tests in the three parts. No failure names a skill, `.agents/`, `.claude/` or `.gitignore`. There is no full run from before this task to compare with. The link between each failure and its cause comes from the error text and from report `06`.

### 6.3 Status

- **Implemented:** 21 third-party skills, the project skill, 22 links, the manifest, this report, two lines in `.gitignore`.
- **Tested successfully:** sync and repeat of the sync; links; frontmatter of 22 skills; links inside the skills; `check:loc`, format, lint and types, `check:tooling-contract` (with type stripping), `check:pins`, `check:shell`, `check:changelog`, `check:app`, both other parity checks; hash comparison of reports `00` to `12`, `package.json`, `bun.lock` and `skills-lock.json`; the four Python files of `supply-chain-risk-auditor` load, and its `--help` works.
- **Tested unsuccessfully:** `agents-sync.test.ts` (5 known failures), `check:filename-parity` (known), 2 more known groups of unit tests, `subtitle-selection-parity` (Node version), one test of `bridge:check` (two drives). None comes from this task.
- **Not tested:** whether the skills make the work of an agent better; the sync on macOS and Linux; Codex and OpenCode with the new skills; `supply-chain-risk-auditor` with the network, because it sends package names to outside services. Offline it stops with a clear message, as it should.
- **Blocked:** `knip` (memory of this computer).

---

## 7. Known limits

1. A fresh clone, another computer or a new worktree has only the project skill. The other 21 must be copied (manifest, section 7).
2. `bun run agents:skills:restore` would replace the checked `vercel-react-best-practices` with the newest version.
3. The reference files of the skills were searched and read in part, not word for word (manifest, section 3).
4. `joedevon/a11y-skills` (1 star, commit not signed) and `konstruktoid/agent-instructions-skills` (2 stars) have few users. Their text was checked, but nobody else vouches for them.
5. The line numbers in the guardrail skill belong to `39e722d1`. Its "today" and "target" parts must change when IMP-009, IMP-025, IMP-031, IMP-033, IMP-034 and IMP-040 are done.

## 8. Open points

1. **Rule on stacked pull requests.** `AGENTS.md` says "Don't stack PRs". The roadmap allows it in some places. The guardrail skill follows `AGENTS.md`. The roadmap was not changed.
2. **Where the 21 skills should live for other computers.** Today: only here. Other ways: a private copy, or a decision to commit those with a MIT or Apache-2.0 licence.
3. **`skills-lock.json`** still names four skills that nobody restored. Keep, update or empty it.
4. **The guardrail skill points to `docs/engineering-audit/`**, which is not in Git yet. Commit both together.
5. **Node 24 on this computer** would let the checks run as they are.
6. **The new test fault in `yt-dlp-bridge`** (section 6.2) needs a place in the register, for example in IMP-012.

## 9. Deviations from the brief

1. `.gitignore` got two lines. The brief does not list this file, but `dev-docs/agent-setup.md` asks for the lines; without them Git ignores the project skill.
2. Two skills have their full names `vercel-react-best-practices` and `vercel-composition-patterns`.
3. `insecure-defaults` comes from an older commit.
4. Most third-party skills were changed in a few places, instead of staying as they came. Two are the untouched source files: `verification-before-completion` and `karpathy-guidelines`.
5. The full gate, the unit tests and the package gates were run in addition.
