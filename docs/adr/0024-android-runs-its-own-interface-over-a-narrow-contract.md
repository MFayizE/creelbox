# Android runs its own interface over a narrow contract

Status: accepted, 2026-12-25 (`IMP-040`, `OD-022` default (a)).

The Android app (`apps/android`) does not reuse the desktop browser mock (`src/renderer/src/browserMock.ts`) or `createIntakeMock` (`src/renderer/src/dev/intakeMock.ts`) in production. Instead, it exposes **`AndroidAppApi`** (`apps/android/src/bridge/androidAppApi.ts`), a narrow `Pick` of `AppApi` containing only the operations genuinely implemented by Capacitor native plugins (`CreelboxEngine`, `CreelboxExplore`) and local Android helpers.

## Decisions

- **No browser mock in production Android.** `installAndroidBridge()` builds the bridge from native code and `defaultAppSettings('Downloads/Creelbox')` only. If `CreelboxEngine` is missing on a device, bootstrap fails loudly with an explicit error instead of returning invented versions or mock data.
- **Persistence stays in the page for now (`OD-022` default (a)).** Queue and settings currently stay in `localStorage` with documented limits; moving them to native app files is tracked separately in `IMP-071` (`M-093`).
- **Cross-language contract fixtures.** Shared JSON examples under `apps/android/tests/fixtures/contract/` are parsed by TypeScript, Python, and Kotlin unit tests so removing or renaming a required field breaks all three suites.
- **Typed fail-loud test stand-in.** `apps/android/tests/fakeEngine.ts` provides `createFakeEngine()`, which throws for any unconfigured plugin method instead of silently succeeding.

## Consequences

- Built Android bundles contain neither `mock-diagnostic-sha256` nor `/mock/yt-dlp`.
- `apps/android/src` is forbidden from importing `browserMock.ts` or `src/renderer/src/dev/*`.
- Desktop-only IPC methods are excluded from `AndroidAppApi` at the type level.
