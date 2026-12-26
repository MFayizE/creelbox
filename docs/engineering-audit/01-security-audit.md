# 01: Application Security Audit

| | |
|---|---|
| **Task** | AUD-001 |
| **Project** | Creelbox (fork of Arroxy): desktop app, Android app, control packages, two Cloudflare Workers |
| **Commit** | `39e722d1`, branch `main` |
| **Method** | Reading source, configuration, tests and installed library code. No attack was run, no network was used, and nothing in the application was changed |
| **Input** | `00-project-discovery.md` (DISC-001) |

---

## 1. Executive Security Summary & Severity Breakdown

### 1.1 Verdict

Creelbox's security foundation is good. **No critical (`P0`) issue was found, and no way was found for a web page, a video site or a shared link to run code or take over the application by itself.** Child processes are started safely, the interface has no script-injection path, and downloaded tools are checked against hashes.

One finding is rated high. The Linux AppImage and tar.gz builds switch off Chromium's operating-system sandbox while shipping a browser for arbitrary websites. The project knew about this and accepted it; the audit recommends taking that decision again.

The medium findings fall into three groups:

- **Trust in updates.** App updates and yt-dlp updates rely on GitHub accounts, not on a signature this project controls.
- **Privacy promises that code does not keep.** A proxy that thumbnails ignore, an IP address in diagnostics, "clear data" actions that leave data, and sign-ins shared more widely than needed.
- **The wall between the interface and the system.** It works, but it depends on a check that is weaker than it should be.

### 1.2 Severity breakdown

| Severity | Count | Findings |
|---|---|---|
| `P0` Critical | 0 | None |
| `P1` High | 1 | SEC-001 |
| `P2` Medium | 10 | SEC-002 to SEC-011 |
| `P3` Low | 22 | SEC-012 to SEC-033 |

| ID | Severity | Classification | Title | Platform |
|---|---|---|---|---|
| SEC-001 | `P1` | `VERIFIED` | Linux AppImage and tar.gz run without the OS sandbox | Linux |
| SEC-002 | `P2` | `VERIFIED` (published index: `NOT VERIFIED`) | Signed runtime index cannot work for the fork; unsigned path used for yt-dlp | Desktop |
| SEC-003 | `P2` | `VERIFIED` | Desktop updates carry no publisher signature | Desktop |
| SEC-004 | `P2` | `VERIFIED` gap; attack `NOT VERIFIED` | IPC trust decided by URL, and skipped by three updater handlers | Desktop |
| SEC-005 | `P2` | `VERIFIED` chain | Renderer can choose which program the main process runs | Desktop |
| SEC-006 | `P2` | `VERIFIED` | Cookie file holds the sign-ins of every other site | Desktop |
| SEC-007 | `P2` | `VERIFIED` | Thumbnails bypass the user's proxy | Desktop |
| SEC-008 | `P2` | `VERIFIED` | Public IP address kept in logs and diagnostics | Desktop |
| SEC-009 | `P2` | `VERIFIED` | WebView debugging on in release builds | Android |
| SEC-010 | `P2` | `VERIFIED` | "Clear" actions leave site data and old cookie files | Android |
| SEC-011 | `P2` | `VERIFIED` | Updater does not check the APK it installs | Android |
| SEC-012 | `P3` | `VERIFIED` | Development switches honoured in packaged builds | Desktop |
| SEC-013 | `P3` | `VERIFIED` | Permissive Electron fuses | Desktop |
| SEC-014 | `P3` | `VERIFIED` | Weak checks in some raw IPC handlers | Desktop |
| SEC-015 | `P3` | `VERIFIED` | CSP allows an unused third party; no permission rules on the main window | Desktop |
| SEC-016 | `P3` | `VERIFIED` | Proxy passwords and tokens in plain text | Desktop |
| SEC-017 | `P3` | `VERIFIED` | Full links and redaction gaps in logs | Desktop |
| SEC-018 | `P3` | `VERIFIED` | Helper requests can reach local addresses | All |
| SEC-019 | `P3` | `VERIFIED` | Older signed index accepted; no size limit | Desktop |
| SEC-020 | `P3` | `VERIFIED` code; hijack `POSSIBLE` | System tools started by bare name | Desktop |
| SEC-021 | `P3` | `VERIFIED` | Ad-block lists trusted without a signature | Desktop |
| SEC-022 | `P3` | `VERIFIED` | README privacy statements do not match the code | Docs |
| SEC-023 | `P3` | `VERIFIED`, no harm today | Unset analytics choice counts as consent | Desktop |
| SEC-024 | `P3` | `VERIFIED` configuration | Wide FileProvider paths; debug-key fallback | Android |
| SEC-025 | `P3` | `VERIFIED` rules; content `LIKELY` | Backups include website storage | Android |
| SEC-026 | `P3` | `VERIFIED` | Diagnostics saved without redaction | Android |
| SEC-027 | `P3` | `VERIFIED` | Outside link can start a request without a tap | Android |
| SEC-028 | `P3` | `VERIFIED` | No CSP on the page with native plugins | Android |
| SEC-029 | `P3` | `VERIFIED` | Built on the browser mock; stored state not validated | Android |
| SEC-030 | `P3` | `VERIFIED` | Same-server hashes and unpinned build inputs | Android |
| SEC-031 | `P3` | `VERIFIED` file; settings `NOT VERIFIED` | Signing secrets without an approval step | CI |
| SEC-032 | `P3` | `VERIFIED`, latent | Hardening points in the unreleased control API | Desktop |
| SEC-033 | `P3` | `VERIFIED`, latent | Hardening points in the Workers | Workers |

### 1.3 Resolution of the DISC-001 leads

| Lead | Outcome | Result |
|---|---|---|
| **R-01** Runtime index key | **Verified and scoped** | The key is upstream's, and the fork cannot sign. The failure is not "no protection" but a silent drop to an unsigned, hash-checked source. Severity lowered from high to medium. SEC-002 |
| **R-02** Android on the browser mock | **Verified; security impact refuted for today** | 40 functions have no native version, and the Android UI calls none of them. It remains a fail-open design. SEC-029 |
| **R-03** Android hardening | **Split** | Debugging: verified, SEC-009. Installer without checks: verified, but Android's signer rule prevents silent replacement, SEC-011. Debug signing: refuted for official builds, because CI stops without the key, SEC-024. FileProvider: wide but not exploitable, SEC-024. `config.xml` `<access origin="*">`: **refuted**; the file is generated, git-ignored, and read only by a Cordova module this app does not include |
| **R-05** IPC sender checks | **Verified and scoped** | Three updater handlers skip the check, but take no input. The larger point is that the check looks at a URL instead of the window. "About half the handlers use `handleRaw()`" is right (36 of 78), and **33 of those 36 need no further validation or already have it**. SEC-004, SEC-014 |
| **R-06** Development switches | **Verified and scoped** | Reachable in packaged builds, but only by someone who already runs code as the user. SEC-012 |
| **R-07** Android stored state | **Verified; impact limited** | Every native entry point checks its input again, so the result is a broken screen at worst. SEC-029 |
| **R-09** Unsigned desktop builds | **Verified** | One GitHub credential protects all clients. SEC-003 |
| **R-10** Workers on upstream's domain | **Verified, latent** | The app does not call them. SEC-033 |
| **R-14** CSP | **Verified, no present impact** | SEC-015 |
| **R-17** Analytics default | **Verified, no reachable harm** | The value is never unset, and no collector is configured. SEC-023 |
| **D-09** README cookie statement | **Verified** | Creelbox reads and copies the cookies, but never uploads them to its own servers. SEC-022 |

### 1.4 Recommended order of work

| Step | Findings | Why first |
|---|---|---|
| 1. Small, low-risk edits | SEC-009, SEC-004, SEC-015, SEC-022, SEC-023, SEC-008 | Few lines each; two of them stop shipped leaks |
| 2. Keep the privacy promises | SEC-007, SEC-006, SEC-010 | Users rely on these today |
| 3. Decide on Linux | SEC-001 | Needs an owner decision and tests on several distributions |
| 4. Own the trust chain | SEC-002, SEC-003, SEC-011, SEC-031 | Needs keys, certificates and release changes; do it before a wide launch |
| 5. Harden the inner wall | SEC-005, SEC-012, SEC-013, SEC-014 | Limits the damage of a future bug |
| 6. The rest | Remaining `P3` | With normal maintenance; SEC-032 before `agentControl` ships |

---

## 2. Threat Model & Trust Boundaries

### 2.1 What an attacker would want

| Asset | Where it lives |
|---|---|
| Code execution as the user | Main process, yt-dlp and FFmpeg child processes, update installer |
| Signed-in website sessions | Explore browser profile (`persist:creelbox-explore`), temporary cookie jars, imported `cookies.txt`; on Android the shared WebView profile |
| Proxy credentials | `settings.json`, child-process arguments |
| Viewing history and network identity | `main.log`, queue, probe cache, thumbnail requests |
| The release channel | GitHub release assets, the Android signing key, the runtime-binaries repository |

### 2.2 Desktop boundaries

"Explore" is the built-in web browser. The "token window" is a hidden YouTube page that produces playback tokens.

| # | Boundary | Untrusted side | What enforces it | Assessment |
|---|---|---|---|---|
| D1 | Web page → Explore view | Any `http(s)` site | OS sandbox, context isolation, no application preload, permissions denied, downloads cancelled, popups folded into the same tab | Strong on Windows, macOS and Flatpak. **No OS sandbox in the Linux AppImage and tar.gz builds (SEC-001)** |
| D2 | YouTube page → token window | YouTube and its embeds | Same options, own partition, navigation allow-list | Strong, apart from the Linux exception |
| D3 | Site metadata → main window UI | Titles, descriptions, thumbnail URLs | React escaping, no raw HTML sinks, CSP | Strong for script injection. Thumbnails ignore the proxy (SEC-007) |
| D4 | Main window → main process | A compromised UI renderer | Fixed-channel preload, Zod schemas, sender check | Good, with gaps (SEC-004, SEC-005, SEC-014) |
| D5 | Any other renderer → main process | A compromised Explore or token renderer | `isTrustedIpcSender` | Weak rule: it checks the URL, not which window is calling (SEC-004) |
| D6 | Main process → yt-dlp / FFmpeg | URLs, titles, cookies, format data | No shell, argument arrays, `--` before the URL, user configuration and plugins disabled | Strong. No argument injection found |
| D7 | yt-dlp / FFmpeg → filesystem | Site-controlled names and media bytes | Template escaping, relative output paths, a fixed working directory | Strong. Media parsing still runs with full user rights |
| D8 | GitHub and mirrors → executable code | Release assets, indexes | SHA-256 pins, URL allow-lists, Ed25519 for the runtime index | Pins are strong. Update and yt-dlp trust rests on GitHub alone (SEC-002, SEC-003) |
| D9 | Local program → control socket | Another program of the same user | Release flag off; if on, a mutual HMAC handshake and user approval | Not reachable in release builds (section 8) |
| D10 | Process environment and same-user files → app | Another program of the same user | Partial packaging gates | Defence in depth only (SEC-012, SEC-013) |

**Same-user attackers.** Windows, macOS and Linux give no strong protection between programs of one user account. An attacker who can already set Creelbox's environment or rewrite its settings can usually run code as that user without Creelbox. Findings that need this are rated `P3`.

### 2.3 Android boundaries

| # | Boundary | What enforces it | Assessment |
|---|---|---|---|
| A1 | Web page → Explore WebView | WebView sandbox, separate `WebView` objects with no Capacitor bridge attached, default denial of permissions and file access | Good. The cookie and storage profile is shared by the whole app |
| A2 | App page (`https://localhost`) → Kotlin plugins | Capacitor bridge restricted to the app origin | Good. The page has no CSP of its own (SEC-028) |
| A3 | Other apps and web pages → `MainActivity` | `IncomingLinks`, `parseCreelboxLink`, `handedOverLink` | Good. A link only opens a sheet and never starts a download, but one that looks like a playlist starts a check without a tap (SEC-027) |
| A4 | Kotlin → Python (yt-dlp) | Typed calls, no shell, fixed staging names | Strong |
| A5 | PyPI → Python code | HTTPS, host allow-list, no redirects, SHA-256, safe unpacking, trial load, rollback | Good. The digest comes from the same server as the file (SEC-030) |
| A6 | GitHub → APK installer | HTTPS, then Android's own same-signer rule | The app checks nothing itself; Android's rule limits the damage (SEC-011) |
| A7 | USB debugging → app data | Android normally blocks this for release apps | **Opened by WebView debugging (SEC-009)** |
| A8 | App data → cloud backup and device transfer | Backup exclusion rules | Cookies excluded; site storage is not (SEC-025) |

### 2.4 Workers boundaries

Two Cloudflare Workers exist: a public upload endpoint and a private viewer. **The application does not call either one in this fork**, so the boundary is latent.

| # | Boundary | What enforces it | Assessment |
|---|---|---|---|
| W1 | Internet → upload Worker | Marker header (not a secret), size limit on streamed bytes, strict UUID keys, rate limit | Appropriate for an anonymous endpoint, with small gaps (SEC-033) |
| W2 | Tally → webhook | HMAC-SHA256 over the raw body, verified in constant time | Strong |
| W3 | Internet → viewer API | Cloudflare Access JWT checked again in the Worker, fails closed | Strong. The configuration still names upstream's Access team (SEC-033) |

---

## 3. OWASP & Platform Security Applicability Matrix

### 3.1 OWASP Top 10 (2021)

| Category | Applicable? | Result |
|---|---|---|
| A01 Broken Access Control | Yes: IPC, control API, viewer API | SEC-004, SEC-005, SEC-014. The viewer API check is sound |
| A02 Cryptographic Failures | Yes: signatures, stored secrets | SEC-002, SEC-016. HMAC and Ed25519 are used correctly |
| A03 Injection | Yes: child processes, HTML, templates | **No command, argument, template or HTML injection found** |
| A04 Insecure Design | Yes | SEC-001, SEC-006, SEC-007, SEC-022, SEC-032 |
| A05 Security Misconfiguration | Yes | SEC-009, SEC-012, SEC-013, SEC-015, SEC-023, SEC-024, SEC-028, SEC-033 |
| A06 Vulnerable and Outdated Components | Yes | **NOT VERIFIED.** An advisory lookup needs the network, which this task forbids |
| A07 Identification and Authentication Failures | Limited: no user accounts | SEC-010 (sign-out). The control handshake is sound |
| A08 Software and Data Integrity Failures | Yes: the main risk area | SEC-002, SEC-003, SEC-005, SEC-011, SEC-019, SEC-020, SEC-021, SEC-030, SEC-031 |
| A09 Security Logging and Monitoring Failures | Yes, as log privacy | SEC-008, SEC-017, SEC-026. Central monitoring does not apply to a local app |
| A10 Server-Side Request Forgery | Adapted: client-side requests into the user's network | SEC-018. Share-link handling is strong |

### 3.2 OWASP Mobile Top 10 (2024)

| Category | Result |
|---|---|
| M1 Improper Credential Usage | No hard-coded credentials found. Signing secrets come from CI secrets |
| M2 Inadequate Supply Chain Security | SEC-011, SEC-030 |
| M3 Insecure Authentication/Authorization | `NOT APPLICABLE`: the app has no accounts |
| M4 Insufficient Input/Output Validation | Intent parsing is strong. SEC-027 (automatic check), SEC-029 (stored state) |
| M5 Insecure Communication | Good: HTTPS, and cleartext is off by default at target SDK 37 |
| M6 Inadequate Privacy Controls | SEC-010, SEC-025, SEC-026 |
| M7 Insufficient Binary Protections | R8 is enabled. Anti-tampering is `NOT APPLICABLE` to an open-source app |
| M8 Security Misconfiguration | SEC-009, SEC-024, SEC-028 |
| M9 Insecure Data Storage | App-private storage with owner-only cookie files; see SEC-025 |
| M10 Insufficient Cryptography | `NOT APPLICABLE`: the app does no cryptography beyond SHA-256 and TLS |

### 3.3 Categories that do not apply

| Category | Why |
|---|---|
| SQL injection | No SQL database |
| CSRF against the app | No cookie-authenticated HTTP server. The control API is a local socket, and the viewer API is read-only |
| XXE | No XML parsing of untrusted input in application code |
| Server-side template injection | No server-side rendering |
| Password storage, MFA, session management | No accounts |
| `<webview>` tag attacks | The tag is never enabled; Explore uses `WebContentsView` |
| Exported Android services or providers | The service and the provider are both `exported="false"` |

---

## 4. Detailed Security Findings

Every finding carries the ten required fields. Unless it says otherwise, `VERIFIED` means the behaviour was read in code from end to end; it does not mean an exploit was run. File paths are relative to the repository root.

---

### SEC-001: The Linux AppImage and tar.gz builds run without Chromium's OS sandbox

1. **Finding.** Every Linux package made by electron-builder starts the app with `--no-sandbox`, while the app contains a browser for arbitrary websites. CWE-693 (Protection Mechanism Failure); OWASP A04.
2. **Classification and evidence.** `VERIFIED`.
   - `build/afterPack.mjs:60` — `exec "$(dirname "$(readlink -f "$0")")/${path.basename(realBin)}" --no-sandbox "$@"`
   - `build/afterPack.mjs:50` — `isolation, not OS sandbox.`
   - `dev-docs/in-app-browser-spec.md:243` — ``so `sandbox: true` is a no-op there — an accepted, existing platform risk, stated rather than hidden.``
   - `src/main/services/explore/exploreNavigationPolicy.ts:17` — `return WEB_PROTOCOLS.has(url.protocol) ? {kind: 'allow'} : {kind: 'block', host: url.hostname}`
   - `tests/unit/release-asset-names.test.ts:94` — `expect(afterPack).toContain('--no-sandbox')`
3. **Affected component.** Desktop, Linux AppImage and tar.gz. **Flatpak is not affected**: `flatpak/creelbox.sh:3` starts the unwrapped binary through `zypak-wrapper.sh`. Windows and macOS are not affected.
4. **Prerequisites and scenario.** The attacker needs a working Chromium renderer exploit for the bundled version, and the user must open the attacker's page in Explore. An advert or a compromised site is enough. The exploit then runs directly as the user.
5. **Actual exploitability.** Not exploitable by itself. It removes the second lock: elsewhere an attacker needs a renderer bug **and** a sandbox escape, and here only the first. The risk grows whenever the bundled Electron version falls behind Chromium's security fixes.
6. **Technical explanation and impact.** `app.enableSandbox()` and `sandbox: true` cannot override the command-line switch. A successful renderer exploit gives access to the user's files, all Explore sessions and the user's other data. The team recorded this as an accepted platform risk. That decision is worth revisiting now that the app ships a general web browser with signed-in sessions.
7. **Severity.** `P1`. The likelihood is moderate and the impact is full user-level compromise.
8. **Recommended remediation.** Stop adding the switch unconditionally:
   - Have the launcher test whether unprivileged user namespaces work, and add `--no-sandbox` only when they do not.
   - Show a clear notice, and turn Explore off by default, in a session that runs without the sandbox.
   - Point users to the Flatpak as the safer Linux build, and document an AppArmor profile for Ubuntu 24.04 and later.
9. **Alternatives and risks of the fix.**
   - *Shipping a setuid `chrome-sandbox`:* does not work inside an AppImage mount.
   - *Always removing the switch:* the app would fail to start on systems that restrict user namespaces.
   - *Risk of the recommended fix:* a wrong probe could stop the app from starting, so the fallback path must be kept and tested on Ubuntu 24.04, Debian and Fedora.
10. **Verification and regression test.**
    - Unit: replace the assertion at `tests/unit/release-asset-names.test.ts:94` with one that requires the switch to sit behind the namespace probe.
    - Linux CI smoke: start the packaged AppImage on a runner with user namespaces, and assert that no process has `--no-sandbox` in `/proc/<pid>/cmdline` and that renderer processes show `Seccomp: 2` in `/proc/<pid>/status`.

---

### SEC-002: The signed runtime index cannot work for this fork, and the app silently uses an unsigned path for yt-dlp (R-01)

1. **Finding.** Index URLs point at the fork's repository, but the pinned Ed25519 key belongs to upstream. When verification fails, the app takes yt-dlp's latest release without any signature. CWE-347 (Improper Verification of Cryptographic Signature), CWE-494 (Download of Code Without Integrity Check); OWASP A08 and A02.
2. **Classification and evidence.** Key mismatch and fallback: `VERIFIED`. What the fork's repository currently publishes: `NOT VERIFIED` (needs the network).
   - `src/shared/runtimeBinaryManifest.ts:4` — `export const CREELBOX_RUNTIME_BINARIES_REPO = 'MFayizE/creelbox-runtime-binaries'`
   - `FORK_SETUP.md:33` — `` `RuntimeBinaryTrust.ts` bundles the upstream public key. ``
   - `src/main/services/binary/RuntimeBinaryIndexService.ts:206` — `const upstream = await this.upstream.load(pinnedYtDlpVersion(fallbackPrimary), signal)`
   - `src/main/services/binary/RuntimeBinaryIndexService.ts:232` — `this.logger.warn('Remote runtime binary index unavailable'`
   - `src/main/services/binary/UpstreamYtDlpIndex.ts:103` — ``const sums = parseSha256Sums(await this.fetchText(`${YT_DLP_SOURCES.stableGithub.release}/${release.tag_name}/SHA2-256SUMS`, signal))``
3. **Affected component.** Desktop, all platforms: managed yt-dlp.
4. **Prerequisites and scenario.** The attacker controls a yt-dlp GitHub release (a stolen maintainer account or token). They replace a binary and `SHA2-256SUMS` together. Desktop clients adopt the release automatically, usually within 24 hours, and run it.
5. **Actual exploitability.** It needs a compromise of the yt-dlp project's releases. A network attacker cannot do it, because every request uses HTTPS and the asset hash is checked. The key mismatch **does not** let anyone insert their own binary by itself.
6. **Technical explanation and impact.** Three things combine:
   - Only the holder of upstream's private key can sign an index this app accepts. The fork's owner cannot.
   - A bad signature and a missing file produce the same warning, so an attack on the signed channel looks like a normal outage.
   - The fallback checks a file against checksums from the same release, which proves integrity but not origin. yt-dlp publishes a signature for that checksum file; the app does not check it. *(That the signature exists is general knowledge, not checked in this task.)*

   Impact of a compromised release: code execution as the user on every client. FFmpeg is **not** exposed this way, because it only accepts hashes compiled into the app.
7. **Severity.** `P2`. The impact is high but it needs a third-party compromise. DISC-001 rated this lead high; the evidence supports medium, because the failure mode is "lower trust", not "no check".
8. **Recommended remediation.**
   - Generate a key pair for this fork, keep the private key offline or in CI secrets, and pin the new public key.
   - Publish signed indexes from the fork's repository.
   - Treat "signature invalid" differently from "not reachable": keep the last known good index and do not fall through to upstream.
   - Until then, verify yt-dlp's signed checksum file against a pinned key, or wait several days before adopting a new release.
9. **Alternatives and risks of the fix.**
   - *Dropping the signed index:* simpler, and honest about the current state, but it gives up the ability to hold back a bad release.
   - *Bundling yt-dlp only:* safest, but YouTube changes would break downloads between app releases.
   - *Risk:* losing the new private key locks clients to the old one, so pin two keys from the start.
10. **Verification and regression test.**
    - Unit in `runtime-binary-index-service.test.ts`: an index with an invalid signature must not call `upstream.load`.
    - Unit in `runtime-binary-trust.test.ts`: the pinned key's fingerprint must equal a recorded fork fingerprint and must differ from upstream's.
    - Manual, with network: download the published index and signature, and check them against the pinned key.

---

### SEC-003: Desktop updates carry no publisher signature (R-09)

1. **Finding.** Updates are checked only against a hash from the same GitHub release. CWE-494, CWE-345 (Insufficient Verification of Data Authenticity); OWASP A08.
2. **Classification and evidence.** `VERIFIED` by design. Whether published Windows builds are really unsigned is taken from `PRODUCT.md:30` and the build configuration.
   - `src/main/updateFeed.ts:26` — `const github: UpdateFeed = {provider: 'github', owner: 'MFayizE', repo: 'Creelbox', channel}`
   - `src/main/services/updater/MacSelfUpdater.ts:160` — `if (!verifyBase64Sha512(digest, expectedSha512)) {`
   - `src/main/services/updater/MacSelfUpdater.ts:213` — `await execFileAsync('xattr', ['-dr', 'com.apple.quarantine', stagedApp]).catch(() => undefined)`
   - `src/main/services/updater/MacSelfUpdater.ts:103` — `const client = parsed.protocol === 'https:' ? https : parsed.protocol === 'http:' ? http : null`
   - `node_modules/electron-updater/out/NsisUpdater.js:84-99`: `verifySignature` returns early when no `publisherName` is configured, which is the case for unsigned builds.
3. **Affected component.** Desktop: Windows NSIS, macOS self-updater, Linux AppImage. Store and package-manager installs update elsewhere.
4. **Prerequisites and scenario.** The attacker obtains the maintainer's GitHub account, a token with release rights, or control of the release workflow. They publish a higher version with a matching `latest.yml`. Users see a normal update prompt and accept.
5. **Actual exploitability.** Not reachable from the network or from a web page. It needs the release channel. Installation always needs a click: `autoDownload` and `autoInstallOnAppQuit` are both false, and downgrades are off.
6. **Technical explanation and impact.** One credential protects every installed client, with no second check. On macOS the updater also removes the quarantine flag, so Gatekeeper never sees the new build. The macOS downloader follows a redirect from HTTPS to HTTP; the SHA-512 check still protects the content, so this is a hygiene point rather than a hole.
7. **Severity.** `P2`. Treat it as a blocker for a wide public launch.
8. **Recommended remediation.**
   - Sign Windows builds (Authenticode) and set `publisherName`; sign and notarise macOS builds.
   - If certificates must wait, sign the update metadata with an offline Ed25519 key and verify it in the app. The project already has this code for the runtime index.
   - Refuse HTTP redirects in `MacSelfUpdater`, except for the loopback test feed.
   - Protect the release environment with required reviewers and hardware-key sign-in.
9. **Alternatives and risks of the fix.**
   - *Build attestations alone:* useful for auditors, but clients do not check them.
   - *Risk:* once `publisherName` ships, a changed or expired certificate blocks updates, so plan key rotation first.
10. **Verification and regression test.**
    - Unit: an update whose metadata signature is missing or wrong is refused before the download starts.
    - Unit in `mac-self-updater.test.ts`: a redirect from `https:` to `http:` rejects; an archive with a wrong SHA-512 never reaches `ditto`.
    - Release check: `Get-AuthenticodeSignature` and `codesign --verify` pass on the published files.

---

### SEC-004: IPC trust is decided by URL rather than by window, and three updater handlers skip it (R-05)

1. **Finding.** `isTrustedIpcSender` accepts any main frame whose URL looks local, never checks that the caller is the application window, and is not used by the updater. CWE-346 (Origin Validation Error), CWE-862 (Missing Authorization); OWASP A01.
2. **Classification and evidence.** Code gap: `VERIFIED`. A working attack: `NOT VERIFIED`.
   - `src/main/ipc/utils.ts:33` — `if (!event || typeof event !== 'object' || !('sender' in event)) return true`
   - `src/main/ipc/utils.ts:39` — `return frameUrl === '' || frameUrl.startsWith('file://') || frameUrl.startsWith('http://127.0.0.1:') || frameUrl.startsWith('http://localhost:')`
   - `src/main/ipc/registerUpdaterHandlers.ts:221` — `ipcMain.handle(IPC_CHANNELS.updaterCheck, async (): Promise<UpdateCheckStatus> => {`
   - `src/main/ipc/registerUpdaterHandlers.ts:241` — `ipcMain.handle(IPC_CHANNELS.updaterInstall, async (): Promise<UpdateInstallResult> => {`
3. **Affected component.** Desktop, main process, all platforms.
4. **Prerequisites and scenario.** Ordinary page script cannot send IPC: Explore and the token window have no application preload, and context isolation is on. The attacker must first take over an Explore renderer process with a memory-safety exploit. Then:
   - they can call the three updater channels from any page;
   - they can call everything else only if that renderer's main frame shows a `localhost` URL or an empty URL. Explore does allow `http://localhost:<port>`, but something must answer on that port, or the exploit must run in that page.
5. **Actual exploitability.** Low, and several conditions deep. Through the updater channels the attacker can only start a genuine update; no channel, URL or version is accepted from the caller. On Linux builds without the sandbox (SEC-001) such an attacker already has more than this gives. The check matters most on Windows and macOS, where it stands between a compromised web renderer and the full application API.
6. **Technical explanation and impact.** The line-by-line result is in section 5.4. The full API includes `settings:update`, which leads to program execution (SEC-005), so the sender check is effectively a sandbox boundary.
7. **Severity.** `P2` as a boundary weakness with a one-line fix. `P3` is defensible on likelihood alone.
8. **Recommended remediation.** Register the application window's `webContents` once at startup and require `event.sender === mainWindow.webContents`. In packaged builds, also require the exact `file://` URL of the bundled page. Accept localhost only when `!app.isPackaged`. Return `false` for an event without a sender. Move the three updater handlers to `handleRaw()`.
9. **Alternatives and risks of the fix.**
   - *Tightening only the URL rule:* still trusts any window that reaches the URL.
   - *Risk:* a reload or a crash recovery keeps the same `webContents`, so identity is stable; tests that call handlers without a sender must pass a fake one.
10. **Verification and regression test.** In `security-hardening.test.ts`:
    - a different `webContents` with a `file://` or `http://localhost:1` main frame is refused;
    - an empty URL and a missing sender are refused;
    - packaged mode refuses `http://127.0.0.1:5173`.

    In `updater-handlers.test.ts`: each of the three channels refuses an untrusted sender and does not call `autoUpdater`.

---

### SEC-005: The renderer can choose which program the main process runs

1. **Finding.** `settings:update` accepts any path for yt-dlp, FFmpeg and FFprobe, and the main process executes it. CWE-426 (Untrusted Search Path), CWE-20 (Improper Input Validation); OWASP A01 and A08.
2. **Classification and evidence.** Chain: `VERIFIED`. No way to reach it from web content was found.
   - `src/shared/schemas.ts:661` — `const binaryOverridesSchema = z.object({ytDlp: z.string().min(1).optional(), ffmpeg: z.string().min(1).optional(), ffprobe: z.string().min(1).optional()}).partial()`
   - `src/main/ipc/settingsHandlers.ts:62` — `handle(IPC_CHANNELS.settingsUpdate, updateSettingsSchema, async data => {`
   - `src/main/index.ts:308` — `overridesProvider: () => settingsStore.getSync().common.binaryOverrides`
   - `src/main/services/BinaryManager.ts:446` — `const outcome = await this.probeAndAccept(id, source, overrides.ytDlp, attempts, onProgress, signal, budget)`
   - `src/main/services/binary/BinaryProbe.ts:130` — `const child = execFile(filePath, args, {timeout: timeoutMs, windowsHide: true, maxBuffer: 1024 * 1024, signal, env}`
3. **Affected component.** Desktop, all platforms.
4. **Prerequisites and scenario.** The attacker must control script in the main window, or pass the sender check (SEC-004). They set `binaryOverrides.ytDlp` to a Windows network path such as `\\host\share\x.exe`, then trigger a warm-up.
5. **Actual exploitability.** Not exploitable today: no script injection into the main window was found (section 6.3). It turns any future injection bug into code execution outside the sandbox.
6. **Technical explanation and impact.** The feature is legitimate, since users may choose their own yt-dlp. The weakness is that main trusts the renderer to report the user's choice, although main itself showed the file dialog. `cookiesPath` and `defaultOutputDir` follow the same pattern with less impact.
7. **Severity.** `P2`, as defence in depth on the most valuable boundary.
8. **Recommended remediation.** Let `dialog:chooseExecutable` store the chosen path in main, and make `settings:update` accept for `binaryOverrides` only a path that main returned from that dialog, a path already stored, or a removal. Refuse UNC paths and relative paths.
9. **Alternatives and risks of the fix.**
   - *A native confirmation for each change:* works, but adds friction and can be clicked through.
   - *Risk:* users who paste a path by hand lose that option unless it goes through the dialog.
10. **Verification and regression test.** In `ipc-handlers.test.ts`: `settings:update` with an override that main never offered is refused and nothing is written; the same path after a mocked dialog result is accepted; `\\host\share\x.exe` is always refused.

---

### SEC-006: A download from one site gives yt-dlp the sign-ins of every other site (desktop)

1. **Finding.** For any non-YouTube link, the temporary cookie file contains all Explore cookies except Google's and YouTube's account cookies. CWE-668 (Exposure of Resource to Wrong Sphere), CWE-312 (Cleartext Storage of Sensitive Information); OWASP A04.
2. **Classification and evidence.** `VERIFIED`.
   - `src/shared/sites/exploreCookieScope.ts:40` — `if (scope.kind === 'web') return !hostMatches(host, ACCOUNT_COOKIE_HOSTS)`
   - `src/main/services/netscapeCookieJar.ts:25` — `const lines = cookies.filter(cookie => writable(cookie) && inExploreCookieScope(cookie, scope)).map(line)`
   - `src/main/services/ExploreSessionService.ts:158` — `await writeFile(jarPath, toNetscapeJar(await this.readCookies(scope), scope), {mode: 0o600})`
   - `tests/unit/netscape-cookie-jar.test.ts:62` — `keeps every cookie but Google's and YouTube's account cookies in another site's jar`
3. **Affected component.** Desktop, all platforms. **Android is already fixed**: `SiteCookies.kt:36` limits cookies to the link's own site.
4. **Prerequisites and scenario.** The user is signed in to several sites in Explore and downloads from one of them with its sign-in. While yt-dlp runs, a plaintext file holds the live sessions of all of them. Anything that can read the file or influence that yt-dlp process gets every session.
5. **Actual exploitability.** There is **no direct leak to the site**: yt-dlp only sends cookies to matching domains. Harm needs one of these:
   - another program of the same user reading the file during the run;
   - a crash, which leaves the file until the next start;
   - a compromised yt-dlp (SEC-002);
   - an extractor following an embed to a second site, which then sees an authenticated request the user did not expect.
6. **Technical explanation and impact.** Chromium encrypts its own cookie store on disk; this file does not have that protection. The file mode `0600` works on macOS and Linux. **On Windows it has no effect on access control**: protection there is only the user-profile folder's inherited ACL, which allows the user, SYSTEM and administrators. The path is not predictable (a random UUID), so preplanting or symlink attacks are not practical.
7. **Severity.** `P2`.
8. **Recommended remediation.** Port the Android rule: only cookies that would be sent to the link's own host, plus a short table of related domains (`x.com`/`twitter.com` and similar). The helper for "would be sent to this host" already exists at `src/shared/sites/exploreCookieScope.ts:45`.
9. **Alternatives and risks of the fix.**
   - *Passing cookies through a pipe:* avoids the file, but yt-dlp also writes to its cookie file and expects a real path.
   - *Risk:* sites that sign in on a second registrable domain stop working until they are added to the table, so log which scope was used and test the most-used sites.
10. **Verification and regression test.** Change the test at `tests/unit/netscape-cookie-jar.test.ts:62`: a jar for `vimeo.com` keeps `.vimeo.com` and drops `.instagram.com` and `.x.com`. Add one table-driven case per related-domain group. Share the cases with `SiteCookiesTest.kt` so both platforms stay equal.

---

### SEC-007: Thumbnails bypass the user's proxy and reveal the real IP address

1. **Finding.** The main window loads site-supplied thumbnails directly from the internet and never applies the proxy setting. CWE-200 (Exposure of Sensitive Information), CWE-441 (Unintended Proxy or Intermediary, as a missing one); OWASP A04.
2. **Classification and evidence.** `VERIFIED` in code. No packet capture was made.
   - `src/renderer/src/components/queue/QueueRowThumbnail.tsx:33` — `{item.thumbnail ? <img src={item.thumbnail} alt="" aria-hidden referrerPolicy="no-referrer"`
   - `src/renderer/index.html:5` — `img-src 'self' data: https:;`
   - `src/main/services/ExploreSessionService.ts:121` — `await ses.setProxy(proxy.kind === 'proxy' ? {proxyRules: proxy.chromiumRules} : {mode: 'system'})`
   - `src/main/index.ts:358` — `proxy (these requests would bypass it) and not under the E2E harness.`
   - A search of `src/main` finds `setProxy` only for the Explore and token-window sessions, and no use of `defaultSession`.
   - The same pattern is in `VideoSummaryCard.tsx:39`, `PlaylistItemRow.tsx:48`, `PlaylistProfileCells.tsx:39`, `StepConfirm.tsx:46`, `WizardSummary.tsx:63,74,158` and `ExploreSniffer.tsx:63`.
3. **Affected component.** Desktop, all platforms, when a proxy URL is set in the app. Android has no proxy setting.
4. **Prerequisites and scenario.** The user sets a proxy to hide their address from a site, then checks a link. The site returns a thumbnail URL on its own server and receives a request from the user's real address at that moment.
5. **Actual exploitability.** Certain whenever a proxy is set in Creelbox and not also system-wide. No attacker skill is needed. Users without a proxy lose nothing.
6. **Technical explanation and impact.** The project already treats this as a rule: the size lookup, the title recovery and the share-link resolver are all switched off when a proxy is set, because they "would bypass it". The main window's session was missed. Managed downloads of yt-dlp and FFmpeg also go direct, but only to GitHub or its mirrors.
7. **Severity.** `P2`. It silently defeats a privacy setting.
8. **Recommended remediation.** Apply the same `setProxy` call and proxy login answer to `session.defaultSession`, at startup and on every settings change. Fail closed when the setting is invalid, as Explore does.
9. **Alternatives and risks of the fix.**
   - *Hiding thumbnails while a proxy is set:* a safe quick fix, with a worse interface.
   - *Fetching thumbnails in main through a proxy-aware client:* more code and caching.
   - *Risk:* the update check may use this session too, so test updates behind a proxy that needs a login.
10. **Verification and regression test.**
    - Unit: after a proxy change, the default session receives the same `proxyRules` as Explore, and an invalid value sets the fail-closed rules.
    - Fixture E2E: run a local proxy and a local HTTPS image host, and assert that the host sees only the proxy's connection.

---

### SEC-008: The user's public IP address is written to the log and stays in "Save diagnostics"

1. **Finding.** When FFmpeg fetches the media itself, it prints the signed media address, which contains the user's public IP. The log keeps it and the export does not remove it. CWE-532 (Sensitive Information in Log File), CWE-359 (Exposure of Private Information); OWASP A09.
2. **Classification and evidence.** Code path: `VERIFIED` by reading. Other formats that trigger it, such as some live streams: `LIKELY`.
   - `src/main/services/phases/mediaRequest.ts:67` — `downloadSections: [downloadSection(videoPart)]`
   - `packages/yt-dlp-bridge/tests/command-planner.test.ts:474` — ``A `--download-sections` job hands the transfer to ffmpeg, whose banner``
   - `packages/yt-dlp-bridge/tests/command-planner.test.ts:479` — `&ip=203.0.113.7&id=o-REDACTED`
   - `src/main/services/phases/VideoPhase.ts:272` — `onStderr: consume,`
   - `src/main/services/download/progressParser.ts:62` — `const FFMPEG_SEGMENT_OPEN = /^(\[[\w#/]+ @ 0x[0-9a-f]+\]) Opening '(.*)' for reading$/`
   - `src/main/services/download/progressParser.ts:90` — `else logger.info(line, meta)`
   - `src/main/services/diagnosticRedaction.ts:22` — `.replace(/([?&](?:pot|lsig)=)[^&\s"']+/gi, '$1<redacted>')`
   - `src/main/services/DiagnosticsFile.ts:26` — `User folder names and URL secrets are redacted. Video links and titles are kept.`
3. **Affected component.** Desktop, all platforms.
4. **Prerequisites and scenario.** The user downloads part of a video, something fails, and they follow `README.md:291-292`: save the diagnostics file and attach it to a public GitHub issue. The issue now links their IP address to a video title and a time.
5. **Actual exploitability.** No attacker is involved. It needs a part-of-video download and the user sharing the file. The signed address itself expires and is tied to that IP, so it is of little use to others.
6. **Technical explanation and impact.** The authors already handle one form: the comment at `progressParser.ts:59-61` says these lines carry "the user's IP and signature included", and shortens the `Opening '…' for reading` line. The `Input #0, …, from '…'` line has a different shape and passes through. The redactor covers `sig`, `expire`, `pot` and `lsig`, but not `ip`, and does not cover path-style addresses such as `/ip/<address>/sig/<value>/`.
7. **Severity.** `P2`: it ships today, is easy to trigger, and contradicts the text printed in the file. `P3` is defensible because the user must share the file.
8. **Recommended remediation.** In `logOutputLine`, shorten every address that FFmpeg prints to its host. In the redactor, add `ip` and the path-style names, so logs written earlier are cleaned on export too.
9. **Alternatives and risks of the fix.**
   - *Lowering FFmpeg's log level:* loses information that explains slow or failed downloads.
   - *Risk:* low. Support loses only the query string.
10. **Verification and regression test.**
    - `progressParser.test.ts`: feed the `Input #0` line from the existing fixture, and assert that no logged line contains `203.0.113.7` or `sig=`.
    - `diagnostic-redaction.test.ts`: `?ip=203.0.113.7` and `/ip/203.0.113.7/sig/AE0s/` are both removed.

---

### SEC-009: WebView debugging is switched on in Android release builds (R-03)

1. **Finding.** The Capacitor configuration forces remote debugging on for every WebView in every build. CWE-489 (Active Debug Code); OWASP A05, Mobile M8.
2. **Classification and evidence.** `VERIFIED` in code and in the library source. A live attach to a release APK: `NOT VERIFIED`.
   - `apps/android/capacitor.config.ts:9` — `webContentsDebuggingEnabled: true`
   - `apps/android/node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/Bridge.java:624` — `WebView.setWebContentsDebuggingEnabled(this.config.isWebContentsDebuggingEnabled());`
   - `.github/workflows/release.yml:256` — `bunx cap sync android`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:81` — `val wv = WebView(context)`
3. **Affected component.** Android, both the app page and all Explore tabs. The switch is global to the process.
4. **Prerequisites and scenario.** USB or wireless debugging is on, and the attacker has a computer the phone already trusts, or the unlocked phone to approve one. They attach Chrome DevTools to the app.
5. **Actual exploitability.** Local only. Web pages, the network and ordinary apps cannot use it. For users who never enable developer options the risk is nil.
6. **Technical explanation and impact.** Android closes a release app's private data to `adb`. This flag reopens it: DevTools can read Explore sessions, including `HttpOnly` cookies, and can run script in the app page, which reaches every native plugin. Capacitor's own default would be safe, because it follows the `debuggable` flag.
7. **Severity.** `P2`.
8. **Recommended remediation.** Delete the setting. Debug builds keep debugging by default.
9. **Alternatives and risks of the fix.**
   - *Setting it from an environment variable:* works, but a wrong CI variable brings the problem back.
   - *Risk:* none known for debug builds.
10. **Verification and regression test.**
    - Unit: importing `capacitor.config.ts` gives a `webContentsDebuggingEnabled` that is not `true`.
    - Release job: after `cap sync`, fail if the generated `capacitor.config.json` contains the flag as `true`.
    - Device: a release APK does not appear in `chrome://inspect`.

---

### SEC-010: Two "clear" actions on Android leave the data behind

1. **Finding.** "Clear Explore browsing data" removes only cookies, and "Clear" for imported cookies removes only the newest file. Both report success. CWE-459 (Incomplete Cleanup), CWE-613 (Insufficient Session Expiration); OWASP A07, Mobile M6.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:563` — `CookieManager.getInstance().removeAllCookies(null)`
   - `apps/android/src/AndroidApp.tsx:1027` — `This signs you out of sites opened in Explore and clears cached pages.`
   - `apps/android/src/AndroidApp.tsx:1016` — `if (cookiesFilePath && !(await deleteCookieFile(cookiesFilePath))) {`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:568` — `val dest = File(cookiesDir, safeName)`
   - A search of the Android code finds no call to `WebStorage`, `clearCache`, `clearHistory` or `clearFormData`.
   - Desktop does this correctly: `src/main/services/ExploreSessionService.ts:297` — `await this.getSession().clearStorageData()`
3. **Affected component.** Android.
4. **Prerequisites and scenario.**
   - A user clears Explore data before lending or selling the phone. A site that keeps its login in local storage stays signed in, and open tabs still show their pages.
   - A user imports `a.txt`, later `b.txt`, then clears. `a.txt`, with live sessions, stays in the app's private folder for good.
5. **Actual exploitability.** The next person needs the unlocked phone. For the orphaned file they need root, WebView debugging (SEC-009), or script in the app page. Many large sites use cookies for sign-in, and those are cleared properly.
6. **Technical explanation and impact.** The app tells the user that something private is gone when it is not. The cookie call also passes no callback, so the message appears before the removal is confirmed.
7. **Severity.** `P2`, because a privacy control reports a false result. `P3` is defensible on reach.
8. **Recommended remediation.**
   - Clear each tab's cache, history and form data, close the tabs, delete web storage per origin, and wait for the cookie callback.
   - Import cookies to one fixed file name, and make "Clear" empty the whole folder.
9. **Alternatives and risks of the fix.**
   - *`WebStorage.deleteAllData()`:* **do not use it.** Explore and the app share one WebView profile, so it would erase the app's own settings and queue at `https://localhost`.
   - *A separate WebView profile for Explore:* the cleanest solution, but it needs a recent WebView and a fallback.
10. **Verification and regression test.**
    - Instrumented test: put a local-storage value at a test origin and one at `https://localhost`, call `signOut`; the first is gone, the second is unchanged, and the call resolves only after the cookie callback.
    - Kotlin unit in `CookieFilesTest`: import `a.txt`, then `b.txt`, then clear; the folder is empty. An existing test asserts that sibling files survive and must be revised.

---

### SEC-011: The Android updater does not check what it is about to install (R-03)

1. **Finding.** The app downloads an APK from an address in a GitHub API answer and hands it to the system installer without checking host, hash, package name or signer. CWE-494, CWE-345; OWASP A08, Mobile M2.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:724` — `if (urlString.isNullOrEmpty() || !urlString.startsWith("https://")) {`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:753` — `val apkFile = File(context.cacheDir, "creelbox-update.apk")`
   - `apps/android/src/bridge/androidUpdater.ts:37` — `out.push({name: rec.name, url: rec.browser_download_url})`
   - `apps/android/src/bridge/androidUpdater.ts:47` — `?? apks[0]`
   - `apps/android/src/bridge/androidUpdater.ts:102` — `const res = await CreelboxEngine.installApkFromUrl({url: latestApkUrl})`
3. **Affected component.** Android updater.
4. **Prerequisites and scenario.** The attacker can change the GitHub release but does not hold the signing key, or can run script in the app page. They attach an APK with a **different** package name. Creelbox downloads it and opens the installer. The user has already allowed Creelbox to install apps, trusts the prompt, and accepts.
5. **Actual exploitability.** Limited by Android itself: an APK with Creelbox's own package name must carry the same signature and must not be older, so **the installed app cannot be silently replaced**. The user must also accept the system dialog. Web pages, Explore tabs and other apps cannot call this method. The file sits in private storage, so no other app can swap it.
6. **Technical explanation and impact.** Every check is left to Android and the user. The release does publish `SHA256SUMS`, which the app never reads. A hash from the same release would only detect corruption, so it should not be the main fix.
7. **Severity.** `P2`. `P3` is defensible, given Android's signer rule.
8. **Recommended remediation.** In Kotlin, before opening the installer:
   - Read the archive with `getPackageArchiveInfo`; require the app's own package name, the app's own signing certificate and a higher version code.
   - Accept only `https://github.com/MFayizE/creelbox/releases/download/`, with redirects only to GitHub's asset host.
   - Add a size limit and a total time limit, and delete the file afterwards.
9. **Alternatives and risks of the fix.**
   - *Opening the release page in the browser:* removes the code, but makes updating harder.
   - *Risk:* certificate reading differs between Android 8 and later versions, so both paths need tests. A renamed repository would break the address rule.
10. **Verification and regression test.**
    - Kotlin unit on a pure function `isAcceptable(archive, own)`: refuses another package, another signer, and an equal or lower version; accepts a valid one.
    - Kotlin unit on the address rule: refuses `https://github.com.evil.test/…`, another repository and `http://`.
    - TypeScript: a release whose asset is outside the repository never calls `installApkFromUrl`. The current smoke test (`android-smoke.test.tsx:74-76`) uses `example.test` addresses and must change.

---

### SEC-012: Packaged builds honour development and test switches from the environment (R-06)

1. **Finding.** Several environment variables change security-relevant behaviour in released builds. CWE-489, CWE-15 (External Control of System or Configuration Setting); OWASP A05.
2. **Classification and evidence.** `VERIFIED`; the full list is in section 6.4.
   - `src/main/index.ts:270` — `if (process.env.ELECTRON_RENDERER_URL) {`
   - `src/main/chromiumSwitches.ts:35` — `return applyChromiumSwitches(rawSwitches.split(/\s+/), commandLine)`
   - `src/main/e2eHarness.ts:51` — `return env.CREELBOX_E2E === '1' && (!gate.isPackaged || env.CREELBOX_ENABLE_E2E_HARNESS === '1')`
   - `src/main/services/BinaryManager.ts:452` — `const envPath = process.env.CREELBOX_YT_DLP_PATH`
3. **Affected component.** Desktop, all platforms.
4. **Prerequisites and scenario.** The attacker can set the user's environment, for example through a login script or a modified shortcut. They point `ELECTRON_RENDERER_URL` at a local page, which then receives the full application API.
5. **Actual exploitability.** Only for an attacker who already runs code as the user. It adds persistence and disguise, not new rights. No remote path exists.
6. **Technical explanation and impact.** The most powerful switches are `ELECTRON_RENDERER_URL` (any page gets the preload), `CREELBOX_CHROMIUM_SWITCHES` (for example `--remote-debugging-port`), the binary paths, and the test harness, which loads a yt-dlp plugin folder and accepts another index key.
7. **Severity.** `P3`.
8. **Recommended remediation.** Read these variables only when `!app.isPackaged`. Keep a short allow-list for support use, such as a GPU switch. Compile the test harness out of release builds with the existing release-flag mechanism.
9. **Alternatives and risks of the fix.** Logging a warning only is weaker. Risk: packaged smoke tests in CI use some of these variables and need a test-only build.
10. **Verification.** With `isPackaged` mocked to true: `ELECTRON_RENDERER_URL` is ignored, only allow-listed switches are applied, and `MOCK_BACKEND` and the harness variables have no effect.

---

### SEC-013: Electron fuses leave Node mode, inspector arguments and file privileges on

1. **Finding.** `runAsNode` is on by choice, and two hardening fuses are left at Electron's permissive defaults. CWE-1188 (Insecure Default Initialization), CWE-94 (Code Injection, local); OWASP A05.
2. **Classification and evidence.** `VERIFIED`.
   - `electron-builder.json5:13` — `"runAsNode": true,`
   - `src/main/services/ytDlpJsRuntime.ts:40` — `return {...baseEnv, ELECTRON_RUN_AS_NODE: '1'}`
   - `EnableNodeCliInspectArguments` and `GrantFileProtocolExtraPrivileges` are not set in `electron-builder.json5`. Reading the fuse bytes of the unmodified Electron 45.7.0 binary shows both on by default.
3. **Affected component.** Desktop, all platforms.
4. **Prerequisites and scenario.** A same-user program starts Creelbox's own executable with `ELECTRON_RUN_AS_NODE=1` and a script, or starts the app with `--inspect` and attaches a debugger.
5. **Actual exploitability.** Local, same user. Useful to malware that wants to hide behind a known executable, or to use permissions the operating system gave to Creelbox.
6. **Technical explanation and impact.** yt-dlp needs a JavaScript runtime for YouTube, and Creelbox lends its own executable for that, so `runAsNode` cannot simply be turned off. While it is on, the asar integrity fuse protects against damage but not against a local attacker. The setting is applied to the child process only, which is right.
7. **Severity.** `P3`.
8. **Recommended remediation.** Now: set `enableNodeCliInspectArguments: false`, and `grantFileProtocolExtraPrivileges: false` after testing. Later: ship a small separate JavaScript runtime for yt-dlp, then turn `runAsNode` off. Android already bundles QuickJS for the same purpose.
9. **Alternatives and risks of the fix.** `utilityProcess` cannot replace it, because yt-dlp must start the runtime itself. Risk: turning off file privileges may affect how the packaged page loads its scripts, so it needs a packaged smoke test.
10. **Verification.** Read the fuses of each packaged binary in CI and compare them with an expected list. `tests/unit/release-asset-names.test.ts:83-86` checks only the text of the configuration.

---

### SEC-014: Some raw IPC handlers accept paths and strings with weak checks

1. **Finding.** `shell:openFolder` opens any directory path the renderer sends, and a few others accept unbounded strings. CWE-20, CWE-73 (External Control of File Name or Path); OWASP A01.
2. **Classification and evidence.** `VERIFIED`; the full table is in section 5.3.
   - `src/main/ipc/fileHandlers.ts:58` — `const requestedPath = typeof payload === 'string' && payload.length > 0 ? payload : null`
   - `src/main/ipc/fileHandlers.ts:64` — `const response = await shell.openPath(target)`
3. **Affected component.** Desktop.
4. **Prerequisites and scenario.** The attacker controls the main window's script. On macOS an `.app` bundle is a directory, so the call starts it. On Windows a network path makes the system contact that server, which can expose a login hash.
5. **Actual exploitability.** None known without a renderer compromise (section 6.3).
6. **Technical explanation and impact.** The directory check stops ordinary executables, which is a good control, but not bundles or network paths. `chooseFolder` and `chooseBrowserProfileFolder` use the string only as a dialog's starting folder.
7. **Severity.** `P3`.
8. **Recommended remediation.** Use `handle()` with a schema. Refuse UNC paths and, on macOS, bundle directories. Prefer opening by queue item id, so main looks up the path itself.
9. **Alternatives and risks of the fix.** Limiting to known output folders is stricter. Risk: users who save to a network drive need UNC paths, so allow those that match a stored output folder.
10. **Verification.** In `ipc-handlers.test.ts`: `\\host\share`, `/Applications/X.app` and a 100,000-character string are refused; a stored output folder opens.

---

### SEC-015: The content security policy allows an unused third party, and the main window has no permission rules (R-14)

1. **Finding.** The policy allows scripts and frames from `tally.so` and connections to any local port. CWE-1021 / CWE-693; OWASP A05.
2. **Classification and evidence.** `VERIFIED`.
   - `src/renderer/index.html:5` — `script-src 'self' https://tally.so; frame-src https://tally.so;`
   - `src/renderer/index.html:5` — `connect-src 'self' ws://127.0.0.1:* ws://localhost:* http://127.0.0.1:* http://localhost:*`
   - `src/shared/constants.ts:9` — `export const FEEDBACK_CONFIGURED = false`
   - Permission handlers exist only for Explore (`ExploreSessionService.ts:90-91`) and the token window (`HiddenWindowTokenProvider.ts:61-62`).
3. **Affected component.** Desktop, main window.
4. **Prerequisites and scenario.** It matters only if someone first finds an HTML injection, or if `tally.so` serves hostile code after the forms are switched on.
5. **Actual exploitability.** None today. Nothing loads from Tally, and no injection was found.
6. **Technical explanation and impact.** The local-port rules exist for the development server but ship to users, and would let injected script probe local services. `base-uri` and `form-action` are missing.
7. **Severity.** `P3`.
8. **Recommended remediation.** Remove `tally.so` until feedback is configured. Add the local rules only in development. Add `base-uri 'none'; form-action 'none'; object-src 'none'`. Deny all permissions on the default session.
9. **Alternatives and risks of the fix.** If feedback returns, open the form in the system browser instead. Risk: `style-src 'unsafe-inline'` is probably needed by UI libraries, so leave it.
10. **Verification.** A test on the built `index.html` that parses the policy and fails on any host other than `'self'`, `data:` and `https:` images.

---

### SEC-016: Proxy passwords and playback tokens are stored and passed in plain text

1. **Finding.** A proxy URL with a password is saved unencrypted, sent to the renderer, and placed on yt-dlp's command line. CWE-214 (Sensitive Information in Process Invocation), CWE-312, CWE-522; OWASP A02.
2. **Classification and evidence.** `VERIFIED`.
   - `src/main/services/YtDlp.ts:304` — `const proxyArgs = opts.proxyUrl ? ['--proxy', opts.proxyUrl] : []`
   - `src/main/services/YtDlp.ts:121` — `` return {youtube: {po_token: [`web.gvs+${token}`] ``
   - `src/main/stores/SettingsStore.ts:378` — `this.store = new Store<Record<string, unknown>>({name: 'settings', cwd: userDataPath`
3. **Affected component.** Desktop, all platforms.
4. **Prerequisites and scenario.** On a shared Linux computer, another account lists processes during a download and reads the proxy password. Elsewhere, only same-user programs and administrators can.
5. **Actual exploitability.** Easy on multi-user Linux with default process visibility. Rare for a personal device.
6. **Technical explanation and impact.** Only users with an authenticated proxy are affected. Logs already hide these values (`redactArgs`, `proxyForLog`).
7. **Severity.** `P3`.
8. **Recommended remediation.** Pass the proxy through a configuration read from standard input or through the child's environment. Encrypt the password with `safeStorage`, as the control API already does for its secrets. Send the renderer a masked value.
9. **Alternatives and risks of the fix.** A temporary configuration file is simpler, but creates another secret file. Risk: `safeStorage` is unavailable on some Linux systems, so keep a fallback with a notice.
10. **Verification.** Unit: the argument list contains no `user:pass@`. Unit: the saved settings file contains no plaintext password when encryption is available.

---

### SEC-017: Logs hold full links, arguments and some unredacted values

1. **Finding.** Local logs contain full video links and the complete command line, and the redactor has gaps. CWE-532; OWASP A09.
2. **Classification and evidence.** `VERIFIED` by reading.
   - `src/main/services/DownloadService.ts:177` — `logger.info('Download job created', {jobId: job.id, url: job.url`
   - `src/main/services/YtDlp.ts:707` — `ytDlpLog.info('probe request', {url: req.url`
   - `src/main/index.ts:118` — `argv: process.argv.slice(1)})`
   - `packages/yt-dlp-bridge/src/redaction.ts:20` — `const value = env.YTDLP_MCP_UNREDACTED?.trim().toLowerCase()`
   - `src/main/services/ProbeInfoJsonCache.ts:26` — `` await writeFile(this.pathFor(id), `${JSON.stringify(info)}\n`, 'utf8') ``
3. **Affected component.** Desktop.
4. **Prerequisites and scenario.** The user shares a log or a diagnostics file, or someone else uses the same computer account.
5. **Actual exploitability.** Low. Cookie values were never found in logs. Links and titles are kept on purpose, and the file says so.
6. **Technical explanation and impact.** The gaps are:
   - tokens under names the redactor does not know (`id_token`, `jwt`, `code`, `X-Amz-Security-Token`, `Policy`);
   - user names under `/media/<user>/` and `/run/media/<user>/`, and part of a name that contains an apostrophe;
   - a proxy password passed on Creelbox's own command line;
   - an environment variable that switches argument redaction off in released builds;
   - an unvalidated `CREELBOX_FEEDBACK_DIAGNOSTICS_URL` (`FeedbackDiagnostics.ts:71`), unused while no form is configured;
   - cached probe data for 24 hours with default file permissions, which may hold signed media addresses.
7. **Severity.** `P3`.
8. **Recommended remediation.** Log host and video id instead of the full link. Log only switch names from the command line. Match secret parameter names by suffix. Pass an empty environment to `redactArgs` in the app. Write the probe cache with mode `0600`.
9. **Alternatives and risks of the fix.** Stricter redaction makes support harder, so keep the host and the site's video id.
10. **Verification.** Table-driven cases in `diagnostic-redaction.test.ts` for each name and path above, and a boot-log test with `--proxy-server=http://u:p@h`.

---

### SEC-018: Two helper requests and yt-dlp itself can be steered to local network addresses

1. **Finding.** The size lookup and the title recovery check only the host **name**, not the address it resolves to. CWE-918 (Server-Side Request Forgery, client-side form); OWASP A10.
2. **Classification and evidence.** `VERIFIED` code; practical value to an attacker is low.
   - `src/main/services/formatSizeLookup.ts:44` — `name resolving to a private address is not caught), as for the VHX title fetch.`
   - `src/main/services/vhxTitleRecovery.ts:186` — `Name-level check only, by design: a public hostname resolving to a private`
   - `src/main/services/vhxTitleRecovery.ts:208` — `const text = await res.text()`
   - `apps/android/android/app/src/main/python/creelbox_links.py:144-145` — `if not _all_public(addresses):`
3. **Affected component.** Desktop helpers; on both platforms, yt-dlp after the first check.
4. **Prerequisites and scenario.** The user checks a link from a hostile site. The site names a format address whose host resolves to `192.168.1.1`. Creelbox sends one request to the router.
5. **Actual exploitability.** Blind: the answer never returns to the attacker, and only `HEAD` or `GET` is possible. yt-dlp has no such restriction at all, so fixing the helpers alone does not close the class.
6. **Technical explanation and impact.** The share-link resolver shows the right pattern: it checks the resolved address and connects to exactly that address, so DNS rebinding fails. The name list also lacks `.local`, `.lan`, `.home.arpa` and single-word hosts. Without a declared length, the title recovery reads the whole body before cutting it, limited only by a ten-second timeout.
7. **Severity.** `P3`. The team documented the residual risk in both places.
8. **Recommended remediation.** Reuse the checked lookup from `shareLink.ts` in both helpers, and stop reading after 512 KB.
9. **Alternatives and risks of the fix.** A local filtering proxy for yt-dlp would cover everything, but is a large change and would break home media servers. Risk of the small fix: none known.
10. **Verification.** Unit with a fake resolver: a public name that resolves to `10.0.0.1` makes no connection; a body without a length stops at the limit.

---

### SEC-019: The runtime index accepts older signed versions and unlimited sizes

1. **Finding.** A correctly signed but older index replaces a newer one. CWE-294 (Capture-replay), CWE-400 (Uncontrolled Resource Consumption); OWASP A08.
2. **Classification and evidence.** `VERIFIED`.
   - `src/main/services/binary/RuntimeBinaryIndexService.ts:195` — `await this.writeLastKnownGood(remote.raw, remote.signature)`
   - `src/main/services/binary/RuntimeBinaryIndexService.ts:227` — `if (!verifyRuntimeBinaryIndexSignature(raw, signature, this.publicKeyPem)) throw new Error('Runtime binary index signature verification failed')`
   - `generatedAt` is logged but never compared with the stored or bundled index.
3. **Affected component.** Desktop.
4. **Prerequisites and scenario.** The attacker controls the runtime-binaries release but not the key. They republish an old signed index to bring back a yt-dlp version with a known hole.
5. **Actual exploitability.** Low, and today mostly theoretical, because the signed channel is not usable (SEC-002). It becomes relevant once that is fixed.
6. **Technical explanation and impact.** Signatures prove origin, not freshness. In addition, the unsigned upstream cache returns its entry for 24 hours without repeating the "is it newer" check (`UpstreamYtDlpIndex.ts:86-87`), and text downloads have no size limit.
7. **Severity.** `P3`.
8. **Recommended remediation.** Refuse an index older than the newest one accepted so far, compare with the bundled one too, and cap index downloads at about 1 MB.
9. **Alternatives and risks of the fix.** An expiry date inside the index is stronger but needs regular re-signing. Risk: a real rollback by the owner must be published with a new date.
10. **Verification.** Unit: a valid signature with an older `generatedAt` keeps the stored index; an oversized answer is refused.

---

### SEC-020: System tools are started by bare name

1. **Finding.** `reg.exe`, `attrib`, `taskkill`, `ditto`, `xattr` and `sysctl` are started without a full path. CWE-426, CWE-427; OWASP A08.
2. **Classification and evidence.** Code: `VERIFIED`. Hijack: `POSSIBLE`, not shown.
   - `src/main/services/binary/WingetRepair.ts:52` — `const {stdout} = await execFileAsync('reg.exe', ['query', key, '/v', 'Path']`
   - `packages/yt-dlp-bridge/src/runner.ts:124` — `spawn('taskkill', ['/pid', String(pid), '/T', '/F'], {windowsHide: true})`
3. **Affected component.** Desktop.
4. **Prerequisites and scenario.** The attacker can place a file in a folder that the search order visits before the system folder.
5. **Actual exploitability.** Needs write access to such a folder, which normally means the same user or a badly configured machine. No shell is used, so arguments cannot be injected.
6. **Technical explanation and impact.** The Homebrew and WinGet repair code is otherwise careful: fixed arguments, absolute `PATH` entries only, network paths left out.
7. **Severity.** `P3`.
8. **Recommended remediation.** Use `%SystemRoot%\System32\…` and `/usr/bin/…`.
9. **Alternatives and risks of the fix.** None worth noting. Risk: very low.
10. **Verification.** Unit: the program argument of each call is an absolute path.

---

### SEC-021: Ad-block lists are trusted without a signature

1. **Finding.** The optional blocker downloads a prebuilt engine and can run its scriptlets in Explore pages. CWE-494, CWE-829 (Inclusion of Functionality from Untrusted Control Sphere); OWASP A08.
2. **Classification and evidence.** `VERIFIED` for the missing check. The exact list address is inside a library that is not installed locally: `NOT VERIFIED`.
   - `src/main/services/explore/exploreAdBlockEngine.ts:52` — `const response = await session.getSession().fetch(url, {signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)})`
   - `src/main/services/explore/exploreAdBlockEngine.ts:10` — `const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000`
3. **Affected component.** Desktop Explore, only when the blocker is on. It is off by default.
4. **Prerequisites and scenario.** The attacker compromises the list publisher. Their scriptlet reads pages the user visits in Explore.
5. **Actual exploitability.** The same trust every ad-block extension asks for. The transport is HTTPS and follows the proxy.
6. **Technical explanation and impact.** The damage stays inside Explore pages; sign-in pages are exempt, and nothing reaches the application API.
7. **Severity.** `P3`.
8. **Recommended remediation.** Tell users about this trust next to the switch. Consider bundling a pinned list and updating it with app releases, or turning scriptlets off.
9. **Alternatives and risks of the fix.** Pinned lists age quickly and block less.
10. **Verification.** Unit: with scriptlets disabled, a list that contains one injects nothing.

---

### SEC-022: The README's privacy statements do not match the code (D-09)

1. **Finding.** Two statements are inaccurate. CWE-1059 (Insufficient Technical Documentation); OWASP A04.
2. **Classification and evidence.** `VERIFIED`.
   - `README.md:232` — `Creelbox never reads, copies, or uploads them.`
   - `src/main/services/ExploreSessionService.ts:158` — `await writeFile(jarPath, toNetscapeJar(await this.readCookies(scope), scope), {mode: 0o600})`
   - `README.md:230` — `The only traffic Creelbox makes by default is to the sites you point it at, and to GitHub`
   - `src/main/token/providers/HiddenWindowTokenProvider.ts:11` — `const YOUTUBE_URL = 'https://www.youtube.com?themeRefresh=1'`
3. **Affected component.** Documentation, all platforms.
4. **Prerequisites and scenario.** A user relies on the text when deciding whether to sign in.
5. **Actual exploitability.** Not a vulnerability. "Never uploads" to Creelbox is **correct**; the cookies go only to the site itself, through yt-dlp.
6. **Technical explanation and impact.** Creelbox does read Explore cookies and copies them to a temporary file for a signed-in download. It also opens a hidden YouTube page at every start to prepare a playback token, whether or not the user downloads from YouTube.
7. **Severity.** `P3`, but cheap to fix and important for trust.
8. **Recommended remediation.** Suggested text: "Sessions in Explore stay on your device. When you download with your sign-in, Creelbox passes that site's cookies to the downloader through a temporary file, deleted afterwards. Nothing is sent to us." The words "that site's cookies" become true only after SEC-006 is fixed. Mention the YouTube request at start.
9. **Alternatives and risks of the fix.** Starting the token window only when a YouTube link appears would make the second statement true, at the cost of a slower first check.
10. **Verification.** Documentation review against section 2 of this report. The translated READMEs need the same change.

---

### SEC-023: An unset analytics choice counts as consent (R-17)

1. **Finding.** The code reads "unset" as "yes", while the default is "no". CWE-1188, CWE-636 (Not Failing Securely); OWASP A05.
2. **Classification and evidence.** `VERIFIED` code; **no reachable harm today**.
   - `src/main/index.ts:412` — `isEnabled: () => settingsStore.getSync().common.analyticsEnabled ?? true,`
   - `src/main/index.ts:440` — `isEnabled: () => settingsStore.getSync().common.analyticsEnabled ?? true,`
   - `src/shared/constants.ts:86` — `analyticsEnabled: false,`
   - `src/main/services/heartbeat.ts:15` — `const HEARTBEAT_URL = ''`
3. **Affected component.** Desktop.
4. **Prerequisites and scenario.** A collector address is added later, and the stored value is missing.
5. **Actual exploitability.** None now. Defaults are merged on every load, so the value is never unset, and no collector is configured, so nothing is sent.
6. **Technical explanation and impact.** It is a trap for a later change, in a place where the README promises "off by default".
7. **Severity.** `P3`.
8. **Recommended remediation.** Use `=== true` in both places, and `?? false` in `DownloadSettingsFields.tsx:345`.
9. **Alternatives and risks of the fix.** None.
10. **Verification.** Unit: with the value undefined, `isEnabled()` is false and nothing is sent.

---

### SEC-024: Android shares more folders than it needs, and local release builds use the debug key (R-03)

1. **Finding.** The file provider covers all of shared storage and the whole cache folder; the Gradle build signs with the debug key when no release key is given. CWE-732 (Incorrect Permission Assignment), CWE-1188; OWASP A05, Mobile M8.
2. **Classification and evidence.** `VERIFIED` configuration; **not exploitable as shipped**.
   - `apps/android/android/app/src/main/res/xml/file_paths.xml:3` — `<external-path name="my_images" path="." />`
   - `apps/android/android/app/src/main/res/xml/file_paths.xml:4` — `<cache-path name="my_cache_images" path="." />`
   - `apps/android/android/app/build.gradle:56` — `signingConfig (System.getenv("CREELBOX_ANDROID_KEYSTORE_PATH") ? signingConfigs.release : signingConfigs.debug)`
   - `.github/workflows/release.yml:262` — `if [[ -z "$ANDROID_KEYSTORE_BASE64" ]]; then`
3. **Affected component.** Android.
4. **Prerequisites and scenario.** A later bug would have to let someone choose the file that is shared.
5. **Actual exploitability.** None found. The provider is not exported, and every grant is read-only and for one file. The official release job stops when the signing key is missing, so it cannot publish a debug-signed APK.
6. **Technical explanation and impact.** The wide paths are template leftovers. The debug fallback affects only local and third-party builds, which would then be hard to update.
7. **Severity.** `P3`.
8. **Recommended remediation.** Limit the paths to `Download/Creelbox/` and `updates/`. Leave release builds unsigned when no key is set.
9. **Alternatives and risks of the fix.** Old queue rows on Android 8 and 9 that point elsewhere would no longer open.
10. **Verification.** Unit: no `path` in `file_paths.xml` equals `.` or is empty.

---

### SEC-025: Android backups include website storage

1. **Finding.** Cookies are kept out of backups, but local storage and IndexedDB of visited sites are not. CWE-530 (Exposure of Backup File), CWE-312; Mobile M9 and M6.
2. **Classification and evidence.** Rules: `VERIFIED`. Which files Android really uploads: `LIKELY`.
   - `apps/android/android/app/src/main/AndroidManifest.xml:5` — `android:allowBackup="true"`
   - `apps/android/android/app/src/main/res/xml/data_extraction_rules.xml:2` — `Logins stay on the phone; keep this the same as backup_rules.xml.`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:90` — `val dir = File(context.filesDir, "ytdlp-overlay")`
3. **Affected component.** Android.
4. **Prerequisites and scenario.** Someone gains access to the user's Google account backup or restores it to another phone. Sites that keep a login token in local storage are signed in there.
5. **Actual exploitability.** Needs the backup account. The backup is protected by Google's own controls.
6. **Technical explanation and impact.** The comment in the rule file promises more than the rules deliver. The downloaded yt-dlp code and unfinished downloads are also included, which can exceed the size limit and stop the backup altogether.
7. **Severity.** `P3`.
8. **Recommended remediation.** Exclude WebView storage, `ytdlp-overlay/`, `staging/` and `download-results/`, or move the last three to `noBackupFilesDir`.
9. **Alternatives and risks of the fix.** The app keeps its own settings and queue in the same WebView storage, so excluding all of it means they no longer move to a new phone. This is a product decision.
10. **Verification.** Extend `BackupRulesTest`, which compares the exact list and will fail on any change.

---

### SEC-026: Android diagnostics are saved without redaction

1. **Finding.** Recent log lines are written to the public Downloads folder unchanged. CWE-532; OWASP A09, Mobile M6.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:243` — `Log.e(TAG, "probe failed for $url", e)`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxEnginePlugin.kt:846` — `val saved = copyToPublicDownloads(tempFile, filename, "text/plain", "Creelbox")`
3. **Affected component.** Android.
4. **Prerequisites and scenario.** A check fails unexpectedly, and the user attaches the file to a public issue. It can contain a private or signed link and folder names.
5. **Actual exploitability.** Needs the user to share the file. Ordinary yt-dlp failures do not log the link. No cookie value is logged anywhere.
6. **Technical explanation and impact.** Desktop has a shared redactor; Android has none.
7. **Severity.** `P3`.
8. **Recommended remediation.** Log the host only, and redact `http(s)` and `content` addresses in the report.
9. **Alternatives and risks of the fix.** Slightly less detail for support.
10. **Verification.** Unit on a pure `redact()`: `https://a.test/v?token=SECRET` keeps the host and drops the rest.

---

### SEC-027: On Android, a link from outside can start a request without a tap

1. **Finding.** A shared or `creelbox://` link that looks like a playlist is checked at once, and the look-alike test matches parts of a host name. CWE-939 (Improper Authorization in Handler for Custom URL Scheme), CWE-1023 (Incomplete Comparison); Mobile M4.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/src/AndroidApp.tsx:635` — `setSharedUrlSheet(url)`
   - `apps/android/src/AndroidApp.tsx:527` — `const likelyPl = isLikelyPlaylistUrl(sharedUrlSheet)`
   - `apps/android/src/AndroidApp.tsx:539` — `.probe({url: sharedUrlSheet, playlistMode: 'playlist', ownerKey})`
   - `apps/android/src/ui/playlistUtils.ts:11` — `if (host.includes('soundcloud.com') && path.includes('/sets/')) return true`
3. **Affected component.** Android.
4. **Prerequisites and scenario.** Another app sends the link, or the user follows one from a web page. `https://soundcloud.com.attacker.example/sets/x` passes the test.
5. **Actual exploitability.** One unrequested request to the attacker's server, or a blind request into the home network. **No download starts**, no options can be passed, and only cookies of the link's own site are used.
6. **Technical explanation and impact.** It reveals the phone's address and that Creelbox is installed.
7. **Severity.** `P3`.
8. **Recommended remediation.** Compare hosts exactly or by `.suffix`. Check an outside link only after a tap, or only for known sites.
9. **Alternatives and risks of the fix.** One more tap for shared playlists if the automatic check goes. The exact comparison alone has no downside.
10. **Verification.** Unit: `https://soundcloud.com.evil.example/sets/x` is not a playlist. UI test: opening such a link makes no `probe` call.

---

### SEC-028: The Android app page has powerful plugins and no content security policy

1. **Finding.** Nothing limits what injected script could do in the page that holds the native bridge. CWE-693, CWE-451 (UI Misrepresentation); OWASP A05, Mobile M8.
2. **Classification and evidence.** `VERIFIED`; **no script injection was found**.
   - `apps/android/index.html:3-40`: the head contains no `Content-Security-Policy`.
   - `apps/android/node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/Bridge.java:663` — `this.registerPlugin(com.getcapacitor.plugin.CapacitorHttp.class);`
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:537` — `put("title", obj.optString("title", ""))`
3. **Affected component.** Android.
4. **Prerequisites and scenario.** A future injection bug in the app page.
5. **Actual exploitability.** None known: titles go through React text, and there is no raw HTML sink in `apps/android/src`. One related issue can be used today: a hostile page in Explore can label a "detected link" with a false title and site. It needs a tap, and the result is only a download.
6. **Technical explanation and impact.** Injected script could call every plugin, read app files, use Capacitor's unrestricted HTTP client, and change the folder the app is served from until the next update. Separately, Capacitor's service-worker hook also answers workers of Explore sites. By the web standards this should not leak anything; that was not tested on a device.
7. **Severity.** `P3`.
8. **Recommended remediation.** Add a policy, switch off `CapacitorHttp`, `CapacitorCookies` and `resolveServiceWorkerRequests`, and derive the site name of detected links from the address.
9. **Alternatives and risks of the fix.** Check on a device that Capacitor's own injected script still runs under the policy.
10. **Verification.** Test on the built `index.html` that a policy exists without `unsafe-inline` in `script-src`. Config test for the three switches.

---

### SEC-029: The production Android app is built on the browser mock, and stored state is not validated (R-02, R-07)

1. **Finding.** Functions without a native version return invented success, and saved settings and queue rows are used without a schema. CWE-636, CWE-489, CWE-20; Mobile M4.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/src/bridge/installAndroidBridge.ts:642` — `installBrowserMock()`
   - `apps/android/src/bridge/installAndroidBridge.ts:649` — `const bridgedApi = isNativeAndroidEngineAvailable() ? createNativeAndroidOverrides(baseApi) : baseApi`
   - `apps/android/src/bridge/installAndroidBridge.ts:37` — `return typeof parsed === 'object' && parsed !== null ? parsed : null`
   - `apps/android/src/bridge/queueStorage.ts:22` — `return (parsed as AndroidQueueRow[]).map(row => withStoredHold(withValidSourceItem(row)))`
3. **Affected component.** Android.
4. **Prerequisites and scenario.** The native plugin fails to load, or new UI code calls a function that has no native version. The app then reports that an update was installed or that the user was signed out, although nothing happened.
5. **Actual exploitability.** **None today.** All 40 functions without a native version were compared with every call in the Android UI, and none is used. Cookie clearing, sign-out, permissions, diagnostics and updates are native. Stored state can only be changed from the app page, by root or by a restored backup, and every native entry point checks its input again.
6. **Technical explanation and impact.** The problem is the direction of failure: it fails open. If the engine cannot start, the mock's answer even shows the tools as working.
7. **Severity.** `P3` for security. It may deserve a higher rank as a reliability issue.
8. **Recommended remediation.** Use a base whose functions return "not supported". Stop with a clear error when the plugin is missing on a phone. Reuse the shared Zod schemas for stored data.
9. **Alternatives and risks of the fix.** Browser-based development still needs the mock, so select it only there. A schema that is too strict would drop old queue rows.
10. **Verification.** Unit: with the plugin missing on a native platform, no update function is exposed. Build check: the output contains no `/mock/yt-dlp`. Unit: one bad and one good stored row load only the good one.

---

### SEC-030: Android's downloaded code and build inputs rely on version numbers or same-server hashes

1. **Finding.** The in-app yt-dlp update takes the file and its hash from PyPI, and the build pins versions without hashes. CWE-494, CWE-1357 (Reliance on Insufficiently Trustworthy Component); OWASP A08, Mobile M2.
2. **Classification and evidence.** `VERIFIED`.
   - `apps/android/android/app/src/main/python/creelbox_updates.py:361` — `digest = digests.get("sha256") if isinstance(digests, dict) else None`
   - `apps/android/android/app/src/main/python/creelbox_updates.py:459` — `if hashlib.sha256(wheel).hexdigest() != digest:`
   - `apps/android/android/app/build.gradle:70` — `install("yt-dlp==2026.12.12")`
   - `apps/android/android/gradle/wrapper/gradle-wrapper.properties:3`: the file has a `distributionUrl` and no `distributionSha256Sum`.
3. **Affected component.** Android app and its release build.
4. **Prerequisites and scenario.** The attacker compromises the yt-dlp project on PyPI, and the user taps "Install".
5. **Actual exploitability.** Needs a third-party compromise and a tap. This is ordinary package-manager trust, comparable to the desktop's fallback path.
6. **Technical explanation and impact.** The updater is otherwise very careful: fixed hosts, no redirects, size limits, safe unpacking, a trial load and an automatic rollback. The build has no Gradle checksum and no dependency verification, and it runs in the job that holds the signing key.
7. **Severity.** `P3`.
8. **Recommended remediation.** Wait about 48 hours before offering a new release, or publish the hash in the signed runtime index (SEC-002). Add `distributionSha256Sum` and Gradle dependency verification.
9. **Alternatives and risks of the fix.** A delay slows urgent YouTube repairs. Verification files need care at every version change.
10. **Verification.** Python unit: a release uploaded one hour ago is not offered. Unit: the wrapper file contains a 64-character checksum.

---

### SEC-031: The release workflow keeps signing secrets without an approval step

1. **Finding.** The Android signing key, the Flatpak signing key and the WinGet token are plain repository secrets, and a manual run skips the check that the code is on `main`. CWE-269 (Improper Privilege Management), CWE-353 (Missing Support for Integrity Check); OWASP A08.
2. **Classification and evidence.** `VERIFIED` in the file; GitHub settings: `NOT VERIFIED`.
   - `.github/workflows/release.yml:25` — `if: github.event_name == 'push'`
   - `.github/workflows/release.yml:49` — `if ! git merge-base --is-ancestor "$TAG_COMMIT" "origin/main"; then`
   - `.github/workflows/release.yml:189` — `if: ${{ !cancelled() && (github.event_name == 'workflow_dispatch' || needs.prepare-release.result == 'success') }}`
   - `.github/workflows/release.yml:260` — `ANDROID_KEYSTORE_BASE64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}`
   - `.github/workflows/release.yml:737` — `FLATPAK_GPG_PRIVATE_KEY: ${{ secrets.FLATPAK_GPG_PRIVATE_KEY }}`
   - The file contains no `environment:` entry and no `apksigner verify` step.
3. **Affected component.** Release pipeline.
4. **Prerequisites and scenario.** Someone with write access to the repository, or their stolen token.
5. **Actual exploitability.** Such a person could also change the workflow itself, so the skipped check is not the real boundary. A protected environment would be.
6. **Technical explanation and impact.** It raises the damage of one stolen token: signed Android and Flatpak builds, WinGet submissions, and replaced release files.
7. **Severity.** `P3`.
8. **Recommended remediation.** Move the signing secrets to a protected environment with required reviewers. Run the `main` check for manual runs too. Compare the APK's certificate with a stored fingerprint before upload.
9. **Alternatives and risks of the fix.** One manual approval for each release. Re-publishing an old tag may need an exception.
10. **Verification.** A test that parses `release.yml` and requires the environment and the signer check.

---

### SEC-032: Hardening points in the unreleased control API

1. **Finding.** Five small gaps in a feature that is **not reachable in release builds**. CWE-451, CWE-799 (Improper Control of Interaction Frequency), CWE-918, CWE-1427 (Improper Neutralization of Input Used for LLM Prompting), CWE-1188; OWASP A04.
2. **Classification and evidence.** `VERIFIED`; latent.
   - `packages/creelbox-control/src/requests.ts:25` — `client: z.object({name: z.string().min(1).max(100)`
   - `src/main/control/clients/LocalClientRegistry.ts:76` — `if (waiting.length >= PENDING_APPROVALS_MAX && waiting[0] !== undefined) this.approvals.delete(waiting[0])`
   - `src/main/control/ControlIntakes.ts:87` — `const url = rewriteYouTubeChannelRoot(cleanUrl(params.url))`
   - `packages/creelbox-mcp/src/tools.ts:68` — `const result: CallToolResult = {content: [JSON.stringify(outcome.value, null, 2)`
   - `src/shared/releaseFlags.ts:25` — `agentControl: {summary: 'Agent control over a local socket', inRelease: false}`
3. **Affected component.** Desktop control API and the MCP server.
4. **Prerequisites and scenario.** The flag ships, and a same-user program or a manipulated AI agent uses the API.
5. **Actual exploitability.** None in release builds. Later: low.
6. **Technical explanation and impact.**
   - A client can put line breaks or direction characters in the name shown at approval.
   - It can repeat requests after a refusal, and push older requests out.
   - An approved client can add links to local addresses or with embedded logins.
   - Video titles reach the AI agent without a note that they are untrusted.
   - No check stops a package from being built with the flags on. A leftover test build with the flag on exists on this machine (`out/main/index.js`, git-ignored).
7. **Severity.** `P3`. Resolve these before the flag is switched on.
8. **Recommended remediation.** Refuse control and formatting characters in names. Add a pause after a refusal. Pass links through `handedOverLink`, which refuses embedded logins, and ask the user before a local address. Mark titles as untrusted in tool descriptions. Fail packaging when a bundle contains the enabled flag.
9. **Alternatives and risks of the fix.** Refusing local addresses outright is simpler, but some users will want agents to reach a media server at home.
10. **Verification.** One unit test per point, for example: a name with `U+202E` is refused, and a bundle containing `unreleasedFlagsOn("production", "on")` fails the check.

---

### SEC-033: Hardening points in the Cloudflare Workers (R-10)

1. **Finding.** Configuration still belongs to upstream, and a few limits are loose. **The app does not use these Workers.** CWE-1188, CWE-770 (Allocation Without Limits), CWE-639 (Authorization Bypass Through User-Controlled Key), CWE-347; OWASP A05.
2. **Classification and evidence.** `VERIFIED` in code; the rate-limit bypass is `LIKELY`. Deployed state: `NOT VERIFIED`.
   - `workers/feedback-upload/wrangler.jsonc:12` — `"pattern": "creelbox.orionus.dev/api/feedback-diagnostics",`
   - `workers/feedback-viewer/wrangler.jsonc:36`: `CF_ACCESS_TEAM_DOMAIN` is set to an existing Access team, and `CF_ACCESS_AUD` is set on the next line. Neither is a secret; values are left out here.
   - `workers/feedback-upload/src/index.ts:122` — `` return `${ROUTE_PATH}:${ip}`; ``
   - `workers/feedback-upload/src/index.ts:55` — `await env.FEEDBACK_LOGS.put(key, body, {`
   - `workers/feedback-viewer/src/feedbackLog.ts:206` — `const {payload} = await jwtVerify(token, jwksFor(teamDomain), {`
3. **Affected component.** Cloudflare Workers.
4. **Prerequisites and scenario.** Someone restores the documented address in the app, and user logs go to upstream's author. Or someone changes only the routes and deploys the viewer, which would then trust another party's sign-in team.
5. **Actual exploitability.** None today: no address is configured in the app, and the routes cannot be deployed without owning the domain.
6. **Technical explanation and impact.** Further points: the rate limit counts single IPv6 addresses, so one connection has very many; a second upload with a known report id replaces the first, although ids are random; and the token check does not name an algorithm, which is safe with public keys but better stated.
7. **Severity.** `P3`.
8. **Recommended remediation.** Replace domain and Access values with empty placeholders, so the viewer answers 503 until configured. Count IPv6 by `/64`. Write only when the key is new. Set `algorithms: ['RS256']`. Or remove both Workers until they are needed.
9. **Alternatives and risks of the fix.** With write-once keys, a client that retries after a lost answer must treat "already there" as success.
10. **Verification.** A test that no `wrangler.jsonc` names `orionus.dev`. New negative tests: wrong audience, wrong issuer, expired token, foreign key and an HS256 token each give 403.

---

## 5. IPC Surface & Validation Audit

### 5.1 Totals

| Kind | Count | Sender check | Payload check |
|---|---|---|---|
| Events, main to renderer | 27 | Not needed | Not needed |
| `handle()` | 42 | Yes | Zod schema |
| `handleRaw()` | 36 | Yes | Left to each handler |
| Raw `ipcMain` | 4 | 1 of 4 | See 5.5 |
| **Channels in `src/shared/ipc.ts`** | **109** | | |
| Outside the contract (ad-blocker) | 2 | Own check | Zod schema |

Counting method: a script read all 109 names from the contract, and each registration call in `src/main` was matched to one name.

### 5.2 `handle()` channels (42)

All check the sender and parse the payload before the handler runs (`src/main/ipc/utils.ts:42-59`).

| File | Channels | Notes |
|---|---|---|
| `downloadHandlers.ts` | `downloads:probe`, `start`, `cancel`, `pause`, `resume` | Links must be `http(s)` |
| `settingsHandlers.ts` | `settings:update` | Schema is sound, but program paths pass (SEC-005) |
| `queueHandlers.ts` | `queue:cmd:add`, `replaceProbing`, `start`, `pause`, `resume`, `cancel`, `retry`, `getLog`, `remove`, `setLane`, `applySelectionAction`, `changeOutputTarget` | Item ids and typed jobs |
| `exploreHandlers.ts` | `explore:navigate`, `tabCommand`, `setBounds`, `setMuted`, `setVisible`, `setActive`, `signOut`, `getState`, `getTabs`, `capture` | Addresses also pass `isExploreAddress`. The last four take `z.unknown()` and ignore the payload |
| `siteRequestHandlers.ts` | `siteRequests:tryNow` | |
| `signInHandlers.ts` | `signIns:useAgain` | |
| `localClientHandlers.ts` | `localClients:allow`, `deny`, `remove` | **Not registered in release builds** |
| `playlistHandlers.ts` | `playlist:scanFolder`, `registerManifest` | `scanFolder` resolves the real path and compares it with allowed roots. `registerManifest` accepts any folder, but only writes a playlist file with a cleaned name that lists media already there |
| `intakeHandlers.ts` | `intake:cmd:add`, `retry`, `choose`, `keptProbe`, `takeListOffer`, `dismissListOffer`, `setWindowContext` | |

### 5.3 `handleRaw()` channels (36): complete audit

All 36 check the sender. "None needed" means the handler ignores its payload.

| # | Channel | Location in `src/main` | Payload | Validation | Result |
|---|---|---|---|---|---|
| 1 | `app:warmUp` | `ipc/appHandlers.ts:26` | `{force?}` | Zod inside the handler | OK |
| 2 | `app:cancelWarmup` | `ipc/appHandlers.ts:36` | None | None needed | OK |
| 3 | `app:installYtDlpHomebrew` | `ipc/appHandlers.ts:40` | None | None needed; fixed command | OK |
| 4 | `app:installYtDlpWinget` | `ipc/appHandlers.ts:49` | None | None needed; fixed command | OK |
| 5 | `app:installFfmpegHomebrew` | `ipc/appHandlers.ts:58` | None | None needed; fixed command | OK |
| 6 | `app:installFfmpegWinget` | `ipc/appHandlers.ts:66` | None | None needed; fixed command | OK |
| 7 | `app:setLanguage` | `ipc/appHandlers.ts:74` | Language code | Zod list; logs a refused value | OK |
| 8 | `downloads:probeCancel` | `ipc/downloadHandlers.ts:39` | None | None needed | OK |
| 9 | `downloads:probeCancelOwned` | `ipc/downloadHandlers.ts:46` | Owner key | Type is string; lookup only | OK |
| 10 | `dialog:chooseFolder` | `ipc/fileHandlers.ts:16` | Start folder | Non-empty string | **Weak**, dialog only (SEC-014) |
| 11 | `dialog:chooseBrowserProfileFolder` | `ipc/fileHandlers.ts:31` | Start folder | Non-empty string | **Weak**, dialog only (SEC-014) |
| 12 | `dialog:chooseFile` | `ipc/fileHandlers.ts:41` | None | None needed | OK |
| 13 | `shell:openFolder` | `ipc/fileHandlers.ts:56` | Any path | Must be an existing directory | **Weak** (SEC-014) |
| 14 | `shell:openExternal` | `ipc/fileHandlers.ts:72` | URL | Parsed; `http:` and `https:` only | OK |
| 15 | `logs:openDir` | `ipc/fileHandlers.ts:93` | None | None needed | OK |
| 16 | `logs:uploadFeedbackDiagnostic` | `ipc/fileHandlers.ts:109` | `{reportId}` | Non-empty string, then normalised by the service | OK; no address configured |
| 17 | `logs:saveDiagnostics` | `ipc/fileHandlers.ts:123` | None | None needed | OK; content in SEC-008 |
| 18 | `dialog:chooseExecutable` | `ipc/fileHandlers.ts:134` | Tool id | Allow-list | OK |
| 19 | `shell:openBinariesDir` | `ipc/fileHandlers.ts:152` | None | None needed | OK |
| 20 | `settings:get` | `ipc/settingsHandlers.ts:53` | None | None needed | OK; returns the proxy password (SEC-016) |
| 21 | `window:minimize` | `ipc/windowHandlers.ts:6` | None | None needed | OK |
| 22 | `window:maximize` | `ipc/windowHandlers.ts:9` | None | None needed | OK |
| 23 | `window:close` | `ipc/windowHandlers.ts:13` | None | None needed | OK |
| 24 | `window:isMaximized` | `ipc/windowHandlers.ts:17` | None | None needed | OK |
| 25 | `queue:cmd:getSnapshot` | `ipc/queueHandlers.ts:97` | None | None needed | OK |
| 26 | `queue:cmd:clearCompleted` | `ipc/queueHandlers.ts:101` | None | None needed | OK |
| 27 | `queue:cmd:pauseAll` | `ipc/queueHandlers.ts:144` | None | None needed | OK |
| 28 | `queue:cmd:resumeAll` | `ipc/queueHandlers.ts:152` | None | None needed | OK |
| 29 | `siteRequests:getCooldowns` | `ipc/siteRequestHandlers.ts:16` | None | None needed | OK |
| 30 | `siteRequests:getHeldProbes` | `ipc/siteRequestHandlers.ts:17` | None | None needed | OK |
| 31 | `signIns:getNotWorking` | `ipc/signInHandlers.ts:13` | None | None needed | OK |
| 32 | `localClients:get` | `ipc/localClientHandlers.ts:49` | None | None needed | OK; not registered in releases |
| 33 | `cmd:hotkeyGetState` | `ipc/hotkeyHandlers.ts:12` | None | None needed | OK |
| 34 | `cmd:hotkeyRendererReady` | `ipc/hotkeyHandlers.ts:14` | None | None needed | OK |
| 35 | `cmd:hotkeyTestPress` | `ipc/hotkeyHandlers.ts:22` | None | None needed | OK |
| 36 | `cmd:linksRendererReady` | `linkScheme/attachLinkInbox.ts:13` | None | None needed | OK; not registered in releases |

**Result:** 27 handlers take no payload. Of the other nine, six validate properly and three are weak. None gives a path to code execution without a renderer compromise.

### 5.4 `isTrustedIpcSender`, line by line

Source: `src/main/ipc/utils.ts:32-40`.

| Line | Rule | Assessment |
|---|---|---|
| 33 | An event without a `sender` is trusted | **Wrong default.** Electron always sets `sender`, so this only helps tests, but it should fail closed |
| 36 | A missing sender or frame is refused | Correct |
| 37 | Only the main frame is accepted | Correct; blocks embedded frames |
| 39, empty URL | Accepted | **Too broad.** A new window has an empty URL before its first load |
| 39, `file://` | Any file path is accepted | **Too broad** in packaged builds; only the bundled page should pass. Explore and the token window cannot open `file:` addresses |
| 39, `http://127.0.0.1:` and `http://localhost:` | Any port, also in packaged builds | **Too broad.** Needed for development only. Explore may open such addresses |
| Missing | Is the caller the application window? | **The main gap** (SEC-004) |

### 5.5 Raw `ipcMain` registrations (6)

| Channel | Location in `src/main` | Sender check | Payload | Could Explore or the token window call it? |
|---|---|---|---|---|
| `updater:getState` | `ipc/registerUpdaterHandlers.ts:218` | **No** | None | Only after a renderer exploit. Returns the update state |
| `updater:check` | `ipc/registerUpdaterHandlers.ts:221` | **No** | None | Same. Starts a normal check |
| `updater:install` | `ipc/registerUpdaterHandlers.ts:241` | **No** | None | Same. Installs the genuine update; main decides version and source |
| `diagnostics:logWizardStep` | `ipc/diagnosticsHandlers.ts:29` | Yes | Labels up to 64 characters, snapshot up to 4,096 bytes | No |
| `@ghostery/adblocker/inject-cosmetic-filters` | `services/explore/ExploreAdBlocker.ts:221` | Own check: the Explore session only | Zod, at most 10,000 strings of 2,048 characters | **Yes, by design.** Answers only Explore pages while the blocker is on, reads the frame address itself, and skips sign-in pages |
| Ad-blocker mutation observer flag | `services/explore/ExploreAdBlocker.ts:223` | Own check, same as above | None | Yes, by design. Returns one flag |

### 5.6 Events (27)

These go only from main to renderer, so they accept no input: `downloads:probeProgress`; `events:status`, `progress`, `clipboardUrl`, `openedLink`, `hotkeyOutcome`, `menuAction`; `window:maximizedChange`; `queue:event:snapshot`, `added`, `updated`, `removed`, `scheduler`, `transfer`; `explore:stateChanged`, `tabsChanged`, `pointerInView`, `linkAction`; `siteRequests:cooldownsChanged`, `heldProbesChanged`; `signIns:notWorkingChanged`; `localClients:changed`; `updater:available`, `progress`, `statusChanged`; `warmup:progress`; `intake:event`.

### 5.7 Preload

`src/preload/index.cts` exposes four values: `appApi`, `platform`, `appVersion` and `runtimeInfo`. `createPreloadApi.ts` uses fixed channel names, never hands over `ipcRenderer`, and removes the Electron event object before calling a listener. No prototype or event leak was found.

---

## 6. Electron Hardening, Fuses, CSP & Environment Surface Audit

### 6.1 Windows and views

Locations are relative to the repository root, or to `src/main` when they start with `services/` or `token/`.

| Setting | Main window | Explore views | Token window |
|---|---|---|---|
| Location | `src/main/index.ts:241-258` | `services/explore/ExploreViewHost.ts:624` | `token/providers/HiddenWindowTokenProvider.ts:67` |
| `sandbox` | On through `app.enableSandbox()` (`:198`) | `true` | `true` |
| `contextIsolation` | `true` | `true` | `true` |
| `nodeIntegration` | `false` | `false` | `false` |
| `webSecurity`, `allowRunningInsecureContent` | Safe defaults | Safe defaults | Safe defaults |
| Preload | Application API | Ad-blocker styling only, when on | None |
| New windows | Denied | Only after a user gesture, in the same tab | Denied |
| Navigation | Blocked | `http(s)` only | Allow-list of YouTube and Google hosts |
| Permissions | **No handler (SEC-015)** | Denied | Denied |
| Downloads | Not handled | Cancelled | Cancelled |
| Developer tools | Available; macOS menu entry in packaged builds | Off in packaged builds | Not blocked, never shown |
| Session | Default | `persist:creelbox-explore` | `persist:youtube-hidden` |
| Proxy | **Not applied (SEC-007)** | Applied, fails closed | Applied, fails closed |

The three sessions are separate, so Explore cookies never reach the token window or the main window. `will-attach-webview` is not handled, and does not need to be while the `<webview>` tag stays disabled. One small difference: the token window answers a proxy login only for the configured proxy host, while Explore answers any proxy challenge (`src/main/services/explore/exploreWebContents.ts:25-32`). Copy the stricter rule.

On Linux AppImage and tar.gz builds, the `sandbox` row has no operating-system effect (SEC-001).

### 6.2 Content security policy

| Directive | Value | Assessment |
|---|---|---|
| `default-src` | `'self'` | Good |
| `script-src` | `'self' https://tally.so` | Remove the third party (SEC-015) |
| `frame-src` | `https://tally.so` | Remove |
| `style-src` | `'self' 'unsafe-inline'` | Acceptable |
| `img-src` | `'self' data: https:` | Needed for thumbnails; see SEC-007 |
| `connect-src` | `'self'` and all local ports | Development only |
| `base-uri`, `form-action` | Missing | Add |

The policy is a `<meta>` tag. There is no response-header policy, which is normal for a page loaded from disk.

### 6.3 Script injection into the main window

**None found.**

- `dangerouslySetInnerHTML` is not used. The single `innerHTML` (`src/renderer/src/bootstrapBridge.ts:41`) escapes its text.
- `marked` is used only to split the bundled release notes into parts, which React then renders. Its HTML output is never used.
- Links open through `shell:openExternal`, which accepts `http(s)` only.
- `shell.openPath` is used for folders only (SEC-014).

### 6.4 Environment variables read by packaged builds

All need control of the user's environment. Finding: SEC-012, unless noted.

| Variable | Effect | Limited in packaged builds? |
|---|---|---|
| `ELECTRON_RENDERER_URL` | Loads any page with the application API | **No** |
| `CREELBOX_CHROMIUM_SWITCHES` | Adds any Chromium switch | **No** |
| `CREELBOX_YT_DLP_PATH`, `CREELBOX_FFMPEG_PATH`, `CREELBOX_FFPROBE_PATH` | Chooses the program to run | **No** |
| `CREELBOX_E2E` with `CREELBOX_ENABLE_E2E_HARNESS` | Test mode: yt-dlp plugin folder, test token, index overrides | Needs both variables; still possible |
| `CREELBOX_RUNTIME_INDEX_FILE`, `…_URL`, signature and key variants | Replaces the index and its trusted key | Yes, unless test mode is on |
| `CREELBOX_UPDATE_FEED_URL` | Changes the update source | Partly: local addresses only |
| `MOCK_BACKEND` | Invented data | **No** |
| `ELECTRON_USER_DATA` | Moves the profile folder | **No** |
| `CREELBOX_FEEDBACK_DIAGNOSTICS_URL` | Changes the upload address, any protocol | **No** (SEC-017); interface switched off |
| `CREELBOX_HEARTBEAT_URL` | Sets a collector | HTTPS, or local HTTP; the user's choice still applies |
| `YTDLP_MCP_UNREDACTED` | Turns off redaction of arguments in the log | **No** (SEC-017) |
| `CREELBOX_SMOKE_*`, `CREELBOX_RUNTIME_SMOKE` | Self-tests that then quit | Validated; settings are not saved |
| `CREELBOX_GPU_MODE`, `CREELBOX_BINARY_DOWNLOAD_MAX_MS` | Graphics mode, download timeout | Harmless |
| `NODE_OPTIONS` | Would add Node flags | **Blocked by a fuse** |

`YTDLP_PATH`, `FFMPEG_PATH` and the other `YTDLP_MCP_*` variables belong to parts of `yt-dlp-bridge` that the desktop app does not use, so they have no effect here.

`argv.json` can only switch hardware acceleration off.

### 6.5 Fuses

| Fuse | Setting | Assessment |
|---|---|---|
| `RunAsNode` | On, by choice | Needed by yt-dlp; plan a replacement (SEC-013) |
| `EnableNodeOptionsEnvironmentVariable` | Off | Good |
| `EnableNodeCliInspectArguments` | **Not set; default on** | Turn off (SEC-013) |
| `OnlyLoadAppFromAsar` | On | Good |
| `EnableEmbeddedAsarIntegrityValidation` | On | Good; limited while `RunAsNode` is on. Electron supports it on Windows and macOS, not on Linux |
| `EnableCookieEncryption` | On | Good; the temporary cookie file is outside its reach (SEC-006) |
| `GrantFileProtocolExtraPrivileges` | **Not set; default on** | Test, then turn off (SEC-013) |
| `LoadBrowserProcessSpecificV8Snapshot` | Not set; default off | Fine |

The defaults were read from the fuse bytes of the unmodified Electron 45.7.0 binary for Windows.

### 6.6 Child processes and files

| Question | Answer |
|---|---|
| Is a shell ever used? | No. Every call passes an argument array |
| Can a link become an option? | No. Links must be `http(s)`, and stand after `--` |
| Can a user's yt-dlp configuration or plugin add commands? | No. `--ignore-config` and `--no-plugin-dirs` are set |
| Can a title escape the output folder? | No. Templates are escaped, and output paths are relative to a fixed folder |
| Can an archive write outside its folder? | No. Names, link targets, sizes and entry counts are checked, and files are created exclusively |
| What do children inherit? | The full parent environment; no secrets were found in it |

---

## 7. Android Security Posture Audit (Manifest, WebView, Plugins, Updater, Python)

Paths in this section are relative to `apps/android/`. Kotlin files are in `android/app/src/main/java/com/creelbox/app/`, and Python files in `android/app/src/main/python/`.

### 7.1 Manifest and build

| Item | State | Assessment |
|---|---|---|
| Exported components | `MainActivity` only | Correct; the service and FileProvider are not exported |
| Incoming intents | `SEND` text, and `creelbox:` links | Parsed by a strict gate (7.4) |
| Permissions | Internet, network state, notifications, foreground data sync, install packages, storage up to Android 9 | Minimal; each one is used |
| Cleartext traffic | Not enabled, so blocked by the platform default | Good |
| Backups | On, with exclusion rules | SEC-025 |
| FileProvider paths | Wide | SEC-024 |
| Code shrinking | On for releases | No security role |
| Signing | Release key in CI; debug-key fallback locally | SEC-024 |
| WebView debugging | **On in releases** | SEC-009 |

### 7.2 WebViews

| Item | Application page | Explore pages |
|---|---|---|
| Native bridge | Yes; Capacitor accepts messages from the app's own origin and main frame only | None |
| File access, geolocation, camera, microphone | Defaults: refused | Defaults: refused |
| TLS errors | Default: refused | Default: refused |
| Mixed content | Default | Compatibility mode; has almost no effect while cleartext is blocked |
| Third-party cookies | Default | On, needed for sign-in pages |
| Storage profile | Shared default profile | Same profile, but a different origin, so pages cannot read application data |
| CSP | **None (SEC-028)** | Decided by the website |

### 7.3 Plugin methods (38)

Only the application page can call these.

| Plugin | Methods | Validation that matters | Result |
|---|---|---|---|
| `CreelboxEngine` (25) | `probe` | The Python link gate refuses anything but plain `http(s)` links, and refuses redirects from a public site into a private network | OK; the user's own link may name a local address, by design |
| | `startDownload` | Ids required; folder and id cleaned; cookie path confined to the app's cookie folder | OK |
| | `hasCookieFile`, `deleteCookieFile` | Canonical parent must be `files/cookies` | OK |
| | `openSavedUri` | `file:` limited to FileProvider roots; read access only | OK |
| | `installApkFromUrl` | `https:` prefix only | **SEC-011** |
| | `saveDiagnostics` | No redaction | **SEC-026** |
| | `chooseFile` | No size limit on the imported file | Robustness only |
| | `readClipboard` | Text only; read at launch and resume, and only fills the input field | OK |
| | `requestNotificationPermission`, `requestStoragePermission`, `getNetworkInfo`, `warmUp`, `checkYtDlp`, `updateYtDlp`, `restartApp`, `getPendingResults`, `ackResult`, `stopDownloadService`, `cancelJob`, `chooseFolder`, `openDownloadsFolder`, `getTempCacheStats`, `clearTempCache`, `getDeviceAbi` | None, or ids used for lookup only | OK; `clearTempCache` is part of SEC-010 |
| `CreelboxExplore` (11) | `navigate` | Address not checked in Kotlin; the interface builds `http(s)` addresses only | Add a native check with SEC-028 |
| | `signOut` | Cookies only | **SEC-010** |
| | `tabCommand`, `setBounds`, `setVisible`, `setActive`, `setAdBlock`, `setMuted`, `scanLinks`, `getState`, `getTabs` | Typed values | OK |
| `CreelboxInsets` (2) | `getInsets`, `consumePendingSharedUrl` | The shared link has already passed the gate | OK |

### 7.4 Incoming links

Links pass two checks:

- `IncomingLinks.kt` reads only `creelbox://` addresses or the first web link in shared text, limits the length, and refuses control characters.
- `src/shared/creelboxLink.ts` accepts one form of `creelbox://` link, and only `http(s)` links without an embedded login.

The interface then shows a sheet. **A download never starts without a tap.** A link that looks like a playlist does start a check on its own, and nothing refuses local addresses at this point (SEC-027).

### 7.5 yt-dlp updater (Python)

| Control | State |
|---|---|
| Fixed address, HTTPS, redirects refused | Present |
| Size limits on metadata and package | Present |
| SHA-256 check | Present, but the hash comes from the same server (SEC-030) |
| Path and link checks while unpacking | Present |
| Trial load before use, and fallback to the bundled version | Present |
| Refuses older versions | Present |
| Publisher signature or provenance | **Missing (SEC-030)** |

### 7.6 Mock backend (R-02)

The Android page imports the desktop's browser mock and replaces parts of it with native calls. Forty functions have no native version. A search of every `window.appApi` call in `apps/android/src` found that **none of the forty is used**. The risk is future code that calls one and receives an invented success (SEC-029).

---

## 8. Local Control API, MCP & Cloudflare Workers Security Review

### 8.1 Can a release build turn on the control API or `creelbox://` links?

**No.** Both flags are fixed when the application is built (`src/shared/releaseFlags.ts:24-25`, `:37-42`). No setting, environment variable or command-line option changes them. The code is present in release builds but cannot be reached, and its IPC handlers are not registered. No release workflow sets the override.

One caution: a git-ignored local `out/` folder on the audited machine holds a test build with the flags on. Never package from an existing `out/` folder.

### 8.2 Control API and MCP

| Question | Answer | Result |
|---|---|---|
| Who can connect? | On macOS and Linux, the same user only: private folder (0700) and socket (0600). On Windows, a named pipe with a random name; its access list is `NOT VERIFIED` | SEC-032 |
| How do the sides prove who they are? | Both sides prove a shared secret with HMAC-SHA256 and fresh random values. Comparison takes constant time | Good |
| Can a message be replayed? | No; each connection uses new random values | Good |
| How does a new client get access? | The user approves it in the application window | Good |
| How are secrets stored? | Encrypted by the operating system. Linux with only basic text storage is refused. The MCP client stores its own secret in plain text with 0600 | SEC-032 |
| Can access be removed? | Yes; open sessions close at once | Good |
| What can a client do? | Add `http(s)` links with an existing profile, control the queue, and read status | No path, argument, cookie or settings access |
| Are clients separated? | No. Any approved client controls all rows; this is documented in ADR 0019 | Accepted design |
| Are there limits? | Handshake time, frame size, sessions and requests in flight | Good |
| Does MCP open a network port? | No; it uses standard input and output, and checks input with Zod | Good |

An AI assistant connected through MCP can be steered by text it reads, such as a video title. The limits above keep the effect to unwanted queue changes.

### 8.3 Cloudflare Workers

| Control | Feedback upload | Feedback viewer |
|---|---|---|
| Authentication | Tally webhook: HMAC over the raw body, constant time. Upload: none, by design | Cloudflare Access token, with issuer and audience checked |
| Behaviour without its secret or setting | Refuses (503) | Refuses (503) |
| Input limits | Streamed size limit; strict UUID version 4 keys | Read-only |
| Rate limit | 10 per 60 seconds per IP address | Left to Cloudflare Access |
| Overwriting | Possible for a known id | Not applicable |
| Script injection, cross-site requests | None found | None found |

**The application contacts neither Worker**, because its upload address is empty. Details and the upstream ownership question are in SEC-033.

### 8.4 Telemetry and logs

| Item | State |
|---|---|
| Heartbeat | Nothing is sent: the collector address is empty (`src/main/services/heartbeat.ts:15`) |
| What it would send | Version, platform, system version, channel, language, install-age group. No device id |
| User's choice | Respected, but an unset choice counts as yes (SEC-023) |
| Diagnostics upload | Off: empty address, and the form is hidden |
| Cookie values in logs | Never written |
| Cookie path, proxy and tokens in logged arguments | Redacted |
| Full links and titles | Written on disk; reduced in the export (SEC-017) |
| Public IP address | **Written on disk and exported (SEC-008)** |

---

## 9. Existing Security Controls Worth Preserving

### 9.1 Controls

Future work must not weaken these.

| Area | Control |
|---|---|
| Renderer isolation | Isolated context, no Node.js, Chromium sandbox on Windows and macOS, fixed preload API, Zod-checked `handle()` |
| Explore | Own session, all permissions and downloads refused, new windows need a gesture, no application preload, proxy fails closed |
| Token window | Own session, YouTube and Google addresses only, never shown |
| Cookies | Private folder, random file name, exclusive creation, deletion in `finally`, clean-up at start |
| Child processes | No shell; `--` before links; user configuration and plugins ignored; escaped templates |
| Private addresses | One shared block list; short links resolve once and connect to that same address, which defeats DNS rebinding |
| Tool downloads | Pinned FFmpeg hashes and sizes, address allow-lists, safe unpacking, new hash check before use |
| App updates | Never automatic, never older, hash-checked, override limited to local addresses |
| Fuses | Archive integrity, archive-only loading, cookie encryption, `NODE_OPTIONS` blocked |
| Unreleased features | Switched off when built, not at run time |
| Control API | Mutual proof, user approval, tight limits |
| Workers | Refuse to work without their secrets |
| CI | All 120 external actions pinned to full commit hashes; read-only token by default; signing secrets appear only in the release workflow |
| Android | Strict incoming-link gate, cookie paths confined, safe yt-dlp unpacking with fallback, immutable pending intents, release stops without the signing key |

### 9.2 Security test coverage today

The tests below were read, not run, in this audit.

| Area | Covered by | Not covered |
|---|---|---|
| IPC trust | `security-hardening.test.ts`, `ipc-handlers.test.ts` | Other windows, empty URL, missing sender, packaged mode, updater handlers (SEC-004) |
| Updater | `updater-handlers.test.ts`, `update-feed.test.ts`, `mac-self-updater.test.ts` | Publisher signature (SEC-003) |
| Runtime index and tools | `runtime-binary-*`, `ffmpeg-package-materializer`, `binary-downloader`, `upstream-ytdlp-index` | Key ownership, older index, size limit (SEC-002, SEC-019) |
| Environment switches | `chromium-switches`, `e2e-harness`, `update-feed` | Renderer address, mock mode and tool paths in packaged builds (SEC-012) |
| Explore and cookies | `explore-*`, `netscape-cookie-jar`, `cookies-resolver`, `hidden-window-token-provider` | Site-limited cookies (SEC-006) |
| Links and private addresses | `share-link.test.ts`, `probe-service-share-link.test.ts` | Dedicated test of the block list; helper requests (SEC-018) |
| Logs | `diagnostic-redaction`, `progressParser` | IP address in links; raw logger output (SEC-008, SEC-017) |
| Electron settings | None | Fuses of a built binary, CSP, Linux sandbox (SEC-001, SEC-013, SEC-015) |
| Control API and flags | About 25 `control-*` files, `release-flags`, `start-agent-control` | Windows pipe access |
| Workers | Four Worker test files | Overwrite of a known id |
| Android | Cookie, backup-rule, link, folder and session tests; Python link, update and engine tests | Debugging flag, APK checks, what "clear" removes, CSP, FileProvider paths, redaction (SEC-009 to SEC-011, SEC-024, SEC-026, SEC-028) |

The regression tests needed for each `P1` and `P2` finding are in field 10 of that finding.

---

## 10. Open Security Questions & Items Requiring Runtime / Owner Verification

### 10.1 Needs a check outside this audit

| # | Question | Why it is open | Related |
|---|---|---|---|
| 1 | Is a runtime index published for the fork, and which key signed it? | No network allowed | SEC-002 |
| 2 | Are the published Windows, macOS and Android files signed, and by whom? | Release files not downloaded | SEC-003, SEC-011 |
| 3 | Does a published APK accept a remote debugger? | Needs a device | SEC-009 |
| 4 | Do current Linux distributions allow Chromium's sandbox for this app? | Needs several Linux systems | SEC-001 |
| 5 | Who can open the control pipe on Windows? | Needs a running build with the flag on | SEC-032 |
| 6 | Are the Workers deployed, who owns the account, and how long are files kept? | No Cloudflare access | SEC-033 |
| 7 | Do the GitHub release environments, branch rules and account protection limit who can release? | No GitHub access | SEC-031, SEC-003 |
| 8 | Do dependencies have known vulnerabilities? | An advisory check needs the network | All |
| 9 | What does a real Android backup contain? | Needs a device | SEC-025 |
| 10 | Do thumbnails visibly leave the proxy in a packet capture? | Code is clear; not measured | SEC-007 |
| 11 | Which other sites print the IP address in media links? | Needs live sites | SEC-008 |
| 12 | Can a page's service worker avoid the Android ad-blocker? | Needs a device | SEC-028 |

### 10.2 Needs an owner decision

| # | Decision | Recommendation |
|---|---|---|
| 1 | Keep accepting Linux builds without the OS sandbox? | No. Detect support at start, keep the sandbox where it works, and warn where it does not |
| 2 | Who holds the new runtime-index key? | One named owner, stored offline with a backup, used only in a protected release step |
| 3 | Pay for Windows and Apple signing? | Yes, before a wide launch |
| 4 | Keep the Workers? | Remove them, or move them to an account this project owns |
| 5 | Should Android back up website sign-ins? | No |
| 6 | What should the README promise about cookies? | Say exactly what happens: read and copied on this computer, sent only to the site being downloaded, never sent to Creelbox |

### 10.3 Limits of this audit

- It is a source review. "Verified" means the full call chain was read in code, not that an attack was carried out.
- Installed libraries were read where a finding depended on them. Some packages were missing from the local `node_modules`, so their behaviour is marked as not verified.
- yt-dlp's own site extractors were not audited.
- A finding's severity assumes the published files match this source.
