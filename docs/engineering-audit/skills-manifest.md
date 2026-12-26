# Skills Manifest (PREP-001)

| | |
|---|---|
| Project | Creelbox (desktop and Android) |
| Based on | commit `39e722d1`, roadmap `12` |
| Written | 2026-12-24 |
| Content | 21 third-party skills and 1 project skill in `.agents/skills/` |
| How it was done | `docs/engineering-audit/implementation-reports/PREP-001.md` |

Words used here:

- **Skill:** a folder with a `SKILL.md` that a coding agent reads when a task matches its description.
- **Pin:** the exact commit of the source repository from which the files were taken.
- **Left out:** a file of the source that was not installed. **Changed:** a text that was edited after the copy.

`AGENTS.md`, the ADRs and `creelbox-phase4-guardrails` win over every third-party skill in this list.

---

## 1. Installed skills

"Files" counts everything in the installed folder, with `UPSTREAM.md` and a licence file if there is one. Every skill passed the checks in section 3. The full pins are in section 2.

| Skill | Source repository | Pin | Licence | Files | Vetting notes | Phase 4 use |
|---|---|---|---|---|---|---|
| `creelbox-phase4-guardrails` | This repository | – | Project | 1 | Written for PREP-001; facts checked in the code at `39e722d1` | All tasks |
| `systematic-debugging` | obra/superpowers | `522986da` | MIT | 8 | Changed: links to plugin skills, `npm test` | All; most in Waves 1 to 3 |
| `verification-before-completion` | obra/superpowers | `522986da` | MIT | 3 | Unchanged | All |
| `karpathy-guidelines` | multica-ai/andrej-karpathy-skills | `2c606141` | MIT ¹ | 2 | Unchanged | All |
| `tdd` | mattpocock/skills | `688f28b1` | MIT | 5 | Changed: links to two skills that are not here; the tests named in a roadmap task count as agreed | Waves 1 to 4, 6 |
| `testing-best-practices` | adewale/testing-best-practices | `bd48fe3e` | MIT ¹ | 21 | Left out: Go and Rust. Changed: `npx`, download of a mutation tool on demand | Waves 1, 3, 4, 5 |
| `differential-review` | trailofbits/skills | `c8b88217` | CC-BY-SA-4.0 ² | 7 | Changed: `Write` and `Bash` no longer pre-approved, `git checkout` of old commits, report on the Desktop, links to missing agents and skills | Gate 0, Waves 2, 3, 5 |
| `insecure-defaults` | trailofbits/skills | `9ea55c59` ³ | CC-BY-SA-4.0 ² | 4 | Changed: `Bash` no longer pre-approved | Gate 0, Waves 1, 2, 3 |
| `sharp-edges` | trailofbits/skills | `c8b88217` | CC-BY-SA-4.0 ² | 11 | Left out: seven languages that are not used here. Changed: link to a missing agent | Waves 2, 3, 6 |
| `supply-chain-risk-auditor` | trailofbits/skills | `c8b88217` | CC-BY-SA-4.0 ² | 7 | Left out: its tests and `uv` files. Changed: `Write` and `Bash` no longer pre-approved, `uv run` | Gate 0, Waves 1, 5, 6 |
| `github-actions-security` | konstruktoid/agent-instructions-skills | `8c6b5e01` | Apache-2.0 | 9 | Changed: rank below `AGENTS.md`, request for tools and hosts removed, "ask first" before a tool is downloaded | Gate 0, Waves 1, 3, 5, 6 |
| `bash-secure-scripting` | konstruktoid/agent-instructions-skills | `8c6b5e01` | Apache-2.0 | 10 | Changed: rank below `AGENTS.md`, request for tools removed, one shared file moved inside | Gate 0, Waves 2, 5 |
| `python-secure-coding` | konstruktoid/agent-instructions-skills | `8c6b5e01` | Apache-2.0 | 10 | Changed: same as `bash-secure-scripting` | Waves 1, 2, 3, 6 |
| `vercel-react-best-practices` ⁴ | vercel-labs/agent-skills | `18e8440f` | MIT ¹ | 72 | Left out: compiled copy of all rules. Changed: `npx svgo`; note that Next.js and server rules do not apply | Waves 3, 6 |
| `vercel-composition-patterns` ⁴ | vercel-labs/agent-skills | `18e8440f` | MIT ¹ | 10 | Left out: compiled copy of all rules | Waves 3, 4, 6 |
| `web-design-guidelines` | vercel-labs/agent-skills | `18e8440f` | MIT ¹ | 3 | Changed: the section that downloads new rules with `curl` is gone | Waves 1, 4 |
| `a11y-code-review` | joedevon/a11y-skills | `58607bfc` | MIT ¹ | 19 | Left out: e-mail. Changed: no download of remote images, note on WCAG 2.1 AA | Waves 1, 4 |
| `design-system-a11y` | joedevon/a11y-skills | `58607bfc` | MIT ¹ | 2 | Note with the token files of this repository | Waves 1, 4 |
| `mobile-a11y` | joedevon/a11y-skills | `58607bfc` | MIT ¹ | 2 | Note: the app is a WebView; React Native, iOS and Compose do not apply | Waves 1, 4 |
| `a11y-testing-coach` | joedevon/a11y-skills | `58607bfc` | MIT ¹ | 3 | Changed: global install and `npx` scanners removed, sample CI workflow removed | Wave 4 |
| `skill-creator` | anthropics/skills | `719bc4d7` | Apache-2.0 | 12 | Left out: seven files (nested agent sessions, result viewer). Changed: their steps | When a skill is written or changed |
| `webapp-testing` | anthropics/skills | `719bc4d7` | Apache-2.0 | 6 | Left out: `with_server.py`. Changed: use the Playwright of this repository | Waves 4, 5 |

1. The licence is stated in the README of the source (for `karpathy-guidelines` and two Vercel skills also in the skill itself, for `testing-best-practices` also in its `package.json`). The source has no licence file.
2. Creative Commons Attribution-ShareAlike. A changed copy that is passed on must keep the same licence. These files stay on the computer and are not committed. Do not copy their text into code or documents of this repository.
3. The newest version of `insecure-defaults` is a different thing: since commit `82e8e0ad7791805662aa5570230c64c8b8b9ee16` (2026-08-05) it is a workflow of several agents without a `SKILL.md`. The pin is the last commit before that.
4. The brief calls these `react-best-practices` and `composition-patterns`. Those are the folder names of the source. The skills call themselves `vercel-…`, and the folder must have the name of the skill. `skills-lock.json` also uses `vercel-react-best-practices`.

---

## 2. Pins

All pins are the newest commit of `main` on 2026-12-24, except the older pin of `insecure-defaults`.

| Source repository | Exact commit | Signed on GitHub |
|---|---|---|
| https://github.com/obra/superpowers | `522986dabe61efd8bee711a6ffe30df679cf6195` | Yes |
| https://github.com/multica-ai/andrej-karpathy-skills | `2c606141936f1eeef17fa3043a72095b4765b9c2` | Yes |
| https://github.com/mattpocock/skills | `688f28b1fffc493a91d0d92f4a41ec1a8a853194` | Yes |
| https://github.com/adewale/testing-best-practices | `bd48fe3edf05e2c8371aa517557fe530c1a1cf65` | Yes |
| https://github.com/trailofbits/skills | `c8b882174a4a67ef0ff56ea9eb1f02fd62e764e5` | Yes |
| https://github.com/trailofbits/skills (`insecure-defaults` only) | `9ea55c598763f7cb87ab56933d773d7dc34344a0` | Yes |
| https://github.com/konstruktoid/agent-instructions-skills | `8c6b5e01354accf2c6bedba3499e8fe83b2e6160` | Yes |
| https://github.com/vercel-labs/agent-skills | `18e8440f8e9eebe072fe1617bf19af957e942a97` | Yes |
| https://github.com/joedevon/a11y-skills | `58607bfcc50314d1f509629ce7b4017dacbbcdd5` | **No** |
| https://github.com/anthropics/skills | `719bc4d770751e89b8937629f83a2f87bcdef070` | Yes |

`web-design-guidelines` holds a copy of the rules of https://github.com/vercel-labs/web-interface-guidelines at `434b7f91364665f2f733b310ec54809bf8f37937` (MIT). The SHA-256 of that file matches the value that the skill states.

### Fingerprints of the installed folders

The fingerprint shows whether an installed folder is still the vetted one. It is the start of a SHA-256 over all files of the folder, in the order of their names. In Git Bash:

```bash
cd .agents/skills/<name> && find . -type f | LC_ALL=C sort | xargs cat | sha256sum | cut -c1-16
```

| Skill | Fingerprint | Skill | Fingerprint |
|---|---|---|---|
| `a11y-code-review` | `7e462ec60271c11a` | `skill-creator` | `34c60358da27ebad` |
| `a11y-testing-coach` | `265b42c10ef8a4a4` | `supply-chain-risk-auditor` | `744472e6f362fd02` |
| `bash-secure-scripting` | `178c6612401d28b2` | `systematic-debugging` | `f681d4dd4e3de356` |
| `design-system-a11y` | `9e29134b767f6919` | `tdd` | `d84e58f7f55c6851` |
| `differential-review` | `05573f0a22fbc048` | `testing-best-practices` | `b337546d6891ffc4` |
| `github-actions-security` | `3a54ca4dd2c376d9` | `vercel-composition-patterns` | `3b0e9d55bff6c4d0` |
| `insecure-defaults` | `df2e4b5b8d97fb18` | `vercel-react-best-practices` | `9af22601f1034ded` |
| `karpathy-guidelines` | `fb0c28ad19f43134` | `verification-before-completion` | `03d716142dd95169` |
| `mobile-a11y` | `ded3a6b48e1ef715` | `web-design-guidelines` | `9413202522b0d8e2` |
| `python-secure-coding` | `840aaf4ea3acc1d7` | `webapp-testing` | `1d3c627e6cfab432` |
| `sharp-edges` | `e77f0f0124b69cc6` | | |

The project skill has no fingerprint, because Git tracks it.

---

## 3. What was checked

| Check | Result |
|---|---|
| `curl … \| sh`, global installs, downloads of instructions at run time | Found in 6 skills as something to do. Removed or turned into "ask first" (section 4) |
| `allowed-tools` that are too wide | Found in 3 skills (`Bash`, `Write`). Reduced to `Read Grep Glob`. The other skills pre-approve nothing, except `sharp-edges`, which already had `Read Grep Glob` |
| Text that ranks itself above `AGENTS.md` | Found in 3 skills. Turned round: `AGENTS.md` and the ADRs win |
| Text hidden from readers, prompt injection, tracking addresses, encoded blocks, binary files | None found |
| Scripts | 8 files left out because of their behaviour (section 4), 4 because they are only the tests of a script |
| Frontmatter | All 22 parse as YAML. `name` equals the folder name. `description` is not empty |
| Links | Every link to a file inside a skill leads to a file |
| Licences | MIT, Apache-2.0, CC-BY-SA-4.0. No unknown licence |

How deep the reading went: every `SKILL.md` and every script that stayed was read, with one exception. Of the collector in `supply-chain-risk-auditor` only the code that uses the network, starts processes, writes the cache and handles the token was read in full; the rest was searched for patterns. The reference files were searched for patterns, and the lines that give an instruction were read. They were not read word for word.

---

## 4. What was removed for safety

| Skill | Removed or changed | Reason |
|---|---|---|
| `differential-review`, `insecure-defaults`, `supply-chain-risk-auditor` | Pre-approval of `Bash` and `Write` | While such a skill is active, commands run without a question to the user |
| `differential-review` | `git checkout <old commit>` in the working copy | Can disturb work that is not committed |
| `differential-review` | Fallback that writes the report to the Desktop | Writes outside the repository |
| `web-design-guidelines` | `curl` for new rules | Brings unchecked instructions into a session |
| `a11y-code-review` | Download of images from addresses found in code | Fetches content from addresses that someone else controls |
| `a11y-testing-coach` | `npm install -g @axe-core/cli`, `npx` scanners, a sample workflow with unpinned actions | Global install; breaks the pin rule |
| `vercel-react-best-practices`, `testing-best-practices` | `npx` commands that download a tool | `npx` is not allowed here |
| `github-actions-security` | `docker run` and `uvx` without a question | Now "ask first" |
| `github-actions-security`, `bash-secure-scripting`, `python-secure-coding` | A block that requests shell tools and network hosts, and a sentence that treats rules of the repository as mere data | `AGENTS.md` must win |
| `skill-creator` | `run_eval.py`, `run_loop.py`, `improve_description.py`, `generate_report.py` | Start nested agent sessions and write into `.claude/commands/` |
| `skill-creator` | `generate_review.py`, `viewer.html`, `eval_review.html` | Loads a script from a web CDN; ends whatever program holds its port |
| `webapp-testing` | `with_server.py` and the advice not to read scripts | Runs its argument through a shell, which hides the real command; on Windows the server stays running |

Three skills still name commands that use the network. Each says so in its local note or at the command:

- `supply-chain-risk-auditor` sends the names and versions of the audited packages to eight public services. For GitHub it uses the token of the `gh` program. Start it only when the owner agrees.
- `github-actions-security` names a container image and a Python package. Ask before the download.
- `python-secure-coding` names `ruff`, `ty` and `uv`. They are not used here; report these checks as "not run".

---

## 5. Looked at and not installed

| Source | Decision | Reason |
|---|---|---|
| `FelixGraeber/claude-android-audit-skill` | Rejected in the brief | Made for Jetpack Compose, only for audits, may install packages at run time. The Android app here is a Capacitor WebView |
| `jojojobring/claude-skills` | Rejected in the brief | Old copy of another repository, no stars |
| obra/superpowers: `brainstorming`, `writing-plans`, `executing-plans`, `subagent-driven-development` | Not installed | A second planning method beside the roadmap |
| trailofbits/skills: smart contracts, Rust, C and C++, Burp, YARA | Not installed | Nothing of this in Creelbox |
| trailofbits/skills: `insecure-defaults` at the newest commit | Older pin used | Not a skill any more (note 3) |
| joedevon/a11y-skills: `document-a11y`, `markdown-a11y` | Not installed | Not part of the roadmap |
| The four entries of `skills-lock.json` (`jscpd`, `react-best-practices`, `shadcn`, `vercel-react-best-practices`) | Not restored | They come through a tool that takes the newest version without a check. See section 7 |

The two repositories that the brief rejected were not downloaded. The reasons are those of the brief.

---

## 6. How the folders stay in step

- **`.agents/skills/` is the source.** Codex and OpenCode read it directly. **`.claude/skills/` holds only links to it.** `bun run agents:sync` makes them.
- There is no `.agent/` folder (singular). No script, document or tool setting of this repository names one, so none was made.
- **Windows:** the script makes junctions with a full path. They need no administrator rights. If the repository moves to another folder, run `bun run agents:sync` again.
- **macOS and Linux:** the script makes symbolic links with a relative path. This was read in the script, not run.
- A change in `.agents/skills/` shows in `.claude/skills/` at once, because it is the same file. Only a new or a removed skill needs a new sync. The sync removes links that lead nowhere.
- **Git:** `.claude/skills/` and `.agents/skills/*` are ignored. A project skill gets two lines in `.gitignore`. Only `creelbox-phase4-guardrails` has them. Third-party skills are never committed (`AGENTS.md`, "Agent setup").

---

## 7. Keep in mind

1. **Do not run `bun run agents:skills:restore`.** It downloads the newest version of four skills and replaces the checked `vercel-react-best-practices`.
2. **A fresh clone or a new worktree has only the project skill.** Copy the folder `.agents/skills/` from this computer, then run `bun run agents:sync`.
3. **`git clean -fdx` deletes the third-party skills.** Git cannot bring them back. Keep a copy of the folder.
4. **To update a skill:** take the new commit into an empty folder outside the repository, read what changed, repeat the checks of section 3 and the changes of section 4, and update the pin and the fingerprint here. Each folder lists its own changes in `UPSTREAM.md`.
5. **Cost:** the names and descriptions of all 22 skills have about 9,300 characters. An agent loads them in every session. The rest loads only when a skill is used.
