# TRACK 3 — GitHub Owner Actions & Remaining Hybrid Cards

**Branch:** `phase4/audit-hardening` (base `main` untouched at `39e722d1e8b90df5bbd4fa13de36af9da72e7390`)  
**GitHub account:** `MFayizE` (`repo`, `workflow`, `read:org`, `gist` scopes)  
**Security note:** Zero private keys, signing keystores, or PATs were read, printed, generated, or handled.

---

## Owner Actions (`OA-*`) Status Table

| ID | Status | Details / Next Step for Maintainer |
| --- | --- | --- |
| `OA-01` | **Done via `gh`** | Enabled immutable releases on `MFayizE/creelbox` (`{"enabled":true,"enforced_by_owner":false}`). Verified `v1.0.0` was published `2026-12-15T06:37:46Z`. |
| `OA-02` | **Done via `gh`** | Confirmed `v1.0.0` is the only release (**0 orphaned drafts**). Ruleset `29865976` enforces `deletion` and `non_fast_forward` on `main`. |
| `OA-03` | **Manual owner step required** | `MFayizE/creelbox-flatpak` does not exist yet. Create the repo, enable GitHub Pages, and configure `creelbox-web` not to overwrite `gh-pages/flatpak/`: see `IMP-002` section below for exact commands. |
| `OA-04` | **Manual owner step required** | `MFayizE/creelbox-runtime-binaries` has only `ffmpeg-2026.10.19` and `ffmpeg-2026.10.19.2` (no `9.0.3` yet). Build/publish FFmpeg `9.0.3` with source, recipe, and licence files, then pass `ffmpeg-remux-matrix.yml` (`VB-108`) before updating `FfmpegPackagePins.ts`. |
| `OA-05` | **Manual owner step required** | Neither `ffmpeg-2026.10.19` (`darwin-arm64`, `darwin-x64`) nor `ffmpeg-2026.10.19.2` (`linux-arm64`, `linux-x64`, `win32-x64`) contains source, build recipe, or licence files yet (`M-326`). Upload them to both releases. |
| `OA-06` | **Repo-side done; Mac check manual** | Applied `OD-001` default `(a)` (`enableCookieEncryption: false`) in `IMP-006`. Manual macOS upgrade test (`VB-021`) still required. |
| `OA-07` | **Done via `gh`** | Appended `## Licence & Source` footer (links to `LICENSE`, `THIRD_PARTY_NOTICES.txt`, `tree/v1.0.0`, and Arroxy/Antonio Orionus `6df64a06` attribution) to the public `v1.0.0` GitHub Release before enabling immutable releases. |
| `OA-08` | **Done (defaults applied)** | `OD-004` `(a)`, `OD-007` `(a)` (applied in `IMP-006`), and `OD-008` `(b)` documented. |
| `OA-09` | **Done via `gh`** | Added **`Android gate`** (`integration_id: 15368`) to repository ruleset `29865977` on `main`, preserving all 6 existing required checks (`check`, `FFmpeg remux gate`, `E2E fixtures gate`, `Cold start gate`, `Windows installer gate`, `Dev smoke gate`). |
| `OA-10` | **Manual owner step required** | Create fine-grained expiring PATs for `scoop-bucket` (`SCOOP_REPO_TOKEN`) and `homebrew-creelbox` (`HOMEBREW_REPO_TOKEN`), add them inside the `release-signing` environment, and revoke legacy `WINGET_TOKEN` in **Settings → Secrets and variables → Actions**. |
| `OA-11` | **Shell done via `gh`; secrets manual** | Created empty `release-signing` environment with `MFayizE` (`id: 48901978`) as required reviewer and `v*` tag deployment policy (`id: 72670405`). Owner must move `FLATPAK_GPG_PRIVATE_KEY`, Android keystore signing secrets, `SCOOP_REPO_TOKEN`, and `HOMEBREW_REPO_TOKEN` into `release-signing` in the GitHub UI (`https://github.com/MFayizE/creelbox/settings/environments`). |
| `OA-12` | **Manual owner step required** | Generate offline ed25519 key pair for the runtime binary index, store private key offline with backup, and publish the first signed index (`OD-012` default `(a)`). |
| `OA-16` / `OA-17` | **Manual device / OS checks** | Android device matrix (`VB-048`–`VB-094`) and desktop OS checks (`VB-013`–`VB-031`, including macOS `VB-021`). |
| `OA-22` | **Manual owner step required** | Order trademark search for "Creelbox" (`OD-047` default `(a)`). |

---

## Remaining Hybrid Cards Summary

### `IMP-006` (`M-035`, `M-194`) — **Repo-side complete & committed**
- Report: `docs/engineering-audit/implementation-reports/IMP-006.md`.
- `electronFuses.enableCookieEncryption: false` (`OD-001` default `(a)`).
- Honest cookie and startup warmup text in `readme-src/locales/en.mjs` (`OD-007` default `(a)`).

### `IMP-002` (`M-001`) — **Awaiting `OA-03` repository creation**
`MFayizE/creelbox-flatpak` does not exist yet, so `release.yml` was **not** pointed at a non-existent repository. To complete `OA-03` when ready:
```bash
gh repo create MFayizE/creelbox-flatpak --public --description "Flatpak repository for Creelbox"
# Enable GitHub Pages on gh-pages in https://github.com/MFayizE/creelbox-flatpak/settings/pages
# Then update release.yml publish-flatpak-repo, .flatpakref, and scripts/install.sh to the new host.
```

### `IMP-004` (`M-167`) & `IMP-020` `M-326` — **Awaiting `OA-04` / `OA-05` assets**
Read-only audit of `MFayizE/creelbox-runtime-binaries`:
- `ffmpeg-2026.10.19.2` (Latest, `2026-12-11T07:29:51Z`): `arroxy-ffmpeg-linux-arm64.tar.br`, `arroxy-ffmpeg-linux-x64.tar.br`, `arroxy-ffmpeg-win32-x64.tar.br`
- `ffmpeg-2026.10.19` (`2026-12-11T07:29:36Z`): `arroxy-ffmpeg-darwin-arm64.tar.br`, `arroxy-ffmpeg-darwin-x64.tar.br`
- **No FFmpeg `9.0.3` assets and no source/recipe/licence files are published yet.** `FfmpegPackagePins.ts` was left untouched.
