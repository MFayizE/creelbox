---
name: Creelbox
description: Free, open-source desktop downloader for YouTube + 2000 sites. One acid-lime brand (#a7ff00): deep green ink (#071b18) on a light canvas, and true black in the dark (ADR 0023).
colors:
  brand: "#a7ff00"
  brand-hover: "hsl(81 100% 42%)"
  bg-base: "#000000"
  surface-light: "#f8faf8"
  surface-card-dark: "#101110"
  surface-popover-dark: "#161717"
  surface-raised-dark: "#202120"
  ink-light: "#071b18"
  ink-dark: "#f2f4f3"
  selected-light: "#0e3d2e"
  subtle-fill-light: "#e7ffe9"
  text-subtle-light: "#567067"
  text-subtle-dark: "#a2a6a3"
  control-edge-light: "#6f887d"
  control-edge-dark: "#676d6a"
  status-done: "#047857"
  status-paused: "hsl(32, 95%, 30%)"
  status-error: "hsl(0, 74%, 42%)"
typography:
  display:
    fontFamily: "Inter Tight, Inter, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  mono:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "18px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "32px"
    typography: "{typography.title}"
  button-primary-hover:
    backgroundColor: "{colors.brand-hover}"
  button-ghost:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.lg}"
    height: "32px"
  panel-glass:
    backgroundColor: "{colors.surface-glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  input-url:
    backgroundColor: "{colors.surface-glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 16px"
  choice-surface-selected:
    backgroundColor: "{colors.border-glow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
---

# Design System: Creelbox

## 1. Overview

**Creative North Star: "One Lime Signal"**

Creelbox is a console where one acid-lime signal does all the talking. In the dark the window opens onto true black; everything the user touches, the URL field, the Quick Download row, the profile shelf, sits on a neutral card drawn with a hairline. The mood is calm and exact: colour arrives as *signal*, a primary action, a status, a picked option, not as wallpaper. This is the friendly front of "friendly front, expert core": a non-technical user pastes a link into a quiet, precise surface and feels like the machinery behind it is powerful and in control.

The system ships **two complete schemes**. Light is a true peer, not an afterthought: a pale green-white canvas, white cards, the kit's green ink. The same lime and the same status colours carry across both; only the neutrals change. A user toggling modes should feel the same product, lit differently, never two different apps.

The system is unapologetically branded. It rejects the flat gray SaaS dashboard, the cookie-cutter card grid, and above all the ad-choked sketchy-downloader look that Creelbox exists to replace. Where a generic tool would spread its accent everywhere, Creelbox commits to a single saturated colour and lets restraint come from *discipline*: lime is reserved for things that are live, primary, or picked. Used everywhere, it becomes slop; used as signal, it is the brand.

Navigation lives in a vertical rail down the left edge (URL / Explore / Downloads / Profiles / Settings), under a slim title bar. Beside it the work column carries a top bar naming the screen and, along its foot, a status strip reporting the queue. The rail belongs to the app rather than to any one screen, so it stays put inside the download wizard. The primary screen is a vertical flow, not a grid: URL input → split Quick Download/profile control → Interactive / Bulk rows → helper card with capability matrix. Guidance sits under the heading it belongs to, never as decoration competing with content.

**Key Characteristics:**
- Follows the system scheme; dark is true black, light is a pale green-white, and the lime stays.
- One lime brand signal; colour = state, not decoration.
- Flat neutral surfaces told apart by a step of grey and a hairline.
- Tight rounding (10-18px on panels) reads precise and built, not soft. Every step of the scale lands on a whole pixel, which a 16px base did not.
- Inter throughout; JetBrains Mono for live numbers and codes (progress, ETA, codec tags). Static sizes in choice chips stay Inter with `tabular-nums`.
- Friendly, human copy ("Pull it! ↓", "Fetch formats →"), never corporate.

## 2. Colors

One brand lime, in two schemes: ink on a pale green-white canvas, and white on
true black. The kit
(`brand/guidelines/colors.txt`) names six: Ink `#071B18`, Primary `#0A1F1B`,
Secondary `#0E3D2E`, Accent `#A7FF00`, Subtle `#E7FFE9`, Surface `#F8FAF8`.
The light neutrals carry the kit's green cast, so a hairline beside a brand fill
never reads as a second family.

**The dark scheme is Blackout.** The canvas is `#000000` (an OLED panel switches
those pixels off) and every surface on it is a neutral grey, so the lime is the
only colour in the room. A shadow cannot be seen on black: a surface is told
from what lies under it by a step of grey and a hairline, never by a shadow
alone. The ink on a lime fill stays the kit's green ink in both schemes.

What paints before the stylesheet loads repeats the canvas by hand: the desktop
window (`src/main/windowPresentation.ts`), both boot pages (`index.html`) and
Android's system splash and bars. `tests/unit/dark-canvas-copies.test.ts` holds
all of them to `--background`.

### Where the palette lives

Colour lives in exactly two places, and nowhere else:

1. **`src/renderer/src/styles.css`** — what every style shares and no style may
   override: the brand lime (`--primary`), the ink it carries, the status hues,
   the focus ring, `--radius`. Change the brand here and it changes everywhere.
2. **`src/renderer/src/styles/minimal.css`** — the surfaces, twice: once under
   `:root` (light) and once under `.dark`. This is the file to edit to restyle
   the app.

`tests/unit/style-contract.test.ts` fails if a token is set in one scheme and
not the other, or if a text/background pair drops under WCAG AA 4.5:1.

| Token | Light | Dark | Draws |
| --- | --- | --- | --- |
| `--background` | `#f8faf8` | `#000000` | The window behind everything |
| `--card` | `#ffffff` | `#101110` | Cards, sheets, the unpicked option |
| `--secondary` | `#f2f7f4` | `#202120` | A panel one step in from a card |
| `--popover` | `#ffffff` | `#161717` | Menus and popovers |
| `--surface-tile` | `#f3f8f5` | `#070707` | Fields and rows inside a card |
| `--primary` | `#a7ff00` | `#a7ff00` | The one fill: Quick Download, the picked size (in `styles.css`) |
| `--primary-foreground` | `hsl(171 59% 7%)` | same | Ink on that fill (in `styles.css`) |
| `--accent` | `#e7ffe9` | `rgb(167 255 0 / 0.13)` | The picked option's wash |
| `--selected-foreground` | `#0e3d2e` | `#a7ff00` | Text on that wash |
| `--active-card-fill` | lime→white gradient | dark lime→black gradient | The card in force on a shelf of cards |
| `--border` / `--border-strong` | `#dfeae3` / `#c6dbd0` | 12% / 20% `#f2f4f3` | Hairlines |
| `--line` | `#c8dcd0` | `#676d6a` | The edge of a field |
| `--muted-foreground` | `#4b665d` | `#b2b6b4` | Secondary text (AA on card and canvas) |
| `--text-subtle` | `#567067` | `#a2a6a3` | Labels and metadata |

Two deviations from the drawing are deliberate and tested: the subtle greys are
lifted until they clear AA (`#7a948b` measures 3.3:1), and lime is never text
on a light surface (1.24:1) — there the picked option speaks in Secondary.

### The scale

`src/renderer/src/styles.css` holds the sizes, in one `@theme` block: the
`--text-deck-*` type ramp (hero 1.75rem through micro 0.71875rem), the
`--radius-deck-*` ramp (card 20px, tile 14px, panel 13px, control 10px, chip
9px, inner 7px), and the `--shadow-*` set. A name added there must also be
registered in `extendTailwindMerge` in `src/renderer/src/lib/utils.ts`, or
`tests/unit/cn-design-tokens.test.ts` fails: tailwind-merge cannot dedupe a
class it does not know. The dev kit (`/dev` → UI kit) renders both ramps, so a
change to either is visible before it reaches a screen.

### Status (never alone)

- **Done** `--success`: a finished pull.
- **Paused** `--warning`: a held pull, an unsigned build.
- **Error** `--destructive`: a failed pull, a destructive action, invalid input.

### Named rules

**One voice.** Lime is the only saturated hue that is not status. It arrives as
a flat fill or a 12% wash, never a gradient sheen, and one thing on a screen
carries it at full strength.

**Two schemes, one product.** Dark and light share the brand and the status
colours; only the neutrals flip. Switching must feel like the same room lit
differently.

**Ink on lime, never lime on white.** The lime fill carries `#071c19`. On a
light surface the picked thing speaks in Secondary green instead.

**Status plus icon.** Done, paused and failed always ship an icon and a word.
Colour alone is not a message.

## 3. Typography

**Display / Body Font:** Inter (with `sans-serif` fallback). One family, weight-driven hierarchy.
**Mono Font:** JetBrains Mono (with `monospace`). Filesizes, byte counts, format codes, resolutions, percentages, durations.

**Character:** Inter was drawn for interface text: a tall x-height and open apertures that hold their shape at the 12-13px the dense rows use, where a geometric face blurs. It replaced Poppins, whose circular bowls read well at display sizes but lost definition small. JetBrains Mono handles anything tabular so numbers don't jitter as they tick. Do not reintroduce Poppins, Outfit or Geist; do not add a third UI family.

### Hierarchy
- **Display** (700, 1.5rem/24px, -0.02em): Screen-level titles ("Download input"). One per view.
- **Headline** (600, 1.125rem/18px, -0.01em): Card titles ("Quick Download"), dialog titles.
- **Title** (600, 0.9375rem/15px): Button labels, row titles, the active profile name.
- **Body** (400, 0.875rem/14px, 1.5): Descriptions, helper text, prose. Cap prose at 65-75ch.
- **Label** (600, 0.6875rem/11px, 0.08em, UPPERCASE): Section eyebrows ("ACTIVE PROFILE", "SAVE TO", stepper captions, table headers). Reserved for ≤4-word labels; never sentences. Always rendered through `SectionLabel` (or the `text-label` token), never restated by hand. It was 9px; that was unreadable in non-Latin scripts.
- **Caption** (0.6875rem/11px): Timestamps, counts, hints, small badges.
- **Mono** (400, 0.8125rem/13px): Numeric/technical values inline. `font-variant-numeric: tabular-nums` so progress counters don't shift width.

### Named Rules
**The Tabular-Numbers Rule.** Any number that updates live (progress %, downloaded bytes, ETA) renders in JetBrains Mono with `tabular-nums`. Proportional digits that reflow on every tick are forbidden.

**The Uppercase-Label-Only Rule.** All-caps is for the 11px section eyebrow and small badges only. No all-caps headings, no all-caps buttons, no all-caps body. ≤4 words or it isn't a label.

## 4. Elevation

Depth is **glass over an aurora-lit canvas, lit at the edges**. Not flat tonal layering, not soft drop-shadow lift. Two glass materials, both translucent so the bloom reads through, both edged with a luminous teal ring:

- **`glow-panel`** — the outermost / standalone surface (the Download input panel, the helper card, a manage card). Owns the backdrop blur (`--glass-blur`, 14px: frosted, so the aurora's shapes still read through; not opaque), a diagonal inner sheen, a gradient teal/cyan edge, a top highlight, and a soft outer bloom (`--panel-glow`).
- **`glow-tile`** — a tile that lives *inside* a glow-panel (the URL field and secondary action rows). Same lit edge + gradient, **no backdrop blur of its own** (the parent already blurred the canvas; re-blurring blurred content only muddies it). One blur layer per stack.
- **`quick-profile-cluster`** — the signature split Quick Download/profile control. The outer cluster owns the hot gradient edge and shared bloom; `quick-profile-action` is the saturated primary half, and `quick-profile-selector` is the raised active-profile half. This is the main screen's primary treatment.

Glow carries meaning at two intensities: the soft edge gradient says "this is a surface in the Aurora Console"; the bright bloom says "primary / live". Status glow (green/amber/red, very low alpha) tints a completed/paused/failed row.

### Shadow Vocabulary

- **Panel glow** (`--panel-glow`): the ambient bloom under every glow-panel/tile. Mode-aware.
- **Primary bloom** (`--quick-action-shadow` / `--quick-cluster-shadow`): only the Quick Download side and its containing split control. The lit-from-within hero.
- **Edge gradient** (`var(--glow-gradient)` / `var(--glow-gradient-hot)`): the luminous cyan-to-teal border on glass surfaces.
- **Focus ring** (`box-shadow: 0 0 0 3px var(--ring)/0.5`): keyboard focus on any control.
- **Primary glow** (`shadow-glow`, `0 4px 14px var(--brand-glow)`): under the one `glow` button per view.
- **Selection ring** (`shadow-selected`, `0 0 0 2px var(--brand-dim)`): reserved; selected options use the choice surface instead (see Components).
- **Progress glow** (`box-shadow: 0 0 8px var(--brand-glow)` on the indicator): the download bar reads as energy moving.

### Named Rules

**The Glass-Floats, Background-Recedes Rule.** Only floating/elevated surfaces are glass. The background, void in dark, field in light, is never glass and never blurred; it is the solid canvas the aurora lives in. Glass is frosted white (~60%) in light, translucent teal (~55%) in dark, both lit at the edge.

**The One-Blur Rule.** Exactly one element in any nested stack owns the backdrop blur (the `glow-panel`); tiles inside it use `glow-tile` or quick-profile classes (no blur). Never stack backdrop-blurs, blurring already-blurred glass turns it to mud and costs frames. Edge gradients and glow may nest freely; blur may not.

**The Nothing-Moves-Behind-Glass Rule.** Backdrop blur costs what it re-composites. Over an animated backdrop it was charged every frame, which measured 21 fps against 38 fps without it, and that is why Creelbox no longer paints one (ADR 0023). Blur is affordable now because the canvas behind it is still: keep it that way, and never animate what sits behind a blurred surface.

**The Bloom-Is-Rationed Rule.** The soft edge gradient is the default and may appear on every glass surface. The bright *outer bloom* is rationed: one primary split control per view, plus genuine live/focused states. If three things on a screen have a strong outer bloom, two are wrong, dial them back to the edge gradient.

## 5. Components

### Buttons

- **Shape:** 16px radius (`{rounded.lg}`), compact 32px height. Icon buttons are square at the same height.
- **Primary:** `variant="glow"`: Deep Teal fill with `shadow-glow` beneath. Exactly one per view (Continue, + Queue, Save profile). It always sits last in a button row. Hover deepens to Teal Deepen; disabled drops the glow. The Quick Download half of the split control is the home screen's own primary.
- **Hover / Focus:** All buttons transition `all` ~150-200ms. Focus-visible draws the 3px brand ring.
- **Secondary / Outline / Ghost:** `outline` (strong border) carries Back, Skip, and every other secondary action; ghost is text-only until hover; `link` with `size="inline"` sits inside running text. Never restate a button's size, colour, or shadow at the call site.
- **Destructive:** Low-alpha Error Red fill (`destructive/10`) with Error Red text, not a solid red block. Hover deepens the alpha.

### Inputs / Fields

- **Style:** Glass Surface fill, gradient edge, 16px radius. The URL field is the hero input: taller (~44px), generous horizontal padding, and a leading link/clipboard icon. It does **not** show a trailing add button at rest; when text exists, the trailing affordance is clear (`X`) only.
- **Focus:** Border shifts to brand, 3px brand ring glow. The field lights up when active, reinforcing One Voice.
- **Placeholder:** Ink Subtle, but must still clear 4.5:1; "Paste a URL…" sits in muted, not faint.
- **Error / Disabled:** Error draws the destructive border + low-alpha ring; disabled drops to 50% opacity, no pointer. Contrast limits for text (4.5:1) and control edges/states (3:1, WCAG 1.4.11) are merge-blocking (`OD-032` default `(a)`); see `tests/unit/style-contract.test.ts` and `tests/browser/accessibility-known-faults.json`.

### Cards / Panels

- **Card variants:** `variant="glass"` is the lit stage a view lives on (one per view, owns the blur; URL, Downloads, Profiles, Settings, and the wizard). Its glass is as see-through as contrast allows: muted text keeps 4.5:1 over the brightest aurora behind it, so the sky reads through as soft colour, never as detail. `variant="inset"` is a calm sub-panel inside a stage or dialog. `Panel` = inset card + title, description, and an end-aligned action; `PanelSection` = a labelled sub-group inside a Panel. Panels never nest.
- **Corner Style:** Large, 20-28px (`{rounded.xl}`-`{rounded.2xl}`) on hero panels and the split Quick Download/profile cluster; 13-16px on list rows.
- **Background:** Glass Surface over void; raised glass for the active-profile card so it reads as the live selection.
- **Border:** Hairline at rest. Glow Border when the panel is the primary/active surface (Quick Download tile, selected profile).
- **Shadow Strategy:** Primary glow only on the split Quick Download/profile control; everything else relies on the glass edge and panel glow. See Elevation.
- **Internal Padding:** 20px on hero panels, 12-16px on rows. No nested cards.

### Navigation

- **Style:** Vertical icon rail down the left edge (URL / Explore / Downloads / Profiles / Settings), under a slim custom title bar (window controls + min/max). Each destination is icon-only with its name in a hover hint; the active one takes a filled shape and a marker on its inline end, and carries `aria-current="page"`. The rail is the only top-level nav; there is no top tab bar and no control footer. Theme cycles from a button at the foot of the rail; everything else that used to sit in the footer is in Settings.
- **Title bar:** Draggable region, frameless-window controls, app icon + name lockup at the leading edge.

### Quick Download / Profile Control (signature)

- **Style:** A single split control with a hot gradient edge. The left half is the primary Quick Download action with the strongest bloom, a lit download icon tile, and a forward chevron. The right half is the active profile selector, raised but quieter, with the profile icon, `ACTIVE PROFILE` label, profile name, summary, and a circular chevron.
- **Behavior:** Disabled state reduces opacity and saturation when no URL is ready. Preparing state swaps the download icon for a spinner and keeps the profile context visible. The profile half opens a popover for switching, editing, creating, or managing profiles.

### Choice Surfaces (signature)

- **One look for "selectable", one for "selected", everywhere.** The `choice-surface` utility: a dark glass fill with a soft lit edge at rest; selected adds the teal tint and the full glow-gradient edge. Selection is driven by the control's own state (a checked radio or checkbox inside, a pressed toggle, or `data-selected`), never by per-screen classes. Selected text uses `text-selected-foreground` (icy teal in dark, deep teal in light), never `text-primary`: Deep Teal measures about 5.3:1 on the light sky but only 3.3:1 on the dark one, so a teal label made the chosen option read as the muted one wherever it fell short. The teal lives in the fill, edge, and control; the label gets brighter, not dimmer.
- **Format chips:** the Format screen's Video and Audio lists, as grids of `RadioGroupChip`s held by one `RadioGroup`, so arrow keys move across both. Video is one row per resolution tier ("2160p 4K", rounded from the probe's size) by one column per dynamic range (HDR formats, then SDR); Audio is one column per codec, best bitrate first, with a language picker and its count when a video has several tracks, and DRC twins folded into one "Even out loudness" switch. Columns are as wide as their widest chip and pack to the start; from `lg` the two lists sit side by side at their own width, and below it a grid of two or more columns stacks each chip's size under its label. A chip says only what sets it apart (codec, an odd frame rate, 5.1, E-AC-3); its hover hint and spoken name carry every fact. The chosen chip is a flat teal tint and edge, the profile's pick a small teal dot explained once on the "Pre-selected from" line. Sizes in chips are Inter with `tabular-nums`: static values that line up by column, not live numbers. The audio quality meter takes the chip's ink, never status colours.
- **CheckRow:** the checkbox sibling for multi-select grids (SponsorBlock categories, subtitle languages).
- **OptionCard:** a `ToggleGroupItem` card, vertical (icon over title over description: download type, playlist tiers) or horizontal (icon, title, end meta: save location).
- **Profile cards** use the same surface with `data-selected`.

### Settings Rows

- `SettingRow`: label (+ description or a `HelpTip`) on the start side, control on the end side. `SettingSwitch` is the boolean form. Every settings surface (Settings tab, profile editor, Output step) uses these rows; booleans are always a Switch, never an Off/On segmented control.

### Notices

- `Alert` with a status variant (`info`, `success`, `warning`, `destructive`), icon as the first child (the variant colours it), `AlertAction` for dismiss. `size="sm"` for compact inline notices. Validation messages are `FieldError`, never coloured text.

### Speech Bubble and Icon Tile

- `SpeechBubble` is how the app speaks to the user: popover surface, strong border, a tail on any side (RTL-aware).
- `IconTile` carries one icon before a title: `lit` (the gradient Aurora tile, home entry points) or `soft` (primary tint, headers and cards).

### Tip / Helper card (signature)

- A friendly, low-stakes glass card with a short contextual title/body, three checkmarked helper bullets, and a capability matrix. The matrix names YouTube and 2000+ sites, using recognizable site logos and tooltip badges for details. Warm, human, never a modal. It teaches without blocking.

### Queue (signature)

- A virtualized table inside the Downloads glass stage: thumbnail, title, a status `Badge` (secondary / info / warning / success / destructive, always with an icon and a label), progress, format, artifacts. Status never reads by colour alone.

### Wizard

- The wizard sits on the same glass stage as the tabs: stepper at the top of the stage, the step's content, and a sticky footer that is the stage's bottom bar (it pins to the window bottom while a long step scrolls). Footer order is Back, secondary actions, then the one `glow` primary last.

## 6. Do's and Don'ts

### Do:
- **Do** keep Deep Teal as the One Voice: one primary glow per calm screen, color for state only.
- **Do** make glass float above the solid void; backdrop-blur the panels, never the background.
- **Do** tie every glow to a state (primary / focused / live / status). If it doesn't mean something, delete it.
- **Do** render live numbers in JetBrains Mono with `tabular-nums`.
- **Do** pair every status color with an icon and text (color blindness + every supported locale incl. RTL).
- **Do** ship both schemes as peers: true black and a pale green-white, same lime signal, same status colors, only the neutrals change.
- **Do** use big rounding (16-28px) on hero panels for the friendly, approachable read.
- **Do** honor `prefers-reduced-motion`: glows stay (they're static state), but slide/float/shimmer/pulse animations collapse to instant or crossfade.
- **Do** keep copy human and plain ("Pull it! ↓", "Fetch formats →"), verb + object on every button.
- **Do** name every option for both audiences (the Two-Audience Rule). Creelbox is feature rich but intuitive, so each choice carries three layers: a **name** of two or three plain words saying what the user gets ("Smart TV", "Small file"); a **tag** chip with the technical facts for power users (`MP4 · H.264 · ≤1080p`); and a **tooltip or description** with the reason and the catch ("Plays on TVs, phones and editors. YouTube only offers H.264 up to 1080p."). Keep names laconic: specs go in the tag, explanations in the tooltip, never both crammed into the name.

### Don't:
- **Don't** let it look like a **sketchy downloader site**: no ad-shaped blocks, no fake-button bait, no upsell chrome. The clean glass surface is the proof of trust.
- **Don't** ship the **generic gray SaaS dashboard** or the identical icon+heading+text card grid. Creelbox commits to one saturated identity.
- **Don't** expose **raw yt-dlp flag soup**; depth (formats, SponsorBlock, subtitle modes) lives behind the friendly wizard, never in the newcomer's face.
- **Don't** make it a **bloated legacy media suite**: no modal stacks, no clutter. Exhaust inline/progressive before reaching for a modal.
- **Don't** blur the background canvas or stack backdrop-blurs (One-Blur Rule). Blurring blurred glass turns it to mud and costs frames.
- **Don't** give three+ surfaces a strong *outer bloom*; the bright bloom belongs to the primary split control. Everything else gets the soft edge gradient (Bloom-Is-Rationed).
- **Don't** make the light field warm: no cream / sand / beige / parchment near-white. The light sky is cool-teal, the dark sky's inverse, never a warm-neutral default.
- **Don't** treat light mode as a second-class recolor; both skies are designed peers.
- **Don't** use side-stripe borders (`border-left`/`right` > 1px as a colored accent), gradient text (`background-clip: text`), or all-caps body copy.
- **Don't** reintroduce Outfit or Geist, or add a third UI font family.
- **Don't** use em dashes in UI copy; use commas, colons, periods, or parentheses.

## 7. Implementation Contract

- **Primitives** live in `src/renderer/src/components/ui/` (shadcn base-nova, customised there and only there). **Composites** live in `components/shared/`: `SectionLabel`, `SettingRow`, `SettingSwitch`, `HelpTip`, `Hint`, `Panel`, `PanelSection`, `CheckRow`, `OptionCard`, `IconTile`, `SpeechBubble`, `MascotBubble`.
- Screens compose these; they do not restate sizes, colours, radii, or shadows. `tests/unit/ui-consistency-ratchet.test.ts` counts one-off values per file and only lets the count go down.
- Review any primitive or composite change in the UI Kit (`bun run dev:mock`, then `/?kit`), in both skies and in RTL.
- **Tokens and variants, never arbitrary values.** Express a need as a primitive variant or token (`variant="glow"`, `Badge size="sm"`, `text-caption`, `text-subtle-foreground`, `bg-primary/12`, `shadow-glow`, `text-success`), not `shadow-[…]`, `text-[9px]`, `border-[1.5px]` or raw Tailwind palette colours. The ratchet counts those, plus raw `<button>`/`<input>`/`<select>`/`<textarea>`/`<label>`, outside `components/ui/` and `dev/` against `tests/unit/ui-consistency-baseline.json`. After a cleanup lower the baseline with `UPDATE_UI_RATCHET=1 bunx vp test run --project node tests/unit/ui-consistency-ratchet.test.ts`; never raise it.
- **One hint, one bubble.** Every hover/focus hint goes through the `Hint` composite (the app tooltip), never the native `title` attribute: `title` draws a second, unstyled bubble beside the tooltip, or a lone one that matches nothing else. An icon-only control carries `aria-label` and the same name in its `Hint`. A button whose hint explains why it is disabled takes `focusableWhenDisabled`, because the browser sends no hover to a disabled button. The full text of a truncated label uses `<Hint reveal>`, which waits before opening so sweeping across a list flashes nothing. A hint inside a menu is `aria-description`, not a tooltip. `tests/unit/no-native-title.test.ts` fails the build on a native `title` hint.
- **Segmented controls own their own layout.** `toggleVariants` already provides pressed-state brand styling, `min-w-0`, `wrap-anywhere` and `min-h-*` sizing, so a `ToggleGroupItem` never needs `whitespace-*`, `shrink-*`, `min-w-*`, a fixed `h-*`, or any `aria-pressed:` / `data-[state=on]:` colour at the call site. Pass `shape="chip"` when a short token (bitrate, extension, file format) must stay on one line, and give that group `flex-wrap`: `ToggleGroup` is a non-wrapping flex row and unshrinkable chips would overflow it.
- **Breakpoints are Tailwind v4's defaults** (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536), never overridden. The Electron window's minimum is 720×760 and its default 1024×860 (`WINDOW_*` in `src/shared/constants.ts`), so `<640px` is browser-mock and test coverage only.
- **`wrap-anywhere`, not `break-words`.** `overflow-wrap: break-word` does not shrink a flex/grid item's intrinsic min-content width, so a single long word still overflows its track.
- **Size for translations.** Localized labels run 1.5–2x longer than English (`el`, `fr` and `my` are the worst measured), so English-only review will not surface an overflow. `tests/unit/toggle-styling-invariants.test.ts` fails the build if pressed-state styling reappears outside `components/ui/`; `tests/browser/toggle-overflow.spec.ts` sweeps every toggle group on the real screens at the minimum window size and at 150% zoom.

## 8. One look, two schemes

Creelbox has one look, in **light and dark**. The user picks the scheme; there
is nothing else to pick.

*Status: implemented ([ADR 0023](docs/adr/0023-creelbox-has-one-look.md),
superseding [ADR 0009](docs/adr/0009-styles-are-token-layers-over-a-minimal-base.md)).
`src/renderer/src/styles/minimal.css` holds the values, and the rules below are
enforced by `tests/unit/style-contract.test.ts`.*

### Three token tiers

1. **Identity: fixed.** Brand hue (`--primary`, `--brand`, `--brand-hover`, `--brand-dim`), status hues (`--success`, `--warning`, `--destructive`, `--info`), fonts and type scale, spacing, radii, border widths and motion durations. Changing one is a brand decision.
2. **The contract: what the stylesheet defines, for light and dark.**
   - *Ink and surface* (shadcn names): `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`, `--border`, `--border-strong`, `--input`, `--ring`, `--text-subtle`, `--selected-foreground`.
   - *Surfaces*: `--surface-stage` (the one stage per view), `--surface-tile` (fields and rows inside a stage), `--surface-raised` (popovers, the active-profile half), `--surface-bar` (sticky bars, a gradient image), `--surface-filter` (the stage's backdrop filter; `none` for no blur).
   - *Edges*: `--line` (field and control rings), `--edge-soft` (resting edge paint), `--edge` (stage and tile edge), `--edge-hot` (primary control edge), `--edge-selected` (selected-option edge). All are gradient images; a flat edge repeats one colour.
   - *Light*: `--tint-start` and `--tint-end` (the two hues a surface catches), `--sheen` (highlight), `--glow` (bloom hue), `--shade` (shadow hue). Setting all four to `transparent` erases every sheen, tint and bloom derived from them.
   - *Fills*: `--primary-fill` (paint of the primary action) and `--selected-fill` (paint of a selected option or tab), `--hover-brightness` (the brightness an action row takes on hover; below `1` darkens, above lifts).
3. **Component tokens: derived, never authored.** `--quick-*`, `--wizard-*`, `--tabs-*`, `--field-*`, `--queue-*`, `--glass-*`, `--brand-glow`, `--panel-glow` and other per-component tokens are computed from the contract once, in `styles.css`, with `color-mix` over contract colours. The stylesheet never sets one.

### Named Rules

**The One-Contract Rule.** The stylesheet defines every contract token, in both schemes, and nothing else: only custom-property declarations, under `:root` and `.dark`. No component selectors, no keyframes, no pseudo-elements. When a component needs a value the contract lacks, add a contract token and give both schemes a value; never reach past the contract into a component. That shape is what lets the gate read the sheet with postcss and resolve `var()` chains.

**The Same-Layout Rule.** No contract token sets a size, spacing, radius, border width or font (`--radius` is identity, set in `styles.css`). Screenshot, overflow and translation-width tests therefore run once per scheme, not once per look.

**The Every-Pair-Passes Rule.** Both schemes meet WCAG AA (body 4.5:1, large 3:1) and the One Voice Rule. The gate reads the stylesheets from disk rather than a registry, so it holds whatever the sheet is called and however many there are.

### Adding a second look, later

Creelbox shipped two looks once and retired the second; ADR 0023 says why. If one is wanted again, it returns as a token layer and nothing more:

1. Add its stylesheet with the full contract for light and dark, under `:root[data-style="<id>"]` and `:root[data-style="<id>"].dark`. The contrast gate picks it up from disk with no edit to the test.
2. Give the renderer a way to set `data-style`, and persist the choice.
3. Add the label string to `en.json`; the release sync translates it (ADR 0017).
4. Review it in the UI Kit (`/?kit`) in both schemes and RTL.

What must not come back with it is a look that needs hardware to draw. A style the machine cannot paint needs a capability check in the main process, a channel to carry the verdict, a fallback path and a notice explaining itself — the subsystem ADR 0023 removed.

### Enforcement

- **Contract completeness:** the stylesheet declares exactly the contract tokens for each scheme; a missing or extra property fails.
- **Sheet isolation:** a style stylesheet holds only custom-property declarations, one rule per scheme.
- **Contrast:** every sheet × scheme pair meets the ratios above.
- The UI consistency ratchet (§7) still applies unchanged to every component.
