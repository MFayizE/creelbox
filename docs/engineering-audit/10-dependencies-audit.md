# Creelbox Engineering Audit 10: Dependencies, Licensing and Technical Debt

| | |
| --- | --- |
| Task | AUD-010 (Phase 1, Wave 5, Part 3) |
| Commit | `39e722d1`, branch `main` |
| Date | 2026-12-24. All outside sources were asked on this day |
| Method | Read-only: manifests, lockfiles, documents, installed packages; small scripts that count and compare; public databases for advisories, versions and licences. No install, build, test run or change |
| Earlier reports | `00` to `09`; their findings are referenced, not repeated |

**Evidence classes.** `VERIFIED (measured)`: counted or tried by a script. `VERIFIED`: read in a file or an official source. `LIKELY`, `POSSIBLE`: a conclusion, not seen. `NOT VERIFIED`: could not be checked. `NOT APPLICABLE`: does not exist here.

**Severity.** `P0`: a shipped hole that is being used, or distribution must stop. `P1`: a duty or protection that is plainly missing in files that are already public. `P2`: a known weak part that is shipped, a protection that works in reverse or not at all, or a measured break in the release tools. `P3`: upkeep. Holes that exist only in tools never get more than `P2`.

**Limits.** The licence parts are an engineering view, not legal advice. "Reachable" was judged by reading code; nothing was attacked. The bundled files were not taken apart to see which of the shipped npm packages survive bundling. The names in the advisory databases were queried by package name; Vite inside `vite-plus` is therefore covered only through the entries of `vite-plus`.

## 1. Executive Dependencies & Technical Debt Summary & Severity Breakdown (P0–P3)

### 1.1 Result in short

The dependency base is in good order for a project of this size. Every direct package has an exact version, every lockfile entry has a checksum, nothing comes from Git or an unknown server, and the list of shipped packages is honest. No shipped npm package has a high or critical advisory. The open points are of four kinds:

1. **Licence texts are missing in the apps.** The Android app contains no notices and no GPL text; the desktop apps miss the GPL text; the notice file covers a small part of what is shipped (DEBT-001 to DEBT-003). Version 1.0.0 is already public, so this comes first.
2. **The advisory check looks at the wrong half.** npm is watched. FFmpeg, QuickJS-ng, Chromium, Node, Python and OpenSSL are not, and FFmpeg and QuickJS-ng are behind security repairs now (DEBT-004 to DEBT-006).
3. **The overrides have aged.** Of 24, four are needed, eleven do nothing useful and nine do harm. Two of the nine keep shipped packages on versions with advisories (DEBT-007, DEBT-008, DEBT-011).
4. **Code without a decision.** Agent control, the Workers and parts of the fork documents wait for a yes or no (DEBT-015, DEBT-017, DEBT-018).

**OWASP A06, "Vulnerable and Outdated Components", was `NOT VERIFIED` in report `01`. It is now checked: partly met.** Shipped npm code: 10 advisories, none high, none with a practical way in. Shipped native code: behind on security repairs in Electron (MOD-001), FFmpeg and QuickJS-ng. Tools: 46 advisories, 2 critical.

**Before the next release:** DEBT-001, DEBT-002 (at least the wrong statements), DEBT-003, DEBT-004, DEBT-007 and MOD-001. Take DEBT-005 as soon as version 0.19.0 is seven days old.

### 1.2 Severity breakdown

| Severity | Count | Findings |
| --- | --- | --- |
| `P0` Critical | 0 | – |
| `P1` High | 1 | DEBT-001 |
| `P2` Medium | 9 | DEBT-002 to DEBT-010 |
| `P3` Low | 8 | DEBT-011 to DEBT-018 |
| **Total** | **18** | |

### 1.3 Index of findings

| ID | Severity | Evidence | Area | Finding |
| --- | --- | --- | --- | --- |
| DEBT-001 | `P1` | `VERIFIED (measured)`, `LIKELY` | Licence; all apps | Published apps do not carry the licence texts that must travel with them |
| DEBT-002 | `P2` | `VERIFIED (measured)` | Licence; notices | The notices name 16 of 189 shipped npm packages, and three statements in them are wrong |
| DEBT-003 | `P2` | `VERIFIED (measured)` | Licence; origin | Four documents promise the original author's copyright notice, but it is in neither file they name |
| DEBT-004 | `P2` | `VERIFIED (measured)`, `POSSIBLE` | FFmpeg; desktop | FFmpeg is pinned to 9.0.2, while 9.0.3 closes published holes |
| DEBT-005 | `P2` | `VERIFIED`, `POSSIBLE` | QuickJS-ng; Android | QuickJS-ng 0.18.0 in the Android app misses security repairs, and its makers will not announce them |
| DEBT-006 | `P2` | `VERIFIED (measured)` | Advisory check; native parts | No check looks at the native parts that Creelbox ships |
| DEBT-007 | `P2` | `VERIFIED (measured)` | Overrides; desktop | Two overrides that were meant as security repairs now keep shipped packages on vulnerable versions |
| DEBT-008 | `P2` | `VERIFIED (measured)`, `POSSIBLE` | Overrides; tools | The `brace-expansion` override breaks three installed versions of `minimatch` |
| DEBT-009 | `P2` | `VERIFIED (measured)` | npm; Android | The seven-day waiting rule does not apply to the Android packages |
| DEBT-010 | `P2` | `VERIFIED (measured)` | npm; tools | 46 published holes in build and test tools, two of them critical; 22 can be closed now |
| DEBT-011 | `P3` | `VERIFIED (measured)` | Overrides; tools | Eleven overrides do nothing useful, and one does not do what it says |
| DEBT-012 | `P3` | `VERIFIED (measured)` | Lockfile; desktop, tools | Updating a direct package leaves old nested copies behind, also in shipped code |
| DEBT-013 | `P3` | `VERIFIED (measured)`, `POSSIBLE` | Python; Android | Python, OpenSSL and SQLite in the Android app can be updated only when Chaquopy is |
| DEBT-014 | `P3` | `VERIFIED (measured)` | Licence; FFmpeg downloads | The project's own FFmpeg downloads offer no source code or licence text; both exist only at the original project |
| DEBT-015 | `P3` | `VERIFIED` | Workers | The Cloudflare Workers belong to no package, have no lockfile entry of their own and serve the original project's address |
| DEBT-016 | `P3` | `VERIFIED (measured)` | npm; tools | A few large, old or broken packages are kept for very small jobs |
| DEBT-017 | `P3` | `VERIFIED (measured)` | Dormant feature | The switched-off agent control costs about 12,800 lines of upkeep |
| DEBT-018 | `P3` | `VERIFIED` | Documents | Documents about dependencies and the fork describe an earlier state |

## 2. Prior-Audit Dependency & Debt Cross-Reference (SEC through CICD)

These findings already cover dependency or debt topics. They keep their number and severity. The last column says what this audit adds.

| ID | Severity | Title in the earlier report | What this audit adds |
| --- | --- | --- | --- |
| SEC-002 | `P2` | The signed runtime index cannot work for this fork, and the app silently uses an unsigned path for yt-dlp (R-01) | FFmpeg updates reach users only with an app release while this is open (DEBT-004) |
| SEC-022 | `P3` | The README's privacy statements do not match the code (D-09) | Not repeated; see DEBT-018 for the other documents |
| SEC-030 | `P3` | Android's downloaded code and build inputs rely on version numbers or same-server hashes | Versions checked: none of the Gradle or Python parts has a known advisory |
| SEC-032 | `P3` | Hardening points in the unreleased control API | Condition for DEBT-017 |
| SEC-033 | `P3` | Hardening points in the Cloudflare Workers (R-10) | Packages, size and address of the Workers (DEBT-015) |
| ARCH-013 | `P2` | Quality gates stop at the edge of `src/` (R-13) | Same border as DEBT-009: rules stop before `apps/android` |
| ARCH-022 | `P3` | Half of the bridge planner is unused, and its publishing notes are wrong | Badges and licence of the package looked at; no new point |
| ARCH-023 | `P3` | The test-only check can never report anything; dead code remains | No new point |
| ARCH-025 | `P3` | Android's architecture is not recorded, and its plan contradicts the code | No new point |
| ARCH-027 | `P3` | Template leftovers, undeclared dependencies, unreferenced scripts (R-18) | No new point |
| PERF-032 | `P3` | Every font is shipped twice, in a format that no supported browser needs | The font licence is met either way |
| MOD-001 | `P2` | Electron and Node pins are behind published security releases | 51 Chromium and 16 Node repairs counted; OSV reports none of them (DEBT-006) |
| MOD-002 | `P2` | Two Electron APIs in use are removed in Electron 46 and 47 | One more cost of the sleeping agent control (DEBT-017) |
| MOD-003 | `P2` | Android declares no usable minimum WebView version | No new point |
| MOD-004 | `P2` | yt-dlp versions are pinned by hand in four places (R-08) | No advisory for yt-dlp 2026.12.12 |
| MOD-006 | `P2` | Python 3.11 reaches end of life in October 2027 | Exact Python and OpenSSL versions in the app (DEBT-013) |
| MOD-008 | `P3` | Overrides silently cancel two dependency updates (R-15) | Same cause as DEBT-007; both entries are rated in section 5.1 |
| MOD-009 | `P3` | Node type definitions are two major versions ahead (R-16) | No new point |
| MOD-011 | `P3` | The test-only check is a broken copy of a Knip feature | `madge` brings 82 packages for the broken script (DEBT-016) |
| MOD-012 | `P3` | A leftover switch hides TypeScript 7 blockers | Still right |
| MOD-015 | `P3` | Unused Tailwind and template build steps on Android | No new point |
| MOD-016 | `P3` | The download client ignores the system and app proxy | Removing the download client would also remove `ip-address` from the app (DEBT-007) |
| MOD-022 | `P3` | Window position relies on a library last released in 2018 | Still the oldest direct package |
| CICD-001 | `P1` | Publishing the website removes the Flatpak repository that installed copies update from | Counts for FORK_SETUP item 6 |
| CICD-006 | `P2` | The jobs for Scoop, Homebrew and Flatpak cannot be repeated safely and can put an old version back | Counts for FORK_SETUP item 6 |
| CICD-007 | `P2` | The Flatpak signing key is used inside a container that others can change at any time | No new point |
| CICD-012 | `P2` | The check for known security holes counts Electron as a tool, runs only when two files change, and blocks nothing | Listing Electron as shipped is right but not enough: the database has no entry (DEBT-006) |
| CICD-018 | `P3` | Dependabot does not see several things that the project ships or builds with | Adds the waiting rule for `apps/android` (DEBT-009) |
| CICD-022 | `P3` | The two Cloudflare Workers are never built in CI and are deployed by hand with any tool version | The missing manifest (DEBT-015) |
| CICD-025 | `P3` | The documents describe a release with WinGet, npm and four workflows that do not exist | The remaining documents (DEBT-018) |
| CICD-026 | `P3` | Checksums are made from files that were downloaded again, and there is no parts list for a release | A parts list would also feed the notices (DEBT-002) |
| CICD-027 | `P3` | Two leftovers in the build scripts invite mistakes | No new point |

Two observations have no number in earlier reports: the three unused settings `rememberLastOutputDir`, `shareInlineCardDismissed` and `shareHighValueBannerDismissed` (report `05`, list of small observations), and the document errors `D-06`, `D-07`, `D-08`, `D-10` and `D-12` (report `00`). The first is in the ledger (section 8.4), the second in DEBT-018. Report `04` kept FFmpeg 9.0.2 and planned 9.0.3 for the next rebuild; DEBT-004 gives the reason to do it now.

## 3. Multi-Ecosystem Dependency Inventory Closure (Workers, Flatpak, Lockfiles, bunfig.toml)

This closes the gaps of the inventory in report `00`.

### 3.1 All ecosystems

| Ecosystem | Where | Contents | Pinned how | Watched by |
| --- | --- | --- | --- | --- |
| npm, desktop and tools | `package.json`, `bun.lock` | 44 direct shipped, 63 direct tools, 24 overrides; 1,357 package versions, 189 of them shipped | Exact, SHA-512 | Dependabot, `deps:vuln` |
| npm, own packages | `packages/*/package.json` | 4 packages, all private: `zod`, `@modelcontextprotocol/server` | Through the root lockfile | As above |
| npm, Android | `apps/android/package.json`, `apps/android/bun.lock` | 7 shipped Capacitor packages; 98 package versions, 8 of them shipped | Exact, SHA-512, **no waiting rule** (DEBT-009) | Nobody (CICD-012, CICD-018) |
| Gradle | `apps/android/android/build.gradle`, `apps/android/android/variables.gradle` | Android Gradle plugin 9.4.1, google-services 4.5.0, Chaquopy 17.2.0, AndroidX | Version only, no checksums (SEC-030) | Nobody |
| Python | `apps/android/android/app/build.gradle` | yt-dlp 2026.12.12, yt-dlp-ejs 0.9.0 | Version only (SEC-030) | Nobody (MOD-004) |
| Native, Android | `apps/android/scripts/fetch-quickjs.ts`; through Chaquopy | QuickJS-ng 0.18.0; Python 3.11.17, OpenSSL 3.5.9, SQLite 3.53.4 | SHA-256; through Chaquopy | Nobody (DEBT-006) |
| Native, desktop | `package.json`, `src/main/services/binary/FfmpegPackagePins.ts` | Electron 45.7.0 (Chromium 156.0.8078.129, Node 24.23.0), FFmpeg 9.0.2 | Exact; SHA-256 | Dependabot for Electron only |
| yt-dlp, desktop | Runtime index | Newest approved version | Hash from the same server (SEC-002) | Daily job of the project |
| Flatpak | `flatpak/io.github.MFayizE.Creelbox.yml.in` | See 3.3 | Branch `25.08`, no commit | Nobody (CICD-018) |
| Workers | `workers/` | See 3.2 | Through the root lockfile; `wrangler` not at all | Nobody (CICD-022) |
| GitHub Actions | `.github/workflows/` | 12 different actions from 5 publishers | Commit SHA | Dependabot |

### 3.2 Workers

| | `feedback-upload` | `feedback-viewer` |
| --- | --- | --- |
| Own `package.json` or lockfile | No | No |
| Packages used | `zod` (root, shipped list) | `jose` 6.3.1 (root, tools list, only for this) |
| Size | 5 files, 14,909 lines, of which 14,483 generated types | 9 files, 794 lines |
| Compatibility date | 2026-06-08 | 2026-10-23 |
| Addresses | `orionus.dev`, `creelbox.orionus.dev` | `orionus.dev` |
| Deploy tool | `bunx wrangler deploy`, newest version each time | Same |
| Used by the app | No (`FEEDBACK_CONFIGURED` is false) | No |

### 3.3 Flatpak

The template builds one module from the finished tar.gz and checks its SHA-256. It rests on `org.freedesktop.Platform` and `Sdk` 25.08 and on `org.electronjs.Electron2.BaseApp` 25.08. No further libraries are built. The BaseApp project already has branches for 26.08, so a move is due during 2027. Which library versions the platform contains was not listed: `NOT VERIFIED`. The Flatpak is the only package that installs the GPL text.

### 3.4 Lockfile health

| | `bun.lock` | `apps/android/bun.lock` |
| --- | --- | --- |
| Lines, format version | 3,285, version 1 | 218, version 2 |
| Package versions / names | 1,357 / 1,134 | 98 / 94 |
| Reached from `dependencies` | 189 | 8 |
| Entries without SHA-512 | 0 | 0 |
| From Git, a file or another registry | 0 | 0 |
| Names in more than one version | 185 (75 with different major versions) | Few |
| Overrides equal to `package.json` | Yes, all 24 | None |

Most doubled: `commander` (6 versions), `fs-extra`, `lru-cache` and `minimatch` (5 each), `entities`, `semver`, `type-fest` and `which` (4 each). Doubled in shipped code: `semver`, `tldts-core`, `lru-cache`, `minipass` and a few more. See DEBT-012.

### 3.5 bunfig.toml

The settings (isolated linker, seven days of waiting, no automatic install) apply to the root and its four packages. They do **not** apply to `apps/android`, which is not a workspace and has no such file. Ten of its 98 packages were younger than seven days when they were locked. See DEBT-009.

## 4. Known Vulnerability & Advisory Audit (OWASP A06 Resolution)

### 4.1 Result for each ecosystem

| Ecosystem | Asked | Shipped | Tools only | Remark |
| --- | --- | --- | --- | --- |
| npm, root | 1,357 versions | **10**: 8 moderate, 2 low, in 3 packages | **46**: 2 critical, 37 high, 7 moderate | OSV and `bun audit` agree on the shipped packages |
| npm, Android | 98 versions | `0 known advisories` | `0 known advisories` | OSV and `bun audit` |
| Electron 45.7.0 | 1 | `0 known advisories` in OSV; **behind** three Chromium updates (51 repairs, 5 critical) and one Node security release | – | MOD-001, DEBT-006 |
| FFmpeg 9.0.2 | NVD, 304 entries since 2026-09-20 | **241** entries name 9.0.2; 9 name 9.0.3 as the repair | – | Most cannot be reached; DEBT-004 |
| QuickJS-ng 0.18.0 | Project page, OSV | `0 known advisories`; **behind** the repairs in 0.19.0 | – | No CVE numbers any more; DEBT-005 |
| Python 3.11.17 | OSV | 19 entries, 3 near used functions | – | Through Chaquopy; DEBT-013 |
| OpenSSL 3.5.9 | Project change list | 13 entries, all low | – | Through Chaquopy; DEBT-013 |
| PyPI: yt-dlp, yt-dlp-ejs | 2 | `0 known advisories` | – | OSV knows 22 entries for older yt-dlp versions, so the source is meaningful |
| Gradle and AndroidX | 16 | `0 known advisories` | `0 known advisories` | Weak statement: OSV has no entry for any version of 15 of the 16 |
| GitHub Actions | 12 actions | – | `0 known advisories` | One entry exists for `actions/download-artifact` before 4.1.3; 8.0.2 is used |
| Flatpak platform 25.08 | – | `NOT VERIFIED` | – | No list of contents was read |
| `wrangler` | – | – | 4 entries for some versions | Not pinned, so no version can be judged; CICD-022 |
| Workers | `zod`, `jose` | – | `0 known advisories` | Part of the root lockfile |

### 4.2 Vulnerability & Advisory Audit Table, npm root

"Refresh" is the version that Bun may choose without any change to a parent package, at least seven days old. "Left" is the number of advisories that remain then.

| Package and version | Shipped | Advisories (repaired in) | Used by | Way in | Refresh | Left |
| --- | --- | --- | --- | --- | --- | --- |
| `ip-address@10.5.0` | **Yes** | GHSA-2vr4-cq9g-pvrc / CVE-2026-101910, moderate (10.5.1)<br>GHSA-h3mg-xc3c-68pw / CVE-2026-101911, moderate (10.7.1)<br>GHSA-j6r3-76f7-8jcv / CVE-2026-101912, moderate (10.7.1)<br>GHSA-rpw4-54j3-4h4q / CVE-2026-101913, moderate (10.5.1)<br>GHSA-rxp7-6hxx-x8q5 / CVE-2026-111997, moderate (10.7.4) | Download client, SOCKS proxy | Only with a SOCKS proxy; input from that proxy | 10.7.7, blocked by the override | 0 |
| `fast-uri@3.1.8` | **Yes** | GHSA-w74x-v6f9-j3xg / CVE-2026-110306, moderate (3.1.9)<br>GHSA-wjr9-j795-jxcr / CVE-2026-110180, moderate (3.1.9)<br>GHSA-333x-w4r6-6crp / CVE-2026-110725, low (3.1.9)<br>GHSA-xhq7-xmqj-769h / CVE-2026-110095, low (3.1.9) | Settings store | Never called | 3.1.9, blocked by the override | 0 |
| `semver@7.7.4` | **Yes** | GHSA-rfgr-cjwv-66j6 / CVE-2026-137201, moderate (7.8.6) | `electron-updater`, `@npmcli/fs`; also tools | Only for version ranges from outside; none | 7.8.6 for `@npmcli/fs`; none for `electron-updater` (`~7.7.3`) | 1, updater copy |
| `vite-plus@1.1.0` | No, tools | GHSA-p4f5-76q4-ffq7 / CVE-2026-140097, critical (1.5.1)<br>GHSA-5qr3-w62x-jmwx / CVE-2026-137191, high (1.5.1)<br>GHSA-p79r-mf8q-r78h / CVE-2026-137190, high (1.5.1)<br>GHSA-p458-7748-mcp3 / CVE-2026-112948, moderate (1.3.0) | Build and test tool | Dev server listens on the own computer only | Exact pin; 1.5.1 closes all | 0 |
| `cross-spawn@7.0.6` | No, tools | GHSA-ghv9-86vm-4v8m / CVE-2026-137199, critical (7.1.0)<br>GHSA-m6qr-m48x-3xhh / CVE-2026-137198, high (7.1.0)<br>GHSA-w3gc-668g-rf8f / CVE-2026-137197, high (7.1.1) | electron-builder, eslint, shadcn, MCP client in tests | Windows developers; own commands only | 7.1.2 | 0 |
| `tar@7.5.22` | No, tools | GHSA-25mm-r35j-6hgm / CVE-2026-140252, high (8.0.0)<br>GHSA-343g-5v7x-x325 / CVE-2026-140118, high (8.0.0)<br>GHSA-3wwj-8j6r-q339 / CVE-2026-140250, high (8.0.0)<br>GHSA-4pf9-5fpx-xmr6 / CVE-2026-140249, high (8.0.0)<br>GHSA-5qxq-cgm8-6j7r / CVE-2026-140119, high (8.0.0)<br>GHSA-6wwr-g865-f46r / CVE-2026-140248, high (8.0.0)<br>GHSA-72fp-85cc-g945 / CVE-2026-140241, high (8.0.0)<br>GHSA-7c32-79xj-j3jp / CVE-2026-140240, high (8.0.2)<br>GHSA-9239-v992-p74f / CVE-2026-140229, high (8.0.0)<br>GHSA-98v3-7xjr-fg83 / CVE-2026-140251, high (8.0.0)<br>GHSA-9hmx-4f52-v64x / CVE-2026-140231, high (8.0.0)<br>GHSA-ffhw-4r4q-5cwv / CVE-2026-140239, high (8.0.0)<br>GHSA-gvrf-jx37-rjv5 / CVE-2026-140247, high (8.0.0)<br>GHSA-hqgx-p3r3-2cfg / CVE-2026-140246, high (8.0.0)<br>GHSA-jmj2-9c5q-vw73 / CVE-2026-140245, high (8.0.0)<br>GHSA-mhqm-9wj8-w7r4 / CVE-2026-140244, high (8.0.0)<br>GHSA-mpg7-vg3p-wc3m / CVE-2026-140238, high (8.0.0)<br>GHSA-ph3c-p786-j4rp / CVE-2026-140242, high (7.5.24)<br>GHSA-qv2w-fc3h-pm27 / CVE-2026-140236, high (8.0.0)<br>GHSA-rgjp-p5j7-w36x / CVE-2026-140235, high (8.0.0)<br>GHSA-wpwg-r92p-fjjh / CVE-2026-140234, high (8.0.0)<br>GHSA-xm6h-2993-3ch9 / CVE-2026-140230, high (8.0.0)<br>GHSA-p96f-8xj2-g85p / CVE-2026-140237, moderate (8.0.0) | electron-builder, node-gyp | Archives from known sources | 7.5.24, blocked by the override | 22 |
| `@xmldom/xmldom@0.8.13` | No, tools | GHSA-27p8-2357-5qqv / CVE-2026-83608, high (0.8.15)<br>GHSA-4w3w-2rp5-g8jm / CVE-2026-83605, high (0.8.14)<br>GHSA-8344-3jmq-59r6 / CVE-2026-83613, high (0.8.15)<br>GHSA-93r5-fhx6-vmg9 / CVE-2026-83614, high (0.8.15)<br>GHSA-965w-775f-mr7g / CVE-2026-83615, high (0.8.15)<br>GHSA-c7q8-3ch8-vqpv / CVE-2026-83616, high (0.8.15)<br>GHSA-w2rr-34g9-rvrj / CVE-2026-83607, high (0.8.14)<br>GHSA-x4fp-j954-r2f4 / CVE-2026-83619, high (0.8.15)<br>GHSA-6gmq-8vp8-gcm6 / CVE-2026-83610, moderate (0.8.15)<br>GHSA-6h8r-xr42-gp59 / CVE-2026-83611, moderate (0.8.15) | `plist` in electron-builder | Own files | 0.8.15 | 0 |
| `source-map-js@1.2.1` | No, tools | GHSA-68fv-2mgg-jv7q / CVE-2026-93749, high (1.2.2) | Style and script tools | Own files | 1.3.0 | 0 |
| `unzipper@0.12.3` | No, tools | GHSA-2756-j7rr-9464 / CVE-2026-59972, high (0.12.5) | electron-builder | Archives from known sources | 0.12.5 | 0 |
| `ws@8.22.0` | No, tools | GHSA-37g9-w4hg-h9qr / CVE-2026-140009, high (8.23.0) | Vitest browser mode | Local connection | 8.23.3 | 0 |
| `minimatch@10.2.5` | No, tools | GHSA-c859-jr93-m5j4 / CVE-2026-140006, moderate (11.0.8)<br>GHSA-g3hv-75wg-m249 / CVE-2026-118764, moderate (11.0.1) | eslint, electron-builder | Own patterns | 10.2.6 | 2 |
| `minimatch@9.0.9` | No, tools | GHSA-c859-jr93-m5j4 / CVE-2026-140006, moderate (11.0.8)<br>GHSA-g3hv-75wg-m249 / CVE-2026-118764, moderate (11.0.1) | `@electron/universal` | Own patterns | 9.0.9 | 2 |
| `@vitest/browser@5.0.3` | No, tools | GHSA-p458-7748-mcp3 / CVE-2026-112948, moderate (5.0.5) | Vitest | Local connection | Exact pin; 5.0.5 closes it | 0 |
| `@vitest/ui@5.0.3` | No, tools | GHSA-p458-7748-mcp3 / CVE-2026-112948, moderate (5.0.5) | Vitest | Local connection | Exact pin; 5.0.5 closes it | 0 |
| `postcss-selector-parser@7.1.6` | No, tools | GHSA-67xj-gfww-g738 / CVE-2026-144684, moderate (7.1.8) | `shadcn` | Own files | 7.2.1 | 0 |
| `semver@5.7.2` | No, tools | GHSA-rfgr-cjwv-66j6 / CVE-2026-137201, moderate (5.7.3) | `tiny-async-pool` | None | 5.7.3 | 0 |
| `semver@6.3.1` | No, tools | GHSA-rfgr-cjwv-66j6 / CVE-2026-137201, moderate (6.3.2) | Babel, eslint-plugin-react | None | 6.3.2 | 0 |

The table has 17 package versions and 56 different advisories. The `semver` advisory appears in three rows and the Vitest one (GHSA-p458-7748-mcp3) in three; each is counted once. `semver` counts as shipped.

### 4.3 Vulnerability & Advisory Audit Table, native and other parts

| Part and version | Entries | Shipped | Way in | Repaired in |
| --- | --- | --- | --- | --- |
| Electron 45.7.0, Chromium | CVE-2026-141683, CVE-2026-141692, CVE-2026-147989 (critical, Chromium 156.0.8078.149), CVE-2026-121035 (critical, .157), CVE-2026-155242 (critical, .159) and 46 more | Desktop | Explore opens foreign websites. Some repairs may already be in 45.7.0 | 45.8.0, 45.8.1, 45.8.2 |
| Electron 45.7.0, Node 24.23.0 | CVE-2026-143941, CVE-2026-143942, CVE-2026-143943, CVE-2026-143948 (high) and 12 more | Desktop | `NOT VERIFIED` (MOD-001) | Node 24.24.0, in Electron 45.8.0 |
| FFmpeg 9.0.2 | CVE-2026-154752 (8.5, ASF/WMV) | Desktop | `POSSIBLE`: prepared WMV file, needs a seek | 9.0.3 |
| FFmpeg 9.0.2 | CVE-2026-125262 (8.5, LCEVC) | Desktop | `POSSIBLE`: only if the build contains the LCEVC decoder and decodes the video | `NOT VERIFIED` |
| FFmpeg 9.0.2 | CVE-2026-125269 (7.3, H.264 metadata) | Desktop | Not reachable: needs an option that is not set | `NOT VERIFIED` |
| FFmpeg 9.0.2 | CVE-2026-125255 (MJPEG), CVE-2026-107678 (MP4), CVE-2026-107677 (DASH), CVE-2026-125183 (HEVC) | Desktop | `POSSIBLE`: prepared media file; mostly crash or load | `NOT VERIFIED` |
| FFmpeg 9.0.2 | CVE-2026-135736, CVE-2026-135743 (critical) | Desktop | Not reachable: audio and video filters that are not used | 9.1 |
| QuickJS-ng 0.18.0 | No numbers; pull request 1923 "Security fixes" | Android | `POSSIBLE`: prepared script from a video site | 0.19.0 |
| Python 3.11.17 | BIT-python-2026-103995, BIT-python-2026-147483, BIT-python-2026-124249 and 16 more | Android | `POSSIBLE` for these three, others not used | 3.11.18 exists; which entries it closes was not checked |
| OpenSSL 3.5.9 | CVE-2026-35190, CVE-2026-84785, CVE-2026-84786, CVE-2026-88822, CVE-2026-88823, CVE-2026-95691, CVE-2026-95692, CVE-2026-107493, CVE-2026-107494, CVE-2026-107496, CVE-2026-120666, CVE-2026-121482, CVE-2026-124709 (all low) | Android | Mostly server, QUIC, mail functions | 3.5.10 |
| setuptools 68.2.2 | GHSA-5rjg-fvgr-3xxf, GHSA-cx63-2mw6-8hw5, GHSA-h35f-9h28-mq5c, GHSA-xmj3-9gf7-h52w | Android, name only | Not reachable: the affected parts are not in the app | Not needed |

### 4.4 The advisory check

`bun run deps:vuln` is well made: it separates shipped code from tools, treats a failed query as a failure and lets exceptions expire. It would be green today. Three limits: it knows npm only (DEBT-006), it runs seldom and not for Android (CICD-012), and entries below "high" in shipped code are not shown as an open point (DEBT-007).

## 5. Root `overrides` Audit (All 24 Entries) & Package Maintenance Health

### 5.1 Complete 24-Entry Root `overrides` Audit Table

"Without it" is the version that Bun would choose, at least seven days old. Each of these versions was asked at OSV as well: only `tar` 7.5.24 has open advisories (22). Removing the other entries therefore opens no known hole.

| Entry | Forced | In the lockfile | Wanted by the parents | Without it | Class | Reason and action |
| --- | --- | --- | --- | --- | --- | --- |
| `@babel/core` | `7.29.7` | 7.29.7 | ^7 | 7.29.20 | **Stale / Redundant** | No advisory needs it. Remove |
| `@hono/node-server` | `2.1.0` | Not installed | – | – | **Stale / Redundant** | Not installed; forced version has 3 advisories (GHSA-jpvv-r467-5p4w, GHSA-qv5m-9pm6-hqp3, GHSA-rmxm-3fg6-px4f). Remove |
| `app-builder-lib` | `26.18.1` | 26.18.1 | 26.18.1; squirrel package wants 26.15.7 | 26.18.1 | **Active & Needed** | Prevents a second, older copy. Raise together with electron-builder |
| `body-parser` | `2.3.0` | Not installed | – | – | **Stale / Redundant** | Not installed; forced version has 1 advisory (GHSA-27r3-jxmh-p828). Remove |
| `brace-expansion` | `5.0.12` | 5.0.12 | ^1.1.7, ^2.0.1, ^2.0.2, ^5.0.5, ^5.0.12 | One for each line | **Conflicting / Harmful** | Breaks `minimatch` 3, 5 and 9 (DEBT-008). Remove |
| `builder-util` | `26.18.1` | 26.18.1 | 26.18.1; squirrel package wants 26.15.3 | 26.18.1 | **Active & Needed** | As `app-builder-lib` |
| `dmg-builder` | `26.18.1` | 26.18.1 | 26.18.1 | 26.18.1 | **Stale / Redundant** | Parent has the same exact version. Remove |
| `electron-builder-squirrel-windows` | `26.18.1` | 26.15.7 | Optional peer | – | **Conflicting / Harmful** | Lockfile has another version than forced; package type not built (DEBT-011). Remove |
| `electron-publish` | `26.18.1` | 26.18.1 | 26.18.1 | 26.18.1 | **Stale / Redundant** | Parent has the same exact version. Remove |
| `esbuild` | `0.28.1` | Not installed | Optional peer only | – | **Stale / Redundant** | Not installed. Remove |
| `fast-uri` | `3.1.8` | 3.1.8 | ^3.0.1 | 3.1.9 | **Conflicting / Harmful** | Shipped; holds 4 advisories (DEBT-007). Remove |
| `form-data` | `4.0.6` | 4.0.6 | ^4 | 4.0.7 | **Stale / Redundant** | No advisory needs it. Remove |
| `hono` | `4.13.1` | Not installed | – | – | **Stale / Redundant** | Not installed; forced version has 11 advisories. Remove |
| `http-cache-semantics` | `4.3.0` | 4.3.0 | ^4 | 4.3.0 | **Stale / Redundant** | Shipped; same as the newest version. Remove |
| `ip-address` | `10.5.0` | 10.5.0 | ^10.1.1 | 10.7.7 | **Conflicting / Harmful** | Shipped; holds 5 advisories (DEBT-007). Remove |
| `js-yaml` | `4.3.2` | 4.3.2 | ^4.1.0; own list 4.3.3 | 4.3.3 | **Conflicting / Harmful** | Cancels the own update (MOD-008). Remove |
| `nanoid` | `3.3.18` | 3.3.18 | ^3.3.20 | 3.3.20 or newer | **Conflicting / Harmful** | Below the wanted range (DEBT-008). Remove |
| `postcss` | `8.5.34` | 8.5.34 | Own list 8.5.35 | 8.5.35 | **Conflicting / Harmful** | Cancels the own update (MOD-008). Remove |
| `qs` | `6.15.3` | Not installed | – | – | **Stale / Redundant** | Not installed; forced version has 3 advisories (GHSA-4mjr-xmp4-gh2g, GHSA-6pq8-jhm2-2vcw, GHSA-x5fp-wj9c-mxmx). Remove |
| `tar` | `7.5.22` | 7.5.22 | ^7.5.4, ^7.5.7 | 7.5.24 | **Conflicting / Harmful** | Tools; holds back 1 of 23 repairs (DEBT-010). Remove |
| `tmp` | `0.2.7` | 0.2.7 | ^0.2 | 0.2.7 | **Stale / Redundant** | Same as the newest version. Remove |
| `undici` | `7.30.3` | 7.30.3 | ^8.14.1 (jsdom), ^6.25.0 (node-gyp), ^7 | One for each line | **Conflicting / Harmful** | Outside two of the wanted ranges (DEBT-008). Remove |
| `vite` | `catalog:` | `catalog:` | Many peers | – | **Active & Needed** | Sends every user of Vite to the core of Vite+ |
| `vitest` | `catalog:` | `catalog:` | Many peers | – | **Active & Needed** | One Vitest version for all |

**Result:** 4 Active & Needed, 11 Stale / Redundant, 9 Conflicting / Harmful. Two of the harmful ones are in shipped code.

**Suggested end state:** four entries (`app-builder-lib`, `builder-util`, `vite`, `vitest`), each with a written reason, and the check from DEBT-007.

### 5.2 Package maintenance health

| Subject | Result | Judgement |
| --- | --- | --- |
| Direct packages behind a major version | `@testing-library/jest-dom` 7→8, `entities` 8→9, `js-yaml` 4→5, `typescript` 6→7 | Known and reasoned (FORK_SETUP items 11 and 12, MOD-012) |
| Direct packages without a release for over two years | `electron-window-state` (2018), `iso-639-2` (2022), `@svgr/core` and `@svgr/plugin-jsx` (2023), `@dnd-kit/utilities` (2023), `@dnd-kit/core` and `@dnd-kit/sortable` (2024), `clsx`, `class-variance-authority`, `madge` (2024) | Only `electron-window-state` needs action (MOD-022). `@dnd-kit` should be watched: it is used for dragging and is not small |
| Deprecated | 34 of 1,417 | One shipped: `lodash.isequal` 4.5.0 through `electron-updater` |
| Archived projects | None among QuickJS-ng, Capacitor, the Ghostery ad blocker, yt-dlp-ejs and Chaquopy | Good |
| electron-builder 26.18.1 | Published on 2026-10-26 under the tag `v26`; the tag `latest` still points to 26.18.0 | Fine; explains why tools may suggest a "downgrade" |
| Overlap: network | `make-fetch-happen` next to `fetch` and Electron's `net` | MOD-016 |
| Overlap: archives | `tar-stream` and `yauzl` shipped; `tar` and `unzipper` in tools | No action |
| Heaviest tools (package versions only through them) | electron-builder 161, shadcn 124, react-doctor 109, eslint-plugin-react 92, madge 82, knip 56 | DEBT-016 |

## 6. License Compliance & Third-Party Attribution Audit (THIRD_PARTY_NOTICES.txt)

### 6.1 License & Third-Party Attribution Matrix

| Part | Licence | Shipped in | In `THIRD_PARTY_NOTICES.txt` | Text inside the package | Fits GPLv3 | Gap |
| --- | --- | --- | --- | --- | --- | --- |
| Creelbox | GPL-3.0-or-later | All | Named | Flatpak only | – | DEBT-001 |
| Original project (Arroxy) | GPL-3.0-or-later, earlier MIT | All | Wrong section, no author | No | Yes | DEBT-003 |
| Own packages `yt-dlp-bridge`, `ytdlp-errors`, `creelbox-control` | MIT, 2026 Antonio Orionus | Desktop | No | No | Yes | DEBT-002 |
| Electron, Chromium | MIT and others | Desktop | No | Yes, own files | Yes | None |
| FFmpeg | GPL-3.0 | Desktop, downloaded | Yes | Notice only, with a link to the licence | Yes | DEBT-014 |
| yt-dlp | Unlicense | Desktop, downloaded; Android, inside | Yes, but wrong for Android | Android: hidden in the Python part | Yes | DEBT-002 |
| yt-dlp-ejs | `Unlicense AND MIT AND ISC` | Android | No | Hidden in the Python part | Yes | DEBT-002 |
| Python 3.11 | Python licence | Android | No | No | Yes | DEBT-001 |
| OpenSSL 3.5 | Apache-2.0 | Android | No | No | Yes, with version 3 | DEBT-001 |
| SQLite | Public domain | Android | No | Not needed | Yes | None |
| QuickJS-ng | MIT | Android | No | No | Yes | DEBT-001 |
| Chaquopy | MIT | Android | No | No | Yes | DEBT-001 |
| AndroidX | Apache-2.0 | Android | No | Three files | Yes, with version 3 | DEBT-001 |
| Capacitor (7 packages) | MIT | Android | No | No | Yes | DEBT-001 |
| Ghostery ad blocker, remusao, tldts (16 package versions) | MPL-2.0, MIT | Desktop | Yes | Yes | Yes | None |
| `@url-sanitize/clearurls` 2.4.12 | `MIT AND LGPL-3.0-only` | Desktop | No | No | Yes, but blocks a later GPL | DEBT-002 |
| React, zod, i18next, lucide and the other npm packages (168 package versions) | MIT, ISC, BSD, Apache-2.0, BlueOak-1.0.0 and others | Desktop | No | No | Yes; BlueOak-1.0.0 `NOT VERIFIED` | DEBT-002 |
| Fonts Inter Tight, JetBrains Mono, Noto Sans Khmer | OFL-1.1 | Desktop; two of them on Android | No | Copyright and licence address inside the font files | Yes, as separate files | DEBT-002, mild |
| Icons `@iconify-json/logos`, `@iconify-json/simple-icons` | CC0-1.0 | Desktop | No | Not needed | Yes | None. The logos remain trademarks of their owners |

`@fontsource/inter` stands in the shipped list too but is used only for the README banners (DEBT-016). No shipped package has an unknown licence, a licence that forbids commercial use, or one that plainly conflicts with GPLv3. The FSF's own list could not be opened, so its opinion on BlueOak-1.0.0 is `NOT VERIFIED`; the licence is a short, permissive one.

### 6.2 What the packages contain

| Package | GPL text | Third-party notices | Electron and Chromium texts | Checked in |
| --- | --- | --- | --- | --- |
| macOS zip | No | Yes | Yes | Published v1.0.0 |
| Windows | No | Yes | Yes | Local folder of 2026-12-11 |
| Linux AppImage, tar.gz | No (`LIKELY`) | Yes (`LIKELY`) | Yes (`LIKELY`) | Settings only |
| Flatpak | Yes | Yes (`LIKELY`) | Yes (`LIKELY`) | Template only |
| Android APK | No | **No** | `NOT APPLICABLE` | Published v1.0.0 and local test build |

### 6.3 THIRD_PARTY_NOTICES.txt, line by line

| Lines | Says | Correct |
| --- | --- | --- |
| 4–5 | Creelbox is under GPLv3 or later | Yes |
| 5–6 | FFmpeg and yt-dlp are downloaded | Desktop yes, Android no |
| 8–9 | Libraries 3 to 5 are bundled | Incomplete: 173 more package versions |
| 11–32 | FFmpeg, where it comes from, how it is licensed | Yes; the source is only at the original project |
| 34–40 | yt-dlp is not bundled | Desktop yes, Android no |
| 45–96 | Ad blocker, remusao, tldts | Yes |
| 99–102 | "Arroxy License (MIT)", see `LICENSE` | No |

## 7. Detailed Findings (DEBT-001 through DEBT-018, ordered by severity)

### DEBT-001: Published apps do not carry the licence texts that must travel with them

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Licence compliance. Creelbox is under GPLv3, but only the Flatpak contains the GPL text. The Android app contains no notice file at all, although it ships yt-dlp, Python, OpenSSL, SQLite, QuickJS-ng, Capacitor and all JavaScript libraries.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)` for the published macOS archive and Android package of v1.0.0, a local Windows folder and a local Android test build. The Linux AppImage and tar.gz use the same settings; their content is `LIKELY`.
   - `electron-builder.json5:34` — `"from": "THIRD_PARTY_NOTICES.txt",` This is the only licence file that the desktop settings copy.
   - `electron-builder.json5:23` — `"files": ["out/**/*", "!node_modules/**/*"],` The licence files inside the npm packages therefore stay behind.
   - `flatpak/io.github.MFayizE.Creelbox.yml.in:33` — `install -Dm644 LICENSE` Only the Flatpak does it.
   - Published `Creelbox-mac-arm64.zip` of v1.0.0: 605 entries. Licence files: Electron's, Chromium's and `THIRD_PARTY_NOTICES.txt`. No GPL text.
   - Published `Creelbox-android-universal.apk` of v1.0.0: 517 entries. Licence files: three from AndroidX. No GPL text and no notice file.
   - A local test build adds that the packed Python parts contain the licence files of yt-dlp and yt-dlp-ejs. Nobody sees them in the app.
   - `apps/android/src/ui/SettingsScreen.tsx:299` — `Licence: GNU GPL-3.0-or-later` This line is all that the Android app says. `apps/android/src` has no link to the source code.
   - `LICENSE:203` — `recipients a copy of this License along with the Program.` This is the duty from section 4; section 6 adds the source code.
3. **Affected surface / ecosystem / platform.** Windows, macOS, Linux AppImage and tar.gz, Android. Version 1.0.0 has been public since 2026-12-15.
4. **Risk or maintenance scenario.** The author of the original project, or of a bundled library, asks for the licence text and the source. The project cannot point to either inside the Android app. An app store or a Linux distribution refuses the app for the same reason.
5. **Technical / legal / operational explanation.** GPLv3 wants the licence text next to the program and a clear way to the source. MIT, BSD, ISC, Apache-2.0 and the Python licence want their text or notice in copies. The desktop About window links to the notices on GitHub (`src/renderer/src/components/system/AboutDialog.tsx:14`), which helps but shows the newest version, not the one installed. This is an engineering view, not legal advice.
6. **Impact.** *Shipped:* legal risk for every copy handed out; no effect on function or security. *Dev-only:* none.
7. **Severity.** **P1.** It affects files that are already public, the duty is plain, and the repair is small.
8. **Recommended remediation.** (a) Desktop: add `LICENSE` to `extraResources`. (b) Android: put `LICENSE` and the notices into the app's assets, and add a "Licences and source code" entry in Settings with a link to the source of exactly this version. (c) Do this before the next release. (d) The owner decides whether v1.0.0 gets a note with links to both texts. DEBT-002 covers what the notices must say.
9. **Alternatives considered & risks.** Only a link to GitHub: the text would then not travel with the program, and links break. The Gradle plugin for open-source notices covers Android libraries only, not npm or Python. The files are small compared with the packages.
10. **Objective verification method.** Automated **attribution check**, new `tests/scripts/package-licences.test.ts` for the settings, plus a step in the packaging jobs that lists the finished files: every zip, AppImage, tar.gz, installer and APK contains the GPL text and the notices.

### DEBT-002: The notices name 16 of 189 shipped npm packages, and three statements in them are wrong

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Attribution. `THIRD_PARTY_NOTICES.txt` is written by hand and stopped at the ad blocker. React, zod, i18next, all fonts, the link-cleaning rules under LGPL and every Android part are missing.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`. How many of the 189 packages survive bundling was not measured.
   - `bun.lock` leads from `dependencies` to 189 package versions. The file names 16 of them, all from the ad blocker group. 185 of the 189 contain a licence file that could be collected.
   - Licences of the 189: MIT 128, ISC 17, MPL-2.0 12, Apache-2.0 10, BlueOak-1.0.0 9, BSD-2-Clause 4, OFL-1.1 4, and one each of BSD-3-Clause, 0BSD, Python-2.0, `(MIT OR CC0-1.0)` and `MIT AND LGPL-3.0-only`.
   - `THIRD_PARTY_NOTICES.txt:8` — `Libraries 3 to 5 are bundled, unmodified` This reads as if nothing else were bundled.
   - `THIRD_PARTY_NOTICES.txt:40` — `It is not bundled with Creelbox's installer.` True on desktop, false on Android: `apps/android/android/app/build.gradle:70` — `install("yt-dlp==2026.12.12")`
   - `THIRD_PARTY_NOTICES.txt:100` — `Arroxy License (MIT)` The next lines point to `LICENSE`, which is GPLv3 and belongs to Creelbox.
   - `src/shared/cleanUrl.ts:23` — `import('@url-sanitize/clearurls')` The rules in this package are `LGPL-3.0-only`. The package has its own `NOTICE` file; it is not passed on.
3. **Affected surface / ecosystem / platform.** All desktop packages; Android has no such file at all (DEBT-001).
4. **Risk or maintenance scenario.** A dependency update brings in a package under a licence that does not fit GPLv3. Nobody notices, because no step looks at licences.
5. **Technical / legal / operational explanation.** The build merges all libraries into a few files and drops most comments: the main file keeps four licence comments. The notices are therefore the only place left. `LGPL-3.0-only` fits GPLv3. The word "only" matters later: Creelbox as a whole could not move to a newer GPL with these rules inside, and the idea of a closed edition in ADR 0012 would need a separate look. The fonts are the mildest case: their files name the copyright holder and the OFL address inside.
6. **Impact.** *Shipped:* missing attribution for most bundled libraries. *Dev-only:* none.
7. **Severity.** **P2.** Same subject as DEBT-001, but a gap in completeness instead of a missing text.
8. **Recommended remediation.** Generate the npm part from the lockfile at build time: name, version, licence, text. Keep the hand-written part for things that are not npm packages: FFmpeg, yt-dlp, yt-dlp-ejs, Python, OpenSSL, SQLite, QuickJS-ng, AndroidX, Chaquopy. Generate one file for desktop and one for Android. Remove the last section. Add a list of permitted licences.
9. **Alternatives considered & risks.** `generate-license-file` or `license-checker-rseidelsohn` do this but add tooling packages; a script of about 100 lines on top of `scripts/dependencyAuditScope.ts` is enough. A longer list by hand would be out of date after the next update.
10. **Objective verification method.** Automated **licence check**, new `scripts/check-licences.ts` with a test: every shipped package has a licence on the permitted list and appears in the generated notices; a new or unknown licence fails. Today it would fail with 173 missing names.

### DEBT-003: Four documents promise the original author's copyright notice, but it is in neither file they name

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Attribution of the original project. README, changelog, trademark note and `FORK_SETUP.md` say that its copyright notices are kept in `LICENSE` and `THIRD_PARTY_NOTICES.txt`. Neither file contains the author's name.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`: a search for "Orionus" gives 0 hits in both files.
   - `README.md:410` — `whose copyright notices stay in`
   - `TRADEMARKS.md:35` — `The copyright notices the`
   - `FORK_SETUP.md:5` — `attribution that licence requires lives in`
   - `CHANGELOG.md:9` — `for the attribution that licence requires`
   - `LICENSE` is the plain GPL text. The Git history shows the same file before the fork, so the fork did not remove anything. The original project dropped its line "Copyright (c) 2026 Antonio Orionus" in commit `fb0a59a07`, when it moved from MIT to GPL.
   - What exists: the four packages have their own `LICENSE` with the name, the README names the author, and the About window has a line about the original project (`src/shared/i18n/locales/en.json:4`).
3. **Affected surface / ecosystem / platform.** Repository and all published packages. The Android app does not mention the origin at all.
4. **Risk or maintenance scenario.** The original author, or anyone who checks the fork, follows the link and finds nothing. A correct intention then looks like a false statement.
5. **Technical / legal / operational explanation.** GPLv3 section 4 asks for a fitting copyright notice on each copy, and section 5 for a clear statement that the work was changed, with a date. The facts for it are already in `FORK_SETUP.md` (starting commit and date). Code from before the change of licence was under MIT, which wants its notice kept.
6. **Impact.** *Shipped:* a wrong statement and a missing notice. *Dev-only:* none.
7. **Severity.** **P2.** Small and quick to repair, but it concerns the one party with the strongest rights.
8. **Recommended remediation.** Add a short `NOTICE` block at the top of `THIRD_PARTY_NOTICES.txt`: original project, author, years, licence, starting commit, date, and "changed since then". Include the old MIT notice. Show the same line in the Android app.
9. **Alternatives considered & risks.** Writing it above the GPL text in `LICENSE` can break GitHub's licence detection. Only correcting the four documents would remove the false statement but not add the notice.
10. **Objective verification method.** Automated **attribution check** in `tests/unit/internal-docs.test.ts`: both the notice file and the packaged Android asset contain the author's name and the starting commit.

### DEBT-004: FFmpeg is pinned to 9.0.2, while 9.0.3 closes published holes

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Vulnerable component. Every desktop user downloads FFmpeg 9.0.2. Version 9.0.3 has been out since 2026-11-28 with many repairs in the parts that read media files.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)` for versions and published entries. That a harmful file can take over the program through Creelbox is `POSSIBLE`; it was not tried.
   - `src/main/services/binary/FfmpegPackagePins.ts:23` — `version: 'n9.0.2-17-g2a571b6068',` (Windows, and Linux at lines 87 and 128)
   - `src/main/services/binary/FfmpegPackagePins.ts:49` — `version: '9.0.2',` (macOS, also line 68)
   - The pinned commit is 987 commits behind the tag `n9.0.3`.
   - The US vulnerability database (NVD) lists 241 entries published since 2026-09-20 whose text includes 9.0.2. Nine name 9.0.3 as the fixed version, 46 name 9.1, 126 say "through 9.0.2" and 60 say "through 9.1". Their scores give 2 critical, 63 high, 161 medium, 15 low.
   - Most do not matter here. They sit in filters, encoders or hardware paths that Creelbox does not call; both critical ones are in audio or video filters.
   - Entries in formats that a download can contain: CVE-2026-154752 (8.5, ASF/WMV reader, fixed in 9.0.3, needs a seek), CVE-2026-125255 (5.8, MJPEG), CVE-2026-107678 (MP4, crash), CVE-2026-107677 (DASH, endless loop), CVE-2026-125183 (HEVC, processor load). CVE-2026-125269 (7.3) needs an option that Creelbox does not set.
   - `src/main/services/YtDlp.ts:320` — `'--ffmpeg-location', opts.ffmpegPath` This is how downloaded files reach FFmpeg.
3. **Affected surface / ecosystem / platform.** Windows, macOS, Linux. Android uses the system's own media code.
4. **Risk or maintenance scenario.** A user loads a video from an unknown site. The file is built to break the reader. FFmpeg runs with the user's rights and without a sandbox; it crashes, or in the worst case runs foreign code.
5. **Technical / legal / operational explanation.** The project's own rule already covers this: `dev-docs/ffmpeg-packages.md:118` — `A security fix counts` as a reason for an update. Report `04` kept 9.0.2 because FFmpeg's own security page showed no open hole, with the condition "FFmpeg lists a new flaw". That page is still silent about 9.0.x; NVD is not. So the condition is met by another source.
6. **Impact.** *Shipped:* known flaws in a part that handles files from strangers. *Dev-only:* none.
7. **Severity.** **P2.** Shipped and fed with outside files, but no proven way to do harm through Creelbox, and the rated entries need special formats or options.
8. **Recommended remediation.** Move to 9.0.3 through the normal steps in `dev-docs/ffmpeg-packages.md`: new packages, FFmpeg remux matrix, then the pins. Keep 9.1 for later. No new Creelbox version is needed: `dev-docs/ffmpeg-packages.md:39` — `pin change reaches every user at the next daily run, without an app release` In this fork that way is not yet working (SEC-002), so today the pins reach users only with a release.
9. **Alternatives considered & risks.** Straight to 9.1: more fixes, but a new feature version. Smaller own build with only the needed formats: best protection, but a build system of its own; worth a later look. A pin change can break merging, which is why the matrix exists.
10. **Objective verification method.** Automated **multi-ecosystem advisory gate** (DEBT-006) reads the versions from `FfmpegPackagePins.ts`, compares them with the newest patch version of the same line and fails after 14 days. After the update, `ffmpeg -version` in the remux matrix prints 9.0.3 or newer.

### DEBT-005: QuickJS-ng 0.18.0 in the Android app misses security repairs, and its makers will not announce them

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Vulnerable component without an advisory. The Android app contains QuickJS-ng 0.18.0 and lets it run code that YouTube delivers. Version 0.19.0 contains a set of memory repairs named "Security fixes".
2. **Evidence classification & exact evidence.** `VERIFIED` for the versions and the repairs. That YouTube's or another site's code could use them is `POSSIBLE`.
   - `apps/android/scripts/fetch-quickjs.ts:5` — `const QUICKJS_VERSION = 'v0.18.0'`
   - Version 0.19.0 was published on 2026-12-23 at 22:59 UTC. Pull request 1923 of the QuickJS-ng project, merged on 2026-11-16, repairs several uses of freed memory and one damaged stack.
   - Advisory databases show 0 entries for 0.18.0. All ten entries in the project itself are fixed in 0.16.0 or earlier.
   - The project's `SECURITY.md` in 0.19.0 says: "We no longer accept private security reports nor issue CVEs."
3. **Affected surface / ecosystem / platform.** Android, both processor types.
4. **Risk or maintenance scenario.** Someone who controls the script that yt-dlp fetches uses one of the repaired errors. The code then runs with the rights of the app and can read its private files, including cookies.
5. **Technical / legal / operational explanation.** The file is fetched with a fixed SHA-256, which is good. The same fixed value means that an update happens only when a person thinks of it. As the makers no longer publish CVE numbers, no scanner will ever remind anyone.
6. **Impact.** *Shipped:* a known weak interpreter; the script normally comes from YouTube over a protected connection, so the way in is narrow. *Dev-only:* none.
7. **Severity.** **P2.**
8. **Recommended remediation.** Take 0.19.0 after the usual seven days (from 2026-12-30), with new hashes for both files, and run the Android smoke test with one real YouTube download. Watch the releases (DEBT-006).
9. **Alternatives considered & risks.** Waiting for 0.19.1 avoids early errors of a day-old version. Running the scripts in the WebView would get browser updates for free but is a larger change.
10. **Objective verification method.** Automated **multi-ecosystem advisory gate** (DEBT-006): the version in `fetch-quickjs.ts` is compared with the newest release; more than 14 days behind fails.

### DEBT-006: No check looks at the native parts that Creelbox ships

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Gap in the vulnerability process. The existing check asks npm only. The largest and most exposed parts are not npm code: Chromium and Node inside Electron, FFmpeg, QuickJS-ng, Python, OpenSSL and SQLite.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`.
   - `scripts/depsVuln.ts:4` — `Blocks on advisories in the PRODUCTION dependency tree` It runs `bun audit`, which knows npm packages.
   - Adding Electron to that check (CICD-012) will not be enough. The OSV database shows **0** entries for Electron 45.7.0. Meanwhile Electron 45.8.0 to 45.8.2 took over three Chromium updates with 51 listed security repairs, five of them critical, and Node 24.24.0, a security release with 4 high, 11 medium and 1 low entries. Some of the Chromium repairs may already be in 45.7.0 (`POSSIBLE`).
   - FFmpeg: 0 entries in OSV for the pinned commit, 241 in NVD (DEBT-004). QuickJS-ng: 0 anywhere (DEBT-005). Python and OpenSSL: DEBT-013.
   - Today's result of the existing check is green, although shipped code has ten entries below its limit (DEBT-007, DEBT-012).
3. **Affected surface / ecosystem / platform.** Desktop and Android; release process.
4. **Risk or maintenance scenario.** A browser hole that is already used by attackers is repaired in Electron. The check stays green, because the npm entry for Electron never mentions Chromium's repairs. Nobody updates until the next planned round.
5. **Technical / legal / operational explanation.** Chromium, Node, FFmpeg and QuickJS-ng each publish repairs in their own place. Counting CVE numbers does not work for all of them. Comparing "our version" with "newest patch version of the same line" works for all and needs no database.
6. **Impact.** *Shipped:* late repairs in the most exposed parts. *Dev-only:* none.
7. **Severity.** **P2.** The effect was already seen three times: MOD-001, DEBT-004 and DEBT-005.
8. **Recommended remediation.** One small daily job, `scripts/check-native-versions.ts`. It reads the pinned versions of Electron, Node, FFmpeg, QuickJS-ng, yt-dlp and Chaquopy from the files where they stand, asks each project for the newest patch version, and opens one issue when a pin is more than 14 days behind. Join it with the daily run that CICD-012 asks for.
9. **Alternatives considered & risks.** Renovate can follow GitHub releases with custom rules and would replace Dependabot (CICD-018). A parts list with a scanner (CICD-026) finds FFmpeg and OpenSSL but not QuickJS-ng or Chromium's repairs. Risk: noise; hence the 14 days and one issue instead of many.
10. **Objective verification method.** Automated **multi-ecosystem advisory gate**, new `tests/scripts/check-native-versions.test.ts` with recorded answers: Electron 45.7.0 against 45.8.2, FFmpeg 9.0.2 against 9.0.3 and QuickJS-ng 0.18.0 against 0.19.0 are each reported.

### DEBT-007: Two overrides that were meant as security repairs now keep shipped packages on vulnerable versions

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Override and vulnerability. `fast-uri` and `ip-address` are forced to exact versions. Newer, repaired versions are allowed by the packages that use them, but the overrides block them.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`.
   - `package.json:256` — `"fast-uri": "3.1.8",` has 4 advisories (2 moderate, 2 low), fixed in 3.1.9, which came out ten days after this pin was written. `bun.lock:1045` — `"fast-uri": "^3.0.1"` would allow 3.1.9.
   - `package.json:260` — `"ip-address": "10.5.0",` has 5 advisories (all moderate), the last one fixed in 10.7.4. `bun.lock:2199` — `"ip-address": "^10.1.1"` would allow 10.7.7.
   - Both are in the shipped tree and in the built main file.
   - `dev-docs/dependabot-triage.md:113` — `**Dependabot never bumps an override.**` The project knows the danger.
   - The check passes, because it blocks from "high" upwards. The list of accepted entries is empty, so there is no written reason.
3. **Affected surface / ecosystem / platform.** Desktop, main process.
4. **Risk or maintenance scenario.** The next advisory for one of the two is "high". The check turns red on the day of a release, and someone has to find out first that the project's own pin is the cause.
5. **Technical / legal / operational explanation.** *Reach of `fast-uri`:* comes with the settings store, which uses it only when it is given a schema. Creelbox gives none, so this code never runs. *Reach of `ip-address`:* used only when the download of yt-dlp or FFmpeg goes through a SOCKS proxy, and then for addresses that the user's own proxy sends; very narrow.
6. **Impact.** *Shipped:* nine published entries in shipped code, none with a practical way in. *Dev-only:* none.
7. **Severity.** **P2** for the process, not for the present danger: a protective pin works in reverse and nothing reports it.
8. **Recommended remediation.** Remove both overrides and refresh the two lockfile entries. Without them Bun picks the repaired versions.
9. **Alternatives considered & risks.** Raising the pins to 3.1.9 and 10.7.7 works too, but starts the same clock again. The refresh must not re-resolve the whole tree; the triage document warns about that.
10. **Objective verification method.** Automated **override-hygiene check**, new `scripts/check-overrides.ts`: for each override it fails when (a) the package is not installed, (b) the forced version has an advisory that a version inside the parents' ranges does not have, or (c) the forced version is outside a parent's range without a written reason. Today it reports (b) for `fast-uri`, `ip-address` and `tar`.

### DEBT-008: The `brace-expansion` override breaks three installed versions of `minimatch`

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Override conflict. One version of `brace-expansion` is forced on packages that need an older, differently built one. `undici` and `nanoid` are also forced outside the permitted range.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)` for the crash, in a direct call. That a present build step hits it is not seen; `POSSIBLE` after a change.
   - `package.json:250` — `"brace-expansion": "5.0.12",`
   - Wanted ranges: `bun.lock:1843` — `"brace-expansion": "^1.1.7"`, `bun.lock:2713` — `"brace-expansion": "^2.0.1"`, `bun.lock:2563` — `"brace-expansion": "^2.0.2"`
   - Test with the pattern `a.{js,ts}`: `minimatch` 3.1.5 and 5.1.9 stop with `TypeError: expand is not a function`, 9.0.9 stops with `TypeError: (0 , brace_expansion_1.default) is not a function`. Versions 10.2.5 and 11.0.10 work.
   - Users of the three broken versions: `@electron/asar`, `dir-compare` and `eslint-plugin-react` (3.1.5), `filelist` (5.1.9), `@electron/universal` (9.0.9).
   - `package.json:267` — `"undici": "7.30.3",` while `bun.lock:1723` — `"undici": "^8.14.1"` (jsdom) wants a newer major version. jsdom still loads and reads a page with it.
   - `package.json:262` — `"nanoid": "3.3.18",` while `bun.lock:2009` — `"nanoid": "^3.3.20"` (postcss) wants a newer one.
3. **Affected surface / ecosystem / platform.** Packaging tools, unit tests (jsdom) and style building. Not in the shipped apps.
4. **Risk or maintenance scenario.** Someone adds an exclusion such as `**/*.{map,md}` to the packaging settings. The macOS or archive step stops with an error message that names neither the pattern nor the override.
5. **Technical / legal / operational explanation.** The override was written to repair an advisory in one place and applies everywhere. From version 5 on, `brace-expansion` exports a named function; older `minimatch` versions call the package itself. Patterns without braces do not use it, which is why all builds pass today.
6. **Impact.** *Shipped:* none. *Dev-only:* a hidden trap in the release build, and tests that run jsdom with a version its makers did not test.
7. **Severity.** **P2.** Measured break in the release tools, not triggered at present.
8. **Recommended remediation.** Remove the `brace-expansion`, `undici` and `nanoid` overrides. This was checked against OSV: none of the versions that Bun would then choose (1.1.22, 2.1.8 and 5.1.6; 6.29.2, 7.30.5 and 8.14.1; 3.3.20) has an advisory. The reason for the overrides is gone.
9. **Alternatives considered & risks.** Nested overrides would be exact, but whether Bun 1.4.2 supports them was not checked. Leaving it with a comment does not help the person who meets the error.
10. **Objective verification method.** Automated **override-hygiene check** (DEBT-007), rule (c). Plus a small test that loads every installed `minimatch` version and compares one pattern with braces.

### DEBT-009: The seven-day waiting rule does not apply to the Android packages

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Supply chain. The rule against brand-new packages is set in the root folder only. `apps/android` has its own lockfile and no such setting, and it did take in packages that were hours old.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`.
   - `bunfig.toml:5` — `minimumReleaseAge = 604800` There is no `bunfig.toml` in `apps/android`. Bun's manual says to put the file in the project root next to `package.json`.
   - `apps/android/bun.lock` was committed on 2026-12-18 at 20:18 (+05:30). At that moment 10 of its 98 packages were younger than seven days: `minimatch` 11.0.18, `@isaacs/nonrecursive-glob-match` 1.1.9 and `path-scurry` 4.1.4 about ten hours, `glob` 15.0.8, `brace-expansion` 5.1.6, `tar` 8.1.9, `rimraf` 6.1.5, and `@capacitor/cli`, `@capacitor/core` and `@capacitor/android` 9.2.0.
   - `.github/workflows/android-ci.yml:65` — `working-directory: apps/android` The install runs in that folder, and the same in `.github/workflows/release.yml:248`.
   - `dev-docs/dependabot-triage.md:12` — `local install floor` presents the rule as general.
3. **Affected surface / ecosystem / platform.** Android app; developer computers and the job that signs the release.
4. **Risk or maintenance scenario.** A package is taken over and a harmful version is published. It is found and removed within a day, as is common. A `bun update` in `apps/android` on that day writes it into the lockfile. The release job then installs it next to the Android signing key.
5. **Technical / legal / operational explanation.** The lockfile protects against silent change, but not at the moment it is written. That is what the waiting rule is for. `linker` and the ban on automatic installs from the root file are missing there as well.
6. **Impact.** *Shipped:* three of the ten are parts of the app itself (Capacitor). No sign that any of the ten is harmful. *Dev-only:* the others are build tools.
7. **Severity.** **P2.** A protection that people rely on is absent for one of two apps.
8. **Recommended remediation.** Copy the `[install]` part of the root file to `apps/android/bunfig.toml`. Correct the triage document. Better in the long run: make `apps/android` a workspace of the root, which also solves CICD-012 and ARCH-013 for packages.
9. **Alternatives considered & risks.** The workspace is the cleaner way but changes both lockfiles and the Android build paths. The waiting rule can delay an urgent repair; Bun has a list of exceptions for that case.
10. **Objective verification method.** Automated **lockfile age check**, new `tests/scripts/bunfig-coverage.test.ts`: every folder with a `bun.lock` has a `bunfig.toml` with the same waiting time.

### DEBT-010: 46 published holes in build and test tools, two of them critical; 22 can be closed now

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Vulnerable development packages. The root lockfile holds 46 different advisories in tools: 2 critical, 37 high, 7 moderate.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`; the full list with numbers is in section 4.2.
   - `vite-plus` 1.1.0, critical, GHSA-p4f5-76q4-ffq7: foreign code can run when the development server is open to the network. Fixed in 1.5.1. Creelbox binds it to the own computer: `electron.vite.config.ts:148` — `host: '127.0.0.1'`
   - `cross-spawn` 7.0.6, critical, GHSA-ghv9-86vm-4v8m: commands can be slipped in on Windows when batch files are started. Fixed in 7.1.0. Used by electron-builder, eslint, shadcn and the client in the tests of `creelbox-mcp`.
   - `tar` 7.5.22: 23 advisories. The override (`package.json:265` — `"tar": "7.5.22",`) even keeps the one back that 7.5.24 repairs. The other 22 need version 8, which electron-builder does not allow yet.
   - `@xmldom/xmldom` 0.8.13: 10 advisories, all fixed in 0.8.15, which the parent permits.
3. **Affected surface / ecosystem / platform.** Developer computers and CI. Not in any shipped file.
4. **Risk or maintenance scenario.** A developer starts the dev server with `--host` to test on a phone in a café. Or a packaging tool unpacks a prepared archive in the release job.
5. **Technical / legal / operational explanation.** The tools mostly read the project's own files, so few entries have a practical way in. The number still matters: with 46 known entries nobody sees the 47th. The seven-day rule is not the cause; repaired versions have been out for weeks.
6. **Impact.** *Shipped:* none. *Dev-only:* raised risk on computers that hold source code and, in the release job, signing keys.
7. **Severity.** **P2.** Two critical entries in tools used every day; no `P1`, because nothing is shipped and the dev server is not open.
8. **Recommended remediation.** In this order: (a) refresh `cross-spawn`, `@xmldom/xmldom`, `unzipper`, `ws`, `source-map-js` and `postcss-selector-parser`; the parents permit the repaired versions, which closes 17 of the 46. (b) Update Vite+ to 1.5.1 or later together with Vitest 5.0.5; closes 4. (c) Remove the `tar` override; closes 1. (d) Leave `tar` 8 and `minimatch` 11 to the next electron-builder and eslint updates; 24 remain until then, written down with a reason.
9. **Alternatives considered & risks.** Forcing `tar` 8 by override repeats the mistake of DEBT-008. Vite+ is ignored by Dependabot on purpose, so its update is manual and needs a full test run.
10. **Objective verification method.** Automated **multi-ecosystem advisory gate**: `bun run deps:vuln` gets a second limit for tools, "no critical entry older than 14 days", and prints the number of tool entries so that growth is visible.

### DEBT-011: Eleven overrides do nothing useful, and one does not do what it says

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Override hygiene. Five overrides name packages that are not installed at all. Six repeat a version that Bun would choose anyway, or hold an equal one. The entry for `electron-builder-squirrel-windows` has no effect.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)` against `bun.lock` and the npm registry.
   - Not installed: `@hono/node-server`, `body-parser`, `esbuild`, `hono`, `qs`. If one of them comes back, three of the forced versions already have advisories: `package.json:258` — `"hono": "4.13.1",` (11), `package.json:264` — `"qs": "6.15.3",` (3), `package.json:247` — `"@hono/node-server": "2.1.0",` (3).
   - Repeating or no longer needed: `@babel/core`, `dmg-builder`, `electron-publish`, `form-data`, `http-cache-semantics`, `tmp`.
   - Without effect: `package.json:253` — `"electron-builder-squirrel-windows": "26.18.1",` but the lockfile has `bun.lock:1341` — `electron-builder-squirrel-windows@26.15.7`. Creelbox does not build this package type. Why Bun keeps the old version is `NOT VERIFIED`.
3. **Affected surface / ecosystem / platform.** Root package list; tools only, except `http-cache-semantics`, which is shipped in its newest version.
4. **Risk or maintenance scenario.** A new tool brings `hono` back. The override silently installs a version with 11 advisories instead of the current one.
5. **Technical / legal / operational explanation.** An override has no reason or date next to it, because JSON allows no comments. After the parent package has moved on, nobody knows whether it may go. MOD-008 and DEBT-007 are the harmful cases of the same cause.
6. **Impact.** *Shipped:* none today. *Dev-only:* confusion, and `npx` cannot be used in this repository because of the block (`AGENTS.md:30`).
7. **Severity.** **P3.**
8. **Recommended remediation.** Remove the eleven and the squirrel entry in one change. Keep `vite`, `vitest`, `app-builder-lib` and `builder-util`. Write the reason for each kept entry in `dev-docs/dependabot-triage.md`.
9. **Alternatives considered & risks.** Removing them one by one is safer to follow but gives many lockfile changes. After the change, compare the lockfile: only the expected packages may move.
10. **Objective verification method.** Override-hygiene check from DEBT-007, rule (a) and the list of reasons.

### DEBT-012: Updating a direct package leaves old nested copies behind, also in shipped code

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Lockfile upkeep. The project uses `semver` 7.8.6 itself, but the updater and the download cache still bring 7.7.4 with a published advisory.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`.
   - `bun.lock:2155` — `"semver": ["semver@7.8.6"` next to `bun.lock:2697` — `"electron-updater/semver": ["semver@7.7.4"` and `bun.lock:2587` — `"@npmcli/fs/semver": ["semver@7.7.4"`
   - GHSA-rfgr-cjwv-66j6 (CVE-2026-137201, moderate): slow reading of version *ranges*; fixed in 7.8.6. The updater compares single versions, not ranges, so there is no practical way in.
   - The two copies differ: `@npmcli/fs` permits 7.8.6, so a refresh is enough. `electron-updater` asks for `~7.7.3` (`bun.lock:1357`), and no 7.7 version has the repair. That copy stays until electron-updater changes.
   - The root lockfile has 1,541 entries for 1,357 package versions and 1,134 names. 185 names exist in more than one version, 75 of them in more than one major version. `commander` exists six times.
3. **Affected surface / ecosystem / platform.** Desktop (updater, download cache); install time and disk space for developers.
4. **Risk or maintenance scenario.** A reader sees `semver` 7.8.6 in `package.json` and believes that the advisory is closed.
5. **Technical / legal / operational explanation.** Bun keeps every locked version until something forces a change. Dependabot updates only the direct entry. The triage document warns, for good reason, against deleting entries by hand.
6. **Impact.** *Shipped:* one moderate entry without practical reach and a slightly larger main file. *Dev-only:* 185 doubled names.
7. **Severity.** **P3.**
8. **Recommended remediation.** Once per quarter, refresh the whole lockfile in a change of its own, with the full test run and a package size comparison. Enter the updater's copy in `scripts/deps-vuln-accepted.json` with the reason above and an end date.
9. **Alternatives considered & risks.** A `semver` override would force 7.8.6 on the updater against its range and become the next case of DEBT-007 and DEBT-008.
10. **Objective verification method.** `bun run deps:vuln:strict` (limit "moderate") reports no `semver` entry apart from the accepted one; the number of doubled names is printed in the same run and does not grow.

### DEBT-013: Python, OpenSSL and SQLite in the Android app can be updated only when Chaquopy is

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Dependence on one supplier for security updates. The project does not choose these versions, and no document names them.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)` in a local test build; reach `POSSIBLE`.
   - Contained: Python 3.11.17, OpenSSL 3.5.9 (29 September 2026), SQLite 3.53.4, expat 2.8.5.
   - `apps/android/android/build.gradle:12` — `classpath 'com.chaquo.python:gradle:17.2.0'` This is the newest version, from 2026-10-26.
   - Python 3.11.18 exists. The OSV database lists 19 entries for 3.11.17. Three touch things that yt-dlp uses: BIT-python-2026-103995 and BIT-python-2026-147483 (reading of web answers) and BIT-python-2026-124249 (cookies).
   - OpenSSL 3.5.10 of 2026-12-01 closes 13 entries, all rated low; most are in server, QUIC or mail functions that the app does not use.
   - `setuptools` 68.2.2 is listed inside the package with four advisories, but only its `pkg_resources` part is there. The affected parts are missing, so they cannot be reached.
3. **Affected surface / ecosystem / platform.** Android.
4. **Risk or maintenance scenario.** A serious OpenSSL hole is published. Chaquopy needs weeks for a new version. In that time the project has nothing it can do and does not know that it is affected.
5. **Technical / legal / operational explanation.** Chaquopy delivers finished Python packages. That saves a great deal of work and is the right choice (report `04`); the price is this dependence. MOD-006 covers the end of Python 3.11.
6. **Impact.** *Shipped:* a few weeks behind, no serious open entry known. *Dev-only:* none.
7. **Severity.** **P3.**
8. **Recommended remediation.** Write the four versions into `dev-docs/android-plan.md` or its follower, and let the job from DEBT-006 watch Chaquopy. Decide in advance what happens when a serious hole is open: warn users or switch yt-dlp off.
9. **Alternatives considered & risks.** Own Python builds for Android are possible with 3.13 and later but need upkeep.
10. **Objective verification method.** A step after the Android build prints the versions from the finished APK and compares them with the list.

### DEBT-014: The project's own FFmpeg downloads offer no source code or licence text; both exist only at the original project

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Licence duty that depends on somebody else. FFmpeg is passed on under GPLv3 from the project's own release page. The matching source is there only as a link to the original project's page.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)` through the public GitHub interface.
   - Releases `ffmpeg-2026.10.19` and `ffmpeg-2026.10.19.2` in `MFayizE/creelbox-runtime-binaries` hold five program archives and nothing else. They had 893 downloads on 2026-12-24. The description links to the original release.
   - The original releases do hold the source archives, the build recipe and `LICENSE-GPLv3.txt`.
   - `dev-docs/ffmpeg-packages.md:217` — `FFmpeg is GPLv3 in these builds. Every package release also carries:` The list that follows names the source and the licence text. This is not true for the project's own two releases.
   - `LICENSE:281` — `may be on a different server (operated by you or a third party)` The link is therefore allowed, but the duty to keep the source available stays with the one who passes the program on (`LICENSE:284` to `:286`).
3. **Affected surface / ecosystem / platform.** Windows, macOS, Linux.
4. **Risk or maintenance scenario.** The original project tidies up or deletes its page. From that minute on Creelbox passes on GPL programs without source, and the second download address (`mirrors`) is gone too.
5. **Technical / legal / operational explanation.** The copy was made file by file, and only the files that the app needs were taken.
6. **Impact.** *Shipped:* legal risk that others can trigger. *Dev-only:* none.
7. **Severity.** **P3.** In order today, because the link works.
8. **Recommended remediation.** Copy the remaining files of both releases (about 50 MB) and the notes. Do the same for each new FFmpeg version, starting with DEBT-004.
9. **Alternatives considered & risks.** Pointing the pins only to the original page removes the duty but gives up control over the files.
10. **Objective verification method.** The job that publishes FFmpeg packages refuses a release without source, recipe and licence file. The daily check asks whether all files still exist.

### DEBT-015: The Cloudflare Workers belong to no package, have no lockfile entry of their own and serve the original project's address

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Unused infrastructure code. The two Workers have no `package.json`. They borrow `zod` and `jose` from the root. They are set up for addresses that the fork does not own.
2. **Evidence classification & exact evidence.** `VERIFIED`.
   - `workers/feedback-upload/src/tallyWebhook.ts:1` — `import { z } from 'zod';` and `workers/feedback-viewer/src/feedbackLog.ts:1` — `import {createRemoteJWKSet, jwtVerify, type JWTPayload} from 'jose';`
   - `package.json:226` — `"jose": "6.3.1",` stands in the desktop app's list only for the viewer.
   - `workers/feedback-viewer/wrangler.jsonc:23` — `"pattern": "orionus.dev/creelbox/admin"` All routes use this domain (R-10, SEC-033). The viewer's settings also contain the identifiers of another person's Cloudflare login.
   - `src/shared/constants.ts:9` — `export const FEEDBACK_CONFIGURED = false` The app never calls them.
   - Size: 14 files and 15,703 lines, 14,483 of them generated types, plus four test files. `workers/feedback-upload/README.md:14` says that installed copies of Creelbox use the old address, which is true only for the original app.
3. **Affected surface / ecosystem / platform.** Workers; root package list; CI time.
4. **Risk or maintenance scenario.** An update of `zod` for the desktop app changes the Workers unnoticed. Or someone follows the README, deploys, and fails at a domain that is not theirs.
5. **Technical / legal / operational explanation.** The code was taken over with the fork. FORK_SETUP item 10 is still open, so it is neither used nor removed.
6. **Impact.** *Shipped:* none. *Dev-only:* reading, testing and updating code without use.
7. **Severity.** **P3.**
8. **Recommended remediation.** The owner decides (section 10.2). Without a plan for feedback: delete `workers/`, its tests, `jose` and the entries in `knip.json`; the Git history keeps them. With a plan: give each Worker a `package.json` with fixed `wrangler`, own addresses and a build check (CICD-022).
9. **Alternatives considered & risks.** Linking the feedback button to GitHub issues needs no server at all.
10. **Objective verification method.** `git ls-files workers` is empty and Knip reports no unused package; or each Worker folder has a `package.json` and no file names `orionus.dev`.

### DEBT-016: A few large, old or broken packages are kept for very small jobs

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Package upkeep. Most direct packages are current. A handful cost much more than they give.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`: "only through it" is the number of package versions that would disappear with the package.
   - `shadcn`: 124 only through it, for one style file of 16 KB. `src/renderer/src/styles.css:10` — `@import 'shadcn/tailwind.css';` It also brings `cross-spawn` and `postcss-selector-parser` into section 4.2.
   - `madge`: 82 only through it, for a script that never reports anything (MOD-011). `scripts/find-test-only-exports.mjs:4` — `import madge from 'madge'`
   - `react-doctor`: 109 only through it. Its licence is a changed MIT text (`SEE LICENSE IN LICENSE`); it is a tool and is not passed on.
   - `electron-context-menu`: 19 only through it, shipped, some from 2017 (`ext-name`, `ext-list`, `sort-keys-length`).
   - `lodash.isequal` 4.5.0 is the only shipped package that is marked as deprecated. It comes with `electron-updater`.
   - 34 of 1,417 tool and app package versions are marked as deprecated; 39 shipped ones had no release for two years. The latter is normal for small finished packages.
   - `@fontsource/inter` stands under `dependencies`, but only the banner pictures of the README use it. It belongs under `devDependencies`.
   - Not unused, although it looks so: `@svgr/core` and `@svgr/plugin-jsx` are loaded by `unplugin-icons`.
3. **Affected surface / ecosystem / platform.** Mostly developer computers and CI; `electron-context-menu` in the desktop app.
4. **Risk or maintenance scenario.** Every package is one more that can be taken over. 124 packages for 16 KB of styles is a bad trade.
5. **Technical / legal / operational explanation.** `shadcn` is a command-line tool for copying components. Its style file can be copied in the same way; it is under MIT.
6. **Impact.** *Shipped:* small. *Dev-only:* about 200 package versions fewer after the first two steps.
7. **Severity.** **P3.**
8. **Recommended remediation.** (a) Copy the style file into the project with its MIT note and remove `shadcn`. (b) Remove `madge` with MOD-011. (c) `electron-window-state`: see MOD-022. (d) Replace the context menu at the next larger change in Explore; Electron has the needed parts.
9. **Alternatives considered & risks.** Leaving everything is acceptable. A copied style file must be compared by hand at larger design updates.
10. **Objective verification method.** `bun.lock` has at least 200 package versions fewer; the visual tests show no difference.

### DEBT-017: The switched-off agent control costs about 12,800 lines of upkeep

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Sleeping feature. Agent control is complete, tested, built into every desktop version, and cannot be switched on.
2. **Evidence classification & exact evidence.** `VERIFIED (measured)`.
   - `src/shared/releaseFlags.ts:25` — `agentControl: {summary: 'Agent control over a local socket', inRelease: false}`
   - `src/main/control`: 28 files, 3,410 lines. `packages/creelbox-control`: 25 files, 1,417 lines. `packages/creelbox-mcp`: 22 files, 3,542 lines. Tests in `tests/unit`: 27 files, 4,419 lines. Together 102 files and 12,788 lines.
   - The built main file contains the code. The flag is fixed at build time (SEC audit, section on release flags).
   - `src/shared/releaseFlags.ts:24` — `linkScheme: {summary: 'creelbox:// links fill the URL field', inRelease: false},` This one is small and finished.
   - The three packages `@modelcontextprotocol/*` serve only this feature.
3. **Affected surface / ecosystem / platform.** Desktop main process, two packages, tests.
4. **Risk or maintenance scenario.** Every change to the download queue must also fit the control interface. The Electron update must handle its key store (MOD-002). Both cost time for a feature that nobody uses.
5. **Technical / legal / operational explanation.** The flags are well made: one place, checked by tests. What is missing is an end date. The original project planned this feature; the fork has not decided.
6. **Impact.** *Shipped:* larger main file, sleeping code. *Dev-only:* about 12,800 lines to read, test and move along.
7. **Severity.** **P3.**
8. **Recommended remediation.** The owner decides by a date. Ship it: do SEC-032 first. Not planned: remove the four parts; Git keeps them. In both cases add an "until" date to each flag.
9. **Alternatives considered & risks.** Moving it to a branch loses the tests' protection. Removing it makes later updates from the original project harder in these folders.
10. **Objective verification method.** New rule in the release flag test: a flag that is off longer than its date fails.

### DEBT-018: Documents about dependencies and the fork describe an earlier state

1. **Finding / Dependency, Vulnerability, License, or Debt Issue.** Documentation debt. This finding collects what earlier reports left without a number (`D-06`, `D-07`, `D-08`, `D-10`, `D-12` from report `00`) and new cases. CICD-025 and SEC-022 cover the rest.
2. **Evidence classification & exact evidence.** `VERIFIED`.
   - `FORK_SETUP.md:9` — `This file tracks what is still between the code and a first release.` The first release was on 2026-12-15.
   - `FORK_SETUP.md:39` — `` `jsdom` 30→31 `` and `gettext-parser` 9→10 are listed as open; both are done.
   - `src/shared/runtimeBinaryManifest.ts:21` — `The fork has not published runtime binaries of its own yet` It has, since 2026-12-11.
   - `PRODUCT.md:39` says that the two reports are on by default; they are off. `PRODUCT.md:41` calls Explore planned; it exists. Android is not mentioned.
   - `dev-docs/runtime-binaries.md:84` — `Manual override from settings.` There is no such setting in the window (FUNC-027).
   - `.github/dependabot.yml:17` names the waiting rule for the whole project; it holds for the root only (DEBT-009).
   - `dev-docs/ffmpeg-packages.md:217`: see DEBT-014. `THIRD_PARTY_NOTICES.txt`: see DEBT-002.
3. **Affected surface / ecosystem / platform.** Documents, two code comments.
4. **Risk or maintenance scenario.** Someone removes the original project's download address because the comment says that it may go once own packages exist, and with it the only place that holds the FFmpeg source (DEBT-014).
5. **Technical / legal / operational explanation.** AI helpers and new contributors read these files first.
6. **Impact.** *Shipped:* none. *Dev-only:* wrong decisions and lost time.
7. **Severity.** **P3.**
8. **Recommended remediation.** One change that corrects the lines above. Turn `FORK_SETUP.md` into a short list of open points or close it and move the rest into issues.
9. **Alternatives considered & risks.** Deleting `FORK_SETUP.md` loses the starting commit; move that into the notices first (DEBT-003).
10. **Objective verification method.** `tests/unit/internal-docs.test.ts` gets a small list of sentences that must not return, and compares the open majors in `FORK_SETUP.md` with `package.json`.

## 8. Fork-Transition Leftovers, Dormant Features & Technical Debt Ledger

### 8.1 Fork-Leftover & `FORK_SETUP.md` Status Table

| Item in `FORK_SETUP.md` | Document says | Real state on 2026-12-24 | Class | Reference |
| --- | --- | --- | --- | --- |
| 1b Icon, 2 banners, 3 screenshots, 7 READMEs, 9 website | Done | Done | – | – |
| 4 yt-dlp pins | Open | Partly: FFmpeg copied to an own release page; yt-dlp comes from its makers; pins in four places | Debt | MOD-004, DEBT-014 |
| 5 Key for the runtime index | Open | Open: the original project's key is built in | Debt, security | SEC-002 |
| 6 Release targets | "First-release decision" | The release happened; Scoop, Homebrew and Flatpak jobs are still not settled | Debt | CICD-001, CICD-006 |
| 8 Trademark search | Open | Open: US and EU registers not searched, name already public | Owner | Section 10.2 |
| 10 Feedback | Open | Open: button hidden, Workers unused | Owner | DEBT-015 |
| 11 Postponed major versions | 4 open | 2 done (`jsdom`, `gettext-parser`), 2 open (`jest-dom`, `entities`) | Document | DEBT-018 |
| 12 TypeScript 7 | Postponed | Still right | Accepted | MOD-012 |

### 8.2 Names of the original project

| Where | Count | Class |
| --- | --- | --- |
| `LICENSE`, `package.json` and READMEs of the four own packages | 10 files | Attribution, keep. The npm badges in two READMEs point to the original author's packages (ARCH-022) |
| `README.md`, 44 files in `docs/readme`, 45 in `readme-src/locales` | 90 files | Attribution, keep |
| About line in the app languages and translation files | 49 files in `src/shared/i18n/locales`, 49 in `i18n/locales`, 1 template | Attribution, keep. Finnish has no own text and shows the English one |
| `src/main/services/binary/FfmpegPackagePins.ts` | 10 addresses, 5 of them second addresses at the original project | On purpose, explained in the file |
| `src/shared/runtimeBinaryManifest.ts:21` | Outdated comment, one second source | Document (DEBT-018); see DEBT-014 before removing |
| `THIRD_PARTY_NOTICES.txt:100` | Wrong section | Debt (DEBT-002) |
| `workers/` | 5 files | Dead settings (DEBT-015) |
| `src/main/services/binary/RuntimeBinaryTrust.ts` | Foreign public key, no name | Debt (SEC-002) |
| Tests and one development document | 7 files | Harmless; some check that old addresses do not return |

### 8.3 Dormant features

| Feature | Switch | Size | Shipped as code | Cost | Suggestion |
| --- | --- | --- | --- | --- | --- |
| Agent control: `src/main/control`, `creelbox-control`, `creelbox-mcp` | `agentControl`, off | 102 files, 12,788 lines with tests | Yes, main process | High: moves with every queue change, needs SEC-032 before use | Owner decides by a date (DEBT-017) |
| Link scheme `creelbox://` | `linkScheme`, off | One folder and three tests | Yes | Low | Ship or remove with the same decision |
| Feedback Workers | `FEEDBACK_CONFIGURED`, off | 14 files, 15,703 lines (14,483 generated), four tests | No | Low to medium | Remove, or give them their own addresses (DEBT-015) |
| Unused half of `yt-dlp-bridge` | None | See ARCH-022 | Partly | Medium | ARCH-022 |
| Three unused settings | None | `src/shared/schemas.ts:665`, `:739`, `:740`, two store actions, about 20 test files name one of them | Yes, as stored values | Low | Remove with the next change to the settings |
| Heartbeat | Off, no address | Small | Yes | Low | Keep; described honestly in the README |

There are no `TODO`, `FIXME`, `HACK` or `XXX` marks in the code. Known temporary solutions carry a comment, for example the download of the Windows signing tools in `scripts/build/build-windows.ps1`.

### 8.4 Technical Debt Ledger

Effort: `S` up to a day, `M` up to a week, `L` more. Timing: `pre-release` before the next version, `post-release` soon after it, `defer` when the subject is touched anyway.

| Source | Category | Location | Carrying cost | Effort | Timing |
| --- | --- | --- | --- | --- | --- |
| DEBT-001 | Licence | `electron-builder.json5`, Android assets and Settings | Legal risk with every download | `S` | pre-release |
| DEBT-002 | Licence | `THIRD_PARTY_NOTICES.txt` | Grows with every update | `M` | pre-release (wrong statements), post-release (generated list) |
| DEBT-003 | Licence | `THIRD_PARTY_NOTICES.txt`, four documents | False statement in public | `S` | pre-release |
| DEBT-004 | Outdated native part | `src/main/services/binary/FfmpegPackagePins.ts` | Known holes for every desktop user | `M` | pre-release |
| DEBT-005 | Outdated native part | `apps/android/scripts/fetch-quickjs.ts` | Known holes on Android | `S` | pre-release if after 2026-12-30, else post-release |
| MOD-001 | Outdated native part | `package.json:219` | Known browser holes | `S` | pre-release |
| DEBT-006, CICD-012, CICD-018 | Watching | `scripts/`, workflows | Every hole is found by chance | `M` | post-release |
| DEBT-007, MOD-008 | Overrides | `package.json:256`, `:260`, `:261`, `:263` | Pins work in reverse | `S` | pre-release |
| DEBT-008 | Overrides | `package.json:250`, `:262`, `:267` | Hidden trap in the release build | `S` | post-release |
| DEBT-009 | Supply chain | `apps/android` | New packages without a waiting time | `S` | post-release |
| DEBT-010 | Outdated tools | `bun.lock` | Long list hides new entries | `M` | post-release |
| DEBT-011 | Overrides | `package.json:245` | Confusion, `npx` blocked | `S` | post-release |
| DEBT-012 | Lockfile | `bun.lock` | 185 doubled names | `S` each quarter | defer |
| DEBT-013, MOD-006 | Supplier | Chaquopy | Waiting for others | `S` to watch, `L` to replace | defer |
| DEBT-014 | Licence, fork | `MFayizE/creelbox-runtime-binaries` | Depends on the original project's page | `S` | post-release, with DEBT-004 |
| DEBT-015, CICD-022, SEC-033 | Dormant | `workers/` | Unused server code | `S` to remove, `M` to finish | defer, owner decides |
| DEBT-016, MOD-011, MOD-022 | Heavy or old packages | `package.json` | About 200 extra package versions | `S` | defer |
| DEBT-017, SEC-032 | Dormant | `src/main/control`, two packages | 12,788 lines move along | `S` to remove, `L` to ship | defer, owner decides |
| DEBT-018, CICD-025, SEC-022 | Documents | `FORK_SETUP.md`, `PRODUCT.md`, `dev-docs/` | Wrong decisions | `S` | post-release (SEC-022 pre-release) |
| ARCH-022, ARCH-023, CICD-027 | Dead code | `packages/yt-dlp-bridge`, `src/`, `scripts/` | Reading and testing | `M` | defer |
| ARCH-027, MOD-015 | Template leftovers | `apps/android` | Longer build, confusion | `S` | defer |
| Report `05`, small observations | Dead settings | `src/shared/schemas.ts:665`, `:739`, `:740` | Small | `S` | defer |
| MOD-012, FORK_SETUP 11 | Postponed majors | `package.json` | Grows slowly | `M` | defer |

## 9. Dependency & Debt Management Strengths Worth Preserving

1. **Exact versions everywhere.** `scripts/check-dependency-pins.mjs` refuses ranges in `dependencies`, `devDependencies`, peers and the catalog.
2. **Clean origins.** Every one of the 1,455 locked package versions has a SHA-512 value and comes from the npm registry.
3. **An honest list of shipped packages.** `node_modules` is not packaged, the build merges what it needs, and `check:main-bundle` fails if something shipped stands in the wrong list. That made the split in section 4 possible at all.
4. **A thoughtful advisory check.** Exceptions need a reason and an end date; a failed query is never "clean"; tools do not block. The list of exceptions is empty.
5. **Written rules for updates.** `dev-docs/dependabot-triage.md` explains why overrides grow old. This audit confirms its warning with numbers.
6. **Seven days of waiting** in the root project, in Bun and in Dependabot alike.
7. **Fixed hashes for native files.** FFmpeg and QuickJS-ng are checked against a SHA-256 value in the code.
8. **Permissive, well-kept packages.** No shipped package has an unknown licence or plainly conflicts with GPLv3. One shipped package is deprecated.
9. **Fair naming of the origin** in the README, the trademark note and the About window.
10. **No loose ends in the code.** No `TODO` marks; features that are off stand in one file.

## 10. Open Questions, External Sources Log & Items Requiring Owner Decision

### 10.1 Open questions

| Question | Why open | How to close |
| --- | --- | --- |
| Can one of the FFmpeg entries be used through Creelbox? | Nothing was attacked | Not needed if DEBT-004 is done |
| Does the pinned FFmpeg contain the LCEVC decoder? | The program was not run | `ffmpeg -decoders` in the remux matrix |
| Which Chromium repairs are already in Electron 45.7.0? | Electron does not list them one by one | Not needed if MOD-001 is done |
| Which of the 189 shipped npm packages survive bundling? | The bundle was not taken apart | Bundler report during the build |
| What does the Flatpak platform 25.08 contain? | Not read | Manifest of the platform |
| Why does the squirrel override have no effect? | Bun's rule for optional peers is not documented for this case | Disappears with DEBT-011 |
| Does BlueOak-1.0.0 fit GPLv3 in the FSF's opinion? | `gnu.org` could not be reached | Open the list by hand |
| Are Dependabot security alerts switched on? | Setting on GitHub | Look in the repository settings |

### 10.2 Items requiring an owner decision

1. **v1.0.0.** Add links to the licence, notices and source to the public release text now, or only repair the next version? Suggestion: do both; the text costs minutes.
2. **Speed against caution.** May a security repair of a native part skip the seven days? Suggestion: yes, with a written reason, as Dependabot already does for npm.
3. **FFmpeg.** Who builds and publishes the packages from now on, the fork or still the original project? DEBT-004 and DEBT-014 depend on it.
4. **Agent control and link scheme.** Ship by a date, or remove?
5. **Feedback.** GitHub issues, an own server, or nothing? This decides about `workers/`.
6. **LGPL-3.0-only rules for link cleaning.** Acceptable for good? They rule out a later change of licence for the whole app as long as they are inside.
7. **Closed edition.** ADR 0012 mentions one, based on code that its author owns. The fork does not own that code. Suggestion: strike the passage.
8. **Trademark search** in the US and EU registers for "Creelbox": now, because the name is public.
9. **`apps/android` as a workspace** of the root project: one lockfile, one set of rules. Suggestion: yes, after the next release.

### 10.3 External sources log

All queried on 2026-12-24. Only package names and versions were sent.

| Source | Address | Used for | Result |
| --- | --- | --- | --- |
| OSV | `https://api.osv.dev/v1/querybatch`, `https://api.osv.dev/v1/query`, `https://api.osv.dev/v1/vulns/{ID}` | npm, PyPI, Maven, Python, GitHub Actions, Electron, commits | Reached |
| npm audit service | Through `bun audit --json`, `bun audit --prod --json` | Second opinion for npm | Reached |
| npm registry | `https://registry.npmjs.org/{package}` | Dates, versions, licences, deprecation | Reached |
| PyPI | `https://pypi.org/pypi/yt-dlp/json`, `https://pypi.org/pypi/yt-dlp-ejs/json` | Newest versions | Reached |
| NVD | `https://services.nvd.nist.gov/rest/json/cves/2.0?keywordSearch=ffmpeg&pubStartDate=2026-09-20T00:00:00.000&pubEndDate=2026-12-24T00:00:00.000` | FFmpeg entries | Reached, 304 entries |
| FFmpeg | `https://ffmpeg.org/security.html`, `https://ffmpeg.org/download.html` | Own list, releases | Reached; nothing yet about 9.0.x |
| QuickJS-ng | `https://api.github.com/repos/quickjs-ng/quickjs/pulls/1923`, `https://raw.githubusercontent.com/quickjs-ng/quickjs/v0.19.0/SECURITY.md` | Repairs, reporting rule | Reached |
| Electron | `https://github.com/electron/electron/releases/tag/v45.8.2` and the two before it | Chromium and Node versions | Reached |
| Chrome Releases | `https://chromereleases.googleblog.com/feeds/posts/default?alt=json&max-results=60` | Chromium repairs | Reached |
| Node.js | `https://nodejs.org/dist/index.json`, `https://api.github.com/repos/nodejs/node/releases/tags/v24.24.0` | Security releases | Reached |
| OpenSSL | `https://raw.githubusercontent.com/openssl/openssl/openssl-3.5/CHANGES.md` | Repairs in 3.5.10 | Reached |
| Python | `https://www.python.org/ftp/python/3.11.18/` | Newest 3.11 | Reached |
| Google Maven, Maven Central, Gradle | `https://dl.google.com/dl/android/maven2/`, `https://repo.maven.apache.org/maven2/com/chaquo/python/gradle/maven-metadata.xml`, `https://services.gradle.org/versions/current` | Newest versions, licences | Reached |
| Bun manual | `https://raw.githubusercontent.com/oven-sh/bun/main/docs/runtime/bunfig.mdx` | Where `bunfig.toml` applies | Reached |
| Flathub | `https://api.github.com/repos/flathub/org.electronjs.Electron2.BaseApp/branches` | Newer BaseApp | Reached |
| GitHub releases | `https://github.com/MFayizE/creelbox/releases/tag/v1.0.0`, `https://github.com/MFayizE/creelbox-runtime-binaries/releases`, `https://github.com/antonio-orionus/arroxy-runtime-binaries/releases` | File lists of published packages, FFmpeg source | Reached; only the file lists of the zip and the APK were read |
| GNU licence list | `https://www.gnu.org/licenses/license-list.html` | BlueOak-1.0.0 | **Not reached**: `NOT VERIFIED` |
