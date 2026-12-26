# TRACK 3 — GitHub Owner Actions & Hybrid Cards Closure

**Branch:** `phase4/audit-hardening` (base `main` untouched at `39e722d1e8b90df5bbd4fa13de36af9da72e7390`)  
**GitHub account:** `MFayizE` (`repo`, `workflow`, `read:org`, `gist` scopes)  
**Security note:** Zero private keys, signing keystores, or PATs were read, printed, or stored inside this repository. New offline key backups live exclusively in `%USERPROFILE%\creelbox-offline-keys\` (ACL-restricted to the current user).

---

## Owner Actions (`OA-*`) Live Status

| ID | Status | Details / Next Step |
| --- | --- | --- |
| `OA-01` | **Done (verified `2026-12-26`)** | Immutable releases enabled on `MFayizE/creelbox` (`{"enabled":true,"enforced_by_owner":false}`). Date recorded in `dev-docs/release-runbook.md`. |
| `OA-02` | **Done via `gh`** | Confirmed `v1.0.0` is the only release (**0 orphaned drafts**). Ruleset `29865976` enforces `deletion` and `non_fast_forward` on `main`. |
| `OA-03` | **Done via `gh` (`IMP-002`)** | Created `MFayizE/creelbox-flatpak`, pushed clean `gh-pages` branch with `.nojekyll`, enabled GitHub Pages (`https://mfayize.github.io/creelbox-flatpak/`), attached write deploy key (`174522708`), uploaded `FLATPAK_REPO_DEPLOY_KEY` to `MFayizE/creelbox` `release-signing` env. |
| `OA-04` | **Done (`2026-12-26`, `IMP-004`)** | Added hardened `publish-ffmpeg-packages.yml` + `publish-runtime-manifest.yml` to `MFayizE/creelbox-runtime-binaries` (`2df47a8`), published prerelease **`ffmpeg-2026.12.26`** (FFmpeg `9.1` across all 5 desktop targets with GPLv3 licence, corresponding source archives, build recipes, and `SHA256SUMS.txt`), and updated `FfmpegPackagePins.ts` / `btbnResolver.ts` / `embeddedPin.ts`. |
| `OA-05` | **Done (`2026-12-26`, `M-326`)** | Backfilled `LICENSE-GPLv3.txt`, official/pinned FFmpeg `9.0.2` corresponding source archives, upstream build recipes (`versions.txt` / BtbN `FFmpeg-Builds` archive), and `SHA256SUMS.txt` onto both `ffmpeg-2026.10.19` and `ffmpeg-2026.10.19.2`, marked `--prerelease`, and updated both release bodies. |
| `OA-06` | **Repo-side done (`IMP-006`); Mac check manual** | `enableCookieEncryption: false` (`OD-001` default `(a)`). Manual macOS upgrade test (`VB-021`) still required. |
| `OA-07` | **Done via `gh`** | Appended `## Licence & Source` footer to `v1.0.0` public release before enabling immutable releases. |
| `OA-08` | **Done** | Named Android release owner (`@MFayizE`) recorded in `dev-docs/release-runbook.md`; `OD-004`/`OD-007`/`OD-008` defaults applied. |
| `OA-09` | **Done via `gh`** | Added **`Android gate`** (`integration_id: 15368`) to ruleset `29865977` on `main`, preserving all 6 existing required checks (`check`, `FFmpeg remux gate`, `E2E fixtures gate`, `Cold start gate`, `Windows installer gate`, `Dev smoke gate`). |
| `OA-10` / `OA-11` | **Done (owner UI + `gh`)** | `release-signing` environment active on `MFayizE/creelbox` (`MFayizE` required reviewer, `v*` tag rule, `SCOOP_REPO_TOKEN`, `HOMEBREW_REPO_TOKEN`, `FLATPAK_REPO_DEPLOY_KEY`, `FLATPAK_GPG_PRIVATE_KEY` moved; legacy `WINGET_TOKEN` removed). |
| `OA-12` | **Done via `gh`** | Generated new Ed25519 keypair in `%USERPROFILE%\creelbox-offline-keys\` (`runtime-index-ed25519-{private,public}.pem`), created protected `release-signing` environment on `MFayizE/creelbox-runtime-binaries` (`MFayizE` reviewer), uploaded `RUNTIME_INDEX_SIGNING_KEY`, and updated `RUNTIME_BINARY_INDEX_PUBLIC_KEY_PEM` in `RuntimeBinaryTrust.ts`. Copy `%USERPROFILE%\creelbox-offline-keys\` to an encrypted offline backup. |
| `OA-16` / `OA-17` | **Manual device / OS checks** | Android device matrix (`VB-048`–`VB-094`) and desktop OS checks (`VB-013`–`VB-031`, including macOS `VB-021`). |
| `OA-22` | **Manual owner step required** | Order trademark search for "Creelbox" (`OD-047` default `(a)`). |

## Offline Key Backup Directory (Copy to Encrypted Vault!)

`%USERPROFILE%\creelbox-offline-keys\` contains (never committed, ACL-locked to current user):
- `runtime-index-ed25519-private.pem` / `runtime-index-ed25519-public.pem` (`OA-12`)
- `flatpak-deploy-key` / `flatpak-deploy-key.pub` (`IMP-002`)
