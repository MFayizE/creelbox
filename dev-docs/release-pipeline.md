# Release pipeline internals

What happens after `bun run release:stable` (or, on an explicit request for a beta, `release:beta`) pushes a tag. `AGENTS.md` keeps the rules for cutting a release; [`release-runbook.md`](release-runbook.md) is the manual checklist and [`flatpak-repo.md`](flatpak-repo.md) covers the Flatpak repo.

| Lives in | What |
| --- | --- |
| `.github/workflows/release.yml` | Tag-triggered build (calls `installer-smoke.yml` for Windows), checksum verification, SBOM, publish, package-manager bumps |
| `.github/workflows/flatpak.yml` | PR and weekly Flatpak build check (no signing key, no publish) |
| `scripts/release.sh`, `scripts/release-gate.ts` | Tag guards: branch, clean tree, version, required checks (rulesets + classic protection) for stable and beta tags |
| `scripts/publish-channel.ts`, `scripts/generate-sbom.ts` | Idempotent no-downgrade channel guard and CycloneDX 1.5 SBOM generator. The publish jobs run both without `bun install`, so they import only `node:` built-ins |

## Which commit a stable release tags

A stable tag goes on the release commit, the `release: X` commit on `main` that carries the version bump and changelog, not on `main`'s HEAD. `release.sh` waits until every check branch protection requires on `main` passed on that commit, then pushes the tag alone; work merged after it is in the next release. Nothing downstream assumes the tag is `main`'s HEAD: `verify-version` only requires the tagged commit to be reachable from `origin/main` and its `package.json` to match the tag, and every later job works from the tag name.

That needs a finished run on every `main` commit, so the CI workflows (`ci.yml`, `e2e-fixtures.yml`, `e2e-cold-start.yml`, `dev-smoke.yml`, `installer-smoke.yml`, `ffmpeg-remux-matrix.yml`) cancel superseded runs only on pull requests. A push to `main` or a tag gets a concurrency group of its own (keyed by commit), so its runs neither cancel nor queue behind the next merge (`tests/scripts/workflow-concurrency.test.ts`). The heavy suites still skip a docs-only push through `.github/actions/app-changes`, when the previous `main` commit's run passed.

## Job graph

`.github/workflows/release.yml`: `verify-version` → `quality-gate` (`bun run check`) → `prepare-release` → `build` matrix (linux + mac on `ubuntu-latest`/`macos-latest`), `build-windows` (reusable call to `.github/workflows/installer-smoke.yml`, which builds, smoke-tests, records checksums, and uploads to the draft), and `build-android`; `fetch-flatpak-source` downloads the Linux tarball from the draft release after `build` (it alone holds the write token; drafts are invisible to a read-only one), then `build-flatpak` (read-only: builds, signs the Flatpak repo with `scripts/flatpak/publish-repo.sh`, builds the bundle, records checksum), then `upload-flatpak`; `publish-release` waits for `build`, `build-windows`, `build-android`, `upload-flatpak`, and `startup-gate`, verifies downloaded assets against build-time SHA-256 artifacts, generates `SHA256SUMS` and `creelbox.cdx.json` (CycloneDX 1.5 SBOM), un-drafts the release, and verifies `.immutable == true`. Stable tags also run `publish-scoop`, `publish-homebrew` (both guarded by `scripts/publish-channel.ts` so re-runs are idempotent and downgrades are refused), and `publish-flatpak-repo` (GitHub Pages deploy, skipping push when unchanged) after `publish-release`. Read the YAML for step-level detail.

Windows is built via `.github/workflows/installer-smoke.yml`, called directly by `release.yml` as the `build-windows` reusable job (`M-002` step b). Only `release.yml` triggers on `v*` tags.

Creelbox uses GitHub immutable releases for release asset integrity and the GitHub release asset verification UI. The workflow finishes all mutable release work while the release is still a draft, then publishes/undrafts as the last step. `actions/attest` is intentionally not used for release assets; immutable releases create release attestations for the published assets, while workflow provenance attestations are a separate SLSA/build-chain concern. Keep `SHA256SUMS` for package-manager hashes and offline verification; keep updater metadata (`latest*.yml`) and blockmaps outside the checksum contract.

This fork does not publish to winget, and has no `release_to_winget.yml` (WinGet is not planned; `OD-010` default `(a)`).

## Required GitHub repo secrets (scoped to `release-signing` environment)

| Secret                    | Used by            | Scope                                                        |
| ------------------------- | ------------------ | ------------------------------------------------------------ |
| `SCOOP_REPO_TOKEN`        | `publish-scoop`    | fine-grained PAT, `contents: write` on `MFayizE/scoop-bucket` only (90-day expiry) |
| `HOMEBREW_REPO_TOKEN`     | `publish-homebrew` | fine-grained PAT, `contents: write` on `MFayizE/homebrew-creelbox` only (90-day expiry) |
| `FLATPAK_GPG_PRIVATE_KEY` | `build-flatpak`    | signs the Flatpak repo; must match `flatpak/repo-signing-key.asc` |

Each publish job uses its own fine-grained token scoped strictly to its destination repository (`M-160`). Rotate every 90 days and revoke any legacy classic `WINGET_TOKEN` (`OA-10` / `OA-11`). All signing and channel-publish jobs run inside the protected `release-signing` GitHub Environment (`OD-035` default `(a)`).

## Winget, if this fork ever wants it

The `vedantmgoyal9/winget-releaser` action can only **update** an existing winget package, not create one. Upstream's identifier belongs to its publisher namespace, so the first step here is a one-time [komac](https://github.com/russellbanks/Komac) `komac new` under an identifier this fork owns, submitted as a PR to `microsoft/winget-pkgs`. Only then is a release workflow worth adding.

### The `--winget` installer switch

The action takes no manifest fields: komac regenerates the installer entries and carries every root-level field (`Scope`, `InstallModes`, `InstallerSwitches`) forward from the previous version's manifest. The manifest needs a root-level

```yaml
InstallerSwitches:
  Custom: --winget
```

which WinGet passes on every `winget install` and `winget upgrade`; `build/installer.nsh` turns it into the `winget` install channel ([in-app-updates.md](in-app-updates.md)). It has to be added by hand once, on the automated PR of the first release whose installer contains `build/installer.nsh` (push a commit to that PR's branch in the `MFayizE/winget-pkgs` fork before it merges). Check later release PRs still carry it; if a manifest ever loses it, add it back the same way.

## External repos this pipeline writes to

- [`MFayizE/scoop-bucket`](https://github.com/MFayizE/scoop-bucket) — single `bucket/creelbox.json` manifest, auto-bumped per release
- [`MFayizE/homebrew-creelbox`](https://github.com/MFayizE/homebrew-creelbox) — single `Casks/creelbox.rb` cask with `on_arm`/`on_intel` stanzas, auto-bumped per release
- [`MFayizE/creelbox-flatpak`](https://github.com/MFayizE/creelbox-flatpak) — Creelbox's Flatpak repo, served by GitHub Pages at https://mfayize.github.io/creelbox-flatpak/, replaced by every stable release (`publish-flatpak-repo`). See [`flatpak-repo.md`](flatpak-repo.md); never rotate its signing key casually — installed copies reject updates signed by another key.

GitHub Releases ships: NSIS installer, portable `.exe`, arm64 DMG, x64 DMG, AppImage, tar.gz source, and a Flatpak bundle (stable bundles carry the Flatpak repo as their remote, so `flatpak update` works after installing one). No Snap. An AUR `creelbox-bin` package (repackaging the x64 tar.gz, auto-published like Scoop/Homebrew) is on the roadmap for Arch/Omarchy users, blocked until AUR reopens new-account registration (closed as of 2026-10).

## Pre-release flow (test pipeline w/o auto-updating users)

Only when the maintainer explicitly asks for a beta; releases normally go stable straight from `main` ([`release-runbook.md`](release-runbook.md)). Tag w/ semver pre-release suffix (e.g. `v0.4.0-beta.1`):

- electron-builder marks the GitHub Release `prerelease: true` automatically (semver `-` suffix triggers it).
- electron-updater queries `/releases/latest` (excludes pre-releases) → existing user installs do **not** auto-update.
- `release.yml` `publish-scoop`/`publish-homebrew` jobs guard `if: !contains(github.ref_name, '-')` so beta tags don't bump public package managers.
- `scripts/release.sh` checks required status checks (rulesets + classic branch protection) for both stable and beta tags and pushes only the tag (`M-318`, `M-321`).
- Manually download the artifact from the GitHub Release page to validate.
- When ready: bump to plain semver (`v0.4.0`), tag annotated, push.

**NSIS installer & Portable:** pin `electron-builder ≥ 26.9.0` (26.8.x has a `multiUser.nsh:35` buffer over-read on cold-heap). `build/installer.nsh` records the `--winget` marker, asks a running Creelbox to close gracefully via `customCheckAppRunning` before force-closing (so `quitGate` saves the queue and stops child tools), and offers an opt-in default-No prompt on real uninstalls to delete `$APPDATA\creelbox`. `electron-builder.json5` sets `portable.unpackDirName: true` so a second portable/Scoop launch unpacks into its own directory without deleting files of a running instance, and `portableUnpackCleanup.ts` sweeps stale crashed unpack directories on startup. Any future custom NSIS `Page custom` callback must open with `${If} ${Silent} \n Abort \n ${EndIf}`. Note: the registry `latest` dist-tag is broken `26.8.1`; pin from `next` channel — `bun update --latest` silently downgrades.

## Download size: what was measured and deferred

Moving FFmpeg out of the installers ([ADR 0010](../docs/adr/0010-ffmpeg-is-a-managed-package-installed-once.md)) cut every download by 30–35%. The remaining compression options were measured on the first build without FFmpeg (2026-10-19, local Apple M5 Pro build, decimal MB) and all are deferred. Each keeps the app's files byte-identical; none changes what ships.

| Download | Now | Option | After | Saved | Cost |
| --- | ---: | --- | ---: | ---: | --- |
| `Creelbox-mac-arm64.dmg` | 133.34 | LZMA (`ULMO`) | 101.42 | 23.9% | Copying the app out of the DMG: ~1 s → 5–7 s |
| `Creelbox-mac-x64.dmg` | 140.07 | LZMA (`ULMO`) | 112.77 | 19.5% | Same; real Intel Macs untested, likely slower |
| `Creelbox-linux-x64.tar.gz` | 125.99 | `tar.xz` (level 5) | 93.98 | 25.4% | Extract 0.4 s → 2.9 s; renames the asset |
| `Creelbox-linux-x64.AppImage` | 122.28 | squashfs zstd 22, 1 MiB blocks | ≈112.07 | ≈8.4% | Custom mksquashfs step; launch speed and update size untested |
| Chromium locales not in the app's languages | | drop 26 of 55 | | ≈4% macOS, ≈1% Linux | Explore's browser UI language changes for those OS languages |
| `Creelbox-linux-x64.flatpak` | | none | | 0 | Already compressed (0.6.2: 148 MB against a 194 MB tar.gz of the same app); `flatpak update` fetches only changes |

Why each is deferred, and what reopens it:

- **LZMA DMG.** The one worth doing: the largest saving on a widely used download, and the asset name stays the same. The trade: users below roughly 50 Mbps finish sooner, faster connections lose a few seconds, and Homebrew installs and updates pay the same decode cost because brew mounts the DMG. Every stable electron-builder 26 rejects `dmg.format: "ULMO"` at schema validation, although the dmgbuild it bundles supports the format. Only 27.0.0-alpha accepts it. **Revisit when electron-builder 27 is stable**: then it is `"format": "ULMO"` under `dmg`, with no patch and no post-build conversion. ULMO needs macOS 10.15+, below Creelbox's floor. The macOS updater never reads the DMG blockmap (see [`in-app-updates.md`](in-app-updates.md)). After the change, verify that the DMG mounts and that `codesign --verify --deep --strict` passes on the mounted app.
- **`tar.xz`.** 366 downloads across all stable releases, against ~4.5k for the DMGs. The rename touches `electron-builder.json5`, `release.yml` (`SHA256SUMS`, the Flatpak source jobs, the release-notes badge), `flatpak.yml` (which resolves the latest stable's tarball, so it would fail until a stable ships the new name), the READMEs, `tests/unit/release-asset-names.test.ts` and the `creelbox-web` download links. It would also 404 every existing `latest/download/Creelbox-linux-x64.tar.gz` link. Revisit only if tarball downloads grow, for example with the AUR package. If it ships, keep level 5: level 9 saves 2 MB more and takes 2.4× as long to compress.
- **AppImage zstd 22.** electron-builder hardcodes the mksquashfs arguments, so this needs a repack step that regenerates the embedded blockmap. Larger blocks mean more decompression for every random read, which can slow launch. They can also enlarge differential updates, since the AppImage is the one Linux channel that self-updates. Revisit only with launch-time and update-size measurements on a real x64 Linux machine.
- **Locale filtering.** A product decision, not a build setting. Too small a saving to risk Explore's browser language.

Windows was settled separately and is not to be revisited: stronger NSIS compression slowed portable start and cost Setup its differential updates.
