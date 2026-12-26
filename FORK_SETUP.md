# Creelbox — release readiness

Creelbox is a GPL-3.0-or-later application, built from a GPLv3 codebase by
Antonio Orionus at `6df64a06` (2026-11-07) and taken its own way since. The
attribution that licence requires lives in [LICENSE](LICENSE) and
[THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt); the naming rules are in
[TRADEMARKS.md](TRADEMARKS.md).

This file tracks what is still between the code and a first release.

## Already done

- Named, iconed and addressed as its own app: `productName` Creelbox,
  `appId` com.creelbox.app, `creelbox://` link scheme, icon set built from the
  brand kit's lime master
- Updater and publish target `MFayizE/creelbox`
- Telemetry off and unconfigured: heartbeat collector unset,
  `analyticsEnabled` false, feedback endpoint unset and its entry points hidden
  behind `FEEDBACK_CONFIGURED`
- Every screen rebuilt on its own design sheets, and the README, trademark note
  and third-party notices written for this project
- `yt-dlp-bridge` and `ytdlp-errors` marked private so neither can be published
- Publish workflows for npm, winget, flatpak and runtime binaries removed

## Still to do

| # | Item | Notes |
|---|------|-------|
| ~~1b~~ | ~~Real icon~~ | **Done.** Built from the official kit's lime master: `build/icon.{png,ico,icns}`, `build/icon-tray.png`, `src/renderer/public/favicon.ico`, `src/renderer/src/assets/App-icon-HQ.png`. Lime rather than the dark master because a dark plate vanishes into a dark taskbar; see `brand/README.md` |
| ~~2~~ | ~~Regenerate banners~~ | **Done.** `build/banners/` holds 50 banners and the hero image is back in `readme-src/template.md`, so every README leads with one again. The banner script used to demand screenshots for all fifty locales, which meant no locale got a banner, English included; it now falls back to the English screenshots for a locale that has none, as the README build already did |
| ~~3~~ | ~~Regenerate screenshots~~ | **Done.** `bun run screenshots:readme --locales en` wrote 16 WebP files to `build/screenshots/en/` for the READMEs and 5 English PNGs to `build/` for the AppStream metainfo, which takes no WebP. The other 49 locales fall back to the English images |
| 4 | yt-dlp pins | FFmpeg now comes from this project's own `creelbox-runtime-binaries`, mirrored byte for byte from the upstream bucket, which stays in `mirrors`. yt-dlp still resolves by provider, which is the upstream arrangement and not a per-repo dependency |
| 5 | Runtime manifest key | `RuntimeBinaryTrust.ts` bundles the upstream public key. `bun run runtime-manifest:local` makes your own for dev |
| 6 | `release.yml` publish targets | `flatpak.yml` is PR/weekly validation-only; release Flatpak builds run via `build-flatpak`, `upload-flatpak`, and `publish-flatpak-repo` inside `release.yml`. Publishing requires the Flatpak GPG key, Scoop bucket token, and Homebrew tap token (WinGet is not used; `OD-010` default `(a)`). |
| ~~7~~ | ~~Translated READMEs~~ | **Done.** All 16 image references resolve across `README.md` and `docs/readme/*`. Two that no harness can take -- the composed global-hotkey figure and a macOS Gatekeeper dialog from a signed build this project does not produce -- were removed rather than faked |
| 8 | Trademark search | npm, GitHub and DNS are clear for "Creelbox"; USPTO/EUIPO not checked |
| ~~9~~ | ~~Website~~ | **Done.** `WEBSITE_URL` points to [`https://mfayize.github.io/creelbox/`](https://mfayize.github.io/creelbox/) built from the private `MFayizE/creelbox-web` repo and published to this repo's `gh-pages` branch |
| 10 | Feedback | No destination. Either add your own Tally form ids in `src/renderer/src/components/system/feedbackForms.ts` and set `FEEDBACK_CONFIGURED` true, or point the button at this repo's GitHub issues. The nudge's timing and Tally tests are in history at `ce01463a~1` |
| 11 | Deferred dependency majors | Dependabot raised, and this project closed, PRs for `@testing-library/jest-dom` 7→8, `jsdom` 30→31, `entities` 8→9 and `gettext-parser` 9→10. A closed Dependabot PR is not recreated, so bump these by hand once the ordered upgrade lands |
| 12 | TypeScript 7 | Deferred, and not for the reason the plan assumed. TypeScript 7 restructured its package: the root export resolves to `lib/version.cjs`, and the compiler API moved under `typescript/unstable/*`, labelled unstable in the export path itself. 27 typechecks fail across the three files that import it — `tests/unit/no-native-title.test.ts`, `tests/unit/renderer-bootstrap.test.ts` and `tests/scripts/dev-env-preinstall.test.ts`. Closed as #5, so Dependabot will not raise it again. Picking it up means rewriting three AST walkers against `typescript/unstable/ast`, or moving them to `oxc-parser`, already in the tree via oxlint |

## Toolchain

Pinned: Node 24.21.0, Bun 1.4.2 (`mise.toml`, `.node-version`).
`bunx`, never `npx` — root `overrides` make npx fail with `EOVERRIDE`.
