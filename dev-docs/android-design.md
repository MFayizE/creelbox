# Creelbox for Android — design plan

Companion to [android-plan.md](android-plan.md), which covers functionality. This
document covers what the app *looks and feels like* on a phone: layout, theme parity,
touch affordances, accessibility, empty/error states, and the interaction model Android
imposes.

Derived from [`prototypes/android-prototype.html`](prototypes/android-prototype.html)
(audited and refined against Android Material 3 ergonomics, WCAG 2.2 AA, and Creelbox's
desktop `DESIGN.md`) and measured against the repository at the commit this file lands on.

---

## 1. The constraint everything follows from

**The app has never rendered below 720 px.**

```
src/shared/constants.ts:96  export const WINDOW_MIN_WIDTH = 720
src/shared/constants.ts:97  export const WINDOW_MIN_HEIGHT = 760
```

A small Android phone viewport is `360×640` to `430×932` CSS px (and `640×360` in
landscape). Every desktop layout was built against a floor nearly twice that width.
Tailwind breakpoint usage is concentrated — `QuickProfileControl.tsx` alone holds 64 of
the `md:`/`lg:`/`xl:` hits — and there are only 9 `@container` queries in the whole
renderer.

**This is not a responsiveness pass. It is a mobile-first second layout for every
screen.** Design for `360×640` phones first, adapt cleanly to phone landscape
(`max-height: 480px`), and expand gracefully to tablets (`≥ 720 px` with an `84 dp`
left navigation rail and a `720 px` maximum reading measure so cards and paragraphs never
stretch edge-to-edge).

### Capacitor-only shell vs Ionic UI

Creelbox uses **Capacitor 9.2 + the existing React 19 / Tailwind v4 / shadcn (`base-nova`)
renderer** rather than adopting `@ionic/react` UI components:

- Shipping Creelbox's own `styles.css` and primitives preserves 100% visual and token
  parity with desktop without fighting Ionic's Shadow DOM Material/iOS theme overrides.
- Native mobile conventions (status/navigation bar colors, `WindowInsetsCompat`
  safe-area/IME forwarding, hardware back stack, haptic feedback, swipe-down bottom
  sheets, network status) come directly from Capacitor plugins (`@capacitor/app`,
  `@capacitor/status-bar`, `@capacitor/keyboard`, `@capacitor/haptics`,
  `@capacitor/network`) plus small Kotlin bridges — never from copying stock Material
  Design chrome everywhere.

---

## 2. Theme parity & token contract

Non-negotiable: identical brand identity to desktop.

`src/renderer/src/styles.css` holds Creelbox's single token contract across light and
dark schemes (`tests/unit/style-contract.test.ts` enforces WCAG AA 4.5:1 body / 3:1
large text in both schemes). **The stylesheet ships byte-identical.** No fork, no mobile
color override file, and no raw hex colors in components.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--background` | `#f8faf8` | `#071b18` | App canvas & system bars |
| `--card` | `#ffffff` | `#0b221e` | Cards, sheets, surfaces |
| `--secondary` | `#f2f7f4` | `#0f2c26` | Inset panels, tonal buttons |
| `--primary` | `hsl(81 100% 50%)` | `hsl(81 100% 50%)` | Primary CTA fill (`#a6ff00`) |
| `--primary-foreground` | `hsl(171 59% 7%)` | same | Ink on lime (`#071b18`) |
| `--muted-foreground` | `#4b665d` | `#9ab7ad` | Secondary copy (AA ≥ 4.5:1) |
| `--text-subtle` | `#5f7970` | `#6e8c82` | Captions & metadata (AA ≥ 4.5:1) |
| `--destructive` | `hsl(0, 72%, 51%)` | `hsl(351, 95%, 71%)` | Errors & destructive actions |
| `--success` | `hsl(155, 80%, 24%)` | `#34d399` | Completed & verified states |
| `--warning` | `hsl(32, 95%, 36%)` | `#fbbf24` | Held, metered, or action-needed states |

**Theme preference (`System / Light / Dark`):** Default to `System` (matching desktop
`DEFAULTS.uiTheme = 'system'`) with explicit `Light` and `Dark` overrides in
`Settings → Media & Appearance` as a 3-way segmented control, plus quick toggle access.

### Safe-area, edge-to-edge & IME CSS contract

Android 15 (`targetSdk 35+`) enforces edge-to-edge rendering, and stock Android WebViews
frequently report `0px` for `env(safe-area-inset-*)` or omit IME height changes when the
soft keyboard opens. Kotlin forwards `WindowInsetsCompat` (`systemBars` + `displayCutout`
+ `ime`) into five root CSS custom properties with standard fallbacks:

```css
:root {
  --inset-top: env(safe-area-inset-top, 0px);
  --inset-bottom: env(safe-area-inset-bottom, 0px);
  --inset-left: env(safe-area-inset-left, 0px);
  --inset-right: env(safe-area-inset-right, 0px);
  --inset-ime: 0px;
}
```

- Fixed headers pad top by `var(--inset-top)`; bottom navigation and sheet footers pad
  bottom by `var(--inset-bottom)`.
- Status bar and gesture navigation bar colors are set natively via `@capacitor/status-bar`
  (and Kotlin `WindowInsetsControllerCompat`) from `--background` so system chrome matches
  seamlessly in both themes.
- **IME open behavior (`--inset-ime > 0`):** Hide the bottom navigation bar while the soft
  keyboard is open, lift focused inputs and Explore's bottom omnibar above
  `var(--inset-ime)`, and never unmount/re-render an active `<input>` on `input` events
  (which dismisses the Android keyboard after one keystroke).

---

## 3. The interaction model Android imposes

Desktop assumptions measured in the renderer, each needing a touch & TalkBack answer:

| Assumption | Files | Answer on touch |
| --- | --- | --- |
| Tooltips (`Hint`) | **39** import sites (`40` files total) | No hover on touch and no native `title` attributes (`no-native-title.test.ts`). Surface concise visible labels, helper text, or long-press sheets; every icon-only button carries an explicit `aria-label`. |
| Keyboard triggers (`onKeyDown` / shortcuts / hotkeys) | 51 | Keep for hardware keyboards & D-pad/Switch Access; never the only route. |
| Context menus | 10 | Long-press + visible overflow button (`48×48dp`); resolve Explore `WebView` conflicts via `WebView.HitTestResult`. |
| `group-hover` reveals | 5 | Always visible, or placed inside the row's tap-to-open detail sheet. |
| `dnd-kit` drag | 5 | Queue reorder fights fling-to-scroll in `useVirtualizer`: use an explicit reorder mode or Move Up/Down actions (WCAG 2.2 §2.5.7 single-pointer alternative). Multi-select enters via long-press / Select mode. |
| Virtualiser | 4 | Keep — essential on phones. Memoise row components and re-tune `overscan` for fling. |

### Back is a first-class control

**Back is the most-used gesture in Android** (wired via `@capacitor/app` `backButton` and
`apps/android/src/bridge/androidBackButton.ts`). Exact order:
1. Open dialog, alertdialog, or bottom sheet (dispatches `Escape`)
2. Open Settings overlay / sub-page
3. Active Explore tab web history (`canGoBack`)
4. Non-root tab (returns to the `Pull` tab)
5. Minimize app (`CapApp.minimizeApp()`)
Android 14+ predictive back). It dismisses whatever is on top, in exact order:

```
confirm dialog → notification shade → bottom sheet → settings sub-page → settings root
  → expanded notices → queue search → non-root tab → finish activity
```

Every overlay added from here must join that chain. A sheet or dialog that Back cannot
dismiss is a blocker bug.

### Bottom sheets, haptics & micro-interactions

- **Drag-to-dismiss sheets:** Bottom sheets support drag-down on the handle/header with
  velocity-based dismissal (`velocity > 0.35 px/ms` or drag `> 96 px`), in addition to
  scrim tap, `48×48dp` Close button, and Back gesture.
- **Tactile press feedback (`< 100 ms`):** Every pressable button, row, chip, and switch
  provides immediate `:active` feedback (subtle opacity/surface tint or `scale(0.98)`
  without layout shifts) paired with light `@capacitor/haptics` (`ImpactStyle.Light` on
  toggles/pins, `NotificationType.Success` on queued/finished, `Warning` on destructive
  confirm).
- **Reduced motion (`prefers-reduced-motion: reduce`):** Collapse sheet/screen slides and
  splash zoom to fast `120 ms` opacity crossfades (or instant state swaps) with zero
  transform travel. Stop endless animations (`animation-iteration-count: 1 !important`) and
  render indeterminate progress bars and shimmers as calm static bars.

---

## 4. Screen-by-screen

Ordered by implementation difficulty against existing desktop components:

| Screen | Desktop form | Phone form (`360 px+`) | Tablet (`≥ 720 px`) | Difficulty |
| --- | --- | --- | --- | --- |
| **Downloads** | 10-col table, drag-reorder | Promote `QueueCards.tsx` (max 3 lines/row), live search without unmounting input, filter chips, tap row → Detail sheet | Left `84 dp` rail + centered `720 px` max-width list (or 2-pane inspector) | **Low** |
| **Pull (URL)** | Single-column deck + 2-step wizard | Calm composer (`inputmode="url"`, inline validation), active profile strip, 5 pinned chips, 2-step **Interactive Download** sheet (`Format → Review`, pre-selected from profile) | Centered `720 px` column beside rail | Low–medium |
| **Profiles** | Two-pane studio | Pinned-order chips + spacious profile cards + full-screen/sheet editor with inline name validation | 2-column profile grid capped at `840 px` | Medium |
| **Settings** | Wide forms | Hierarchical list → detail stack, in-settings search (`20+` items), `System/Light/Dark` 3-way theme, temp cache readout & clear | List → detail with `720 px` reading measure | Medium |
| **Explore** | Tab strip + omnibar + native view | Locked viewport, compact banner, bottom thumb omnibar + `48×48dp` actions + Tab Switcher sheet; omnibar lifts cleanly above IME | Left rail + wide browser pane | Medium–high |

### Navigation & naming

Four-tab bottom bar on phones (**Pull · Explore · Downloads · Profiles**), morphing to an
`84 dp` left Navigation Rail on tablets (`≥ 720 px`, driven by viewport width media query,
never stuck on narrow phones). On compact phone landscape (`max-height: 480px`), top bar
and bottom nav tighten cleanly (`44–48 dp` height) so vertical reading space is preserved.

**Naming must be settled before strings land:** Desktop calls the first tab `url` and the
queue `Downloads`. Mobile uses **Pull** and **Downloads** — settle any new mobile keys in
`en.json` before layout work lands (ADR 0017).

---

## 5. Notices, empty states, errors & destructive safety

### One notice slot, never a stack

Multiple mobile conditions genuinely co-occur (offline, low disk space, metered mobile
data, background time limit, post-kill recovery). Stacking banners pushes the queue off
screen.

**The rule: one notice slot.** Highest priority renders expanded; the rest collapse into a
`48 dp`-tall `"N more notices"` button that expands in place and closes on Back.

Priority order:

1. `lowStorage` — insufficient free space for the 2× safe `filesDir → SAF` copy (blocking)
2. `offline` — no internet connection; queued items pause and resume automatically when back online
3. `fgsTimeout` — Android background 6h time limit reached; tap Resume to reset budget
4. `metered5G` — paused on metered mobile data; tap to resume on mobile data
5. `processRecovered` — restored cleanly after Android closed the app (informational)

### Plain human copy (never leak internals)

User-facing surfaces speak Creelbox's calm human language — never raw Kotlin/Android
identifiers (`Service.onTimeout`, `Room`, `ACTION_OPEN_DOCUMENT_TREE`, `403`, `Chaquopy`,
`dataSync`, `.part`, `NEEDS-CHOICE`). Keep exact technical diagnostics inside **Downloads
→ Detail → Logs** and **Settings → Diagnostics & Logs**.

### Empty states, destructive confirmation & Undo

- **Four-part empty states:** Every empty view (zero search results, empty filter bucket,
  empty queue) shows an icon, a concise positive heading, a one-line explanation, and a
  primary recovery button (`"Clear search"`, `"Show all downloads"`, or `"Paste a link"`).
  Never render a blank screen.
- **Destructive actions:** Irreversible actions (`Clear Explore browsing data`, `Cancel
  active download`) require a single confirmation dialog with **Cancel on the left** and
  the **red action verb on the right** (never `"OK"`/`"Yes"`). Reversible removals
  (`Remove finished item`, `Clear finished`, `Unpin profile`) execute immediately with a
  **5-second Undo snackbar**.
- **Clear finished:** Offered in Downloads while a saved row exists. It takes saved rows off
  the list, never a failed, cancelled, paused or waiting one, and deletes no file. After a
  restart the list still has every unfinished row, and the newest finished ones as long as
  there are no more than 150 rows.
- **Onboarding:** Always include a visible `"Skip for now"` / `"Use default folder"` path
  and a clear pre-permission card explaining Android 13+ **Download notifications** before
  triggering `POST_NOTIFICATIONS`.

---

## 6. Touch affordances, typography & semantics

- **Touch targets (`48×48dp` Android minimum):** Every interactive control — icon buttons,
  chips, `"Manage"` links, steppers (`−`/`+`), switches, overflow menus, notice expanders,
  and bottom-nav items — must have a minimum `48×48dp` hit area with at least `8dp` gap
  between adjacent targets. Smaller visual glyphs expand their hit box transparently via
  padding or pseudo-elements, never via `box-sizing: content-box` border hacks.
- **Status plus icon (WCAG 1.4.1 & `DESIGN.md`):** Every status badge (`Downloading`,
  `Saving…`, `Choose format`, `Checking…`, `Queued`, `Paused`, `Done`, `Failed`,
  `Cancelled`) pairs a `14 px` SVG icon with plain text. Never use color alone, and **never
  use emoji** (`⚡`, `📶`, `🔔`) as structural UI icons.
- **Typography floor:** Body copy `15–16 sp` (`line-height: 1.45–1.55`), supporting labels
  and badges **`≥ 12 sp`** (never `10–11 px` on user-facing copy). All live counters
  (progress %, speed, timers, steppers) use `font-variant-numeric: tabular-nums`. Respect
  Android font scaling up to `200%` without clipping or horizontal overflow.
- **Semantic accessibility:** Use real `<button>`, `<input>`, `<label>`, `role="switch"`
  with `aria-checked`, `aria-live="polite"` on toasts/status announcements, and `aria-label`
  on every icon-only button.
- **Chip rows & scrollbars:** Horizontally scrolling chip rows always carry a trailing
  fade mask (removed at scroll end) and right scroll padding. Hide visual scrollbars across
  every scroll container (`.screen-body`, `.exp-scroll`, `.sheet-body`, `#set-body`).

---

## 7. Performance of the surface

Runtime and bridge performance live in [android-plan.md](android-plan.md) §7. What
belongs here is what the *stylesheet* costs on a low-end Android WebView:

| Property | Occurrences in desktop CSS | Android rule |
| --- | --- | --- |
| `animate-*` | 41 | Animate `transform` and `opacity` only (`150–300 ms`); collapse under `prefers-reduced-motion`. |
| `transition-all` | 9 | Replace with explicit compositor properties (`transform`, `opacity`, `background-color`). |
| `blur()` / `filter:` | 22 (incl. `styles.css`) | Measure and strip from scrolling/overlay surfaces on low-end WebViews. |
| `backdrop-blur` | 3 | **Forbidden on Android overlays** (sheets, scrims, notification shade): use solid high-alpha scrims (`rgba(4, 15, 12, 0.72)`) for locked 60 fps. |
| `shadow-{lg,xl,2xl}` | 6 | Static overlays only; never on scrolling list cards (use tonal surface elevation + 1px hairline). |

Profile on a **real low-end device** (`adb shell dumpsys webviewupdate`), reusing
`tests/browser/queue-virtual-rows.spec.ts` as the device-side frame-budget model.

---

## 8. Order of work

Design work runs in parallel with the engine phases in [android-plan.md](android-plan.md)
against `browserMock.ts`, so it does not block on Kotlin.

| Phase | Work | Ends with |
| --- | --- | --- |
| **D0** | Settle naming (`pull`, `downloads`) and mobile i18n keys. | Strings stable before layouts consume them. |
| **D1** | Root shell: `WindowInsetsCompat` CSS tokens (`--inset-*`, `--inset-ime`), native system bar colors, 4-tab bottom bar / `≥ 720 px` tablet rail, Back chain, reduced motion. | Native-feeling edge-to-edge frame across phones & tablets. |
| **D2** | Downloads at `360 px` — promote `QueueCards`, status+icon badges, non-unmounting live search, 4-part empty states, Undo snackbar. | Highest-traffic screen proven at `360×640`. |
| **D3** | One notice slot (incl. offline & low-storage), chip scroll fade, `48×48dp` targets, semantic switches & ARIA labels. | Cross-cutting mobile ergonomics enforced once. |
| **D4** | Pull (`inputmode="url"`, inline validation), 2-step Interactive sheet (`Format → Review`), and Profiles editor. | Intake and recipes complete on touch. |
| **D5** | The 39 `Hint` import sites (40 files) — touch route + `aria-label` for every tooltip. | Zero hover-only info or unlabeled icons. |
| **D6** | Settings list → detail (search, `System/Light/Dark`, cache clear, destructive confirm) & Explore bottom omnibar / tab switcher. | Every screen usable at `360×640`, landscape, and tablet. |
| **D7** | Real low-end device-matrix pass (§7) + TalkBack + 200% font scale pass. | Measured, accessible, and 60 fps. |

**D2 is the proof point**, and it runs early against `browserMock.ts` with zero Kotlin written.

---

## 9. What this plan does not cover

- Engine, queue mechanics, storage, foreground services, or APK releases — see
  [android-plan.md](android-plan.md).
- Custom multi-window foldable hinge-posture splits (standard tablet rail + `720 px`
  content measure cover unfolded screens cleanly for v1).
- Desktop Electron layouts, which remain unchanged.

## Collections & Link Classification (`IMP-029` / `M-015`)

- `apps/android/src/ui/playlistUtils.ts` delegates YouTube link classification to `@shared/urlIntent.js` (`classifyUrlIntent`, `isMixedUrlIntent`), so YouTube channels, playlists, searches, and music browse containers open the list flow identically to desktop.
- `apps/android/src/bridge/installAndroidBridge.ts` refuses bare collection URLs in `queue.cmd.add` (`job.kind !== 'unresolved' && isCollectionUrl(url)`), and `creelbox_engine.py` sets `playlistend: 200` on downloads as a second line of defense.
