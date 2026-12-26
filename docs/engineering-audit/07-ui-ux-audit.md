# 07: UI/UX, Design System and Accessibility Audit

| | |
|---|---|
| **Task** | AUD-007 |
| **Project** | Creelbox (fork of Arroxy): desktop app and Android app |
| **Commit** | `39e722d1`, branch `main` |
| **Method** | All screens of both apps, the shared components, the style sheets and the design documents were read. Contrast was calculated with `culori` from the colour values in the style files. Scripts counted patterns in the source code. Some components were drawn in a simulated page (jsdom) to read names, roles and focus; the scripts for this lay outside the repository and are deleted. Neither app was started, and nothing was seen on a screen |
| **Standards used** | WCAG 2.1 level AA (`PRODUCT.md`: "Target WCAG 2.1 AA in both light and dark themes"), ADR 0023, `DESIGN.md`, `dev-docs/android-design.md` |
| **Input** | Reports `00` to `06` of this audit |

**How to read the evidence labels**

| Label | Meaning in this report |
|---|---|
| `VERIFIED (measured)` | Calculated from the real colour values, counted by a script, or read from the real component in a simulated page |
| `VERIFIED` | Follows directly from the code that was read |
| `LIKELY` | The code supports it, but the effect must be seen on a screen or a device |
| `POSSIBLE` | A suspicion that needs a test |
| `NOT VERIFIED` | Not checked, with the reason given |

A simulated page has no layout, no colours and no screen reader. It can show where the focus is and which name a button has, but not how something looks or sounds.

---

## 1. Executive UI/UX & Accessibility Summary & Severity Breakdown (`P0`–`P3`)

### 1.1 Verdict

**The base is better than in most apps of this size: one set of colours, shared components, tests against raw controls, logical left and right, a complete rule for reduced motion on the desktop. The gaps are in three places: the light theme, the way without a mouse, and the protection against lost work.** No finding stops everybody from using the app.

**Five patterns explain most findings:**

- **Lime was made for dark surfaces.** On white it reaches 1.24:1, where 4.5:1 is needed for text and 3:1 for marks. In the light theme of the desktop, links, active icons, switches, chosen chips and focus marks nearly vanish (UIUX-001, UIUX-019, UIUX-020, UIUX-022). Android solved it for text, but not for focus marks (UIUX-023). The contrast test did not notice, because it covers ten pairs of text colours and none of these.
- **When something changes, the focus is lost and nothing is said.** Each step of the wizard drops the focus (UIUX-002). Side panels and all Android sheets open without taking it (UIUX-024, UIUX-004). Results of a link check are silent on both platforms (UIUX-013, UIUX-014).
- **What is chosen is shown only by colour or shape.** On Android, 23 choice buttons do not tell a screen reader what is set (UIUX-003).
- **Work is lost with one click.** "Clear completed" also deletes failed downloads (UIUX-006). Escape discards a changed profile (UIUX-007). The bin deletes a profile at once (UIUX-008), and the link back to the start deletes a loaded playlist (UIUX-009).
- **Android's Explore is unfinished.** It shows no loading, no errors and no way to reload (UIUX-015), and too little of the address to recognise the site (UIUX-016).

**Good news for the repair:** most of it is small. The tokens for readable colours exist already in both apps. One change in the sheet component repairs all Android sheets, and one in the wizard frame repairs all steps.

### 1.2 Severity

| Severity | Desktop | Android | Total |
|---|---|---|---|
| `P0` Critical | 0 | 0 | 0 |
| `P1` High | 1 | 0 | 1 |
| `P2` Medium | 23 | 13 | 36 |
| `P3` Low | 15 | 9 | 24 |
| **Total** | **39** | **22** | **61** |

How severity was set: `P0` makes the app unusable for everybody. `P1` blocks a main task for a group of users, or in normal use. `P2` clearly hinders a normal task, or clearly fails a WCAG criterion of level A or AA on a main screen. `P3` is small, rare, on a side screen, or a near miss. UIUX-001 is the only `P1`: links that lead on, for example to sign-in help and settings, cannot be read by many users in one of the two themes. UIUX-010 and UIUX-028 may become `P1` after a check on a device.

### 1.3 Suggested order of work

| Step | Findings | Why together |
|---|---|---|
| 1. Colours of the light theme | UIUX-001, UIUX-019, UIUX-020, UIUX-018, UIUX-021, UIUX-022, UIUX-048, UIUX-023, UIUX-017, UIUX-049 | A few tokens and one longer contrast test. Section 3 has the pairs |
| 2. No more lost work | UIUX-006, UIUX-007, UIUX-008, UIUX-009, UIUX-040 | One rule for all: Undo where possible, a question where not |
| 3. Focus and spoken results, desktop | UIUX-002, UIUX-013, UIUX-024, UIUX-025, UIUX-047 | One place in the wizard frame; headings are the target of the focus |
| 4. Android sheets | UIUX-004, UIUX-010, UIUX-028, UIUX-003, UIUX-014 | Nearly all in `BottomSheet`, one chip component and a few style rules |
| 5. Android Explore and start screen | UIUX-015, UIUX-016, UIUX-033, UIUX-030, UIUX-032 | Same two screens |
| 6. Single controls, desktop | UIUX-011, UIUX-012, UIUX-036, UIUX-034, UIUX-035, UIUX-037, UIUX-029 | Independent and small |
| 7. Windows and sizes | UIUX-005, UIUX-026, UIUX-027 | Need a look at the running app first (section 9) |
| 8. The rest | All other `P3` | Small and independent |

### 1.4 Index of all findings

| ID | Severity | Evidence | Platform | WCAG 2.1 or standard | Finding |
|---|---|---|---|---|---|
| UIUX-001 | `P1` | `VERIFIED (measured)` | Desktop | 1.4.3, 1.4.11 | In the light theme, links and "active" icons are lime on white and cannot be read |
| UIUX-002 | `P2` | `VERIFIED (measured)` | Desktop | 2.4.3, 4.1.3 | Each step of the wizard, and many list actions, throw away the keyboard focus |
| UIUX-003 | `P2` | `VERIFIED` | Android | 4.1.2, 1.3.1 | TalkBack does not say which filter, format, profile or tab is chosen |
| UIUX-004 | `P2` | `VERIFIED (measured)` | Android | 2.4.3, 1.3.1 | Sheets and dialogs do not take the focus, and the page behind them stays reachable |
| UIUX-005 | `P2` | `LIKELY` | Desktop | 2.4.7 | Explore: below about 960 px the list of found videos opens behind the web page |
| UIUX-006 | `P2` | `VERIFIED` | Desktop | Usability | "Clear completed" also deletes failed and cancelled downloads, and "Cancel all" runs without a question |
| UIUX-007 | `P2` | `VERIFIED (measured)` | Desktop | Usability | One press of Escape throws away all changes in the profile editor |
| UIUX-008 | `P2` | `VERIFIED (measured)` | Desktop | 2.4.6 | Deleting or resetting a profile happens at once, and the button does not say which profile |
| UIUX-009 | `P2` | `VERIFIED (measured)` | Desktop | Usability | The "back" link of the wizard deletes the loaded playlist, while the navigation bar keeps it |
| UIUX-010 | `P2` | `LIKELY` | Android | `android-design.md` | System buttons and the keyboard can cover the end of sheets, Settings and Explore's bar |
| UIUX-011 | `P2` | `VERIFIED (measured)` | Desktop | 2.1.1, 4.1.2 | In the playlist list, each second checkbox does nothing with the space bar |
| UIUX-012 | `P2` | `VERIFIED (measured)` | Desktop | 1.3.1, 3.3.2, 4.1.2, 3.3.1 | Several fields have no name, and their errors are not linked to them |
| UIUX-013 | `P2` | `VERIFIED (measured)` | Desktop | 4.1.3 | The result of a link check is not announced |
| UIUX-014 | `P2` | `VERIFIED (measured)` | Android | 4.1.3, 4.1.2 | Progress, loading and results are not announced |
| UIUX-015 | `P2` | `VERIFIED` | Android | 4.1.3, 3.3.1 | Explore shows neither loading nor errors, and has no reload button |
| UIUX-016 | `P2` | `VERIFIED (measured)` | Android | `android-design.md` | Explore's address field shows a few letters and stops following the input after "Go" |
| UIUX-017 | `P2` | `VERIFIED (measured)` | Android | 1.4.3 | In the dark theme the red confirmation button has text with too little contrast |
| UIUX-018 | `P2` | `VERIFIED (measured)` | Desktop | 1.4.3 | Error and warning labels do not reach the required contrast in the light theme |
| UIUX-019 | `P2` | `VERIFIED (measured)` | Desktop | 1.4.11, 1.4.1 | In the light theme a switch that is on is a lime shape with an invisible knob |
| UIUX-020 | `P2` | `VERIFIED (measured)` | Desktop | 1.4.11, 1.4.1 | In the light theme the chosen quality looks almost the same as the others |
| UIUX-021 | `P2` | `VERIFIED (measured)` | Desktop | 1.4.11 | Empty checkboxes, "off" switches and input fields are hardly visible against their background |
| UIUX-022 | `P2` | `VERIFIED (measured)` | Desktop | 1.4.11, 2.4.7 | Four fields and the column handles lose their focus mark in the light theme |
| UIUX-023 | `P2` | `VERIFIED (measured)` | Android | 1.4.11, 2.4.7 | In the light theme, focus marks and switches are drawn in lime on white |
| UIUX-024 | `P2` | `VERIFIED` | Desktop | 2.4.3, 4.1.2 | Two side panels cover the screen but do not behave as dialogs for keyboard and screen reader |
| UIUX-025 | `P2` | `VERIFIED` | Desktop | 2.4.3, 2.4.7 | The start and repair screen leaves the hidden app behind it in the Tab order |
| UIUX-026 | `P2` | `VERIFIED` | Desktop | 1.4.4 | "Interface size" does not change dialogs, menus, hints and messages, and the layout does not react to it |
| UIUX-027 | `P2` | `LIKELY` | Desktop | 1.4.10, 1.4.4 | Large dialogs can be higher than the window, and then their buttons cannot be reached |
| UIUX-028 | `P2` | `LIKELY` | Android | 1.4.4 | With the largest text size, labels collide and a question can lose its buttons |
| UIUX-029 | `P2` | `VERIFIED` | Desktop | 1.4.1, 3.3.1 | Buttons are grey without saying why, also "Save" in the profile editor |
| UIUX-030 | `P2` | `VERIFIED (measured)` | Android | 4.1.3 | "Quick Pull" looks idle while a playlist is being read |
| UIUX-031 | `P2` | `VERIFIED (measured)` | Android | 1.3.1, 1.4.4 | Why a download waits is not read aloud, not in its details, and cut with larger text |
| UIUX-032 | `P2` | `VERIFIED` | Android | 2.2.1 | Error messages disappear after 2.6 seconds |
| UIUX-033 | `P2` | `VERIFIED (measured)` | Android | `android-design.md` | The main button of Explore is about 29 dp high instead of 48 |
| UIUX-034 | `P2` | `VERIFIED` | Desktop | 4.1.2, 1.3.1 | The card view of Downloads has a list role that hides its buttons from screen readers |
| UIUX-035 | `P2` | `VERIFIED` | Desktop | 1.3.1, 4.1.2 | The Downloads table does not tell a screen reader how it is sorted |
| UIUX-036 | `P2` | `VERIFIED (measured)` | Desktop | 2.1.1, 4.1.2, 3.1.2 | Pinned profiles cannot be reordered with the keyboard, although the card says how |
| UIUX-037 | `P2` | `VERIFIED` | Desktop | 4.1.2 | One button in Downloads has no name, and two show only an icon without a hint |
| UIUX-038 | `P3` | `VERIFIED (measured)` | Android | Usability | Closing the search in Downloads leaves the list filtered |
| UIUX-039 | `P3` | `VERIFIED (measured)` | Android | `android-design.md` | In the playlist sheet, "All" ignores the filter, and a filter without result shows nothing |
| UIUX-040 | `P3` | `VERIFIED (measured)` | Android | `android-design.md` | Three gaps in questions and Undo |
| UIUX-041 | `P3` | `VERIFIED` | Desktop | 4.1.3 | Settings shows "Saved ✓" also when saving failed |
| UIUX-042 | `P3` | `VERIFIED (measured)` | Desktop | 2.1.1, 4.1.2 | "Cancel" in the shortcut recorder does nothing when it is clicked |
| UIUX-043 | `P3` | `VERIFIED (measured)` | Desktop | 3.3.1 | An own waiting time that is not allowed stays on screen but is not saved |
| UIUX-044 | `P3` | `VERIFIED` | Desktop | 4.1.3 | The reason of a failed update is cut off after one line |
| UIUX-045 | `P3` | `VERIFIED` | Desktop | 1.4.4 | Long texts are cut without a way to read the rest |
| UIUX-046 | `P3` | `VERIFIED (measured)` | Desktop | 3.2.4 | The review step has three main buttons with three names for the same action |
| UIUX-047 | `P3` | `VERIFIED (measured)` | Desktop | 1.3.1, 2.4.6 | Headings do not say on which step or screen the user is |
| UIUX-048 | `P3` | `VERIFIED (measured)` | Desktop | 1.4.3 | The small grey text is just below the contrast limit on most surfaces other than a card |
| UIUX-049 | `P3` | `VERIFIED (measured)` | Android | 1.4.3 | Placeholders and small labels are slightly below the contrast limit |
| UIUX-050 | `P3` | `LIKELY` | Android | 2.3.3 | With "remove animations" the endless animations run faster instead of stopping |
| UIUX-051 | `P3` | `VERIFIED` | Desktop | 4.1.2, 2.4.6 | Explore: page tabs and list boxes have the look of standard controls but not their behaviour |
| UIUX-052 | `P3` | `VERIFIED` | Desktop | 1.4.13 | Hints close when the pointer moves onto them |
| UIUX-053 | `P3` | `LIKELY` | Desktop | Usability | Users of the light theme may see one dark frame at the start |
| UIUX-054 | `P3` | `VERIFIED` | Desktop | `PRODUCT.md` | A few details stay on the left side in right-to-left languages |
| UIUX-055 | `P3` | `LIKELY` | Android | Usability | On tablets and sideways, messages in Explore are hidden behind the web page |
| UIUX-056 | `P3` | `LIKELY` | Android | `android-design.md` | System bars and browser-drawn parts follow the phone's theme, not the app's |
| UIUX-057 | `P3` | `VERIFIED` | Desktop | `DESIGN.md` | Half of `DESIGN.md` still describes the look that was removed |
| UIUX-058 | `P3` | `VERIFIED (measured)` | Android | `android-design.md` | Android has its own colours, and some names mean something else than on the desktop |
| UIUX-059 | `P3` | `VERIFIED (measured)` | Desktop | 4.1.3 | Leftovers in the desktop styles, and small breaks of the design rules, collected |
| UIUX-060 | `P3` | `VERIFIED` | Desktop | 4.1.2, 1.3.1 | Small points in the wizard and the profiles, collected |
| UIUX-061 | `P3` | `VERIFIED` | Android | 1.3.1 | Small breaks of the Android design rules, collected |

---

## 2. Prior-Audit UI/UX Cross-Reference (`ARCH` / `PERF` / `MOD` / `FUNC` / `PLAT`)

These findings of the earlier audits touch the interface. They stay where they are. This report only says how they relate to it, and does not count them again.

| ID | Title | What it means for UI and accessibility | Related here |
|---|---|---|---|
| SEC-010 | Two "clear" actions on Android leave the data behind | What "clear" really deletes | UIUX-040 covers the missing question |
| ARCH-007 | The Android bridge reports failures and fallbacks as plain success | Wrong messages of success | Section 6 |
| ARCH-008 | One drawing error blanks the whole window | Any screen can end without an error state | Section 6, column "Error" |
| ARCH-009 | A late link check pulls the user back into the wizard | Focus and page change without a user action | Section 7 |
| ARCH-011 | The interface discards refused commands, and one Retry button does nothing | Missing feedback | UIUX-041 is a further case |
| ARCH-014 | `AndroidApp.tsx` is one 1,346-line component (R-13) | Explains why Android dialogs and sheets differ | UIUX-004 |
| PERF-003 | The link field reads and cleans every pasted link again on each key press | Slow typing | none |
| PERF-026 | Android: each progress report draws every row of the Downloads list again | Buttons react late during downloads | none |
| PERF-031 | Android: small costs at start and in memory, collected | Start time | none |
| MOD-015 | Unused Tailwind and template build steps on Android | Android has its own stylesheet, which is why the two platforms drift apart | UIUX-058 |
| MOD-021 | Three mechanisms handle system bars and the keyboard | Layout with an open keyboard | UIUX-010 covers rules that are missing in any case |
| FUNC-018 | "Sign in in Explore" does not open the site when Explore shows its start page | Dead end in the sign-in flow | Section 7 |
| FUNC-019 | Signed-in downloads can wait about ten minutes without a reason on screen | Missing status | Section 6, Downloads |
| FUNC-020 | Pinned profiles are lost at every restart | Order and choice of pins | UIUX-036 covers the keyboard |
| FUNC-021 | The file name field in Settings swallows spaces and cannot be cleared | Broken text input | none |
| FUNC-024 | "Custom" gentle downloads show waiting times that are not used | Same form | UIUX-043 covers values that are too large |
| FUNC-025 | "Use" on a hidden profile silently activates another one | Wrong feedback | none |
| FUNC-026 | "Best quality" for MP3, M4A and Opus profiles is saved as 192 kbps | Label and value differ | none |
| FUNC-031 | Android: Back leaves the app instead of going one step back | Navigation, 3.2 | UIUX-004 covers the focus in the same sheets |
| FUNC-036 | Android: playlists with more than 200 videos are cut without a word | Missing notice | Section 6 |
| FUNC-042 | "Cancel all" leaves a scheduled automatic retry behind, which starts at the next launch | Same button | UIUX-006 covers the missing question |
| FUNC-049 | "Embed chapters" does nothing for audio-only profiles, and editing the built-in one turns chapters off | Control without effect | none |
| FUNC-050 | Two small faults on the Settings screen: the minus button and the search | Same screen | UIUX-026, UIUX-041 |
| FUNC-052 | Profile list: wrong pin display, and the "keep one profile" rule can be bypassed | State display | none |
| FUNC-055 | Android: "Best (AV1/VP9)" delivers H.264 up to 1080p | Label and result differ | none |
| FUNC-057 | Android: "Resume" on a waiting row does nothing | Dead button | none |
| FUNC-058 | Android: shared links are not queued as promised, and an unanswered one is replaced by the next | Lost sheet | none |
| FUNC-061 | Android: further small defects | Theme "System" and others | none |
| PLAT-002 | Android: text that the keyboard sends as a whole, or in non-Latin letters, does not reach the app | Input in Explore | none |
| PLAT-005 | The smallest allowed window is taller than the screen of many laptops | Window height | UIUX-027 |
| PLAT-006 | On computers set to Arabic, Persian, Hebrew or Urdu, the Explore page covers the navigation bar | Right-to-left layout | UIUX-005 is a different cover fault |
| PLAT-025 | Windows and Linux: Ctrl+W closes the whole app and Ctrl+R reloads it | Keyboard | none |
| PLAT-026 | The macOS menu bar is half English in every other language | Language | none |
| PLAT-030 | Small desktop differences, collected | Right-to-left details | UIUX-054 covers further places |
| PLAT-035 | Android: changing the font size restarts the page, and an old shared link comes back | Large text on Android | UIUX-028 covers the layout |
| PLAT-036 | Android: Explore lacks full-screen video, file selection and app links, and goes on playing in the background | Missing functions of Explore on Android | UIUX-015 covers loading, errors and reload |
| PLAT-037 | Small Android differences, collected | Android details | none |

---

## 3. Computed Design-System & WCAG Contrast Audit (Desktop & Android, Light & Dark)

### 3.1 How it was calculated

- The colour values were read from `src/renderer/src/styles.css` and `apps/android/src/ui/androidPrototype.css`. `hsl()` and `rgb()` values were changed to hex, and half-transparent colours were mixed with the surface below them.
- Limits: **4.5:1** for text (WCAG 1.4.3), **3:1** for large text, edges of controls, states and focus marks (1.4.11). Buttons that are off and pure decoration have no limit.
- Ratios were calculated from the exact values. The hex codes in the tables are rounded to whole steps, so a new calculation from them can differ by less than 0.1. No result changes between pass and fail. Desktop ratios are rounded to two decimals, Android ratios are cut after two decimals.
- **Bold with "FAIL"** means below the limit. A failing pair without a finding has a note that says why it is harmless.
- Android placeholders without an own colour use the usual grey of the browser (`#757575`). These two rows are `LIKELY`.

| | Pairs | Light: below the limit | Dark: below the limit |
|---|---|---|---|
| Desktop, text | 45 | 22 | 4 |
| Desktop, controls and states | 33 | 27 | 11 |
| Android, text | 56 | 8 | 7 |
| Android, controls and states | 34 | 21 | 10 |

The pairs were chosen to find problems, so the number of failures says nothing about the share of the screen that is hard to read. Normal text is very readable everywhere: more than 15:1 on both platforms and in both themes.

### 3.2 Desktop

#### Text (limit 4.5:1)

| Pair | Limit | Light: colour on surface | Light ratio | Dark: colour on surface | Dark ratio | Finding or note |
|---|---|---|---|---|---|---|
| Body text on canvas | 4.5 | `#071b18` on `#f8faf8` | 16.98 pass | `#f2faf6` on `#071b18` | 16.77 pass |  |
| Body text on card | 4.5 | `#071b18` on `#ffffff` | 17.81 pass | `#f2faf6` on `#0b221e` | 15.67 pass |  |
| Muted text on canvas | 4.5 | `#4b665d` on `#f8faf8` | 5.96 pass | `#9ab7ad` on `#071b18` | 8.27 pass |  |
| Muted text on card | 4.5 | `#4b665d` on `#ffffff` | 6.25 pass | `#9ab7ad` on `#0b221e` | 7.72 pass |  |
| Muted text on secondary | 4.5 | `#4b665d` on `#f2f7f4` | 5.77 pass | `#9ab7ad` on `#0f2c26` | 6.92 pass |  |
| Muted text on chrome (title bar, status strip) | 4.5 | `#4b665d` on `#eff5f1` | 5.65 pass | `#9ab7ad` on `#051411` | 8.74 pass |  |
| Muted text on accent | 4.5 | `#4b665d` on `#e7ffe9` | 5.92 pass | `#9ab7ad` on `#1e3d1a` | 5.64 pass |  |
| Subtle text on canvas | 4.5 | `#5f7970` on `#f8faf8` | **4.49 FAIL** | `#6e8c82` on `#071b18` | 4.86 pass | UIUX-048 |
| Subtle text on card | 4.5 | `#5f7970` on `#ffffff` | 4.71 pass | `#6e8c82` on `#0b221e` | 4.54 pass |  |
| Subtle text on secondary | 4.5 | `#5f7970` on `#f2f7f4` | **4.35 FAIL** | `#6e8c82` on `#0f2c26` | **4.07 FAIL** | UIUX-048 |
| Subtle text on tile | 4.5 | `#5f7970` on `#f3f8f5` | **4.38 FAIL** | `#6e8c82` on `#061714` | 5.03 pass | UIUX-048 |
| Subtle text on chrome | 4.5 | `#5f7970` on `#eff5f1` | **4.26 FAIL** | `#6e8c82` on `#051411` | 5.14 pass | UIUX-048 |
| Subtle text on accent (selected card/row) | 4.5 | `#5f7970` on `#e7ffe9` | **4.46 FAIL** | `#6e8c82` on `#1e3d1a` | **3.32 FAIL** | UIUX-048 |
| Placeholder on field | 4.5 | `#5f7970` on `#ffffff` | 4.71 pass | `#6e8c82` on `#061714` | 5.03 pass |  |
| Selected text on accent | 4.5 | `#0e3d2e` on `#e7ffe9` | 11.51 pass | `#a7ff00` on `#1e3d1a` | 9.81 pass |  |
| Selected text on card | 4.5 | `#0e3d2e` on `#ffffff` | 12.16 pass | `#a7ff00` on `#0b221e` | 13.43 pass |  |
| Selected text on canvas | 4.5 | `#0e3d2e` on `#f8faf8` | 11.60 pass | `#a7ff00` on `#071b18` | 14.37 pass |  |
| Primary button label | 4.5 | `#071c19` on `#a6ff00` | 14.17 pass | `#071c19` on `#a6ff00` | 14.17 pass |  |
| Primary button label, hover | 4.5 | `#071c19` on `#8bd600` | 9.83 pass | `#071c19` on `#8bd600` | 9.83 pass |  |
| Lime text (link button, link badge, text-primary) on card | 4.5 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.40 pass | UIUX-001 |
| Lime text on canvas | 4.5 | `#a6ff00` on `#f8faf8` | **1.18 FAIL** | `#a6ff00` on `#071b18` | 14.35 pass | UIUX-001 |
| Lime text on chrome (update pill) | 4.5 | `#a6ff00` on `#eff5f1` | **1.12 FAIL** | `#a6ff00` on `#051411` | 15.18 pass | UIUX-001 |
| Destructive text on card | 4.5 | `#dc2828` on `#ffffff` | 4.79 pass | `#fb6f84` on `#0b221e` | 6.11 pass |  |
| Destructive text on canvas | 4.5 | `#dc2828` on `#f8faf8` | 4.57 pass | `#fb6f84` on `#071b18` | 6.53 pass |  |
| Destructive text on secondary | 4.5 | `#dc2828` on `#f2f7f4` | **4.42 FAIL** | `#fb6f84` on `#0f2c26` | 5.47 pass | UIUX-018 |
| Destructive badge/button (tint 10% light, 20% dark) on card | 4.5 | `#dc2828` on `#fceaea` | **4.11 FAIL** | `#fb6f84` on `#3b3132` | 4.59 pass | UIUX-018 |
| Destructive badge/button on canvas | 4.5 | `#dc2828` on `#f5e5e3` | **3.93 FAIL** | `#fb6f84` on `#382c2e` | 4.93 pass | UIUX-018 |
| Destructive badge/button on secondary | 4.5 | `#dc2828` on `#f0e2e0` | **3.80 FAIL** | `#fb6f84` on `#3e3939` | **4.15 FAIL** | UIUX-018 |
| Destructive button, hover (tint 20%/30%) on card | 4.5 | `#dc2828` on `#f8d4d4` | **3.50 FAIL** | `#fb6f84` on `#53393d` | **3.81 FAIL** | UIUX-018 |
| Retry button (tint 12%) on card | 4.5 | `#dc2828` on `#fbe5e5` | **3.98 FAIL** | `#fb6f84` on `#282b2a` | 5.23 pass | UIUX-018 |
| Retry button (tint 12%) on canvas | 4.5 | `#dc2828` on `#f5e1df` | **3.81 FAIL** | `#fb6f84` on `#242525` | 5.63 pass | UIUX-018 |
| Retry button, hover (tint 20%) on canvas | 4.5 | `#dc2828` on `#f2d0ce` | **3.35 FAIL** | `#fb6f84` on `#382c2e` | 4.93 pass | UIUX-018 |
| Success text on card | 4.5 | `#0c6e45` on `#ffffff` | 6.28 pass | `#1ec87b` on `#0b221e` | 7.58 pass |  |
| Success badge (12%) on card | 4.5 | `#0c6e45` on `#e2eee9` | 5.26 pass | `#1ec87b` on `#0d3629` | 6.07 pass |  |
| Success badge (12%) on secondary | 4.5 | `#0c6e45` on `#d6e7df` | 4.88 pass | `#1ec87b` on `#113f30` | 5.40 pass |  |
| Warning text on card | 4.5 | `#b36205` on `#ffffff` | 4.51 pass | `#ffc042` on `#0b221e` | 10.20 pass |  |
| Warning text on canvas | 4.5 | `#b36205` on `#f8faf8` | **4.30 FAIL** | `#ffc042` on `#071b18` | 10.92 pass | UIUX-018 |
| Warning badge (12%) on card | 4.5 | `#b36205` on `#f6ece1` | **3.87 FAIL** | `#ffc042` on `#283522` | 7.93 pass | UIUX-018 |
| Warning badge (12%) on secondary | 4.5 | `#b36205` on `#eae5d7` | **3.59 FAIL** | `#ffc042` on `#2c3e29` | 7.06 pass | UIUX-018 |
| Warning badge (12%) on rail | 4.5 | `#b36205` on `#f6ece1` | **3.87 FAIL** | `#ffc042` on `#26301d` | 8.49 pass | UIUX-018 |
| Info text on card | 4.5 | `#036ca0` on `#ffffff` | 5.76 pass | `#3abff8` on `#0b221e` | 7.91 pass |  |
| Info badge (12%) on card | 4.5 | `#036ca0` on `#e1edf4` | 4.84 pass | `#3abff8` on `#113538` | 6.29 pass |  |
| Info badge (12%) on secondary | 4.5 | `#036ca0` on `#d5e6ea` | **4.49 FAIL** | `#3abff8` on `#143e3f` | 5.59 pass | UIUX-018 |
| Status text in the update bar (error) | 4.5 | `#dc2828` on `#eefbda` | **4.43 FAIL** | `#fb6f84` on `#1a3615` | 4.85 pass | UIUX-018 |
| "Saved" mark in Settings | 4.5 | `#0c6e45` on `#dbe9e3` | 5.02 pass | `#1ec87b` on `#0e3b2c` | 5.70 pass |  |

#### Controls, states and graphics (limit 3:1)

| Pair | Limit | Light: colour on surface | Light ratio | Dark: colour on surface | Dark ratio | Finding or note |
|---|---|---|---|---|---|---|
| Lime icon on primary/12 tile (IconTile soft) | 3 | `#a6ff00` on `#f4ffe0` | **1.19 FAIL** | `#a6ff00` on `#1e3d1a` | 9.80 pass | UIUX-001 |
| Input border vs canvas | 3 | `#c8dcd0` on `#f8faf8` | **1.37 FAIL** | `#2b3f39` on `#071b18` | **1.59 FAIL** | UIUX-021 |
| Input border vs card | 3 | `#c8dcd0` on `#ffffff` | **1.43 FAIL** | `#2e453e` on `#0b221e` | **1.62 FAIL** | UIUX-021 |
| Checkbox border vs card | 3 | `#c6dbd0` on `#ffffff` | **1.45 FAIL** | `#2e453e` on `#0b221e` | **1.62 FAIL** | UIUX-021 |
| Checkbox border vs secondary (queue card) | 3 | `#c6dbd0` on `#f2f7f4` | **1.34 FAIL** | `#324e45` on `#0f2c26` | **1.63 FAIL** | UIUX-021 |
| Radio border (muted 60%) vs card | 3 | `#93a39e` on `#ffffff` | **2.62 FAIL** | `#617b74` on `#0b221e` | 3.65 pass | UIUX-021 |
| Outline button border vs card | 3 | `#c6dbd0` on `#ffffff` | **1.45 FAIL** | `#2e453e` on `#0b221e` | **1.62 FAIL** | UIUX-021 |
| Hairline border vs card (decorative) | 3 | `#dfeae3` on `#ffffff` | **1.23 FAIL** | `#1f3630` on `#0b221e` | **1.28 FAIL** | decoration, no limit |
| Checked checkbox/radio fill vs card | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.40 pass | the tick carries the state (14.17) |
| Tick on checked checkbox | 3 | `#071c19` on `#a6ff00` | 14.17 pass | `#071c19` on `#a6ff00` | 14.17 pass |  |
| Switch off: track vs card | 3 | `#98aea3` on `#ffffff` | **2.34 FAIL** | `#3c4e4b` on `#0b221e` | **1.89 FAIL** | UIUX-019 |
| Switch off: thumb vs track | 3 | `#ffffff` on `#98aea3` | **2.34 FAIL** | `#f2faf6` on `#3c4e4b` | 8.28 pass | UIUX-019 |
| Switch on: track vs card | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.40 pass | UIUX-019 |
| Switch on: thumb vs track | 3 | `#ffffff` on `#a6ff00` | **1.24 FAIL** | `#071c19` on `#a6ff00` | 14.17 pass | UIUX-019 |
| Selected chip border (primary 55%) vs card | 3 | `#ceff73` on `#ffffff` | **1.15 FAIL** | `#609c0d` on `#0b221e` | 4.93 pass | UIUX-020 |
| Selected chip fill (primary 12%) vs unselected card | 3 | `#f4ffe0` on `#ffffff` | **1.03 FAIL** | `#1e3d1a` on `#0b221e` | **1.36 FAIL** | UIUX-020 |
| Selected toggle border (accent-border) vs card | 3 | `#0e3d2e` on `#ffffff` | 12.16 pass | `#528810` on `#0b221e` | 3.86 pass |  |
| Selected toggle fill (accent) vs card | 3 | `#e7ffe9` on `#ffffff` | **1.05 FAIL** | `#1e3d1a` on `#0b221e` | **1.36 FAIL** | the border carries the state (12.16) |
| Selected card border (lime) vs card | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.40 pass | UIUX-020 |
| Focus ring (outline) vs canvas | 3 | `#0e3e2f` on `#f8faf8` | 11.39 pass | `#a6ff00` on `#071b18` | 14.35 pass |  |
| Focus ring (outline) vs card | 3 | `#0e3e2f` on `#ffffff` | 11.95 pass | `#a6ff00` on `#0b221e` | 13.40 pass |  |
| Focus ring at 50% (ring-ring/50) vs card | 3 | `#879f97` on `#ffffff` | **2.83 FAIL** | `#58910f` on `#0b221e` | 4.31 pass | drawn next to a full border, which passes |
| Focus border lime (focus-within) vs card | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.40 pass | UIUX-022 |
| Focus border lime vs canvas | 3 | `#a6ff00` on `#f8faf8` | **1.18 FAIL** | `#a6ff00` on `#071b18` | 14.35 pass | UIUX-022 |
| Resize handle focus (1px lime) vs card | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.40 pass | UIUX-022 |
| Destructive focus ring 20%/40% vs card | 3 | `#f8d4d4` on `#ffffff` | **1.36 FAIL** | `#6b4147` on `#0b221e` | **1.95 FAIL** | UIUX-021 |
| Destructive focus border 40% vs card | 3 | `#f1a9a9` on `#ffffff` | **1.91 FAIL** | `#6b4147` on `#0b221e` | **1.95 FAIL** | UIUX-021 |
| Progress fill start #16A34A vs track | 3 | `#16a34a` on `#e1e4e3` | **2.57 FAIL** | `#16a34a` on `#273c38` | 3.56 pass | UIUX-059 |
| Progress fill end lime vs track | 3 | `#a6ff00` on `#e1e4e3` | **1.03 FAIL** | `#a6ff00` on `#273c38` | 9.46 pass | UIUX-059 |
| Slider range vs track | 3 | `#a6ff00` on `#f3f8f5` | **1.15 FAIL** | `#a6ff00` on `#0f2c26` | 12.01 pass | the handle carries the value (11.95) |
| Slider thumb border vs card | 3 | `#0e3e2f` on `#ffffff` | 11.95 pass | `#a6ff00` on `#0b221e` | 13.40 pass |  |
| Splash bar brand vs track | 3 | `#0e3d2e` on `#dce5e0` | 9.47 pass | `#a7ff00` on `#1d302d` | 11.25 pass |  |
| Chosen destination in the navigation bar, lime square vs bar | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#081c18` | 14.22 pass | the dark icon in it and `aria-current` also carry the state |

### 3.3 Android

#### Text (limit 4.5:1)

| Pair | Limit | Light: colour on surface | Light ratio | Dark: colour on surface | Dark ratio | Finding or note |
|---|---|---|---|---|---|---|
| Body text on canvas (`--fg`/`--bg`) | 4.5 | `#071b18` on `#f6faf7` | 16.90 pass | `#f2faf6` on `#071b18` | 16.77 pass |  |
| Body text on card | 4.5 | `#071b18` on `#ffffff` | 17.81 pass | `#f2faf6` on `#0b221e` | 15.67 pass |  |
| Muted (`--fg-2`) on canvas | 4.5 | `#435d54` on `#f6faf7` | 6.79 pass | `#a4beb5` on `#071b18` | 9.00 pass |  |
| Muted (`--fg-2`) on card | 4.5 | `#435d54` on `#ffffff` | 7.16 pass | `#a4beb5` on `#0b221e` | 8.40 pass |  |
| Muted (`--fg-2`) on `--surf-2` (tip card, recipe codec) | 4.5 | `#435d54` on `#eef5f0` | 6.46 pass | `#a4beb5` on `#0f2c26` | 7.53 pass |  |
| Subtle (`--fg-3`) section label `.cb-sec-row` on canvas | 4.5 | `#5f7970` on `#f6faf7` | **4.47 FAIL** | `#7e9d93` on `#071b18` | 6.04 pass | UIUX-049 |
| Subtle section label in sheet/card (`--surf-1`) | 4.5 | `#5f7970` on `#ffffff` | 4.71 pass | `#7e9d93` on `#0b221e` | 5.65 pass |  |
| Link field placeholder `.cb-url-ta` (`--fg-3` on `--surf-2`) | 4.5 | `#5f7970` on `#eef5f0` | **4.25 FAIL** | `#7e9d93` on `#0f2c26` | 5.06 pass | UIUX-023; the placeholder also marks the field |
| "Save to:" path in recipe strip (`--fg-3` on `--surf-2`) | 4.5 | `#5f7970` on `#eef5f0` | **4.25 FAIL** | `#7e9d93` on `#0f2c26` | 5.06 pass | UIUX-049 |
| Playlist fallback thumb number (`--fg-3` on `--surf-2`) | 4.5 | `#5f7970` on `#eef5f0` | **4.25 FAIL** | `#7e9d93` on `#0f2c26` | 5.06 pass | UIUX-049 |
| Search placeholder (UA default darkgray #757575) `.cb-search-inp` | 4.5 | `#757575` on `#ffffff` | 4.60 pass | `#757575` on `#0b221e` | **3.61 FAIL** | UIUX-049 |
| Explore address placeholder (UA default #757575) on `--input` | 4.5 | `#757575` on `#ffffff` | 4.60 pass | `#757575` on `#051411` | **4.08 FAIL** | UIUX-049 |
| Explore address text on `--input` | 4.5 | `#071b18` on `#ffffff` | 17.81 pass | `#f2faf6` on `#051411` | 17.74 pass |  |
| Accent text link `.cb-sec-link` on canvas | 4.5 | `#0e3d2e` on `#f6faf7` | 11.55 pass | `#a6ff00` on `#071b18` | 14.35 pass |  |
| Accent text on card (paths) | 4.5 | `#0e3d2e` on `#ffffff` | 12.16 pass | `#a6ff00` on `#0b221e` | 13.41 pass |  |
| Accent text on `--surf-2` (shared sheet) | 4.5 | `#0e3d2e` on `#eef5f0` | 10.98 pass | `#a6ff00` on `#0f2c26` | 12.01 pass |  |
| CTA text on lime | 4.5 | `#071b18` on `#a6ff00` | 14.35 pass | `#071b18` on `#a6ff00` | 14.35 pass |  |
| CTA disabled (opacity .45) on canvas | none | `#8a9693` on `#d2fc88` | 2.62 (no limit) | `#071b18` on `#4f820d` | 3.84 (no limit) | button that is off: exempt |
| CTA disabled in Interactive footer (opacity .55) on `--nav-bg` | none | `#778280` on `#ceff73` | 3.43 (no limit) | `#071b18` on `#5e980b` | 5.06 (no limit) | button that is off: exempt |
| Tonal button text on `--surf-2` | 4.5 | `#071b18` on `#eef5f0` | 16.07 pass | `#f2faf6` on `#0f2c26` | 14.04 pass |  |
| Tonal selected (.on) text, on card/sheet | 4.5 | `#0e3d2e` on `#e7ffe9` | 11.51 pass | `#a6ff00` on `#1e3d1a` | 9.74 pass |  |
| Picker codec text .82 opacity, selected | 4.5 | `#356050` on `#e7ffe9` | 6.76 pass | `#8edc05` on `#1e3d1a` | 7.13 pass |  |
| Tabs sheet "Web" .78 opacity, selected | 4.5 | `#3e6857` on `#e7ffe9` | 5.98 pass | `#88d406` on `#1e3d1a` | 6.59 pass |  |
| Tabs sheet "Web" .78 opacity, not selected | 4.5 | `#3a4b48` on `#eef5f0` | 8.31 pass | `#c0cdc8` on `#0f2c26` | 9.09 pass |  |
| Tonal danger text (Retry, Remove, Cancel) on card | 4.5 | `#b91c1c` on `#fee2e2` | 5.29 pass | `#fb7185` on `#2d2d2c` | 5.12 pass |  |
| Tonal danger text on `--nav-bg` (sheet footer) | 4.5 | `#b91c1c` on `#fee2e2` | 5.29 pass | `#fb7185` on `#292727` | 5.51 pass |  |
| Solid danger button `.cb-btn-danger` #fff on `--err` | 4.5 | `#ffffff` on `#b91c1c` | 6.47 pass | `#ffffff` on `#fb7185` | **2.69 FAIL** | UIUX-017 |
| Error text (`--err`) in composer card | 4.5 | `#b91c1c` on `#ffffff` | 6.47 pass | `#fb7185` on `#0b221e` | 6.18 pass |  |
| Error banner text (`--fg`) on `--err-bg` over canvas | 4.5 | `#071b18` on `#fee2e2` | 14.58 pass | `#f2faf6` on `#292727` | 13.99 pass |  |
| Error banner "Technical details" (`--fg-2`) on `--err-bg` over card | 4.5 | `#435d54` on `#fee2e2` | 5.86 pass | `#a4beb5` on `#2d2d2c` | 6.96 pass |  |
| Warning banner text (`--fg`) on `--warn-bg` over canvas | 4.5 | `#071b18` on `#fffbeb` | 17.17 pass | `#f2faf6` on `#27301a` | 12.97 pass |  |
| Explore notice link (`--acc-fg`) on `--warn-bg` over canvas | 4.5 | `#0e3d2e` on `#fffbeb` | 11.73 pass | `#a6ff00` on `#27301a` | 11.10 pass |  |
| Badge running (`--acc-fg` on `--acc-soft`) on card | 4.5 | `#0e3d2e` on `#e7ffe9` | 11.51 pass | `#a6ff00` on `#1e3d1a` | 9.74 pass |  |
| Badge done on card | 4.5 | `#047857` on `#dcfce7` | 4.99 pass | `#34d399` on `#113b2f` | 6.46 pass |  |
| Badge paused/needs on card | 4.5 | `#92400e` on `#fffbeb` | 6.83 pass | `#fbbf24` on `#2a361f` | 7.64 pass |  |
| Badge pending/probing on card | 4.5 | `#0369a1` on `#e0f2fe` | 5.17 pass | `#38bdf8` on `#11383d` | 5.91 pass |  |
| Badge error/cancelled on card | 4.5 | `#b91c1c` on `#fee2e2` | 5.29 pass | `#fb7185` on `#2d2d2c` | 5.12 pass |  |
| Chip text on `--surf-1` | 4.5 | `#435d54` on `#ffffff` | 7.16 pass | `#a4beb5` on `#0b221e` | 8.40 pass |  |
| Chip active on canvas | 4.5 | `#0e3d2e` on `#e7ffe9` | 11.51 pass | `#a6ff00` on `#1a3615` | 10.69 pass |  |
| Segment inactive (`--fg-2` on `--input`) | 4.5 | `#435d54` on `#ffffff` | 7.16 pass | `#a4beb5` on `#051411` | 9.52 pass |  |
| Segment active | 4.5 | `#0e3d2e` on `#e7ffe9` | 11.51 pass | `#a6ff00` on `#18300f` | 11.52 pass |  |
| Nav label inactive | 4.5 | `#435d54` on `#ffffff` | 7.16 pass | `#a4beb5` on `#071b18` | 9.00 pass |  |
| Nav label active | 4.5 | `#071b18` on `#ffffff` | 17.81 pass | `#f2faf6` on `#071b18` | 16.77 pass |  |
| Nav badge (ink on lime) | 4.5 | `#071b18` on `#a6ff00` | 14.35 pass | `#071b18` on `#a6ff00` | 14.35 pass |  |
| Nav badge active (lime on ink) | 4.5 | `#a6ff00` on `#071b18` | 14.35 pass | `#a6ff00` on `#071b18` | 14.35 pass |  |
| Sniff pill text (ink on lime) | 4.5 | `#071b18` on `#a6ff00` | 14.35 pass | `#071b18` on `#a6ff00` | 14.35 pass |  |
| Playlist meta (`--fg-2`) on checked row | 4.5 | `#435d54` on `#eef4e8` | 6.39 pass | `#a4beb5` on `#1b381b` | 6.51 pass |  |
| Hidden profile card (opacity .65): sub text `--fg-2` | 4.5 | `#82948d` on `#fcfdfc` | **3.13 FAIL** | `#6d857e` on `#0a201c` | **4.29 FAIL** | UIUX-049 |
| Hidden profile card (opacity .65): name `--fg` | 4.5 | `#5b6966` on `#fcfdfc` | 5.63 pass | `#a0aca8` on `#0a201c` | 7.24 pass |  |
| Toast text | 4.5 | `#f2faf6` on `#0b241f` | 15.37 pass | `#f2faf6` on `#0b241f` | 15.37 pass |  |
| Toast Undo | 4.5 | `#a6ff00` on `#1e3e1b` | 9.61 pass | `#a6ff00` on `#1e3e1b` | 9.61 pass |  |
| Splash status text on mid gradient #071b18 | 4.5 | `#9ab7ad` on `#071b18` | 8.27 pass | `#9ab7ad` on `#071b18` | 8.27 pass |  |
| Speed dial badge YT (#fff on #FF0033) | 4.5 | `#ffffff` on `#ff0033` | **3.96 FAIL** | `#ffffff` on `#ff0033` | **3.96 FAIL** | two letters as decoration; the full name stands beside them |
| Speed dial badge VM (#fff on #1AB7EA) | 4.5 | `#ffffff` on `#1ab7ea` | **2.33 FAIL** | `#ffffff` on `#1ab7ea` | **2.33 FAIL** | two letters as decoration; the full name stands beside them |
| Speed dial badge TW (#fff on #9146FF) | 4.5 | `#ffffff` on `#9146ff` | 4.64 pass | `#ffffff` on `#9146ff` | 4.64 pass |  |
| Speed dial badge SC (#fff on #FF5500) | 4.5 | `#ffffff` on `#ff5500` | **3.20 FAIL** | `#ffffff` on `#ff5500` | **3.20 FAIL** | two letters as decoration; the full name stands beside them |

#### Controls, states and graphics (limit 3:1)

| Pair | Limit | Light: colour on surface | Light ratio | Dark: colour on surface | Dark ratio | Finding or note |
|---|---|---|---|---|---|---|
| Nav icon active (ink on lime) | 3 | `#071b18` on `#a6ff00` | 14.35 pass | `#071b18` on `#a6ff00` | 14.35 pass |  |
| Nav pill lime vs `--nav-bg` (state shape) | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#071b18` | 14.35 pass | the dark icon in it and `aria-current` also carry the state |
| Link field border (`--border` on `--surf-1` card) | 3 | `#dce9e1` on `#ffffff` | **1.25 FAIL** | `#1f3630` on `#0b221e` | **1.29 FAIL** | UIUX-023; the placeholder also marks the field |
| Link field fill vs card (`--surf-2` / `--surf-1`) | 3 | `#eef5f0` on `#ffffff` | **1.10 FAIL** | `#0f2c26` on `#0b221e` | **1.11 FAIL** | UIUX-023; the placeholder also marks the field |
| Composer card border (`--border-med` on canvas) | 3 | `#bdd5c9` on `#f6faf7` | **1.47 FAIL** | `#2f443e` on `#071b18` | **1.71 FAIL** | UIUX-023; the placeholder also marks the field |
| Search field border (`--border-med` on canvas) | 3 | `#bdd5c9` on `#f6faf7` | **1.47 FAIL** | `#2f443e` on `#071b18` | **1.71 FAIL** | UIUX-023; icon and placeholder also mark the field |
| Search field border in sheet card (`--border-med` on `--surf-1`) | 3 | `#bdd5c9` on `#ffffff` | **1.55 FAIL** | `#334a43` on `#0b221e` | **1.74 FAIL** | UIUX-023; icon and placeholder also mark the field |
| Explore pill border (`--border-med` on `--nav-bg`) | 3 | `#bdd5c9` on `#ffffff` | **1.55 FAIL** | `#2f443e` on `#071b18` | **1.71 FAIL** | UIUX-023; the placeholder also marks the field |
| Profile name border (`--border-med` on `--surf-1` sheet) | 3 | `#bdd5c9` on `#ffffff` | **1.55 FAIL** | `#334a43` on `#0b221e` | **1.74 FAIL** | UIUX-023; the label also marks the field |
| Focus border of link field (`--accent` vs card `--surf-1`) | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.41 pass | UIUX-023 |
| Focus border of link field (`--accent` vs field `--surf-2`) | 3 | `#a6ff00` on `#eef5f0` | **1.11 FAIL** | `#a6ff00` on `#0f2c26` | 12.01 pass | UIUX-023 |
| Focus border change: `--accent` vs unfocused `--border` | 3 | `#a6ff00` on `#dce9e1` | **1.00 FAIL** | `#a6ff00` on `#1f3630` | 10.39 pass | UIUX-023 |
| Composer focus-within border (`--accent` vs canvas) | 3 | `#a6ff00` on `#f6faf7` | **1.17 FAIL** | `#a6ff00` on `#071b18` | 14.35 pass | UIUX-023 |
| Search focus border (`--accent` vs canvas) | 3 | `#a6ff00` on `#f6faf7` | **1.17 FAIL** | `#a6ff00` on `#071b18` | 14.35 pass | UIUX-023 |
| Error border (`--err` vs canvas) | 3 | `#b91c1c` on `#f6faf7` | 6.14 pass | `#fb7185` on `#071b18` | 6.61 pass |  |
| Switch off: track border vs card | 3 | `#bdd5c9` on `#ffffff` | **1.55 FAIL** | `#334a43` on `#0b221e` | **1.74 FAIL** | the thumb carries the state (4.25 light, 5.06 dark) |
| Switch off: track fill vs card | 3 | `#eef5f0` on `#ffffff` | **1.10 FAIL** | `#0f2c26` on `#0b221e` | **1.11 FAIL** | the thumb carries the state (4.25 light, 5.06 dark) |
| Switch off: thumb (`--fg-3`) vs track `--surf-2` | 3 | `#5f7970` on `#eef5f0` | 4.25 pass | `#7e9d93` on `#0f2c26` | 5.06 pass |  |
| Switch on: track (lime) vs card | 3 | `#a6ff00` on `#ffffff` | **1.24 FAIL** | `#a6ff00` on `#0b221e` | 13.41 pass | UIUX-023 |
| Switch on: thumb (ink) vs track | 3 | `#071b18` on `#a6ff00` | 14.35 pass | `#071b18` on `#a6ff00` | 14.35 pass |  |
| Checkbox unchecked border (`--fg-2`) vs row | 3 | `#435d54` on `#ffffff` | 7.16 pass | `#a4beb5` on `#0b221e` | 8.40 pass |  |
| Checkbox checked fill (lime) vs checked row | 3 | `#a6ff00` on `#eef4e8` | **1.10 FAIL** | `#a6ff00` on `#1b381b` | 10.39 pass | the tick carries the state (14.35) |
| Checkbox tick (ink on lime) | 3 | `#071b18` on `#a6ff00` | 14.35 pass | `#071b18` on `#a6ff00` | 14.35 pass |  |
| Chip/tonal selected border (`--border-acc`) vs card | 3 | `#0e3d2e` on `#ffffff` | 12.16 pass | `#5c950e` on `#0b221e` | 4.56 pass |  |
| Segment selected ring (`--border-acc`) vs `--input` | 3 | `#0e3d2e` on `#ffffff` | 12.16 pass | `#598e08` on `#051411` | 4.75 pass |  |
| Active profile card border (`--accent`) vs canvas | 3 | `#a6ff00` on `#f6faf7` | **1.17 FAIL** | `#a6ff00` on `#071b18` | 14.35 pass | a tick and a badge also carry the state |
| Progress track (`--surf-2`) vs card | 3 | `#eef5f0` on `#ffffff` | **1.10 FAIL** | `#0f2c26` on `#0b221e` | **1.11 FAIL** | decoration; the fill carries the value |
| Progress fill end lime #a6ff00 vs track | 3 | `#a6ff00` on `#eef5f0` | **1.11 FAIL** | `#a6ff00` on `#0f2c26` | 12.01 pass | UIUX-023 |
| Progress fill start #16a34a vs track | 3 | `#16a34a` on `#eef5f0` | **2.97 FAIL** | `#16a34a` on `#0f2c26` | 4.52 pass | UIUX-023 |
| Paused progress (`--warn`) vs track | 3 | `#92400e` on `#eef5f0` | 6.39 pass | `#fbbf24` on `#0f2c26` | 8.93 pass |  |
| Shimmer peak (`--info`) vs track | 3 | `#0369a1` on `#eef5f0` | 5.35 pass | `#38bdf8` on `#0f2c26` | 6.95 pass |  |
| Chevron `--fg-3` on canvas (settings rows) | 3 | `#5f7970` on `#f6faf7` | 4.47 pass | `#7e9d93` on `#071b18` | 6.04 pass |  |
| Icon button `--fg-2` on canvas | 3 | `#435d54` on `#f6faf7` | 6.79 pass | `#a4beb5` on `#071b18` | 9.00 pass |  |
| Sheet handle (`--border-med`) vs sheet | none | `#bdd5c9` on `#ffffff` | 1.55 (no limit) | `#334a43` on `#0b221e` | 1.74 (no limit) | decoration |

### 3.4 Themes and tokens

| Point | Desktop | Android |
|---|---|---|
| Source of colours | `src/renderer/src/styles.css`, one set of names with values for light and dark | `apps/android/src/ui/androidPrototype.css`, an own list of 40 names (UIUX-058) |
| Test | Ten text pairs in both themes (`tests/unit/style-contract.test.ts`) | None reads this file |
| Theme setting | System, light, dark; follows a change of the system | System, light, dark; "System" is read once and dark is the default (FUNC-061) |
| First frame | Dark for everybody, so users of the light theme may see one dark frame (UIUX-053) | Follows the phone through `apps/android/index.html`, not the setting (UIUX-056) |
| Colours written directly in components | 15, of which 14 are brand colours of other services | 22 in style rules, 20 in components, of which 14 are the brand mark |
| Text sizes | Named steps only, no free pixel sizes | 12 sizes in the style sheet, no names; 5 places below 12 px (UIUX-061) |
| Contrast themes of the system | No `forced-colors` rule (section 9) | No `forced-colors` rule |

---

## 4. Static Accessibility, RTL & CSS Hygiene Scan Summary

The scans read the source code as a syntax tree, not as text. Desktop: 201 component files, without `dev/`. Android: `AndroidApp.tsx` and all files in `ui/`.

### 4.1 Accessibility

| Pattern | Desktop | Android |
|---|---|---|
| Clickable elements that are not controls | **5.** Three have a role, a tab stop and keys (`QueueCards.tsx:73`, `QueueTableHeaderRow.tsx:182`, `PlaylistItemRow.tsx:83`; see UIUX-034, UIUX-011). Two are backdrops for the mouse (`ExploreSniffer.tsx:25`, `QueueManagerTab.tsx:392`; see UIUX-024) | **2**, both backdrops of sheets with a "Close" button beside them |
| `div` used as a button without role and keys | **0** | **0** |
| Raw `<button>` outside the shared components | **5** (three window buttons in `TitleBar.tsx`, one in the table, one in the unused `QuickProfileControl.tsx`); raw `input`, `select`, `textarea`: **0** | All 110 are native `<button>` elements; there is no shared component |
| Icon buttons without an accessible name | **1** (`QueueTopActions.tsx:74`, UIUX-037). 12 more hits of the scan get their text or name in another way, or depend on the caller (`ui/combobox.tsx:28`, `:39`, `:129`) | **0** of 16 |
| Fields without a name | At least **6** (UIUX-012) | **0** of 6 |
| Choice buttons that do not expose their state | Shared components expose it; 1 place found (pinned profiles, UIUX-036) | **23** (UIUX-003) |
| `outline-none` | **40**, 15 of them without a replacement in the same place. 14 are shared containers and fields whose frame shows the focus, 1 gets it from the style sheet. Real gaps: the handle for column widths and four fields with a lime frame (UIUX-022) | **3**. Two have a lime border (UIUX-023), the address field of Explore has nothing |
| `aria-sort` | **0** (UIUX-035) | No tables |
| Places with a live region, status or alert role | **15** | **6** (`role="status"` 4, one of them with `aria-live`; `role="alert"` 2); `role="progressbar"`: 0 (UIUX-014) |
| Pictures without `alt` | **0** | **0** |
| Native `title` hints | **0** | **0** |
| Positive `tabIndex`, `autoFocus` | **0** | **0** |
| Headings | Present; gaps in UIUX-047 | **2** in the whole app (UIUX-061) |

### 4.2 Reading direction

| Pattern | Desktop | Android |
|---|---|---|
| Classes for a fixed side | **17**: `TitleBar.tsx` 5 and `ProfileAdvancedPanel.tsx` 1 (both in PLAT-030), `ProfilePicker.tsx` 2, `UrlPeekCard.tsx` 2 (UIUX-054), `ui/tooltip.tsx` 2 (follow the side of the hint, correct), `ExploreViewport.tsx` and `QueueCards.tsx` 1 each (measured positions, correct), `QuickProfileControl.tsx` 3 (unused file) | 16 rules in the style sheet. No effect, because the app is English only |
| Icons that must turn | `rtl:` rules are used; one closed arrow is missing (UIUX-054) | Not relevant today |

### 4.3 Style sheets and motion

| Pattern | Desktop | Android |
|---|---|---|
| Colours written directly | **15** in components: 12 in `ShareDialog.tsx`, 2 in `SourceCapabilityStrip.tsx` (brands), 1 in `ui/progress.tsx` | **22** in rules outside the token lists, 20 in components |
| Unused class names | **8** of 126: `quick-profile-selector-meta`, `footer-action-button`, `qr-code-surface`, `console-nav-heading`, `console-nav-badge`, `progress-glow`, `splash-warning`, `nudge-out` | **1** of 80 (`cb-step-btn`) |
| Unused tokens | **17** of 179: four for `--text-display`, `--color-status-done`, `--color-status-done-glow`, `--color-status-paused-glow`, `--color-status-error`, `--color-status-error-glow`, `--color-quick-card-muted`, four for `--tabs-active-*`, three for `--tabs-hover-*` | **4** of 40 (`--primary`, `--secondary`, `--subtle`, `--surface`) |
| `prefers-reduced-motion` | **5 blocks** (4 for users who want less motion, 1 for all others): `styles.css:687`, `:852` (for everything), `:1084`, `:1513`, and `index.html:201`. Complete. One smooth scroll in code is not covered (UIUX-060) | **1 block** (`androidPrototype.css:1250`) for everything, but endless animations are not stopped (UIUX-050) |
| Endless animations | **9** uses, all small and only while something works | **4** |
| Animated size | 3 (`styles.css:1149`, `UpdateBanner.tsx:94`, `ui/progress.tsx:22`), all progress bars of a few pixels | 2 (`androidPrototype.css:623`, `:1151`), both progress bars |
| `transition-all` | **9**, on small elements. No effect on speed was found | **0** |
| Blur | Only behind the question dialog (`ui/alert-dialog.tsx:21`) and in decoration | **0** |

No animation was found that forces a new layout of a large area. Moving parts use `transform` and `opacity`. Endless animations run in list rows that are taken out of the page when they are not visible (desktop) or skipped with `content-visibility` (Android).

---

## 5. Detailed UI/UX & Accessibility Findings (`UIUX-001` through `UIUX-061`, ordered by severity)

Each finding has ten points: problem and rule, classification and evidence, place, scenario, explanation, impact, severity, repair, alternatives and risks, and verification. Code is quoted as `path:line` — `excerpt`.

### Severity `P1` (High)

#### UIUX-001: In the light theme, links and "active" icons are lime on white and cannot be read

1. **Finding / Problem.** Every button of the kind "link", two update notices and about ten icons use the brand lime as a text colour. On the light surfaces this gives a contrast of 1.12:1 to 1.24:1. The text is there, but almost nobody can see it. **WCAG 2.1: 1.4.3 Contrast (Minimum), level AA (4.5:1 needed); 1.4.11 for the icons (3:1 needed).** It also breaks the rule in `DESIGN.md` and the note next to the token.
2. **Classification and evidence.** `VERIFIED (measured)`. Ratios computed from the token files with `culori` (section 3): `#a6ff00` on `#ffffff` = **1.24:1**, on `#f8faf8` = **1.18:1**, on `#eff5f1` = **1.12:1**. In the dark theme the same pairs give 13.4 to 15.2:1.
   - The rule in the code: `src/renderer/src/styles/minimal.css:30` — `lime text on a white card is 1.24:1 and`
   - The shared variant breaks it: `src/renderer/src/components/ui/button.variants.ts:16` — `link: 'text-primary underline-offset-4 hover:underline'`
   - "Change format" on the review step: `src/renderer/src/components/wizard/StepConfirm.tsx:53` — `<Button type="button" variant="link" size="inline" className="shrink-0" onClick={onChangeFormat}`
   - "Open Explore" in Settings, Cookies: `src/renderer/src/components/wizard/CookiesSettingsFields.tsx:227` — `<Button type="button" variant="link" size="inline" onClick={() => replaceHash('explore')}`
   - The link in the sentence that asks the user to sign in again: `src/renderer/src/components/wizard/CookiesSettingsFields.tsx:253` — `variant="link" size="inline" onClick={() => openExploreSignIn(`
   - "Get the whole list" in Downloads: `src/renderer/src/components/queue/QueueListOffer.tsx:40` — `variant="link"`
   - "Use as start", "Clear all" and the cookie help link: `src/renderer/src/components/wizard/format/VideoPartControls.tsx:105` — `variant="link" size="inline" onClick={useUrlStart}`; `src/renderer/src/components/wizard/SubtitleFields.tsx:172` — `variant="link" size="inline" onClick={clearSubtitleLanguages}`; `src/renderer/src/components/wizard/format/CookiesErrorAlert.tsx:142` — `variant="link" size="inline"`
   - "v… ready" in the status bar: `src/renderer/src/components/layout/StatusStrip.tsx:77` — `text-xs font-medium text-primary`
   - The "new version" line in Settings and About: `src/renderer/src/components/system/UpdateCheckControl.tsx:37` — `available ? 'text-primary font-medium'`
   - Icons: `src/renderer/src/components/shared/IconTile.tsx:8` — `bg-primary/12 text-primary`; `src/renderer/src/components/wizard/ProfileCard.tsx:75` — `<Icon className="shrink-0 text-primary" aria-hidden />`; `src/renderer/src/components/wizard/ProfileCard.tsx:125` — `<Check className={cn('shrink-0 text-primary transition-opacity`
   - `DESIGN.md` forbids it twice: `DESIGN.md:189` — `**Ink on lime, never lime on white.**`; `DESIGN.md:159` — `` lifted until they clear AA (`#7a948b` measures 3.3:1), and lime is never text ``
   - Six other uses of the link variant set their own colour and are fine (for example `src/renderer/src/components/system/AboutDialog.tsx:63` — `text-muted-foreground underline`).
3. **Affected component / screen / platform.** Desktop, light theme only. Shared primitives `Button` and `Badge`; screens: review step, format step, subtitles step, Downloads, Settings (Cookies, About), status bar, every profile picker (the tick that marks the active profile).
4. **User scenario / trigger.** A user has the light theme, or the default "System" theme on a computer set to light. They reach the review step and want another format, or a download failed because the sign-in stopped working and the message tells them what to press.
5. **Technical and UX explanation.** The lime was chosen as a fill under dark text. `text-primary` turns it into ink. The dark theme hides the mistake, because lime on dark green has a very high contrast. The existing contrast test checks ten pairs and none of them uses `--primary` as text: `tests/unit/style-contract.test.ts:162` — `const PAIRS: readonly {text: string; surface: string}[] = [`
6. **User impact.** Sighted users of the light theme do not see that a link exists. In the "sign in again" message, the word they have to press is missing from the sentence. Users with low vision are hit first, but at 1.24:1 it affects everybody. Screen readers and the Tab key still find the links.
7. **Severity.** `P1`. It affects every user of the light theme on normal screens, and it hides the only button in two recovery messages.
8. **Recommended fix.** Change both `link` variants and the three `[&>a:hover]:text-primary` rules to `text-selected-foreground`. This token already exists for this purpose: 12.16:1 on white, and still lime in the dark theme. Do the same for the icons and the two update texts. Add an underline at rest, so a link is not known by colour alone (1.4.1).
9. **Alternatives considered and risks.** A darker lime for text would be a second brand colour, which the brand rules do not allow. Setting the colour at each use would leave the trap in the primitive. Risk: snapshot tests that contain the class name need a new snapshot.
10. **Verification.** Extend `tests/unit/style-contract.test.ts`: read the class names of `buttonVariants` and `badgeVariants`, resolve each `text-*` token and require 4.5:1 on `--background`, `--card` and `--surface-chrome` in both themes. Add a source test that fails on `text-primary` outside dark-only code. Then look at the review step in the light theme.

### Severity `P2` (Medium)

#### UIUX-002: Each step of the wizard, and many list actions, throw away the keyboard focus

1. **Finding / Problem.** When the user presses "Continue", the pressed button disappears and nothing takes the focus. The same happens when a list item, a card button or a language chip removes itself. **WCAG 2.4.3 Focus Order (A) and 4.1.3 Status Messages (AA).**
2. **Classification and evidence.** `VERIFIED (measured)`: the real components were drawn in a simulated page (jsdom). After these actions the focus was on the page body: "Continue" on all three changes of step in a list download, "Use" on a profile card, removing a profile, removing a subtitle language, the Delete key on a playlist row. Where the next Tab lands in the real browser is open.
   - The step is replaced as a whole: `src/renderer/src/components/layout/WizardPanel.tsx:132` — `<WizardStage enabled>{wizardStep === 'error' ? <StepError />`
   - The button that disappears: `src/renderer/src/components/wizard/WizardStepFooterActions.tsx:47` — `<Button variant="glow" type="button" disabled={continueDisabled} onClick={onContinue} data-testid="btn-continue">`
   - "Use" is replaced by a text: `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:291` — `{active ? (`
   - A chip removes itself: `src/renderer/src/components/wizard/SubtitleFields.tsx:157` — `toggleSubtitleLanguage(code)`
   - The Delete key: `src/renderer/src/components/wizard/usePlaylistDeleteShortcut.ts:23` — `removePlaylistItems(selectedPlaylistItemIds)`
   - A search for `.focus(` in the interface finds 10 places. None belongs to a change of step.
3. **Affected component / screen / platform.** Desktop: all wizard steps, profile library, subtitle picker, playlist.
4. **User scenario / trigger.** A keyboard user goes through the wizard: choose the quality, press Enter on "Continue".
5. **Technical and UX explanation.** React removes the focused element, and the browser then moves the focus to the body. A new page would tell a screen reader its title. A new step inside the same page tells nothing.
6. **User impact.** Screen reader users press "Continue" and hear nothing. They must search for the new content each time. Keyboard users may start again at the top of the window, with the title bar and the navigation before the step.
7. **Severity.** `P2`. A level A failure in the main flow, on each step. The flow can still be finished.
8. **Recommended fix.** When `wizardStep` changes, focus the heading of the new step (`tabIndex={-1}`, `preventScroll: true`), after late-loading steps are ready. In lists, focus the next item, or the list if it is empty. Keep one button for "Use" and "Selected" with `aria-pressed`, instead of exchanging it for text.
9. **Alternatives considered and risks.** A live region that says "Step 2 of 4: Format" is less work, but the focus is still lost. Focusing the first control of the step instead of the heading skips the explanation above it.
10. **Verification.** Component tests: press "Continue", expect `getByRole('heading', {level: 2})` to have the focus. Remove a language, expect `document.activeElement` not to be the body.

#### UIUX-003: TalkBack does not say which filter, format, profile or tab is chosen

1. **Finding / Problem.** Android uses buttons as chips and choice tiles. The chosen one gets another colour, but nothing tells assistive technology. **WCAG 4.1.2 Name, Role, Value (A) and 1.3.1 Info and Relationships (A).**
2. **Classification and evidence.** `VERIFIED` in code. 23 of the buttons that show a choice set only a CSS class. `aria-pressed` is used three times in the whole Android interface.
   - Quality and codec in the format sheet: `apps/android/src/ui/InteractiveSheet.tsx:312` — `` className={`cb-btn-tonal cb-btn-sm${opt === 'best' ? ' on' : ''}`} onClick={() => setOpt('best')}> ``; `apps/android/src/ui/InteractiveSheet.tsx:341` — `` className={`cb-btn-tonal cb-btn-sm${active ? ' on' : ''}`} ``
   - "Entire playlist" or "This video only": `apps/android/src/AndroidApp.tsx:1267` — `` className={`cb-chip${sharedScope === 'playlist' ? ' active' : ''}`} ``
   - Filter in Downloads: `apps/android/src/ui/DownloadsScreen.tsx:101` — `` className={`cb-chip${filter === key ? ' active' : ''}`} onClick={() => setFilter(key)}> ``
   - Profile on the start screen: `apps/android/src/ui/PullScreen.tsx:206` — `` className={`cb-chip${p.id === activeProfile.id ? ' active' : ''}`} ``
   - Theme: `apps/android/src/ui/SettingsScreen.tsx:279` — `` className={`cb-seg-btn${themeMode === mode ? ' active' : ''}`} ``
   - It is done right in one place: `apps/android/src/ui/PullScreen.tsx:146` — `aria-pressed={batchMode}`
3. **Affected component / screen / platform.** Android: start screen, format sheet, share sheet, Downloads, details, profile editor, profile picker, Explore tabs, Settings.
4. **User scenario / trigger.** A TalkBack user shares a playlist and wants to know if "Entire playlist" or "This video only" is set.
5. **Technical and UX explanation.** The switches use `role="switch"` with `aria-checked` and the navigation uses `aria-current`. The chips were drawn first and never got the attribute. The desktop gets this from its library.
6. **User impact.** Blind users cannot check what they are going to download. The same text is read for the chosen and the other options. Sighted users are not affected.
7. **Severity.** `P2`. A level A failure in the main flow, but only for users of a screen reader. The review step names the format as text.
8. **Recommended fix.** Add one small component `ChoiceChip` that sets `aria-pressed` together with the class. For groups with exactly one choice use `role="radiogroup"` with `role="radio"` and `aria-checked`, and a label from the heading above ("Codec", "Resolution").
9. **Alternatives considered and risks.** `aria-pressed` alone is a smaller step and also passes. Native radio inputs with styled labels would need no roles, but more CSS.
10. **Verification.** Testing Library, with the real screens: `getByRole('button', {name: 'Failed', pressed: true})` after a tap on the filter; `getByRole('radio', {name: 'Up to 1080p', checked: true})` in the format sheet. A source test that forbids `cb-chip` with a state class outside the component.

#### UIUX-004: Sheets and dialogs do not take the focus, and the page behind them stays reachable

1. **Finding / Problem.** Bottom sheets, the welcome screen and the confirmation have the role of a dialog, but nothing moves the focus into them, keeps it there or returns it. The page behind is not marked as inactive. **WCAG 2.4.3 Focus Order (A).** The confirmation text is also not linked to its dialog (1.3.1).
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: after the profile picker opens, the focus stays on the button behind it, and 17 controls outside of the sheet can still take it. When the sheet is closed with its button "Close", the focus drops to the page body. A search for `.focus(`, `inert` and `aria-describedby` in `apps/android/src` finds nothing. What TalkBack does with `aria-modal` alone is open (section 9).
   - `apps/android/src/ui/BottomSheet.tsx:50` — `<div className="cb-sheet" role="dialog" aria-modal="true" aria-label={title}`
   - `apps/android/src/AndroidApp.tsx:1525` — `<div className="cb-dialog" role="alertdialog" aria-modal="true" aria-label={confirmDialog.title}>`
   - The warning itself is only a paragraph next to it: `apps/android/src/AndroidApp.tsx:1527` — `{confirmDialog.message}</p>`
   - `apps/android/src/AndroidApp.tsx:900` — `<div className="cb-onboard" role="dialog" aria-modal="true" aria-label="Welcome to Creelbox">`
   - Settings covers the page too, but as a plain region: `apps/android/src/ui/SettingsScreen.tsx:119` — `<div className="cb-settings-overlay" role="region" aria-label="Settings">`
3. **Affected component / screen / platform.** Android: all sheets (profile, tabs, found links, share, format, details), confirmation, welcome screen, Settings.
4. **User scenario / trigger.** A TalkBack user presses "Cancel" in the details of a download. Or somebody with a hardware keyboard or a switch device opens the format sheet.
5. **Technical and UX explanation.** The desktop gets this from its dialog library. The Android sheet is written by hand. FUNC-031 describes the same sheets from the view of the Back key.
6. **User impact.** Keyboard and switch users stay on the hidden page and can start actions there. TalkBack users may not notice that a question opened, and "This signs you out of sites" may not be read. After closing, the reading position can start at the top of the page.
7. **Severity.** `P2`. A level A failure in most flows, for users of assistive technology and hardware keyboards.
8. **Recommended fix.** In `BottomSheet`: remember the focused element, focus the title (`tabIndex={-1}`) when it opens, give the focus back when it closes, and set `inert` on `.cb-main`, `.cb-nav` and lower sheets. Use the same wrapper for the confirmation, with `aria-describedby` for the message and the first focus on "Cancel".
9. **Alternatives considered and risks.** The native `<dialog>` element with `showModal()` brings focus, inert background and Escape for free, and current WebViews support it. It changes the layering with the toast. Using the desktop library adds size to the app.
10. **Verification.** Testing Library: open the format sheet, expect `document.activeElement` inside `getByRole('dialog')` and `inert` on `.cb-main`; close it, expect the focus on the button that opened it. `getByRole('alertdialog')` has the message as its description. Then once with TalkBack.

#### UIUX-005: Explore: below about 960 px the list of found videos opens behind the web page

1. **Finding / Problem.** The button that lists the videos on a page opens a side panel. In a narrower window this panel is meant to lie over the page. But the page is a native view that always paints above the app's own content, and nothing hides it for this panel. The panel should therefore be covered: the user presses the button and sees nothing happen. **Interaction defect; related to WCAG 3.2 and 2.4.7 (focus on hidden controls).**
2. **Classification and evidence.** `LIKELY`. The code path is complete and has no exception, but it was not watched in a running window.
   - The project knows the rule: `src/renderer/src/components/explore/exploreLayout.ts:3` — `The native view paints over all DOM, so anything that floats above the page`
   - What makes the native view step aside: `src/renderer/src/components/explore/exploreLayout.ts:9` — `const OVERLAY_SELECTOR = '[role="dialog"], [role="alertdialog"], [role="listbox"], [role="menu"], .splash-overlay, .tally-popup'`
   - The panel has none of these roles, and floats below the size `@4xl` (56rem = 896 px): `src/renderer/src/components/explore/ExploreSniffer.tsx:26` — `<aside className="absolute inset-y-0 end-0 z-20 flex h-full w-88 max-w-full shrink-0 flex-col`
   - Because it is `absolute`, the space reserved for the page does not shrink: `src/renderer/src/components/explore/ExploreTab.tsx:168` — `<div className="relative flex min-h-0 flex-1 overflow-hidden" data-testid="explore-stage">`
   - Window sizes: `src/shared/constants.ts:96` — `export const WINDOW_MIN_WIDTH = 720`; `src/shared/constants.ts:98` — `export const WINDOW_DEFAULT_WIDTH = 1024`. The navigation bar takes 64 px, so the page area is 960 px in the default window.
   - The browser test has the panel in its name but never opens it: `tests/browser/explore-layout.spec.ts:302` — `test('Sniffer drawer opens as overlay below 900px and closes on Escape, and Cinema Focus hides rail'`. That test also runs with an ordinary page element in place of the native view, so it could not show the fault.
3. **Affected component / screen / platform.** Desktop, Explore, `ExploreSniffer.tsx` (one of the four files not read in AUD-005 is its opener, `ExploreToolbar.tsx`).
4. **User scenario / trigger.** The window is narrower than about 960 px, for example half of a 1920 px screen. Or the window has its default size and the interface size in Settings is 110% or more, because the page area is then 873 px or less in the units that the layout uses. The user presses "find videos on this page".
5. **Technical and UX explanation.** In a wide window the panel sits beside the page, the page area shrinks, and all is well. In a narrow window the panel becomes a layer over the page. Dialogs and menus solve this with their `role`: the page is replaced by a picture while they are open. The panel is an `aside`, so this never starts.
6. **User impact.** Nobody can use the list of found videos in a narrow window. Keyboard users can move the focus into controls that are covered. Screen reader users are the only ones who can use it.
7. **Severity.** `P2`. A whole feature of Explore fails in a common window size, but the normal Download button still works.
8. **Recommended fix.** Below `@4xl`, show the panel in the existing `Sheet` primitive. It has `role="dialog"`, so the page steps aside behind its picture, and it also brings the focus handling that UIUX-024 asks for. Keep the docked panel for wide windows.
9. **Alternatives considered and risks.** Adding a class of the panel to `OVERLAY_SELECTOR` is one line and also works, but leaves the missing focus handling. Letting the panel always sit beside the page leaves too little room at 720 px.
10. **Verification.** Component test: at a container width below 896 px, open the panel and expect `appApi.explore.setVisible(false)` to have been called. Role test: `getByRole('dialog', {name: …})`. Then a check in the real app at 760 px, because only Electron has the native view.

#### UIUX-006: "Clear completed" also deletes failed and cancelled downloads, and "Cancel all" runs without a question

1. **Finding / Problem.** Two list-wide actions do more than the user expects, at once and without a way back. "Clear completed downloads" removes failed and cancelled rows too, with their partial files. "Cancel all" stops everything and deletes the partial files of all unfinished downloads. **Usability: error prevention and user control. The Android design rules ask for a confirmation or an Undo in the same case.**
2. **Classification and evidence.** `VERIFIED` in code.
   - What "clear completed" removes: `src/main/services/QueueService.ts:485` — `i.status === QUEUE_STATUS.done || i.status === QUEUE_STATUS.cancelled || i.status === QUEUE_STATUS.error ? [i.id] : []`
   - It also deletes what a failed row could resume from: `src/main/services/QueueService.ts:488` — `if (item) await this.artifactCleanup.cleanup(item)`
   - A failed row can normally be tried again: `src/shared/queueActions.ts:12` — `retry: new Set(['error', 'cancelled']),`
   - The two texts: `src/shared/i18n/locales/en.json:446` — `"clearTitle": "Clear completed downloads",`; `src/shared/i18n/locales/en.json:1956` — `"pullsClear": "Clear completed",`
   - The start screen shows the button only when something is done, which strengthens the wrong meaning: `src/renderer/src/components/wizard/DeckPullsTray.tsx:27` — `{done > 0 ? (`
   - Both sit next to each other in one small menu, in the normal style: `src/renderer/src/components/queue/QueueManagerToolbar.tsx:146` — `<DropdownMenuItem onClick={onCancelAll} className="text-xs" data-testid="queue-cancel-all">`; `src/renderer/src/components/queue/QueueManagerToolbar.tsx:150` — `<DropdownMenuItem onClick={onClearCompleted} className="text-xs" data-testid="btn-clear-completed">`
   - "Cancel all" cleans every row: `src/main/services/QueueService.ts:409` — `if (item) await this.artifactCleanup.cleanup(item)`
   - No question and no Undo in between: `src/renderer/src/components/queue/QueueManagerTab.tsx:320` — `onCancelAll={() => void cancelAll()}`
3. **Affected component / screen / platform.** Desktop: Downloads toolbar menu, "Recent" list on the start screen. The single "Remove" in a row, in the bar for selected rows and in the details panel also runs at once.
4. **User scenario / trigger.** Thirty downloads end over night: 24 are done, 6 failed because the connection dropped. The user tidies the list with "Clear completed" and then looks for the failed ones to retry them.
5. **Technical and UX explanation.** In the code "completed" means "no longer running". In the interface it means "done", because the same word is used for the filter and the status. The menu gives no hint, and the entry is not marked as destructive.
6. **User impact.** The user loses the links of the failed videos and the data that was already loaded. A wrong click on "Cancel all", one line above, throws away hours of a slow connection. People with a tremor and people who use a switch or voice control hit the wrong neighbour more often.
7. **Severity.** `P2`. Lost work in a normal clean-up task. The finished files stay safe.
8. **Recommended fix.** Let "Clear completed" remove only rows with the status `done`, and add a second entry "Clear failed and cancelled". Ask with the existing `AlertDialog` before "Cancel all" when something is running or paused, and name the number of downloads. Give "Remove" and "Clear" a message with "Undo", as Android does. Mark "Cancel all" with the destructive style and a separator.
9. **Alternatives considered and risks.** Only changing the text to "Clear finished, failed and cancelled" is honest and cheap, but keeps the loss one click away. A question before each action slows down harmless cases; Undo is better there. Undo must delay the deletion of partial files for some seconds.
10. **Verification.** Service test: `clearCompleted` on a list with `done`, `error` and `cancelled` keeps the last two. Component test: "Cancel all" with one running row opens `getByRole('alertdialog')`, and nothing is cancelled before the confirmation.

#### UIUX-007: One press of Escape throws away all changes in the profile editor

1. **Finding / Problem.** The profile editor closes at once on Escape, on a click beside it, on X and on "Cancel", also when something was changed. **Usability: error prevention. The wizard itself asks before it replaces changes.**
2. **Classification and evidence.** `VERIFIED (measured)` for Escape in a simulated page: after a new name was typed, the editor closed without a question. The other ways are `VERIFIED` by reading.
   - Every way out goes through the same line: `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:176` — `<Sheet open={open} onOpenChange={onOpenChange}>`
   - `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:251` — `onCancel={() => onOpenChange(false)}`
   - The changes live only in the open editor: `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:143` — `const [draft, setDraft] = useState(() => createDownloadProfileDraft(`
   - The example to follow: `src/renderer/src/components/wizard/format/WizardProfileLine.tsx:194` — `<AlertDialogContent data-testid="wizard-profile-switch-dialog">`
3. **Affected component / screen / platform.** Desktop, profile editor with its four tabs.
4. **User scenario / trigger.** The user sets quality, subtitles and folder on three tabs, opens a list and presses Escape twice to close it.
5. **Technical and UX explanation.** The side sheet uses the normal behaviour of a dialog. For a form with many fields, that is too easy to trigger.
6. **User impact.** Several minutes of work are lost. People who use a keyboard, a switch or voice control press Escape more often, because it is their way out of menus.
7. **Severity.** `P2`. Lost input in a normal task; nothing that was saved before is touched.
8. **Recommended fix.** Compare the draft with its first state. If they differ, ask with `AlertDialog`: "Keep editing" (first focus) or "Discard changes". Without changes, close at once as today.
9. **Alternatives considered and risks.** Ignoring only Escape and the click beside it while there are changes needs no new text, but "Cancel" would still discard. Saving each change at once, as the other settings do, would be a larger redesign.
10. **Verification.** Component test: type a name, press Escape, expect `getByRole('alertdialog')` and the editor still open. Second test: without a change, Escape closes it.

#### UIUX-008: Deleting or resetting a profile happens at once, and the button does not say which profile

1. **Finding / Problem.** One click on the bin deletes a profile. One click on "Reset" throws away all changes of a built-in one. There is no question and no Undo. The button is called "Remove", without the name of the profile. **WCAG 2.4.6 Headings and Labels (AA); usability: error prevention.**
2. **Classification and evidence.** `VERIFIED (measured)` for delete in a simulated page: one click, no dialog, profile gone, focus lost. Reset is `VERIFIED` by reading.
   - `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:310` — `onClick={() => onRemove(profile)}`; `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:311` — `aria-label={isCustom ? t('wizard.url.profile.remove') : t('wizard.url.profile.reset')}`
   - `src/renderer/src/components/wizard/DownloadProfilesHome.tsx:144` — `onRemove={profile => void removeDownloadProfile(profile.id)}`
   - Reset in the editor: `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:273` — `<Button type="button" variant="ghost" onClick={() => void onReset()}`
   - The switch in the same card has the name in its label: `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:333` — `aria-label={t('wizard.url.profile.enableToggleAria', {profileName: name})}`
3. **Affected component / screen / platform.** Desktop, Profiles, library and editor.
4. **User scenario / trigger.** The user wants to press "Edit" and hits the bin beside it.
5. **Technical and UX explanation.** The same icon button deletes an own profile or resets a built-in one. Both call the store directly.
6. **User impact.** A profile with folder, file name rule and formats must be built again from memory. With 14 profiles a screen reader lists 14 times "Edit" and 13 times "Use", so the wrong one is easy to hit. FUNC-052 describes what else can go wrong after deleting.
7. **Severity.** `P2`. Permanent loss of user data with one click, on a main screen.
8. **Recommended fix.** Show a message "Profile “X” deleted" with "Undo" for about eight seconds. Put the profile name into the labels: "Remove X", "Edit X", "Use X".
9. **Alternatives considered and risks.** A question with `AlertDialog` is easier to build and safer, but interrupts. Undo must bring back the order, the pins and the active profile.
10. **Verification.** Component tests: `getByRole('button', {name: 'Remove Mine'})`; after the click and "Undo", the profile is at the same place with the same pin.

#### UIUX-009: The "back" link of the wizard deletes the loaded playlist, while the navigation bar keeps it

1. **Finding / Problem.** Two ways lead out of the wizard. The navigation bar keeps everything. The link at the top left, which looks like a way back, deletes the list, the selection and the settings for each video, without a question. **Usability: consistency and error prevention.**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: on the review step of three videos, one click left no videos and an empty link field.
   - `src/renderer/src/components/wizard/WizardHeader.tsx:50` — `<Button type="button" variant="outline" size="sm" onClick={onExitWizard} data-testid="wizard-header-back"`
   - `src/renderer/src/components/layout/WizardPanel.tsx:102` — `function handleExitWizard(): void {`; its last line is `reset()` (107)
   - The reset empties the link as well: `src/renderer/src/store/wizard/commands.ts:27` — `wizardUrl: '',`
   - A comment in the project says that leaving should keep the work: `src/renderer/src/store/wizard/wizardDialogs.ts:12` — `// way keeps what the wizard has already fetched rather than discarding it.`
3. **Affected component / screen / platform.** Desktop, all wizard steps.
4. **User scenario / trigger.** The user has loaded a playlist with 300 videos, removed 40, and wants to look at the link again.
5. **Technical and UX explanation.** One function serves for "leave" and for "start again". ARCH-009 describes the opposite case, where the wizard pulls the user back.
6. **User impact.** Minutes of loading and choosing are lost, and the site is asked again, which can lead to a limit.
7. **Severity.** `P2`. Lost work in the main flow through a button that looks harmless.
8. **Recommended fix.** Let the link keep the state, as the navigation bar does, and show "Continue your download" on the start screen. Add a separate "Start over".
9. **Alternatives considered and risks.** Asking only when there is a list or a change is smaller, but keeps two rules for the same step. If the state is kept, a new link must replace it without extra steps.
10. **Verification.** Component test: select videos, press the button with the name of the start screen, expect `playlistItems` to be unchanged. Second test: "Start over" empties it.

#### UIUX-010: System buttons and the keyboard can cover the end of sheets, Settings and Explore's bar

1. **Finding / Problem.** Creelbox draws behind the system bars. Several screens do not leave room for them. **`dev-docs/android-design.md` section 2 (insets and open keyboard).** MOD-021 is about three competing mechanisms, not about these missing rules.
2. **Classification and evidence.** The missing rules are `VERIFIED` in the style sheet, the effect is `LIKELY`. Sizes are for the bar with three buttons (48 dp).
   - The rule: `dev-docs/android-design.md:94` — `bottom navigation and sheet footers pad`; `dev-docs/android-design.md:100` — `lift focused inputs and Explore's bottom omnibar above`
   - **Sheets without a footer** (profile picker, found links): `apps/android/src/ui/androidPrototype.css:1010` — `padding: 16px 20px 22px;`. 26 of 48 px of the last button are covered.
   - **Settings** is fixed on the whole screen, so the side spaces of the shell do not count: `apps/android/src/ui/androidPrototype.css:821` — `position: fixed;`. Held sideways, the buttons of the system lie over the switches at the edge.
   - **Tablets and sideways:** the navigation moves to the side (`apps/android/src/ui/androidPrototype.css:319` — `@media (min-width: 680px), (max-height: 480px) and (min-width: 520px) {`) and takes the only space at the bottom with it. The bar of Explore has just `apps/android/src/ui/androidPrototype.css:748` — `padding: 6px 8px;`, so 42 of 48 px of its buttons are covered.
   - **Keyboard:** only the page itself makes room (`apps/android/src/ui/androidPrototype.css:130` — `padding-bottom: var(--inset-ime);`). Sheets are fixed and do not move, so "Save Profile" is hidden while the name is typed.
3. **Affected component / screen / platform.** Android 8 to 17, mainly with three system buttons, on tablets, held sideways, or with an open keyboard.
4. **User scenario / trigger.** A tablet with three-button navigation: open Explore and tap "Back" in its bar.
5. **Technical and UX explanation.** The bars at the bottom were given room one by one. Places without such a bar, and the change to the side rail, were missed.
6. **User impact.** The last entries of a sheet are hard to hit, or the tap goes to "Home" of the system and the app disappears. On affected tablets Explore can hardly be used. Large text and motor impairments make it worse.
7. **Severity.** `P2`. It hinders normal tasks on some devices. If a device check shows that Explore's bar is really covered on tablets, it is `P1` there.
8. **Recommended fix.** `padding-bottom: calc(22px + var(--inset-bottom))` for sheets without footer, all four spaces on `.cb-settings-overlay`, `padding-bottom: var(--inset-bottom)` on the bar of Explore in the rail layout, and `padding-bottom: var(--inset-ime)` on `.cb-sheet-bg`.
9. **Alternatives considered and risks.** Capacitor can set such spaces itself (MOD-021), but the rules in the style sheet are missing in both cases. Avoid a double space where a footer exists.
10. **Verification.** `postcss` test for the four rules. Then a device or emulator with three-button navigation: phone upright and sideways, tablet, keyboard open in the profile editor.

#### UIUX-011: In the playlist list, each second checkbox does nothing with the space bar

1. **Finding / Problem.** Every video row is a checkbox that contains another checkbox, a select list and a menu. Both checkboxes can take the focus. Pressing space on the inner one switches the video on and off again at once. **WCAG 2.1.1 Keyboard (A) and 4.1.2 Name, Role, Value (A).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: one row has two tab stops with the role checkbox. Space on the inner one calls `onSelectedChange` twice, first with `true`, then with `false`. Space on the row works. The inner checkbox has no name.
   - The row: `src/renderer/src/components/wizard/PlaylistItemRow.tsx:84` — `role="checkbox"`; `src/renderer/src/components/wizard/PlaylistItemRow.tsx:95` — `onSelectedChange(entry.id, !checked)`
   - The inner checkbox stops clicks, but not keys: `src/renderer/src/components/wizard/PlaylistItemRow.tsx:99` — `<Checkbox checked={checked} disabled={isPlaylistRow} onCheckedChange={v => onSelectedChange(entry.id, !!v)} onClick={e => e.stopPropagation()} />`
   - The select list in the same row has no name: `src/renderer/src/components/wizard/PlaylistItemRow.tsx:129` — `<SelectTrigger size="sm" onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}`
3. **Affected component / screen / platform.** Desktop, wizard, step "Videos" of playlists and link lists.
4. **User scenario / trigger.** Press Tab until the small box of a video has the focus, then press space.
5. **Technical and UX explanation.** The key press travels up to the row, which switches the video on. When the key is released, the library treats it as a click on the box, which switches it off.
6. **User impact.** Keyboard users see that the box flickers and stays as it was. Screen reader users hear a nameless checkbox inside another one. In a list of 200 videos, half of the tab stops are of this kind.
7. **Severity.** `P2`. Level A failure on a main step; the row itself works as a way around it.
8. **Recommended fix.** Take the role, the tab stop and the key handling away from the row. Keep the shared `Checkbox` as the only control and give it the title of the video as its name. A mouse click on the row can stay. Give the select list the name "Profile for {title}".
9. **Alternatives considered and risks.** Hiding the inner box from keyboard and assistive technology is a smaller change, but the select list would still sit inside a checkbox. Tests that read `aria-checked` from the row must change.
10. **Verification.** Component test: `getAllByRole('checkbox', {name: /Video A/})` has length 1; `user.tab(); user.keyboard(' ')` changes the selection exactly once.

#### UIUX-012: Several fields have no name, and their errors are not linked to them

1. **Finding / Problem.** In some forms the visible label is only a text beside the field. Assistive technology reads "edit, number" without saying which one. **WCAG 1.3.1 (A), 3.3.2 Labels or Instructions (A), 4.1.2 (A), 3.3.1 Error Identification (A).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: the computed name is empty for the three number fields of the playlist range, the subfolder field, the own speed limit and the search for subtitle languages. (A browser may use the placeholder as a name; the three range fields have none.)
   - `src/renderer/src/components/wizard/PlaylistScopeControl.tsx:139` — `<FieldLabel size="sm">{t('wizard.url.playlistScope.itemsLabel')}</FieldLabel>`; no `htmlFor`. The fields: `src/renderer/src/components/wizard/PlaylistScopeControl.tsx:158` — `data-testid="playlist-scope-first-input"`; `src/renderer/src/components/wizard/PlaylistScopeControl.tsx:164` — `data-testid="playlist-scope-range-from"`; `src/renderer/src/components/wizard/PlaylistScopeControl.tsx:166` — `data-testid="playlist-scope-range-to"`
   - Subfolder, with an error that is not linked: `src/renderer/src/components/wizard/StepFolderConfirm.tsx:113` — `placeholder={t('wizard.folder.subfolder.placeholder')}`; `src/renderer/src/components/wizard/StepFolderConfirm.tsx:117` — `<FieldError>{t('wizard.folder.subfolder.invalid')}</FieldError>`
   - Speed limit: `src/renderer/src/components/shared/LimitRatePicker.tsx:94` — `placeholder={t('wizard.url.limitRate.customPlaceholder')}`
   - Done right: `src/renderer/src/components/shared/FilenameTemplateField.tsx:126` — `aria-invalid={error !== null} aria-describedby={error ? errorId : undefined}`
3. **Affected component / screen / platform.** Desktop: playlist range dialog, folder step, network settings, subtitle step.
4. **User scenario / trigger.** A screen reader user opens "Change range" of a playlist and wants the videos 20 to 40.
5. **Technical and UX explanation.** The shared field components do not connect label, field and error by themselves; each caller must do it. Some did, some did not. An error is spoken once when it appears, because it has `role="alert"`, but not when the user comes back to the field.
6. **User impact.** Blind users cannot tell "from" and "to" apart and may load the wrong part of a list. Voice control users cannot say the name of the field.
7. **Severity.** `P2`. Several level A failures in forms of the main flow; most have a placeholder that helps in part.
8. **Recommended fix.** Give each field an `id` and its label `htmlFor`, or `aria-label` where no label is visible ("From video", "To video"). Link errors with `aria-describedby` and set `aria-invalid`.
9. **Alternatives considered and risks.** Let `Field`, `FieldLabel` and `FieldError` share the ids by themselves. That repairs all callers at once and prevents new cases, but changes a shared component.
10. **Verification.** Component tests: `getByRole('spinbutton', {name: /from/i})`; `expect(subfolder).toHaveAccessibleDescription(...)` while invalid. A test that walks through all `input` elements of the settings and wizard screens and requires a name.

#### UIUX-013: The result of a link check is not announced

1. **Finding / Problem.** After a link is pasted, the app shows "Looking at the link…", then the video or "could not read". None of this reaches a screen reader. The full error step is silent, too. **WCAG 4.1.3 Status Messages (AA).**
2. **Classification and evidence.** `VERIFIED (measured)` for the error step in a simulated page: its text is in no live region, and the step has no heading. The other places are `VERIFIED` by reading.
   - `src/renderer/src/components/wizard/UrlPeekCard.tsx:61` — `{t(peek.status === 'loading' ? 'wizard.url.deck.peekLooking' : 'wizard.url.deck.peekFailed')}`
   - `src/renderer/src/components/wizard/StepError.tsx:44` — `<p className="text-sm text-foreground/80 max-w-sm" data-testid="error-message">`
   - The number of links in a list: `src/renderer/src/components/wizard/UrlBatchList.tsx:16` — `data-testid="deck-batch-summary"`
   - "No video selected" is only red text: `src/renderer/src/components/wizard/StepPlaylistItems.tsx:331` — `<p className="text-xs text-destructive">{t('wizard.playlist.noSelection')}</p>`
   - The opposite: while a playlist loads, a whole block with a running clock is live: `src/renderer/src/components/wizard/PlaylistProbeLoading.tsx:44` — `data-testid="playlist-probe-loading" aria-live="polite">`
3. **Affected component / screen / platform.** Desktop: start screen, wizard error step, playlist step.
4. **User scenario / trigger.** A screen reader user pastes a link that needs a sign-in.
5. **Technical and UX explanation.** The warnings with advice (cookies, limits) have `role="status"`. The plain result and the plain error were not marked. Together with the lost focus of UIUX-002, a failed check is completely silent.
6. **User impact.** Blind users do not know if they should wait, continue or paste again.
7. **Severity.** `P2`. A level AA failure at the start of the main flow.
8. **Recommended fix.** Put `role="status"` on the result under the link field and on the count of links. On the error step, focus a heading and use `role="alert"` for the message. In the loading block, make only the name of the phase live.
9. **Alternatives considered and risks.** One announcer for the whole app needs less markup later, but is new structure. Too many live texts are noisy, so the count needs a short delay.
10. **Verification.** Component tests: `await findByRole('status')` contains the failure text after a failed check; `getByRole('alert')` on the error step; the clock is outside of the live element.

#### UIUX-014: Progress, loading and results are not announced

1. **Finding / Problem.** While Creelbox checks a link, shows progress or reports a result, a screen reader gets little or nothing. **WCAG 4.1.3 Status Messages (AA) and 4.1.2 (A) for the progress bars.**
2. **Classification and evidence.** `VERIFIED (measured)`: while the format sheet loads, the page contains no element with `role="status"`, `aria-live`, `aria-busy` or `role="progressbar"` (simulated page). Whether TalkBack reads the short messages is open.
   - Checking a link, no live region: `apps/android/src/ui/InteractiveSheet.tsx:213` — `<div className="cb-card" style={{alignItems: 'center', padding: '24px 16px', gap: '10px'}}>`; the text is in line 215. The share sheet: `apps/android/src/AndroidApp.tsx:1283` — `<span>Inspecting playlist…</span>`
   - The progress bars are plain elements without role and value: `apps/android/src/ui/DownloadsScreen.tsx:169` — `` <div className={`cb-prog ``; `apps/android/src/ui/PullScreen.tsx:222` — `<div className="cb-prog">`
   - The search for an app update changes its line silently, while the engine card next to it is right: `apps/android/src/ui/SettingsScreen.tsx:302` — `Checking GitHub Releases…`; `apps/android/src/ui/EngineUpdateCard.tsx:31` — `role="status"`
   - The message bar is created together with its text, so there is no waiting live region: `apps/android/src/AndroidApp.tsx:1549` — `{toastState ? (`; `apps/android/src/AndroidApp.tsx:1550` — `<div className="cb-toast" role="status" aria-live="polite">`
   - An error of the profile name is not linked with the field and not announced: `apps/android/src/AndroidApp.tsx:1097` — `{profileDraftErr ? (`
   - Done right: the link field uses `role="alert"` for its error (`apps/android/src/ui/PullScreen.tsx:125` — `role="alert">`).
3. **Affected component / screen / platform.** Android: format sheet, share sheet, Downloads, start screen, profile editor, message bar.
4. **User scenario / trigger.** A TalkBack user pastes a link, opens "Interactive" and waits.
5. **Technical and UX explanation.** A live region is only read reliably if it exists before its text changes. The desktop has such an element for Explore (`ExploreAddressHintLive`).
6. **User impact.** Blind users do not know if the app works, is finished or failed.
7. **Severity.** `P2`. A level AA failure on the main screens, for users of screen readers.
8. **Recommended fix.** Keep one empty `role="status"` element in the shell and write messages into it. Add `role="progressbar"` with `aria-valuenow` and the title as name. Link the name error with `aria-describedby` and `aria-invalid`.
9. **Alternatives considered and risks.** Announcing each percent would be noise; announce only start, end and failure.
10. **Verification.** Testing Library: the `role="status"` element exists before the first message; after "Remove" it contains "Removed from queue"; `getByRole('progressbar', {name: title})` has `aria-valuenow`.

#### UIUX-015: Explore shows neither loading nor errors, and has no reload button

1. **Finding / Problem.** When a page loads slowly, hangs or fails, Explore says nothing and offers nothing. **Missing states; WCAG 4.1.3 Status Messages (AA) and 3.3.1 in spirit.**
2. **Classification and evidence.** `VERIFIED` in code. The native part sends both facts and understands the command, but no file in `apps/android/src` reads `loading` or `error` or sends `reload`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:259` — `put("loading", !atHome && tab.loading)`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:261` — `put("error",`; `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:314` — `"reload" -> {`
   - The bar has only "Back" or "Home": `apps/android/src/ui/ExploreScreen.tsx:131` — `aria-label="Back"`
   - The desktop shows a reason, a retry button and a way to Settings (`ExploreViewport.tsx`).
3. **Affected component / screen / platform.** Android, Explore.
4. **User scenario / trigger.** The user opens a site in a train with a weak connection.
5. **Technical and UX explanation.** The native side was built after the desktop's model. The interface was drawn after the prototype, which had no such states.
6. **User impact.** The user does not know if anything happens. To try again, the address must be entered again, which has its own fault (UIUX-016).
7. **Severity.** `P2`. A main screen without two of its basic states.
8. **Recommended fix.** A thin progress line above the bar (`role="progressbar"`), "Reload" or "Stop" in the address pill, and on failure a text with the reason and "Try again".
9. **Alternatives considered and risks.** Pulling the page down to reload is common, but cannot be found with TalkBack and competes with scrolling.
10. **Verification.** Component test for `ExploreScreen`: `loading: true` shows a progress bar; `error` shows an alert, and "Try again" sends `{kind: 'reload'}`.

#### UIUX-016: Explore's address field shows a few letters and stops following the input after "Go"

1. **Finding / Problem.** On a common phone the address field shows 4 to 8 characters, so the site cannot be recognised. After "Go", further typing is not shown. **Usability of a main control; `dev-docs/android-design.md` section 2 (never lose an active field).**
2. **Classification and evidence.** `VERIFIED (measured)`.
   - Width at 360 px: 136 px for the pill. Beside "Pull" about 65 px remain (8 characters), beside "12 found" about 38 px (4 characters). The value begins with `https://`.
   - Simulated page: after "Go" the field keeps the focus, but typing "second search" leaves the old address on screen. `apps/android/src/ui/ExploreScreen.tsx:80` — `setEditingAddress(false)`; `apps/android/src/ui/ExploreScreen.tsx:44` — `const displayedAddress = editingAddress ? addressDraft : viewState.url || ''`. Only a new focus event switches the editing on again, and nothing removes the focus.
   - When the field gets the focus, the old address is neither selected nor can it be cleared with a button.
3. **Affected component / screen / platform.** Android, Explore.
4. **User scenario / trigger.** Search for something, press "Go", then type a second search.
5. **Technical and UX explanation.** The field shows either the draft or the address of the page. "Go" switches to the address, although the cursor is still in the field.
6. **User impact.** Users cannot see on which site they are, also before they sign in there. A second search seems broken until they tap somewhere else.
7. **Severity.** `P2`. It hinders the normal use of a main screen, and the name of the site is a safety sign.
8. **Recommended fix.** Show only the name of the site when the field is not active. Select everything when it gets the focus. Call `blur()` after "Go", which also closes the keyboard. Move one button of the bar into a menu, which gives 52 px more.
9. **Alternatives considered and risks.** A second row for the address shows more, but costs 48 px of the page.
10. **Verification.** Component tests: after "Go" the field is not `document.activeElement`; for `https://vimeo.com/watch` the resting value is `vimeo.com`; after a second focus and typing, the typed text is shown.

#### UIUX-017: In the dark theme the red confirmation button has text with too little contrast

1. **Finding / Problem.** "Cancel download" and "Clear data" use white text on light red. In the dark theme this gives 2.69:1. **WCAG 1.4.3 (AA, 4.5:1).**
2. **Classification and evidence.** `VERIFIED (measured)`: `#ffffff` on `#fb7185` = **2.69:1**. Light theme: `#ffffff` on `#b91c1c` = 6.47:1.
   - `apps/android/src/ui/androidPrototype.css:1093` — `color: #fff;`
   - The red of the dark theme: `apps/android/src/ui/androidPrototype.css:47` — `--err: #fb7185;`
3. **Affected component / screen / platform.** Android, dark theme (the default): both confirmation dialogs.
4. **User scenario / trigger.** The user taps "Cancel" on a running download and reads the question.
5. **Technical and UX explanation.** The colour was made light so that it can be read as text on dark surfaces. As a fill under white text it is too light.
6. **User impact.** The text of the one button that destroys something is the hardest to read. Users with low vision may confuse the two buttons.
7. **Severity.** `P2`. It fails AA clearly, in the default theme, on the button with the largest effect.
8. **Recommended fix.** Use dark text in the dark theme: `color: var(--cta-fg)` (`#071b18` on `#fb7185` = 6.6:1), or a token `--err-fill` with a darker red for filled buttons.
9. **Alternatives considered and risks.** A darker `--err` for everything would break the error text on dark cards.
10. **Verification.** Extend the contrast test to `androidPrototype.css`. At present no contrast test reads this file. Pair: text and background of `.cb-btn-danger`, both themes.

#### UIUX-018: Error and warning labels do not reach the required contrast in the light theme

1. **Finding / Problem.** Red and orange text on its own pale tint is used for the status in Downloads, for the retry buttons and for destructive buttons. In the light theme these pairs are between 3.35:1 and 4.27:1 at text sizes of 11 to 14 px. **WCAG 1.4.3 Contrast (Minimum), AA (4.5:1).**
2. **Classification and evidence.** `VERIFIED (measured)`. Light theme, text on tint over the surface where it is used: error badge **4.11:1** on a card, **3.80:1** on a queue card; retry button **3.81:1**, with the mouse over it **3.35:1**; warning badge **3.87:1** on a card and on the navigation bar, **3.59:1** on a queue card; repair title **4.30:1**; error text in the update bar **4.43:1**. Dark theme: destructive button with the mouse over it **3.81:1**, error badge on a queue card **4.15:1**; the others pass.
   - `src/renderer/src/components/ui/badge.tsx:15` — `destructive: 'bg-destructive/10 text-destructive`; `src/renderer/src/components/ui/badge.tsx:20` — `warning: 'bg-warning/12 text-warning',`
   - `src/renderer/src/components/ui/button.variants.ts:15` — `destructive: 'bg-destructive/10 text-destructive hover:bg-destructive/20`
   - `src/renderer/src/components/queue/QueueTopActions.tsx:44` — `className="border-destructive/45 bg-destructive/12 font-semibold text-destructive hover:bg-destructive/20"`
   - `src/renderer/src/components/queue/queueSelectionContext.tsx:71` — `border-destructive/45 bg-destructive/12 px-1.5 text-caption text-destructive`
   - `src/renderer/src/components/system/RepairPanel.tsx:183` — `<p className="flex items-center gap-2 font-medium text-warning">`
   - The tokens: `src/renderer/src/styles.css:1328` — `--destructive: hsl(0, 72%, 51%);`; `src/renderer/src/styles.css:1331` — `--warning: hsl(32, 95%, 36%);`
   - Close to the limit: info badge 4.49:1 on a queue card. Success passes everywhere (4.88:1 or more).
3. **Affected component / screen / platform.** Desktop, mainly light theme: Downloads (table, cards, details panel, top bar), navigation badge, repair screen, update bar, sign-out in Settings.
4. **User scenario / trigger.** A download fails or waits for a choice, and the user reads the small coloured label.
5. **Technical and UX explanation.** The two colours were tuned on plain white (4.79:1 and 4.51:1). The tint under the text then takes away what little was left. No test covers tints.
6. **User impact.** Failed and waiting downloads are the states a user has to act on, and they have the weakest text. Users with low vision are affected most. Each label also has an icon and words, so the meaning does not depend on colour.
7. **Severity.** `P2`. It fails AA on a main screen, in the states that matter most.
8. **Recommended fix.** Darken the two light tokens: `--destructive` to about 44% lightness and `--warning` to about 31%. With these values the resting pairs reach 4.5:1 on all three surfaces, computed at a tint of 10 to 12%. A tint of 20% still fails (3.99:1), so mark the hover state with the border and not with a stronger tint.
9. **Alternatives considered and risks.** Solid coloured labels with white text would pass, but `DESIGN.md` asks for a quiet tint. Larger text would need 18.66 px bold to use the 3:1 limit.
10. **Verification.** Extend the contrast test with every pair of status token and tint, on `--card`, `--background` and `--secondary`, both themes, 4.5:1.

#### UIUX-019: In the light theme a switch that is on is a lime shape with an invisible knob

1. **Finding / Problem.** A switch in the "on" position has a white knob on a lime track on a white card. Knob against track is 1.24:1 and track against card is 1.24:1. The position of the knob, which tells on from off, cannot be seen. **WCAG 1.4.11 Non-text Contrast, AA (3:1 needed); also 1.4.1, because only the colour of the track is left as a signal.**
2. **Classification and evidence.** `VERIFIED (measured)`. On: track `#a6ff00` against card `#ffffff` = **1.24:1**, knob `#ffffff` against track = **1.24:1**. Off: track `#98aea3` against card = 2.34:1, knob against track = 2.34:1. Dark theme, on: 13.4:1 and 14.17:1.
   - `src/renderer/src/components/ui/switch.tsx:19` — `className="pointer-events-none block rounded-full bg-white shadow-sm`
   - Only the dark theme gets a dark knob: `src/renderer/src/components/ui/switch.tsx:19` — `dark:data-checked:bg-primary-foreground`
   - The track: `src/renderer/src/styles.css:1336` — `--switch-off: hsl(150 12% 64%);`
3. **Affected component / screen / platform.** Desktop, light theme. The `Switch` primitive: every on/off setting in Settings, the profile editor, the output step, the Downloads toolbar and the URL screen.
4. **User scenario / trigger.** Open Settings in the light theme and check whether "Watch the clipboard" is on.
5. **Technical and UX explanation.** The dark theme already solves this with a dark knob on lime. The light theme kept the white knob from the component template.
6. **User impact.** Users with normal sight have to judge by the colour lime against grey. Users with low vision or a colour vision deficiency cannot tell which settings are on. Screen readers are not affected, the state is exposed by the primitive.
7. **Severity.** `P2`. A common control on a main screen fails AA in one theme; the grey "off" track still gives an indirect hint.
8. **Recommended fix.** Use the dark knob in both themes: `data-checked:bg-primary-foreground` without `dark:` (14.17:1 against the track). Give the "on" track a 1 px border in `--accent-border` (12.16:1 against the card). Make `--switch-off` darker, to 52% lightness (3.33:1 on a card, 3.08:1 on `--secondary`).
9. **Alternatives considered and risks.** A tick or a cross in the knob would add a shape, but the small size (14 px high) has no room. A dark green "on" track would also pass, but would remove the lime that marks "active" everywhere else.
10. **Verification.** Contrast unit test for the pairs knob/track and track/card in both states and themes, with 3:1 as the limit. Keep `toggle-styling-invariants.test.ts` green.

#### UIUX-020: In the light theme the chosen quality looks almost the same as the others

1. **Finding / Problem.** The video and audio choices in the format step are chips. The chosen chip is marked by a lime border at 55% and a lime fill at 12%. On a white card these have contrasts of 1.15:1 and 1.03:1. The label stays nearly black in both states. **WCAG 1.4.11 (state of a control, 3:1), AA; and 1.4.1 Use of Color, A.**
2. **Classification and evidence.** `VERIFIED (measured)`. Border `#ceff73` against `#ffffff` = **1.15:1**, fill `#f4ffe0` against `#ffffff` = **1.03:1**. Dark theme: border 4.93:1.
   - `src/renderer/src/components/ui/radio-group.tsx:41` — `'data-checked:border-primary/55 data-checked:bg-primary/12 data-checked:text-selected-foreground`
   - Used for each video and audio line: `src/renderer/src/components/wizard/format/FormatLine.tsx:91` — `<RadioGroupChip value={value} aria-label={name}`
   - The older toggle does it better, with a border at 12.16:1 in light: `src/renderer/src/styles.css:1334` — `--accent-border: var(--selected-foreground);`
   - The same lime-only border marks the chosen theme card: `src/renderer/src/components/system/ThemeToggle.tsx:93` — `active ? 'border-primary bg-accent text-foreground'`
   - and the active profile card, together with a badge: `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:215` — `active ? 'card-active-fill border-primary shadow-accent-soft'`
3. **Affected component / screen / platform.** Desktop, light theme. `RadioGroupChip` in the format step; theme cards in Settings; profile and preset cards (these also have words or a tick, so they are less affected).
4. **User scenario / trigger.** In the light theme, open a video, go to "Format and quality" and look which resolution is chosen.
5. **Technical and UX explanation.** Two components show "selected" in two ways. `Toggle` uses `--accent-border`, which changes to dark green in the light theme. `RadioGroupChip` uses the lime itself, which has no contrast on white.
6. **User impact.** The user cannot check the most important choice of the wizard at a glance, and may download the wrong quality. Users with low vision cannot see it at all. Screen readers announce the state correctly.
7. **Severity.** `P2`. It affects a main step for all users of the light theme; the summary at the side still names the choice.
8. **Recommended fix.** Use the shared tokens: `data-checked:border-accent-border data-checked:bg-accent`. Add a small tick (`Check`, 12 px) at the start of the chosen chip, so the state is a shape and not only a colour. Use the same border for the theme cards.
9. **Alternatives considered and risks.** Only a stronger fill would need a colour that is not in the brand kit. Bold text for the chosen chip changes its width, and the grid would jump.
10. **Verification.** Extend the contrast test with `--accent-border` on `--card`, 3:1. Component test: the chosen chip contains the tick, the others do not. Compare the format step in both themes.

#### UIUX-021: Empty checkboxes, "off" switches and input fields are hardly visible against their background

1. **Finding / Problem.** The outline is the only thing that shows an empty checkbox. It has a contrast of 1.34:1 to 1.45:1 in the light theme and 1.62:1 in the dark one. Input fields and outline buttons use the same line colours. **WCAG 1.4.11 Non-text Contrast, AA (3:1 for the parts needed to recognise a control).**
2. **Classification and evidence.** `VERIFIED (measured)`. Checkbox border: light **1.45:1** on a card and **1.34:1** on a queue card, dark **1.62:1** and **1.63:1**. Input border: light 1.43:1 on a card and 1.37:1 on the background, dark 1.62:1 and 1.59:1. Radio circle: light 2.62:1, dark 3.65:1 (passes). Switch "off": light 2.34:1, dark 1.89:1 for the track, but the light knob in the dark theme passes with 8.28:1. Focus border of a destructive button: 1.91:1 and 1.95:1, but the 2 px outline next to it passes (11.95:1).
   - `src/renderer/src/components/ui/checkbox.tsx:13` — `border-[1.5px] border-border-strong bg-[var(--field-bg)]`
   - The box has the same white as the card, so the fill does not help: `src/renderer/src/styles.css:1354` — `--field-bg: var(--card);`
   - `src/renderer/src/styles/minimal.css:25` — `--border-strong: #c6dbd0;`; `src/renderer/src/styles/minimal.css:33` — `--line: #c8dcd0;`
   - The Explore list draws its own checkbox with the same border: `src/renderer/src/components/explore/ExploreSniffer.tsx:58` — `'border-border-strong bg-input'`
3. **Affected component / screen / platform.** Desktop, both themes: selection boxes in Downloads and playlists, check rows in the profile editor, all text fields.
4. **User scenario / trigger.** A user looks for a way to select several downloads or videos of a playlist.
5. **Technical and UX explanation.** The same soft hairline is used for decoration and for controls. A decorative line has no minimum. A line that is the control has one. For text fields the case is weaker, because a label or a placeholder also shows where the field is; checkboxes have nothing else.
6. **User impact.** Users with low vision, or anyone on a poor or bright screen, may not notice that rows can be selected. This hides "retry", "remove" and "move" for several rows.
7. **Severity.** `P2`. A level AA failure of a basic control on two main screens, in both themes.
8. **Recommended fix.** Add one token for the edge of controls, for example `--control-edge` with a contrast of at least 3:1. Computed examples: light `#6f887d` (3.53 to 3.82:1), dark `#66817a` (3.54 to 4.23:1), and use it in `checkbox.tsx`, `radio-group.tsx`, the "off" switch and the list in Explore. Text fields may follow in a second step. Leave `--border` for cards as it is.
9. **Alternatives considered and risks.** Making `--border-strong` darker everywhere changes the look of all cards and buttons. A grey fill in the box would also need 3:1 and would look disabled.
10. **Verification.** Contrast test: `--control-edge` on `--card`, `--secondary` and `--background`, 3:1, both themes. Snapshot of the kit page (`?kit`) for a look at all controls.

#### UIUX-022: Four fields and the column handles lose their focus mark in the light theme

1. **Finding / Problem.** The app draws a good dark green focus ring in the light theme. Five places replace it with a lime line, which has 1.18:1 to 1.24:1 on the light surfaces. **WCAG 1.4.11 (3:1 for the focus mark) and 2.4.7 Focus Visible, AA.** In the text fields the blinking text cursor is still there. The handles that resize a column have no other mark.
2. **Classification and evidence.** `VERIFIED (measured)`. Lime against white: **1.24:1**, against the background **1.18:1**. The normal ring `#0e3e2f` has 11.39:1 and 11.95:1.
   - The reason is written next to the token: `src/renderer/src/styles.css:1339` — `--ring: hsl(161 63% 15%);`
   - Column handle, no outline and a 1 px lime line: `src/renderer/src/components/queue/QueueTableHeaderRow.tsx:190` — `focus-visible:outline-none focus-visible:after:bg-primary`
   - Address field in Explore, which overrides the ring of `InputGroup`: `src/renderer/src/styles.css:1595` — `border-color: var(--primary);`; `src/renderer/src/styles.css:1596` — `box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 13%, transparent);`
   - Settings search: `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:92` — `focus-within:border-primary`
   - Profile search: `src/renderer/src/components/wizard/ProfileLibraryToolbar.tsx:55` — `focus-within:border-primary`
   - The link field on the start screen: `src/renderer/src/components/wizard/UrlStreamDeck.tsx:274` — `focus-within:border-primary`
3. **Affected component / screen / platform.** Desktop, light theme: Downloads table header, Explore address field, Settings search, profile search, link field.
4. **User scenario / trigger.** A keyboard user moves with Tab through the header of the Downloads table in the light theme.
5. **Technical and UX explanation.** Rules in the unlayered part of `styles.css` win over the utility classes of the shared input group, so the correct ring is removed. The other places were styled by hand and use the brand colour directly.
6. **User impact.** Keyboard users lose the place where they are. Every column of the Downloads table has such a handle except the last, so Tab seems to do nothing several times in one pass.
7. **Severity.** `P2`. A level AA failure for keyboard users on main screens, in one theme.
8. **Recommended fix.** Use `--ring` in all five places: `focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50`, as `InputGroup` does. For the handle: `focus-visible:after:w-0.5 focus-visible:after:bg-ring`. In the dark theme `--ring` is lime, so nothing changes there.
9. **Alternatives considered and risks.** Removing the special style of the address field and using `InputGroup` as it is would be simpler still, but loses the rounded shape that the prototype asks for.
10. **Verification.** Source test: no `focus*:*primary` class and no `:focus` rule with `var(--primary)` outside dark-only blocks. Browser test in the light theme: focus the handle and compare the computed colour with `--ring`.

#### UIUX-023: In the light theme, focus marks and switches are drawn in lime on white

1. **Finding / Problem.** The mark of the active field and the "on" state of a switch use lime, which is almost invisible on white. **WCAG 1.4.11 Non-text Contrast (AA, 3:1), 2.4.7 Focus Visible (AA).** The desktop has the same fault: UIUX-022, UIUX-019.
2. **Classification and evidence.** `VERIFIED (measured)`: lime `#a6ff00` against the card `#ffffff` **1.24:1**, against the canvas `#f6faf7` **1.17:1**, against the border it replaces `#dce9e1` **1.00:1**. Dark theme: 12 to 14:1.
   - Link field: `apps/android/src/ui/androidPrototype.css:550` — `border-color: var(--accent);`, together with `apps/android/src/ui/androidPrototype.css:544` — `outline: none;`. The search fields: `apps/android/src/ui/androidPrototype.css:808` — `border-color: var(--accent);`
   - The address field in Explore has no mark at all, in both themes: `apps/android/src/ui/androidPrototype.css:773` — `outline: none;`
   - Switch, on: `apps/android/src/ui/androidPrototype.css:933` — `background: var(--accent);`. Only the round thumb can be seen (14.35:1), so its position is the only sign.
   - The resting outline of all fields has 1.25 to 1.74:1 in both themes. This is weaker than on the desktop (UIUX-021), because an icon, a placeholder or a label also marks each field.
   - The end of the progress bar is 1.11:1 against its track. The percentage is also written: `apps/android/src/ui/androidPrototype.css:622` — `background: linear-gradient(90deg, #16a34a, #a6ff00);`
3. **Affected component / screen / platform.** Android, light theme: start screen, Downloads, Settings, Explore, format sheet.
4. **User scenario / trigger.** A user with a hardware keyboard, or with low vision, moves between the fields of the start screen in daylight.
5. **Technical and UX explanation.** The colours were chosen on dark surfaces, where lime is very clear. The project already knows the problem: a comment beside the focus colour of the desktop says that lime on white cannot be seen (`src/renderer/src/styles.css:1338`).
6. **User impact.** Users with low vision do not see which field is active, apart from the thin text cursor, and must judge a switch by the place of its thumb.
7. **Severity.** `P2`. Clear failures on main screens. The light theme must be chosen by the user; the default is dark.
8. **Recommended fix.** Use the existing token `--border-acc` (dark green `#0e3d2e` in light, 12.16:1) for the focus and for the switch that is on. Add `.cb-exp-pill:focus-within`. End the bar in dark green in the light theme.
9. **Alternatives considered and risks.** A ring of 2 px in the text colour is the simplest solution, but has less of the brand.
10. **Verification.** Contrast test for `androidPrototype.css`: focus border, switch on, switch off and progress at 3:1 or more in both themes. `postcss` test: each `outline: none` has a `:focus` or `:focus-within` rule.

#### UIUX-024: Two side panels cover the screen but do not behave as dialogs for keyboard and screen reader

1. **Finding / Problem.** In a window up to 1,099 px wide, the details panel of Downloads lies over the page with a dark backdrop. The list of found videos in Explore does the same below 896 px. Neither has the role of a dialog, moves the focus into the panel, keeps it there, or gives it back. **WCAG 2.4.3 Focus Order (A), 4.1.2 Name, Role, Value (A).**
2. **Classification and evidence.** `VERIFIED` in code. The default window is 1,024 px wide, so for Downloads this is the normal case.
   - `src/renderer/src/components/queue/QueueManagerTab.tsx:37` — `const INSPECTOR_OVERLAY_MAX_WIDTH = 1099`
   - Backdrop and panel: `src/renderer/src/components/queue/QueueManagerTab.tsx:392` — `<div className="dialog-backdrop fixed inset-0 z-40 h-dvh w-screen" aria-hidden="true" onClick={() => setInspectorOpen(false)}`
   - `src/renderer/src/components/queue/QueueManagerTab.tsx:393` — `className="fixed inset-y-0 end-0 z-50 h-dvh w-84 max-w-[calc(100vw-1rem)] shadow-2xl"`
   - The panel is a plain landmark: `src/renderer/src/components/console/Inspector.tsx:35` — `<aside aria-label={label} className={cn('console-side flex min-h-0 min-w-0 flex-col', className)}`
   - Explore: `src/renderer/src/components/explore/ExploreSniffer.tsx:25` — `<div className="explore-sniffer-backdrop absolute inset-0 z-10 @4xl:hidden" aria-hidden onClick={onClose}`
   - Escape is a listener on the whole window: `src/renderer/src/components/queue/QueueManagerTab.tsx:83` — `if (event.key === 'Escape') setInspectorOpen(false)`; `src/renderer/src/components/explore/ExploreSniffer.tsx:17` — `if (event.key === 'Escape') onClose()`
3. **Affected component / screen / platform.** Desktop: Downloads (`QueueInspector`) at 720 to 1,099 px, Explore (`ExploreSniffer`) below 896 px of page width.
4. **User scenario / trigger.** The user opens the details with the keyboard, in the default window.
5. **Technical and UX explanation.** The backdrop stops the mouse, but Tab still walks through the covered table. The panel comes after the whole table in the page order, so with a long queue the user passes many hidden controls before reaching it. After closing, the focus is wherever it was. Because Escape is heard on the window, one key press can close more than one layer: the cinema mode of Explore has its own listener for the same key (`src/renderer/src/components/explore/ExploreTab.tsx:85` — `if (event.key === 'Escape') setExploreFocusMode(false)`).
6. **User impact.** Keyboard users work on controls they cannot see. Screen reader users get no message that something opened. "Retry", "Open folder" and "Remove" in the panel are hard to reach.
7. **Severity.** `P2`. Level A failures on a main screen at the default size; the same actions exist in the row and in the bar for selected rows.
8. **Recommended fix.** Use the existing `Sheet` primitive for both overlay forms and keep the plain `aside` for the docked form. `Sheet` brings role, focus, return of focus, `aria-modal` and Escape for the top layer only. The wizard already does this for its summary panel (`src/renderer/src/components/layout/WizardPanel.tsx:138` — `<Sheet open={blueprintSheetOpen} onOpenChange={setBlueprintSheetOpen}>`).
9. **Alternatives considered and risks.** Adding `role="dialog"` and a hand-made focus trap repeats what the library does and is easy to get wrong.
10. **Verification.** Component test at a width of 1,024 px: open the details, expect `getByRole('dialog')` to contain `document.activeElement`; press Escape, expect the focus back on the button. Keyboard test: Tab does not leave the panel.

#### UIUX-025: The start and repair screen leaves the hidden app behind it in the Tab order

1. **Finding / Problem.** While the start screen or the repair screen covers the window, the complete app is already present behind it and can be reached with the keyboard. **WCAG 2.4.3 Focus Order (A) and 2.4.7 Focus Visible (AA).**
2. **Classification and evidence.** `VERIFIED` in code. The app shell is drawn before the start screen in the page, without `inert` or `aria-hidden`; a search finds `inert` only in the Explore preview.
   - `src/renderer/src/App.tsx:195` — `<AppShell showNudge={showNudge}>`
   - `src/renderer/src/App.tsx:201` — `{showStartupSplash && <ConnectedWarmupSplash />}`
   - The cover is a plain element: `src/renderer/src/components/system/WarmupSplash.tsx:169` — `className="splash-overlay"`
   - It turns into the repair screen when a needed tool cannot run: `src/renderer/src/components/system/WarmupSplash.tsx:246` — `{blocked ? <SplashRepair diagnostics={warmupDiagnostics} blocking={warmupBlocking} /> : null}`
   - The first button to reach there: `src/renderer/src/components/system/RepairPanel.tsx:190` — `<Button variant="glow" onClick={() => void repairWarmup()} disabled={warmupRunning} data-testid="repair-retry">`
3. **Affected component / screen / platform.** Desktop, both themes: start screen and `RepairPanel`.
4. **User scenario / trigger.** The first start fails, for example because yt-dlp was blocked. The user presses Tab to reach "Retry setup".
5. **Technical and UX explanation.** Tab goes through the title bar, the navigation, the link field and the status bar first, all of them covered. Enter can start an action in the hidden app. The opaque cover hides the focus ring.
6. **User impact.** Keyboard users must guess. Screen reader users hear the repair message, because it has `role="alert"`, but their focus stays in an app that does not work yet, and the repair buttons are at the end of the page.
7. **Severity.** `P2`. Level A failure on the one screen that a user needs when nothing else works. It is short during a normal start.
8. **Recommended fix.** Set `inert` on the element `app-content` and on the update bar while `splashDismissed` is false. When the repair screen appears, move the focus to its title (`tabIndex={-1}`).
9. **Alternatives considered and risks.** Not drawing the shell until the start is finished would also work, but loses the quick change to a ready app. A `Dialog` for the repair screen would need a second look for the same content.
10. **Verification.** Component test of `App` with a blocked start: `getByTestId('app-content')` has `inert`; after `userEvent.tab()` the focus is inside `splash-overlay` or the title bar. After the start screen is gone, `inert` is gone.

#### UIUX-026: "Interface size" does not change dialogs, menus, hints and messages, and the layout does not react to it

1. **Finding / Problem.** The setting makes the main area larger, but everything that opens on top keeps its old size. The rules for narrow windows also ignore it, so at 150% the wide layout is squeezed into two thirds of the room. **WCAG 1.4.4 Resize Text (AA) is not met by this setting, and the result is inconsistent.**
2. **Classification and evidence.** `VERIFIED` for the code; the squeezed layout is `LIKELY`, it was not looked at.
   - The size is applied to one element: `src/renderer/src/App.tsx:194` — `style={{zoom: uiZoom}} data-testid="ui-zoom"`
   - Dialogs, hints and messages are placed outside of it: `src/renderer/src/components/ui/dialog.tsx:36` — `<DialogPortal>`; `src/renderer/src/components/ui/tooltip.tsx:36` — `<TooltipPrimitive.Portal>`; `src/renderer/src/App.tsx:227` — `<Toaster theme={colorScheme} />`
   - The narrow-window rules ask for the real window width: `src/renderer/src/components/shared/useWidthBreakpoint.ts:25` — `window.matchMedia(maxWidthQuery(breakpoint))`; `src/renderer/src/components/layout/WizardPanel.tsx:130` — `min-[1020px]:grid-cols-[minmax(0,1fr)_320px]`
   - The largest value: `src/shared/schemas.ts:585` — `export const ZOOM_MAX = 1.5`
3. **Affected component / screen / platform.** Desktop, all screens. Dialogs, profile picker, menus, select lists, hints, toasts, start screen, title bar.
4. **User scenario / trigger.** A user with low vision sets the interface size to 150% and opens the profile editor, or a menu.
5. **Technical and UX explanation.** CSS `zoom` works on one part of the page. The library places popups directly in the page body. Media queries never see the zoom: a window of 1,024 px at 150% has 683 px for the content, but the rules for 1,024 px stay active. For example, the wizard would keep its 320 px side column. Only parts with container queries, such as Explore, adapt. The browser zoom (Ctrl and plus) does work for everything, but no text in the app mentions it.
6. **User impact.** Users who need larger text get large screens with small dialogs, error messages and hints. Text of 11 px in a menu stays at 11 px.
7. **Severity.** `P2`. The setting exists for people who need it, and fails them in the places that ask for decisions.
8. **Recommended fix.** Let the setting change the zoom of the whole window (`webContents.setZoomFactor`), as Ctrl and plus does. Then popups, start screen and layout rules follow. Allow up to 200%. The code that places the Explore page already handles the zoom of the window.
9. **Alternatives considered and risks.** Setting `zoom` on `:root` is a smaller change, but still leaves media queries wrong. Giving each popup its own `zoom` breaks the position maths of the library. Risk: the zoom from the keyboard and from Settings must become one value, or they multiply.
10. **Verification.** Component test: with `uiZoom` 1.5, an open dialog is inside the scaled part, or `setZoomFactor(1.5)` was sent. Browser test at 1,024 px and 150%: no horizontal overflow on the format step, and one column.

#### UIUX-027: Large dialogs can be higher than the window, and then their buttons cannot be reached

1. **Finding / Problem.** The shared dialog has no maximum height and does not scroll. If its content is higher than the window, the top and the bottom are cut off. **WCAG 1.4.10 Reflow and 1.4.4 Resize Text (AA).**
2. **Classification and evidence.** `LIKELY`. The missing limit is verified; the clipping was not seen on screen.
   - `src/renderer/src/components/ui/dialog.tsx:41` — `'fixed top-1/2 start-1/2 z-50 grid w-full max-w-[calc(100%-2rem)]`
   - `src/renderer/src/components/ui/alert-dialog.tsx:32` — `'group/alert-dialog-content fixed top-1/2 start-1/2 z-50 grid w-full`
   - Neither string contains `max-h-` or `overflow-`. Some dialogs add their own limit, others do not: `src/renderer/src/components/system/AboutDialog.tsx:31` — `<DialogContent data-testid="about-dialog">`; `src/renderer/src/components/system/ShareDialog.tsx:118` — `<DialogContent data-testid="share-dialog" className="sm:max-w-lg md:max-w-2xl">`
   - The window can be low in effect: `src/shared/constants.ts:97` — `export const WINDOW_MIN_HEIGHT = 760`, and Ctrl and plus enlarges the page. At 200% the minimum window has 380 px of layout height.
3. **Affected component / screen / platform.** Desktop: `Dialog` and `AlertDialog` and all dialogs that set no own limit.
4. **User scenario / trigger.** A user enlarges the page to 200% and opens "Share" or "About". Or a translation makes the text much longer.
5. **Technical and UX explanation.** The dialog is centred with a transform. What does not fit moves out of the window on both sides, and because the dialog is `fixed`, the page cannot scroll to it. PLAT-005 describes the related case that the window itself is higher than the screen.
6. **User impact.** Users with low vision who enlarge the page cannot reach "Close", "Send" or "Cancel" with the mouse. The keyboard still works, but the focus is outside of the visible area.
7. **Severity.** `P2`. It breaks at the zoom level that WCAG requires; at 100% it is not a problem.
8. **Recommended fix.** In both primitives: `max-h-[calc(100dvh-2rem)] overflow-y-auto`, and keep header and footer in view for long dialogs (`grid-rows-[auto_minmax(0,1fr)_auto]`).
9. **Alternatives considered and risks.** Limits in each dialog, as today, will be forgotten again. Risk: dialogs with their own scroll area must not get a second scroll bar.
10. **Verification.** Browser test: window of 720 × 760 at zoom 2, open each dialog from the kit page, expect the box inside the window and the last button reachable by scrolling.

#### UIUX-028: With the largest text size, labels collide and a question can lose its buttons

1. **Finding / Problem.** Android lets users double the text size. Several rows have a fixed layout that cannot grow. **WCAG 1.4.4 Resize Text (AA); `dev-docs/android-design.md` section 6 asks for 200%.** PLAT-035 covers only the restart after the change.
2. **Classification and evidence.** Widths are `VERIFIED (measured)` with the shipped fonts; the picture on a phone is `LIKELY`.
   - The rule: `dev-docs/android-design.md:230` — `` Android font scaling up to `200%` without clipping or horizontal overflow. ``
   - Navigation at 360 px: 83 px per entry. "Downloads" needs 93 px at 150% and 124 px at 200%: `apps/android/src/ui/androidPrototype.css:293` — `font-size: 12px;`, without a rule for wrapping or cutting.
   - Start screen at 200%: "Paste", "Batch" and "Clear" need 338 of 293 px.
   - Explore at 200%: "12 found" takes 120 of 136 px, so no address remains.
   - Confirmation: `apps/android/src/ui/androidPrototype.css:1077` — `max-width: 340px;`, without a largest height or scrolling. At 200% it is about 430 to 470 px high. A phone held sideways has about 320 px, so both buttons lie outside.
3. **Affected component / screen / platform.** Android, all screens, text size from about 150%.
4. **User scenario / trigger.** The user has set the largest text size and holds the phone sideways. "Clear Explore data" asks for a confirmation.
5. **Technical and UX explanation.** The styles are written for one size. Only the page body can scroll; fixed layers cannot.
6. **User impact.** Overlapping labels for people with low vision, the group this setting is made for. In the worst case a question cannot be answered with its buttons, only with Back.
7. **Severity.** `P2`. It fails a level AA criterion that the project has written down. `P1` for these users if the device check confirms the lost buttons.
8. **Recommended fix.** `max-height: 100%; overflow-y: auto` on `.cb-dialog`. `flex-wrap: wrap` on the rows of the start screen. Let navigation labels wrap or hide those of inactive entries at large sizes.
9. **Alternatives considered and risks.** Limiting the text size to 130% is quick, but breaks the criterion.
10. **Verification.** `postcss` test that `.cb-dialog` can scroll. Browser test at 360 × 640 px with doubled text: `scrollWidth <= clientWidth` for each `nav button`. On a phone: text size at maximum, sideways.

#### UIUX-029: Buttons are grey without saying why, also "Save" in the profile editor

1. **Finding / Problem.** Several important buttons are switched off without a reason. In the profile editor "Save" can be grey because of a mistake on another tab. The only sign is a red dot of 6 px. **`DESIGN.md` rule for disabled buttons; WCAG 1.4.1 Use of Color (A) for the dot, 3.3.1 Error Identification (A).**
2. **Classification and evidence.** `VERIFIED` in code.
   - `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:284` — `<Button variant="glow" type="button" onClick={() => void onSave()} disabled={saveDisabled}>`
   - The dot, hidden from assistive technology: `src/renderer/src/components/wizard/DownloadProfileEditor.tsx:206` — `<span className="size-1.5 shrink-0 rounded-full bg-destructive" aria-hidden />`
   - The rule: `DESIGN.md:348` — `` A button whose hint explains why it is disabled takes `focusableWhenDisabled` ``
   - "Add to queue" has a hint that can never open while it is off: `src/renderer/src/components/wizard/StepConfirm.tsx:220` — `data-testid="btn-add-to-queue" disabled={!review.allowedActions.addToQueue || isSubmittingToQueue}`
   - "Continue" in the playlist steps: `src/renderer/src/components/wizard/WizardStepFooterActions.tsx:47` — `disabled={continueDisabled}`
   - Done right one file further: `src/renderer/src/components/wizard/format/FormatFooter.tsx:62` — `disabled={continueBlocker !== null} focusableWhenDisabled`
   - Also the sign-out button in the Explore settings: `src/renderer/src/components/explore/ExploreSettingsPanel.tsx:73` — `disabled={!canSignOut}`
3. **Affected component / screen / platform.** Desktop: profile editor, review step, playlist steps, start screen without a link, Settings.
4. **User scenario / trigger.** In the editor, remove all subtitle languages, go to another tab, try to save.
5. **Technical and UX explanation.** A button that is switched off in the normal way cannot take the focus and gets no pointer events. So neither the keyboard nor a hint can explain it. The project has the solution and uses it in about half of the places.
6. **User impact.** Users look for the reason in the wrong place. Keyboard users jump over the button and may think it is missing. Users who cannot see red do not notice the dot.
7. **Severity.** `P2`. It blocks a normal task without explanation.
8. **Recommended fix.** Use the existing pattern everywhere: `Hint` with the reason and `focusableWhenDisabled`. Give the tab with a mistake the spoken text "needs attention" and an icon in place of the dot.
9. **Alternatives considered and risks.** Leave "Save" on, and on a click go to the first tab and field with a mistake. That is the best help, but more work.
10. **Verification.** Component test: with a mistake on the tab "Subtitles", the button "Save" can take the focus and has a description; `getByRole('tab', {name: /subtitles.*attention/i})`.

#### UIUX-030: "Quick Pull" looks idle while a playlist is being read

1. **Finding / Problem.** After "Quick Pull" on a playlist, a short message appears and vanishes. The check goes on without any sign. A second tap starts a second check. **Missing loading state on the main task; WCAG 4.1.3 (AA).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: after 2.75 seconds the message is gone while the check still runs; the button stays active; two taps give two checks.
   - `apps/android/src/AndroidApp.tsx:471` — `showToast('Loading playlist…')`; `apps/android/src/AndroidApp.tsx:472` — `await window.appApi.downloads.probe({url: rawUrl, playlistMode: 'playlist'})`
   - `apps/android/src/ui/PullScreen.tsx:188` — `className="cb-btn-cta" onClick={handleQuickPullClick}`
3. **Affected component / screen / platform.** Android, start screen; "Pull" in Explore uses the same way.
4. **User scenario / trigger.** Paste the link of a playlist with 150 videos and tap "Quick Pull".
5. **Technical and UX explanation.** Reading a list takes some seconds to a minute. The function waits, but keeps no state that the screen could show.
6. **User impact.** The app seems to have ignored the tap. Users tap again and load the site twice, or they leave.
7. **Severity.** `P2`. A main button without feedback in a normal task.
8. **Recommended fix.** Keep a state "reading": button off with the text "Loading playlist…", a status line that stays, and "Cancel". Ignore further taps until the answer is there.
9. **Alternatives considered and risks.** A temporary row in Downloads would also show it, and would survive a change of the screen, but it is a larger change.
10. **Verification.** Component test with a check that never answers: the button is off, the text is still visible after 10 seconds, and two taps give one call.

#### UIUX-031: Why a download waits is not read aloud, not in its details, and cut with larger text

1. **Finding / Problem.** The reason ("Waiting for Wi-Fi (metered data paused)") exists only as one small line in the row. The name of the row's button hides it from screen readers. **WCAG 1.3.1 (A), 1.4.4 Resize Text (AA).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: the computed name is only "Open details for First clip".
   - The label replaces everything inside: `apps/android/src/ui/DownloadsScreen.tsx:132` — `` aria-label={`Open details for ${it.title}`} ``
   - The only place that shows the reason, in one line with "…": `apps/android/src/ui/DownloadsScreen.tsx:138` — `{it.progressDetail ?? it.formatLabel}`. The details list only status, priority, format and folder.
   - The text: `apps/android/src/bridge/queueHolds.ts:15` — `wifi: 'Waiting for Wi-Fi (metered data paused)'`. At 360 px it needs 215 of 230 px, so it is cut as soon as the text is about 7% larger.
   - The same pattern hides format and folder on the start screen: `apps/android/src/ui/PullScreen.tsx:165` — `className="cb-recipe-strip" onClick={onOpenProfilePicker}`
3. **Affected component / screen / platform.** Android, Downloads and start screen.
4. **User scenario / trigger.** A download stops because the phone left the Wi-Fi. The user wants to know why.
5. **Technical and UX explanation.** `aria-label` always wins over the content of a button. The short text was meant as a help and became the only text.
6. **User impact.** A TalkBack user hears "Paused" without reason, speed or size. Users with larger text read "Waiting for Wi-Fi (met…". The details help nobody.
7. **Severity.** `P2`. Missing information in the most common question about a download.
8. **Recommended fix.** Remove the `aria-label` and add a hidden "Open details". Show the reason in the details and let the line in the row wrap to two lines.
9. **Alternatives considered and risks.** Putting the reason into the `aria-label` would change the name with each progress report. `aria-describedby` is better if the label must stay.
10. **Verification.** Component tests: name or description of the row's button contains "Waiting for Wi-Fi"; the details show the same text.

#### UIUX-032: Error messages disappear after 2.6 seconds

1. **Finding / Problem.** All short messages share one bar that vanishes after 2.6 seconds, also when they are the only report of an error. **WCAG 2.2.1 Timing Adjustable (A); usability: error messages.**
2. **Classification and evidence.** `VERIFIED` in code.
   - `apps/android/src/AndroidApp.tsx:303` — `undo ? 5000 : 2600`
   - A refused download is reported only here: `apps/android/src/AndroidApp.tsx:513` — `showToast(res.error.message)`. The text can contain a whole link.
   - The place where the diagnostics were saved is told only here: `apps/android/src/ui/SettingsScreen.tsx:111` — `if (res.ok) onToast(`
   - There is one slot, so a new message replaces an open "Undo": `apps/android/src/AndroidApp.tsx:297` — `const [toastState, setToastState]`
3. **Affected component / screen / platform.** Android, all screens.
4. **User scenario / trigger.** The user adds a link that is already in the queue and looks at the wrong corner of the screen.
5. **Technical and UX explanation.** A short time is fine for "Copied". The same time is used for errors and file paths.
6. **User impact.** Slow readers, people with low vision or learning difficulties and TalkBack users miss why something failed. "Undo" must be found within 5 seconds at the end of the page.
7. **Severity.** `P2`. The reason of an error is lost for a group of users, on main screens.
8. **Recommended fix.** Keep errors until they are closed or replaced by the next action. Give other texts at least 6 seconds. Stop the clock while the bar has the focus, and respect Android's setting "Time to take action". Keep an open "Undo" when a new message arrives.
9. **Alternatives considered and risks.** The five seconds for "Undo" are a written rule of the project (`dev-docs/android-design.md` section 5), so changing them needs a product decision. Lasting messages cover the bar of Explore and need a close button.
10. **Verification.** Component tests with a fake clock: an error is still there after 10 seconds; focus on "Undo" stops the clock; a second message does not remove an open "Undo".

#### UIUX-033: The main button of Explore is about 29 dp high instead of 48

1. **Finding / Problem.** "Pull" and "3 found" in the address bar of Explore are small pills. The project's rule and Android's guideline ask for 48 × 48 dp. **`dev-docs/android-design.md` section 6 (touch targets); WCAG 2.1 AA has no size rule; the 24 px of WCAG 2.2 (2.5.8) are met by the pill, but not by the address field and "Technical details".**
2. **Classification and evidence.** `VERIFIED (measured)` from the style sheet: 12 px text with about 15 px line height plus 2 × 7 px.
   - `apps/android/src/ui/androidPrototype.css:783` — `padding: 7px 12px;`; there is no `min-height` in `.cb-sniff-pill`.
   - `apps/android/src/ui/ExploreScreen.tsx:158` — `<button type="button" className="cb-sniff-pill" onClick={onOpenSniffSheet}>`; `apps/android/src/ui/ExploreScreen.tsx:162` — `<button type="button" className="cb-sniff-pill" onClick={() => onQuickPullUrl(viewState.url)}>`
   - The rule: `dev-docs/android-design.md:220` — `` and bottom-nav items — must have a minimum `48×48dp` hit area with at least `8dp` gap ``
   - Also below 48 dp: "Undo" with 44 (`apps/android/src/ui/androidPrototype.css:1057` — `min-height: 44px;`), the link to the cookie settings with 36 (`apps/android/src/ui/ExploreScreen.tsx:96` — `style={{minHeight: '36px', fontSize: '12.5px'}}`), and the buttons beside the address bar with 44 on phones under 360 dp (`apps/android/src/ui/androidPrototype.css:1245` — `min-width: 44px;`). The gap in that bar is 4 dp (`apps/android/src/ui/androidPrototype.css:751` — `gap: 4px;`).
   - Even smaller: the address field itself is only as high as its text, about 17 to 19 px, because the pill centres it (`apps/android/src/ui/androidPrototype.css:762` — `align-items: center;`) and does not react to taps beside it. "Technical details" in an error is about 17 px high (`apps/android/src/ui/ErrorNotice.tsx:55` — `<summary style=`).
3. **Affected component / screen / platform.** Android, Explore, address bar; message bar.
4. **User scenario / trigger.** The user has found a video in Explore and taps "Pull" with the thumb while walking.
5. **Technical and UX explanation.** The pill sits inside the address field, which is 48 dp high. A tap just above or below it does nothing, and a tap beside it hits the neighbour button 4 px away or the text field.
6. **User impact.** Missed taps on the most important button of the screen. People with a tremor or large fingers are hit most. Some misses open the keyboard, which covers half of the page.
7. **Severity.** `P2`. The main action of a main screen misses a written rule clearly.
8. **Recommended fix.** Give the pill `min-height: 48px` and keep the small look with a transparent border or a pseudo-element (`::before` with `inset: -10px 0`). Let the address field fill the pill (`align-self: stretch`). Give "Technical details" and "Undo" 48 px, and the bar a gap of 8 dp.
9. **Alternatives considered and risks.** Moving "Pull" out of the field to a floating button would be easier to hit, but covers the page.
10. **Verification.** A source test with `postcss`: every class used on a `<button>` has `min-height` of 48 px or a listed exception. On a phone: "Show layout bounds" in the developer options.

#### UIUX-034: The card view of Downloads has a list role that hides its buttons from screen readers

1. **Finding / Problem.** The card view is marked as a list box with options. Every option contains a checkbox and several buttons. That is not allowed: assistive technology may treat the content of an option as plain text. **WCAG 4.1.2 Name, Role, Value (A) and 1.3.1 Info and Relationships (A).**
2. **Classification and evidence.** `VERIFIED` in code; the exact speech output is open.
   - `src/renderer/src/components/queue/QueueCards.tsx:60` — `<div ref={scrollRef} role="listbox" aria-multiselectable aria-label={t('queue.view.cards')}`
   - `src/renderer/src/components/queue/QueueCards.tsx:74` — `role="option"`
   - A checkbox and the row actions inside the option: `src/renderer/src/components/queue/QueueCards.tsx:93` — `<QueueRowCheckbox itemId={item.id} itemTitle={item.title} />`; `src/renderer/src/components/queue/QueueCards.tsx:112` — `<QueueRowActions item={item} />`
   - Each card is a tab stop, and only Enter and Space are handled: `src/renderer/src/components/queue/QueueCards.tsx:76` — `tabIndex={0}`; `src/renderer/src/components/queue/QueueCards.tsx:80` — `if (event.key !== 'Enter' && event.key !== ' ') return`
   - Only visible cards exist in the page, and no `aria-setsize` or `aria-posinset` says how many there are: `src/renderer/src/components/queue/QueueCards.tsx:48` — `const virtualizer = useVirtualizer({count: items.length`
3. **Affected component / screen / platform.** Desktop, Downloads, card view.
4. **User scenario / trigger.** A screen reader user opens Downloads with the card view, or somebody with a narrow window chose the cards and also uses the keyboard.
5. **Technical and UX explanation.** The comment in the file explains why the card is not a button. The role that was chosen has the same limit. A list box also promises that the arrow keys move between options, which they do not.
6. **User impact.** Screen reader users may not find "Retry", "Pause" and "Open folder". They hear the visible cards as the complete list. Keyboard users need about five tab stops for each card.
7. **Severity.** `P2`. Level A failure on a main screen. The table view is an alternative and keeps the correct roles.
8. **Recommended fix.** Use `role="list"` and `role="listitem"` with `aria-setsize` and `aria-posinset`, leave out `aria-selected` (the checkbox carries the state) and take the card itself out of the tab order.
9. **Alternatives considered and risks.** A `grid` with rows and cells and arrow keys is the most complete solution, but needs much more code. The table view already offers it in part.
10. **Verification.** Component test: `getAllByRole('listitem')`, and inside the first one `getByRole('checkbox', {name: …})` and the action buttons. Check with `axe` that the rule `nested-interactive` is clean.

#### UIUX-035: The Downloads table does not tell a screen reader how it is sorted

1. **Finding / Problem.** The header buttons are called "Sort by Title" in every state. The direction is shown only by a small arrow. The attribute `aria-sort` does not exist anywhere in the app. **WCAG 1.3.1 (A) and 4.1.2 (A).** The header also adds up to three tab stops for each column.
2. **Classification and evidence.** `VERIFIED`. A search for `aria-sort` in `src/renderer/src` finds nothing.
   - `src/renderer/src/components/queue/useQueueManagerColumns.tsx:52` — `<button type="button" aria-label={t('queue.table.sortBy', {label})}`
   - The only sign of the state is hidden from assistive technology: `src/renderer/src/components/queue/useQueueManagerColumns.tsx:54` — `sorted === 'asc' && 'rotate-180', !sorted && 'opacity-25')} aria-hidden />`
   - The header cell itself can be focused, for moving the column: `src/renderer/src/components/queue/QueueTableHeaderRow.tsx:138` — `{...attributes}`
   - the sort button is the second stop, the handle is the third: `src/renderer/src/components/queue/QueueTableHeaderRow.tsx:189` — `tabIndex={0}`
3. **Affected component / screen / platform.** Desktop, Downloads, table view.
4. **User scenario / trigger.** A user with a screen reader sorts the list by status and wants to know if it worked.
5. **Technical and UX explanation.** The header was built for moving, sorting and resizing. For moving and resizing it has names and spoken messages, which is good. Sorting was forgotten. With the stops for select-all and all columns, a keyboard user needs more than 20 presses of Tab to pass the header.
6. **User impact.** Screen reader users cannot check the order. Keyboard users need a long way to the first row each time.
7. **Severity.** `P2`. Level A failure on a main screen; sorting still works.
8. **Recommended fix.** Set `aria-sort` (`ascending`, `descending` or `none`) on the `TableHead` of the sorted column. Make the header one tab stop: arrow keys move between header parts, or put moving and resizing into the existing "Columns" menu for the keyboard and use `tabIndex={-1}` for the handles.
9. **Alternatives considered and risks.** Putting the direction into the button name also works, but `aria-sort` is the standard. Risk: `useSortable` sets the role of the cell; both attributes must end on the same element.
10. **Verification.** Component test: click on "Sort by Title" and expect `getByRole('columnheader', {name: 'Title'})` to have `aria-sort="ascending"`. Keyboard test: count the tab stops from the search field to the first row.

#### UIUX-036: Pinned profiles cannot be reordered with the keyboard, although the card says how

1. **Finding / Problem.** The cards of the pinned profiles announce that they can be moved with the space bar. Pressing it does nothing. The explanation is in English in every language. **WCAG 2.1.1 (A), 4.1.2 (A) and 3.1.2 Language of Parts (AA).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: space on the focused card starts nothing and announces nothing. The same action on the grip in the library below works and is announced.
   - The attributes, with the tab stop, are on the card: `src/renderer/src/components/wizard/PinnedProfileDock.tsx:102` — `{...attributes}`
   - The part that may start a move is an inner element that cannot take the focus: `src/renderer/src/components/wizard/PinnedProfileDock.tsx:112` — `<span ref={setActivatorNodeRef}`
   - No translated texts are passed: `src/renderer/src/components/wizard/PinnedProfileDock.tsx:73` — `<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>`
   - The library does it right: `src/renderer/src/components/wizard/DownloadProfilesManageTab.tsx:115` — `accessibility={{announcements, screenReaderInstructions: {draggable: t('wizard.url.profile.moveInstructions')}`
   - The active profile is marked only by a hidden tick: `src/renderer/src/components/wizard/PinnedProfileDock.tsx:116` — `{option.current ? <Check aria-hidden`
3. **Affected component / screen / platform.** Desktop, Profiles, row of pinned profiles.
4. **User scenario / trigger.** A keyboard user wants the most used profile in the first place.
5. **Technical and UX explanation.** The library for moving things accepts a key only on the element that was named as the handle. Here the focus is on the card, and the handle is an icon inside it. The card is also a button that contains two real buttons, which is not allowed.
6. **User impact.** Keyboard users cannot change the order. Screen reader users get a wrong instruction in a foreign language and cannot tell which profile is active.
7. **Severity.** `P2`. A function without a keyboard way, on a main screen. The order is a convenience, not a need.
8. **Recommended fix.** Use the pattern of the library: one small grip button with the attributes, plus the translated `accessibility` texts. Give the button that picks the profile `aria-pressed`.
9. **Alternatives considered and risks.** "Move left" and "Move right" in the menu of the card would also work and is easier on touch screens, but adds two texts in 50 languages.
10. **Verification.** Component test: focus the grip, press space, expect the live region to contain the text for "picked up". `getByRole('button', {pressed: true})` finds the active profile.

#### UIUX-037: One button in Downloads has no name, and two show only an icon without a hint

1. **Finding / Problem.** The button for the details panel has no accessible name. Below 1,024 px "Retry failed" and "Add URL" lose their text and have no hint. **WCAG 4.1.2 (A) for the first; the project rule for icon buttons for all three.**
2. **Classification and evidence.** `VERIFIED`.
   - No `aria-label`, and the icon is hidden: `src/renderer/src/components/queue/QueueTopActions.tsx:74` — `<Button type="button" variant="outline" size="icon" aria-pressed={inspectorOpen}`; `src/renderer/src/components/queue/QueueTopActions.tsx:75` — `<PanelRight aria-hidden />`
   - Its hint is only a tooltip: `src/renderer/src/components/queue/QueueTopActions.tsx:73` — `<Hint label={t('queue.inspectorToggle')}>`
   - The rule: `DESIGN.md:348` — `` An icon-only control carries `aria-label` and the same name in its `Hint`. ``
   - Icon only below 1,024 px, without `Hint`: `src/renderer/src/components/queue/QueueTopActions.tsx:51` — `<span className="max-lg:sr-only">{t('queue.retryFailed', {count: failedIds.length})}</span>`; `src/renderer/src/components/queue/QueueTopActions.tsx:71` — `<span className="max-lg:sr-only">{t('queue.addUrl')}</span>`
   - "Pause all" next to them has both: `src/renderer/src/components/queue/QueueTopActions.tsx:57` — `<Hint label={t('queue.pauseAllTitle')}>`
3. **Affected component / screen / platform.** Desktop, top bar of Downloads.
4. **User scenario / trigger.** A screen reader user moves through the top bar. Or a user makes the window slightly smaller than the default and sees a red round arrow without words.
5. **Technical and UX explanation.** The hint component adds no name to its trigger, on purpose; the calling code must do it. Here it was forgotten once.
6. **User impact.** The screen reader says "button, not pressed". Sighted users must guess that the red arrow starts all failed downloads again, at once.
7. **Severity.** `P2`. Level A failure, but the effect is limited to one secondary button and one narrow window size.
8. **Recommended fix.** Add `aria-label={t('queue.inspectorToggle')}`. Wrap the two other buttons in `Hint` with their own label below `lg`.
9. **Alternatives considered and risks.** Letting `Hint` set the name by itself would repair such cases everywhere, but would replace the names of buttons that have text.
10. **Verification.** Component test: `getByRole('button', {name: 'Show or hide the details panel'})`. Source test: every `size="icon*"` button without text has `aria-label`, `aria-labelledby` or `sr-only` text.

### Severity `P3` (Low)

#### UIUX-038: Closing the search in Downloads leaves the list filtered

1. **Finding / Problem.** When the search field is closed, its text goes on filtering the list, and nothing shows it. **Usability: visible state.**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: two rows, search for "second", close the search: the field is gone, one of two rows is shown.
   - `apps/android/src/AndroidApp.tsx:756` — `onClick={() => setSearchOpen(v => !v)}`; `apps/android/src/ui/DownloadsScreen.tsx:78` — `{searchOpen ? (`. The filter does not look at `searchOpen`: `apps/android/src/ui/DownloadsScreen.tsx:72` — `if (trimmed &&`
   - Opening the search does not put the cursor into the field.
3. **Affected component / screen / platform.** Android, Downloads.
4. **User scenario / trigger.** Search for a video, open it, close the search with the icon.
5. **Technical and UX explanation.** The text lives in the list screen, the switch for the field in the frame around it.
6. **User impact.** Downloads seem to be gone. "Clear search" appears only if nothing matches.
7. **Severity.** `P3`. Opening the search again shows the text, and changing the tab removes it.
8. **Recommended fix.** Clear the text when the search is closed. Focus the field when it is opened.
9. **Alternatives considered and risks.** Keep the text as a small chip "Search: second" that can be removed.
10. **Verification.** Component test: the steps above show two rows; after opening, `getByRole('searchbox')` has the focus.

#### UIUX-039: In the playlist sheet, "All" ignores the filter, and a filter without result shows nothing

1. **Finding / Problem.** With a filter set, "All" also selects the hidden videos. A filter without a match gives an empty space. **`dev-docs/android-design.md` section 5: never a blank screen.**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: filter "track 3" (one row), tap "All", eight of eight selected.
   - `apps/android/src/ui/InteractiveSheet.tsx:251` — `setSelectedIds(new Set(playlistEntries.map(e => e.id)))`; `apps/android/src/ui/InteractiveSheet.tsx:270` — `{filteredEntries.map((entry, idx) => {`
   - The rule: `dev-docs/android-design.md:204` — `Never render a blank screen.`
   - The same blank: "Quick Profiles" when no profile is pinned: `apps/android/src/ui/PullScreen.tsx:205` — `{quickProfiles.map(p => (`
   - The steps "Format" and "Review" can be opened with nothing selected: `apps/android/src/ui/InteractiveSheet.tsx:234` — `onClick={() => setStep('review')}`
3. **Affected component / screen / platform.** Android, format sheet for playlists; start screen.
4. **User scenario / trigger.** Filter a long playlist for "live", tap "All", continue.
5. **Technical and UX explanation.** The buttons work on the whole list, not on what is shown.
6. **User impact.** The user may queue 200 videos instead of 5. The counter above the list shows the number.
7. **Severity.** `P3`. Visible in the counter and in the review step.
8. **Recommended fix.** "Select 5 shown" while a filter is set. "No video matches" with "Clear filter". A short text when nothing is pinned.
9. **Alternatives considered and risks.** Renaming the button to "All 200" makes the present behaviour clear without changing it.
10. **Verification.** Component test: filter, tap the button, expect only the shown videos to be selected; a filter without match shows a button "Clear filter".

#### UIUX-040: Three gaps in questions and Undo

1. **Finding / Problem.** Some actions that cannot be undone have no question. **`dev-docs/android-design.md` section 5 (irreversible actions) and section 3 (Back closes each overlay).**
2. **Classification and evidence.** `VERIFIED` in code; the lost profile draft and the first start were measured in a simulated page.
   - "Clear" deletes the imported cookies file at once: `apps/android/src/ui/SettingsScreen.tsx:240` — `onClick={() => void onClearCookieFile()}`
   - A changed profile is lost when the user taps beside the sheet, drags it down or goes back: `apps/android/src/ui/BottomSheet.tsx:47` — `if (e.target === e.currentTarget) onClose()`. The desktop has the same gap (UIUX-007).
   - On the first start, Back does nothing: `apps/android/src/main.tsx:18` — `document.querySelector('[role="dialog"]`. The rule: `dev-docs/android-design.md:129` — `A sheet or dialog that Back cannot`
3. **Affected component / screen / platform.** Android: Settings, profile editor, welcome screen.
4. **User scenario / trigger.** The user edits a profile and touches the dark area beside the sheet.
5. **Technical and UX explanation.** The shared sheet closes in the same way for a menu and for a form.
6. **User impact.** Lost input, a file that must be exported from the browser again, and a first screen that seems stuck.
7. **Severity.** `P3`. Small amounts of work; the sign-in file can be imported again.
8. **Recommended fix.** Ask "Delete cookies file?". Ask before closing the editor if something was changed. Let Back on the first start do the same as "Skip".
9. **Alternatives considered and risks.** Undo for the cookies file: delete it only after five seconds.
10. **Verification.** Component tests: `getByRole('alertdialog')` before `deleteCookieFile` is called; Escape closes the welcome screen; a changed draft asks.

#### UIUX-041: Settings shows "Saved ✓" also when saving failed

1. **Finding / Problem.** The mark at the top of Settings flashes "Saved ✓" after each change of a value on the screen, not after the answer of the save. A failure goes only to the log. The mark is also not announced. **Usability: visibility of system status; WCAG 4.1.3 (AA).**
2. **Classification and evidence.** `VERIFIED` in code.
   - `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:180` — `}, [settings, uiTheme, uiZoom, language])`
   - `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:88` — `{t(savedRecently ? 'settings.savedFlash' : 'settings.autoSaved')}`
   - `src/renderer/src/store/uiSlice.ts:24` — `if (!result.ok) console.error('[settings] uiZoom save failed', result.error)`; `src/renderer/src/store/uiSlice.ts:32` — `if (!result.ok) console.error('[settings] uiTheme save failed', result.error)`
3. **Affected component / screen / platform.** Desktop, Settings.
4. **User scenario / trigger.** The settings file cannot be written, for example on a full disk, and the user changes the theme or the interface size.
5. **Technical and UX explanation.** The theme and the size are set in the page first and saved after that. The mark watches the page state.
6. **User impact.** The user trusts the tick, and the old value is back at the next start. Screen reader users get no answer at all.
7. **Severity.** `P3`. Rare condition, small loss.
8. **Recommended fix.** Let the mark follow the result of `settings.update`. Show the usual error message on failure. Give the mark `role="status"`.
9. **Alternatives considered and risks.** Removing the mark would also be honest, but the feedback is useful. This belongs to the same group as ARCH-011 (refused commands are not shown).
10. **Verification.** Component test: `settings.update` answers `{ok: false}`, expect no "Saved ✓" and one error message.

#### UIUX-042: "Cancel" in the shortcut recorder does nothing when it is clicked

1. **Finding / Problem.** While a new keyboard shortcut is being recorded, the button "Cancel" does not react to a click, Enter or space. **WCAG 2.1.1 (A), 4.1.2 (A).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: still recording after each of them. Escape, Tab and a click elsewhere end it.
   - No `onClick`: `src/renderer/src/components/wizard/HotkeySettingsSection.tsx:96` — `<Button type="button" variant="outline" size="sm" ref={recordingButtonRef} onKeyDown={handleKeyDown} onBlur={() => stopRecording(false)}`
   - A combination that is not allowed is ignored without a word: `src/renderer/src/components/wizard/HotkeySettingsSection.tsx:63` — `if (!chord) return`; `src/renderer/src/components/wizard/HotkeySettingsSection.tsx:65` — `if (!parsed.success) return`
3. **Affected component / screen / platform.** Desktop, Settings, shortcut.
4. **User scenario / trigger.** Press "Change", decide against it, click "Cancel".
5. **Technical and UX explanation.** The button is used as the element that listens for keys. Its own action was forgotten.
6. **User impact.** The user is stuck for a moment. A screen reader says only "Cancel", not that keys are being recorded.
7. **Severity.** `P3`. Rare, and there are three other ways out.
8. **Recommended fix.** Add `onClick={() => stopRecording(true)}`, announce the recording text, and show a `FieldError` for a combination that is not allowed.
9. **Alternatives considered and risks.** Listen for keys on a separate field and leave the button a plain button. Cleaner, but more change.
10. **Verification.** Component test: click "Change", click "Cancel", expect "Change" to be back and focused.

#### UIUX-043: An own waiting time that is not allowed stays on screen but is not saved

1. **Finding / Problem.** If a value is too large, the field keeps it and the app silently keeps the old one. **WCAG 3.3.1 Error Identification (A).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page: 99999 typed, field left; shown 99999, stored 2, no error.
   - `src/renderer/src/components/wizard/NetworkPacingSettings.tsx:72` — `if (!pacingSleepSecondsSchema.safeParse(parsed).success) return`
3. **Affected component / screen / platform.** Desktop, Settings, network, "Custom".
4. **User scenario / trigger.** The user enters 600 minutes in seconds and leaves the field.
5. **Technical and UX explanation.** The check protects the stored value, but its result is not shown.
6. **User impact.** The user believes that downloads are slowed down more than they are. This differs from FUNC-024, which is about an empty field and a minimum above the maximum.
7. **Severity.** `P3`. Rare values, small effect.
8. **Recommended fix.** Set `aria-invalid` and show a `FieldError` with the allowed range.
9. **Alternatives considered and risks.** Setting the value to the nearest allowed one is simple, but again silent.
10. **Verification.** Component test: type 99999, leave the field, expect `toBeInvalid()` and a description with the range.

#### UIUX-044: The reason of a failed update is cut off after one line

1. **Finding / Problem.** When an update cannot be installed, the reason is shown in one line that is cut at the edge. There is no way to read the rest. **Usability: help users to recover from errors; WCAG 4.1.3 (AA), because the message is not announced.**
2. **Classification and evidence.** `VERIFIED` in code.
   - `src/renderer/src/components/system/UpdateBanner.tsx:58` — `<span className="min-w-0 flex-1 text-sm text-foreground/80 truncate"`
   - `src/renderer/src/components/system/UpdateBanner.tsx:61` — `{t('update.installFailed')}: {installError}`
3. **Affected component / screen / platform.** Desktop, update bar.
4. **User scenario / trigger.** The installation fails with a long system message, in a window of normal width.
5. **Technical and UX explanation.** The bar has a fixed height of 36 px. The rule for cut labels in `DESIGN.md` (`<Hint reveal>`) is not used here.
6. **User impact.** The user sees "Update failed: EACCES: permission den…" and cannot act on it or report it.
7. **Severity.** `P3`. Rare, and "Retry" is offered.
8. **Recommended fix.** Use `Hint reveal` for the text and `role="alert"` for the error.
9. **Alternatives considered and risks.** A higher bar for errors moves the page while the user works.
10. **Verification.** Component test: with a long `installError` the full text can be found by its role `alert`.

#### UIUX-045: Long texts are cut without a way to read the rest

1. **Finding / Problem.** Titles, folders and explanations are cut with "…". The project's rule asks for a hint with the full text; many places have none. **`DESIGN.md` rule for cut labels; WCAG 1.4.4 (AA) when the text is enlarged.**
2. **Classification and evidence.** `VERIFIED` in code; how much is cut on screen is `LIKELY`.
   - The four speed modes for polite downloading explain themselves in 49 to 78 characters, in a space of 144 px (about 20 characters), in every window size: `src/renderer/src/components/shared/OptionCard.tsx:22` — `<span className="max-w-36 shrink-0 truncate font-mono text-xs`; `src/renderer/src/components/wizard/NetworkPacingSettings.tsx:106` — `` meta={t(`wizard.url.networkPacing.tooltips.${preset}`)} ``
   - The target folder on the review step: `src/renderer/src/components/wizard/StepConfirm.tsx:120` — `<span className="max-w-full truncate font-mono text-xs font-semibold text-selected-foreground" data-testid="confirm-saveTo">`
   - Titles in the playlist: `src/renderer/src/components/wizard/PlaylistItemRow.tsx:103` — `<span className="block truncate text-deck-action font-semibold text-foreground">{entry.title}</span>`
   - The rule: `DESIGN.md:348` — `` The full text of a truncated label uses `<Hint reveal>` ``
3. **Affected component / screen / platform.** Desktop: network settings, review step, playlist, start screen, profile cards.
4. **User scenario / trigger.** The user must choose between "Balanced" and "Careful" and can read only the first three words of each explanation.
5. **Technical and UX explanation.** `OptionCard` was made for short values such as a path or a number. Here it gets whole sentences.
6. **User impact.** Users choose without knowing the difference, or confirm a folder they cannot fully see. It gets worse with larger text and in long languages such as German or Finnish.
7. **Severity.** `P3`. The names are readable, and a general explanation is beside the heading.
8. **Recommended fix.** Show the explanation of the speed modes as `description`, which wraps. Use `<Hint reveal>` for titles and folders.
9. **Alternatives considered and risks.** Let paths wrap on the review step. That makes the rows higher, but needs no pointer.
10. **Verification.** Component test: no element with the class `truncate` contains a text from `networkPacing.tooltips`. Browser test at 720 px in German: `scrollWidth <= clientWidth` for the option cards.

#### UIUX-046: The review step has three main buttons with three names for the same action

1. **Finding / Problem.** `DESIGN.md` allows one main button per view. In list downloads each step has two, and the review step has three: "Queue 5 Items", "Queue 5 Items Now" and "+ Queue". **Documented design standard; WCAG 3.2.4 Consistent Identification (AA).**
2. **Classification and evidence.** `VERIFIED (measured)` in a simulated page for list downloads. The third button is in the side column, which exists from 1,020 px on.
   - The rule: `DESIGN.md:251` — `Exactly one per view`
   - `src/renderer/src/components/wizard/StepConfirm.tsx:197` — `data-testid="confirm-banner-launch"`; `src/renderer/src/components/wizard/StepConfirm.tsx:220` — `<Button variant="glow" {...props} type="button" onClick={() => void addToQueue()} data-testid="btn-add-to-queue"`; `src/renderer/src/components/wizard/WizardSummary.tsx:192` — `data-testid="blueprint-queue-now">`
3. **Affected component / screen / platform.** Desktop, wizard, list downloads.
4. **User scenario / trigger.** The user arrives at the review step of a playlist.
5. **Technical and UX explanation.** Banner, footer and side column were built at different times, each with its own main action.
6. **User impact.** The user looks for the difference between three buttons that do the same. On earlier steps the button in the side column skips the remaining steps with the same weight as "Continue".
7. **Severity.** `P3`. Confusing, but each button leads to the right result.
8. **Recommended fix.** Keep the strong style only for the last button in the footer. Use the outline style and the same words for the others.
9. **Alternatives considered and risks.** Removing the button in the banner is even simpler, but it is the one closest to the text.
10. **Verification.** Component test for each step: exactly one visible button with the strong style; buttons with the same action have the same name.

#### UIUX-047: Headings do not say on which step or screen the user is

1. **Finding / Problem.** Some steps have no heading, some screens have two main headings, and card titles are not headings at all. **WCAG 1.3.1 (A), 2.4.6 (AA).**
2. **Classification and evidence.** `VERIFIED (measured)` for the list steps and the profile editor, `VERIFIED` for the rest.
   - The main heading is the same on each step: `src/renderer/src/components/wizard/WizardHeader.tsx:55` — `{t('wizard.title')}`. The format step and the error step have no other heading.
   - Two main headings on the start screen: `src/renderer/src/components/wizard/UrlStreamDeck.tsx:251` — `<h1 className="text-deck-hero font-extrabold`; `src/renderer/src/components/layout/TopBar.tsx:9` — `<h1 className="truncate text-base font-extrabold tracking-tight" data-testid="console-top-title">`
   - Two during a search in Settings: `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:142` — `<h1 className="text-2xl font-extrabold tracking-tight">`
   - Titles of cards and empty states are plain elements: `src/renderer/src/components/ui/card.tsx:44` — `function CardTitle({className, ...props}: React.ComponentProps<'div'>)`; `src/renderer/src/components/ui/empty.tsx:31` — `<div data-slot="empty-title"`. So the first screen of Explore and the panels of the profile editor have no heading.
3. **Affected component / screen / platform.** Desktop, wizard, start screen, Settings, profile editor, Explore notice.
4. **User scenario / trigger.** A screen reader user jumps from heading to heading to learn the structure.
5. **Technical and UX explanation.** The visible design uses size and weight. The meaning was not added everywhere.
6. **User impact.** Orientation takes longer. This also leaves no target for the focus in UIUX-002.
7. **Severity.** `P3`. The content can be read; only the short way is missing.
8. **Recommended fix.** One `h2` with the name of the step in each step, visible or only for screen readers. One `h1` per screen. Let `CardTitle`, `EmptyTitle` and `Panel` take a heading level.
9. **Alternatives considered and risks.** Putting the step name into the `h1` is also good, but changes a visible title in 50 languages.
10. **Verification.** Component test for each step: `getByRole('heading', {level: 2, name: stepLabel})` and exactly one heading of level 1.

#### UIUX-048: The small grey text is just below the contrast limit on most surfaces other than a card

1. **Finding / Problem.** The token for labels and details (`--text-subtle`) was tuned for white cards. It is also used on the page, on tiles, in the top bar and on selected rows, mostly at 11 px. **WCAG 1.4.3, AA (4.5:1).**
2. **Classification and evidence.** `VERIFIED (measured)`. Light: card 4.71 (pass), background **4.49**, selected row **4.46**, tile **4.38**, secondary **4.35**, bars **4.26**. Dark: card 4.54 (pass), background 4.86 (pass), secondary **4.07**, selected row **3.32**.
   - `src/renderer/src/styles/minimal.css:29` — `--text-subtle: #5f7970;`; `src/renderer/src/styles/minimal.css:80` — `--text-subtle: #6e8c82;`
   - 116 uses in the components. Examples: card details in Downloads (`src/renderer/src/components/queue/QueueCards.tsx:101` — `text-caption text-subtle-foreground`), which lie on `--secondary` (`src/renderer/src/components/queue/QueueCards.tsx:85` — `rounded-deck-tile border bg-secondary`) or on the selected colour (`src/renderer/src/components/queue/QueueCards.tsx:86` — `'border-accent-border bg-accent'`).
   - The test checks only one surface: `tests/unit/style-contract.test.ts:169` — `{text: '--text-subtle', surface: '--card'},`
3. **Affected component / screen / platform.** Desktop, both themes: Downloads, navigation of Settings, status bar, wizard.
4. **User scenario / trigger.** Select a row in Downloads in the dark theme and read its folder and size.
5. **Technical and UX explanation.** The value was lifted until it passed on a card, with a margin of 0.04 to 0.21. Every surface that is a little darker (or lighter in the dark theme) falls below.
6. **User impact.** Most misses are small. The selected row in the dark theme is clearly harder to read.
7. **Severity.** `P3`. The difference to the limit is between 0.01 and 0.43, except for one case.
8. **Recommended fix.** Light `#567067` (4.86 to 5.12:1 on all six surfaces). Dark `#7f9c92` (5.02 to 6.00:1), and `text-muted-foreground` for details inside a selected row.
9. **Alternatives considered and risks.** Raising it further would remove the difference to `--muted-foreground`. Using it only on cards cannot be enforced.
10. **Verification.** Add `--background`, `--secondary`, `--surface-tile`, `--surface-chrome` and `--accent` as surfaces for `--text-subtle` to the pairs in `style-contract.test.ts`.

#### UIUX-049: Placeholders and small labels are slightly below the contrast limit

1. **Finding / Problem.** Several grey texts miss 4.5:1 by a small margin. **WCAG 1.4.3 (AA).**
2. **Classification and evidence.** `VERIFIED (measured)`. Light theme: placeholder of the link field and the path under the profile **4.25:1**, section labels **4.47:1**. Dark theme: placeholders of the search fields **3.61:1** and of the address field in Explore **4.08:1** (`LIKELY`: calculated with the usual grey of the browser). Hidden profiles are drawn at 65% opacity: **3.13:1** light, **4.29:1** dark.
   - `apps/android/src/ui/androidPrototype.css:67` — `--fg-3: #5f7970;`
   - The two placeholders in the dark theme have no colour of their own, so the grey of the browser (`#757575`) is used; only the link field sets one: `apps/android/src/ui/androidPrototype.css:552` — `.cb-url-ta::placeholder {`
3. **Affected component / screen / platform.** Android: start screen, Downloads search, Settings search, Explore, Profiles.
4. **User scenario / trigger.** Open the search in Downloads in the dark theme, outdoors.
5. **Technical and UX explanation.** The colours are close to those of the desktop, which has the same small miss (UIUX-048).
6. **User impact.** Small. Placeholders are hints; each field also has a name for screen readers.
7. **Severity.** `P3`.
8. **Recommended fix.** Light `--fg-3: #567067`. One rule `input::placeholder, textarea::placeholder { color: var(--fg-3); opacity: 1 }`. Show hidden profiles with a mark and normal text colour.
9. **Alternatives considered and risks.** Using `--fg-2` for placeholders makes them look like typed text.
10. **Verification.** Contrast test for `androidPrototype.css` with these pairs in both themes.

#### UIUX-050: With "remove animations" the endless animations run faster instead of stopping

1. **Finding / Problem.** The rule for reduced motion shortens each animation to 0.01 ms, but does not limit how often it repeats. Endless ones then restart all the time. **`dev-docs/android-design.md` ("collapse under `prefers-reduced-motion`"); intent of WCAG 2.3.3.**
2. **Classification and evidence.** `LIKELY`. The rule is verified; the flicker was not seen.
   - `apps/android/src/ui/androidPrototype.css:1254` — `animation-duration: 0.01ms !important;`; `animation-iteration-count` is missing.
   - Endless animations: `apps/android/src/ui/androidPrototype.css:641` — `animation: cbShimmer 1.3s ease-in-out infinite;`; `apps/android/src/ui/androidPrototype.css:1364` — `animation: cb-indeterminate 1.25s cubic-bezier(0.4, 0, 0.2, 1) infinite;`; `apps/android/src/ui/InteractiveSheet.tsx:214` — `animation: 'cb-spin 1s linear infinite'`
   - The desktop has the missing line: `src/renderer/src/styles.css:857` — `animation-iteration-count: 1 !important;`
3. **Affected component / screen / platform.** Android: checking a link, preparing a download, share sheet.
4. **User scenario / trigger.** "Remove animations" is on in the system settings, and a download starts.
5. **Technical and UX explanation.** In each frame the animation is at a random point, so the wheel and the bar can jump instead of turning calmly.
6. **User impact.** People who turned motion off because it makes them ill get a flickering spot. It is small and there is a text next to it.
7. **Severity.** `P3`. A small area, for a short time.
8. **Recommended fix.** Add `animation-iteration-count: 1 !important` as on the desktop, and a still sign for "working", for example the text alone.
9. **Alternatives considered and risks.** `animation: none` is also possible, but then a bar without progress is empty.
10. **Verification.** `postcss` test: each reduced-motion block that sets `animation-duration` also sets the count. On a phone with animations off, watch the format sheet.

#### UIUX-051: Explore: page tabs and list boxes have the look of standard controls but not their behaviour

1. **Finding / Problem.** The page tabs have the role "tab", but no arrow keys, no panel and an unnamed close button. The list of found videos uses hand-made checkboxes of 16 px. **WCAG 4.1.2 (A), 2.4.6 Headings and Labels (AA).**
2. **Classification and evidence.** `VERIFIED`.
   - `src/renderer/src/components/explore/ExploreTabStrip.tsx:14` — `<div role="tablist" aria-label={t('explore.tabs.aria')}`; `src/renderer/src/components/explore/ExploreTabStrip.tsx:19` — `role="tab" aria-selected={active}`
   - The close button is inside the tab list and has the same name for every tab: `src/renderer/src/components/explore/ExploreTabStrip.tsx:24` — `className="size-4 shrink-0 opacity-60`; the name is `t('explore.tabs.close')`, without the title of the page.
   - The toolbar has the role that promises arrow keys, but each of its buttons is a separate tab stop: `src/renderer/src/components/explore/ExploreToolbar.tsx:208` — `role="toolbar"`
   - The list: `src/renderer/src/components/explore/ExploreSniffer.tsx:54` — `role="checkbox"`; `src/renderer/src/components/explore/ExploreSniffer.tsx:58` — `className={cn('size-4 shrink-0 rounded-deck-inner border p-0'`
   - Its result is not announced: `src/renderer/src/components/explore/ExploreSniffer.tsx:30` — `<span className="block truncate text-deck-micro text-muted-foreground" data-testid="explore-sniffer-count">`
3. **Affected component / screen / platform.** Desktop, Explore: `ExploreTabStrip`, `ExploreToolbar`, `ExploreSniffer`.
4. **User scenario / trigger.** A keyboard or screen reader user has three pages open and wants to close the second one.
5. **Technical and UX explanation.** The project has primitives for all three (`Tabs`, `Checkbox`, live regions such as `ExploreAddressHintLive`). These parts were written by hand to match the drawing.
6. **User impact.** Screen reader users hear "Close tab" three times and do not know which. Everything can still be reached with Tab. A target of 16 px is small, but WCAG 2.1 AA has no minimum size.
7. **Severity.** `P3`. All functions work with the keyboard; names and expected keys are missing.
8. **Recommended fix.** Name the button "Close {title}". Add arrow keys, Home and End to the tab strip, and `aria-controls` to the page area. Use the `Checkbox` primitive in the list with the whole row as its label. Put the count in a `role="status"` element. Let the toolbar have one tab stop with arrow keys.
9. **Alternatives considered and risks.** Removing the roles and using plain buttons with `aria-pressed` is a smaller change and is also correct.
10. **Verification.** Component tests: `getByRole('button', {name: 'Close YouTube'})`; arrow key moves the focus to the next tab; `getByRole('checkbox', {name: item.title})` in the list.

#### UIUX-052: Hints close when the pointer moves onto them

1. **Finding / Problem.** A hint disappears as soon as the pointer leaves the button, and the hint lets the pointer through. Users who enlarge the screen cannot move over a long hint to read it. **WCAG 1.4.13 Content on Hover or Focus, "hoverable" (AA).**
2. **Classification and evidence.** `VERIFIED` in code. It is a deliberate choice, explained in a comment.
   - `src/renderer/src/components/ui/tooltip.tsx:15` — `function Tooltip({disableHoverablePopup = true,`
   - `src/renderer/src/components/ui/tooltip.tsx:41` — `'pointer-events-none z-50`
   - Long hints exist, for example three lines for the ad blocker: `src/renderer/src/components/explore/ExploreToolbar.tsx:84` — `<span>{t('explore.toolbar.adBlock.accountNote')}</span>`
3. **Affected component / screen / platform.** Desktop, all hints.
4. **User scenario / trigger.** A user works with a screen magnifier at 300% and wants to read the hint of the ad blocker.
5. **Technical and UX explanation.** The reason for the choice is good: hints in dense lists must not catch the pointer. But the exception is meant only for hints with a button inside.
6. **User impact.** Magnifier users cannot bring the rest of the text into view with the mouse. The keyboard keeps the hint open.
7. **Severity.** `P3`. Level AA, but only for long hints and one group of users.
8. **Recommended fix.** Make hints hoverable by default in the toolbar and in Settings, and keep today's behaviour only for hints in table rows and chips.
9. **Alternatives considered and risks.** Shorter hints reduce the problem, but not in all 50 languages.
10. **Verification.** Component test: hover the trigger, then the hint, and expect it to stay open. Escape closes it.

#### UIUX-053: Users of the light theme may see one dark frame at the start

1. **Finding / Problem.** The page starts with the class for the dark theme. The right class is set only after the first drawing of the app. **Design standard: ADR 0023 keeps both themes as equals.**
2. **Classification and evidence.** `LIKELY`. The order is verified in code; the frame was not recorded.
   - `src/renderer/index.html:2` — `<html lang="en" class="dark" data-app-mode="%MODE%">`
   - `src/renderer/src/App.tsx:57` — `useEffect(() => {`; `src/renderer/src/App.tsx:63` — `html.classList.toggle('dark', resolved === 'dark')`
   - The first picture before that is correct: `src/renderer/index.html:21` — `@media (prefers-color-scheme: light) {`
3. **Affected component / screen / platform.** Desktop, light theme, each start.
4. **User scenario / trigger.** Start the app with the light theme.
5. **Technical and UX explanation.** `useEffect` normally runs after the first drawing. The colours of the app come from the class, so its first frame can be dark, between a light start picture and a light app.
6. **User impact.** A short flash. People who are sensitive to flicker notice it most.
7. **Severity.** `P3`. One frame, cosmetic.
8. **Recommended fix.** Set the class before React draws, in `main.tsx`, from the same source as `data-boot-splash-theme`. Or use `useLayoutEffect`.
9. **Alternatives considered and risks.** An inline script in `index.html` would be the earliest place, but the content policy allows only scripts from the app itself.
10. **Verification.** Unit test: after `main.tsx` has run with the light theme, `document.documentElement` has no class `dark` before the first `render`. Video at 60 frames per second for a look.

#### UIUX-054: A few details stay on the left side in right-to-left languages

1. **Finding / Problem.** Most of the interface follows the reading direction. Some places use left and right directly. **`PRODUCT.md` ("Full RTL support").** PLAT-030 already lists two of them (title bar and one field in the profile editor).
2. **Classification and evidence.** `VERIFIED` in code; the look is `LIKELY`. The scan found 17 physical classes (section 4).
   - The small arrow of the profile menu: `src/renderer/src/components/wizard/ProfilePicker.tsx:139` — `align === 'end' ? 'before:right-8' : 'before:left-8'`
   - Labels on the preview picture: `src/renderer/src/components/wizard/UrlPeekCard.tsx:75` — `absolute left-1 top-1`; `src/renderer/src/components/wizard/UrlPeekCard.tsx:79` — `absolute bottom-1 right-1`
   - A closed arrow that points to the wrong side: `src/renderer/src/components/wizard/ProfileVideoPanel.tsx:125` — `advancedOpen ? '' : '-rotate-90'`
   - Messages appear at the lower right in every language: `src/renderer/src/components/ui/sonner.tsx:20` — `position="bottom-right"`
   - The shadow of the side sheet: `src/renderer/src/styles.css:382` — `box-shadow: -28px 0 80px rgb(0 0 0 / 0.55);`
3. **Affected component / screen / platform.** Desktop in Arabic, Persian, Hebrew, Pashto and Urdu.
4. **User scenario / trigger.** Switch to Arabic and open the profile menu.
5. **Technical and UX explanation.** The classes `left-*` and `right-*` do not turn around; `start-*` and `end-*` do.
6. **User impact.** Small visual faults. The arrow of the menu may point beside its button.
7. **Severity.** `P3`.
8. **Recommended fix.** `before:start-8` and `before:end-8`, `start-1` and `end-1`, `rtl:rotate-90`, and a message position that depends on the direction.
9. **Alternatives considered and risks.** Video sites keep the length label on the right side in every language. If that is wanted, say so in a comment.
10. **Verification.** Source test: no `left-`, `right-`, `pl-`, `pr-`, `ml-`, `mr-`, `text-left`, `text-right` in the components, with a short list of exceptions. Browser test of the kit page with `dir="rtl"`.

#### UIUX-055: On tablets and sideways, messages in Explore are hidden behind the web page

1. **Finding / Problem.** The web page in Explore is a native view above the app. In the wide layout, the message bar lies in its area. **Usability: feedback.**
2. **Classification and evidence.** Places calculated from the code, effect `LIKELY`.
   - `apps/android/android/app/src/main/java/com/creelbox/app/CreelboxExplorePlugin.kt:68` — `root.addView(`
   - Messages begin 82 px above the edge, while the bar of Explore is 61 px high when the navigation is at the side: `apps/android/src/ui/androidPrototype.css:1031` — `bottom: calc(82px + var(--inset-bottom));`
   - The page steps aside for sheets and dialogs, but messages are not in the list: `apps/android/src/AndroidApp.tsx:716` — `const anyOverlayOpen =`
3. **Affected component / screen / platform.** Android, Explore, from 680 px width or held sideways.
4. **User scenario / trigger.** Tap "Pull" on a tablet.
5. **Technical and UX explanation.** The position was chosen for phones held upright. There the message covers the bar for a moment instead.
6. **User impact.** After "Pull" nothing seems to happen, also when it failed.
7. **Severity.** `P3`. Only in this layout; Downloads shows the result.
8. **Recommended fix.** Show messages inside the Explore screen, above its bar, and shrink the page area meanwhile.
9. **Alternatives considered and risks.** Hiding the page during a message is simple, but flickers.
10. **Verification.** Component test: in Explore the message is a child of `.cb-exp-wrap`. By hand on a tablet.

#### UIUX-056: System bars and browser-drawn parts follow the phone's theme, not the app's

1. **Finding / Problem.** With a light phone and the dark app theme (or the other way round), the navigation bar of the system and parts that the browser draws can have the wrong colours. **`dev-docs/android-design.md` section 2 (system bars match).**
2. **Classification and evidence.** Code `VERIFIED`, effect `LIKELY`.
   - Only the status bar is switched: `apps/android/src/bridge/capacitorRuntime.ts:29` — `await StatusBar.setStyle({style: isDark ? Style.Dark : Style.Light})`; its light colour is not the colour of the page: `apps/android/src/bridge/capacitorRuntime.ts:30` — `'#f8faf8'`; `apps/android/src/ui/androidPrototype.css:56` — `--bg: #f6faf7;`
   - `color-scheme` follows the phone: `apps/android/index.html:21` — `@media (prefers-color-scheme: light) {`; the style sheet never sets it. The desktop sets it for each theme: `src/renderer/src/styles.css:1320` — `color-scheme: light;`
   - The rule: `dev-docs/android-design.md:97` — `so system chrome matches`
3. **Affected component / screen / platform.** Android, when the themes of phone and app differ. That is every light phone at first, because the app starts dark (FUNC-061).
4. **User scenario / trigger.** A phone in the light theme; Creelbox as installed.
5. **Technical and UX explanation.** `enableEdgeToEdge()` takes its colours from the phone. The app changes only the upper bar.
6. **User impact.** Dark buttons on a dark bar, or a light strip under a dark app; light scroll bars and input marks.
7. **Severity.** `P3`. Looks wrong, still works.
8. **Recommended fix.** Set `color-scheme` in both theme blocks, and set the style of the navigation bar together with that of the status bar.
9. **Alternatives considered and risks.** Following the phone only, without an own setting, removes the case, but also the choice.
10. **Verification.** `postcss` test for `color-scheme` in both blocks; unit test that a change of the theme calls both functions; a look at a phone.

#### UIUX-057: Half of `DESIGN.md` still describes the look that was removed

1. **Finding / Problem.** `DESIGN.md` is the reference for all design work. Its header and several chapters still describe the old "Aurora" look with teal, glass and the font Inter. ADR 0023 removed that look. **Documented design standard contradicts itself.**
2. **Classification and evidence.** `VERIFIED`.
   - The header, which tools read first: `DESIGN.md:5` — `brand: "#157584"`; `DESIGN.md:3` — `Dark + light modes, deep-teal signal, glass panels.`
   - The introduction: `DESIGN.md:103` — `**Creative North Star: "The Aurora Console"**`; `DESIGN.md:197` — `**Display / Body Font:** Inter`
   - The chapter that is right: `DESIGN.md:123` — `One brand lime on a deep green ground, in two schemes.`
   - The decision: `docs/adr/0023-creelbox-has-one-look.md` (Creelbox has one look).
   - The code has the new brand: `src/renderer/src/styles.css:1325` — `--primary: hsl(81 100% 50%);`
3. **Affected component / screen / platform.** Desktop design documentation; indirectly every new screen.
4. **User scenario / trigger.** A contributor or a coding assistant reads the file to build a new component.
5. **Technical and UX explanation.** The colour chapter was rewritten with the new look, the rest was not. The two halves give opposite answers for brand colour, font, surfaces and glow.
6. **User impact.** New work follows the wrong half. Several findings in this report (lime text, two ways to show "selected") come from rules that exist, but stand next to outdated ones.
7. **Severity.** `P3`. No direct effect on users.
8. **Recommended fix.** Rewrite the header and the chapters on typography, elevation and components from the current tokens. Add the contrast table of this report as the list of allowed pairs.
9. **Alternatives considered and risks.** Generating the token table from `minimal.css` would keep it true, but needs a small script.
10. **Verification.** Unit test: the colour values in the header of `DESIGN.md` equal the tokens in `minimal.css`; a search for "Aurora" and "teal" finds only history.

#### UIUX-058: Android has its own colours, and some names mean something else than on the desktop

1. **Finding / Problem.** The design document says that both platforms share one style sheet. Android has its own, with other values and other meanings. **`dev-docs/android-design.md` section 2; ADR 0023 (one set of tokens).** MOD-015 covers only the unused old style sheet.
2. **Classification and evidence.** `VERIFIED (measured)`: of 18 compared roles, 12 have another colour in the light theme and 12 in the dark theme.
   - The rule: `dev-docs/android-design.md:57` — `The stylesheet ships byte-identical.`
   - The same name, another meaning: `apps/android/src/ui/androidPrototype.css:9` — `--primary: #0a1f1b;`; `src/renderer/src/styles.css:1325` — `--primary: hsl(81 100% 50%);`. The same for `--secondary`, `--accent` and `--input`.
   - Examples in the light theme (Android, desktop): warning `#92400e`, `#b36205`; error `#b91c1c`, `#dc2828`; success `#047857`, `#0c6e45`; quiet text `#435d54`, `#4b665d`.
   - Four names are never used (`--primary`, `--secondary`, `--subtle`, `--surface`). There are no names for text sizes, corners and spaces: 12 text sizes in the style sheet, 191 inline `style` attributes, 22 colours written directly in rules.
3. **Affected component / screen / platform.** Android, all screens; everybody who changes a colour.
4. **User scenario / trigger.** A colour is corrected on the desktop, for example the red of errors, and the correction is expected on Android, too.
5. **Technical and UX explanation.** The Android interface was moved over from a prototype (`androidPrototype.css`) with its own list of colours.
6. **User impact.** Users see small differences between the platforms. In the light theme the Android status colours are even easier to read, so part of it may be on purpose, but it is written down nowhere. The larger effect: corrections must be made twice, and no test reads the Android file.
7. **Severity.** `P3`. A matter of upkeep; the measured failures have their own findings.
8. **Recommended fix.** Decide and write down which values are meant to differ. Take the other values from the desktop's list, rename the four misleading names, and test both files with the same contrast test.
9. **Alternatives considered and risks.** Keep the values and correct the document. Less work, but the double upkeep stays.
10. **Verification.** Unit test that reads both files and compares the roles, with a list of allowed differences.

#### UIUX-059: Leftovers in the desktop styles, and small breaks of the design rules, collected

1. **Finding / Problem.** Several small points without a direct effect on a task. **Design-system consistency (ADR 0023, `DESIGN.md`); WCAG 4.1.3 (AA) for the role of notices.**
2. **Classification and evidence.** `VERIFIED (measured)` for the counts (section 4), `VERIFIED` for the rest.
   - 8 of 126 class names in `styles.css` are used nowhere, and 17 of 179 tokens are never read. Examples: `src/renderer/src/styles.css:299` — `.quick-profile-selector-meta`; `src/renderer/src/styles.css:986` — `.progress-glow`.
   - The progress bar starts with a fixed green: `src/renderer/src/components/ui/progress.tsx:22` — `from-[#16A34A] to-primary`. Its light end has 1.03:1 against its track in the light theme, so a full bar and a nearly full bar look the same. The percentage is also written as text.
   - Two different backdrops: `src/renderer/src/components/ui/dialog.tsx:29` — `dialog-backdrop fixed inset-0`; `src/renderer/src/components/ui/alert-dialog.tsx:21` — `bg-black/20 backdrop-blur-sm`. The question before signing out uses the first, the only `AlertDialog` the second.
   - Notices that do not change have the role for urgent messages, because it is the default: `src/renderer/src/components/ui/alert.tsx:26` — `role="alert"`. 24 of the 30 uses do not override it, for example the first screen of Explore (`src/renderer/src/components/explore/ExploreNotice.tsx:38` — `<Alert variant="warning">`).
   - The theme button in the navigation bar says only the present state ("Light"), not what a press does: `src/renderer/src/components/system/ThemeToggle.tsx:52` — `aria-label={label}`
   - The log tab shows an empty line while loading, and says "no logs" when the request failed: `src/renderer/src/components/queue/QueueInspectorLogs.tsx:28` — `if (live) setLines(result.ok ? result.data : [])`
3. **Affected component / screen / platform.** Desktop, shared primitives and several screens.
4. **User scenario / trigger.** Normal use; most points show only to screen reader users or to developers.
5. **Technical and UX explanation.** Each point is a small remainder of the move to one look, or a default that does not fit.
6. **User impact.** Low. Wrong urgent messages are the most noticeable for screen reader users.
7. **Severity.** `P3`.
8. **Recommended fix.** Remove the unused rules and tokens (section 4 has the list). Use a token for the start of the progress bar. Share one backdrop class. Make `role="alert"` a choice and `role="note"` or none the default.
9. **Alternatives considered and risks.** Each can be done alone. Removing tokens changes the contract test, which must be adjusted in the same change.
10. **Verification.** A script that compares class names and tokens with their uses can run next to `ui-consistency-ratchet.test.ts`. Component test: `ExploreNotice` contains no `alert`.

#### UIUX-060: Small points in the wizard and the profiles, collected

1. **Finding / Problem.** Six small points. **WCAG 4.1.2 (A) for the first two, 1.3.1 (A) for the third; `DESIGN.md` for the rest.**
2. **Classification and evidence.** `VERIFIED` in code.
   - "Link" and "Batch" on the start screen are announced as tabs, but have no panel and no arrow keys: `src/renderer/src/components/wizard/UrlStreamDeck.tsx:258` — `role="tablist" aria-label={t('wizard.url.deck.modeLabel')}`; `src/renderer/src/components/wizard/UrlStreamDeck.tsx:458` — `role="tab"`
   - Notes about codec and HDR open only with the mouse, because their mark cannot take the focus: `src/renderer/src/components/wizard/format/VideoColumn.tsx:64` — `<span className="inline-flex cursor-help">`
   - "Before and after" in the list of changes is shown only by a line through the old value: `src/renderer/src/components/wizard/ProfileEditLine.tsx:123` — `line-through decoration-subtle-foreground/60">{row.before}</span>`
   - One error text is not translated: `src/renderer/src/components/wizard/PlaylistScopeControl.tsx:40` — `return 'Unknown error'`
   - A jump inside Settings scrolls smoothly also with reduced motion: `src/renderer/src/components/wizard/DownloadProfilesSettingsTab.tsx:346` — `element.scrollIntoView?.({block: 'center', behavior: 'smooth'})`. The global rule covers styles, not this call (`LIKELY`).
   - SponsorBlock categories are chips in the wizard and hand-made checkboxes in the profile editor. `DESIGN.md` names the shared `CheckRow` for this: `DESIGN.md:286` — `**CheckRow:** the checkbox sibling for multi-select grids (SponsorBlock categories`; `src/renderer/src/components/wizard/ProfileAdvancedPanel.tsx:208` — `{SPONSORBLOCK_CATEGORIES.map(category => {`
3. **Affected component / screen / platform.** Desktop, wizard, Settings, profile editor.
4. **User scenario / trigger.** Normal use.
5. **Technical and UX explanation.** Special cases that were built before the shared component existed, or beside it.
6. **User impact.** Low. A screen reader announces tabs that do not behave like tabs. Keyboard users miss a few notes.
7. **Severity.** `P3`.
8. **Recommended fix.** Use `ToggleGroup` for "Link" and "Batch". Make the marks focusable with `Hint`. Use `<del>` and `<ins>`. Translate the text. Use `behavior: 'auto'` with reduced motion. Use `CheckRow` in both places.
9. **Alternatives considered and risks.** Real tabs for "Link" and "Batch" are possible, but both share one field.
10. **Verification.** Component tests: `getByRole('group', {name: ...})` with two `pressed` buttons; `getAllByRole('checkbox')` finds the SponsorBlock categories in both places. A stub of `matchMedia` for the scroll.

#### UIUX-061: Small breaks of the Android design rules, collected

1. **Finding / Problem.** Ten small points. **`dev-docs/android-design.md` section 6; WCAG 1.3.1 for the headings.**
2. **Classification and evidence.** `VERIFIED` in code (scan of all rules).
   - Status badges have only text. The rule asks for text and a 14 px icon: `dev-docs/android-design.md:225` — `` `Cancelled`) pairs a `14 px` SVG icon with plain text. ``; `apps/android/src/ui/DownloadsScreen.tsx:143` — `` <span className={`cb-badge ${it.status}`}>{statusLabel(it)}</span> ``. The text alone satisfies WCAG 1.4.1.
   - Rows of chips scroll sideways without any sign that there is more; the rule asks for a fade: `apps/android/src/ui/androidPrototype.css:476` — `overflow-x: auto;`
   - The titles of the screens are not headings, so a screen reader cannot jump to them: `apps/android/src/AndroidApp.tsx:751` — `<span className="cb-tb-title">`; `apps/android/src/ui/SettingsScreen.tsx:133` — `<span className="cb-tb-title">{title}</span>`
   - "Skip" and "Continue" on the welcome screen do the same, and the difference is not explained: `apps/android/src/AndroidApp.tsx:962` — `setShowOnboarding(false)`; `apps/android/src/AndroidApp.tsx:977` — `setShowOnboarding(false)`
   - The search engine changes with each tap; the list of choices is never shown: `apps/android/src/ui/SettingsScreen.tsx:255` — `onUpdatePrefs({searchEngine: nextOf(SEARCH_ENGINES, prefs.searchEngine)})`
   - Eight kinds of buttons give no feedback when pressed, although the system flash is switched off: `apps/android/src/ui/androidPrototype.css:87` — `-webkit-tap-highlight-color: transparent;`. No `:active` rule for `.cb-q-hit`, `.cb-sniff-pill`, `.cb-set-cat-row`, `.cb-seg-btn`, `.cb-sw`, `.cb-snack-undo`, `.cb-btn-danger`, `.cb-pl-row`.
   - Grey buttons that are off look the same as active ones, because only the main button has a style for it: `apps/android/src/ui/androidPrototype.css:427` — `.cb-btn-cta:disabled {`; used at `apps/android/src/ui/SettingsScreen.tsx:319` — `disabled={savingDiag}`
   - A long title is cut in the list and again as the title of its details; the overview shows neither the full title nor the link: `apps/android/src/ui/BottomSheet.tsx:54` — `textOverflow: 'ellipsis'`
   - The keyboard offers "Go" in the link field, but nothing listens to it: `apps/android/src/ui/PullScreen.tsx:110` — `enterKeyHint="go"`
   - Text below 12 sp: the number on the Downloads icon (`apps/android/src/ui/androidPrototype.css:308` — `font-size: 11px;`), details of playlist videos (`apps/android/src/ui/androidPrototype.css:1343` — `font-size: 11.5px;`) and the technical text of an error (`apps/android/src/ui/ErrorNotice.tsx:56` — `fontSize: '11.5px'`).
3. **Affected component / screen / platform.** Android, as named.
4. **User scenario / trigger.** Normal use.
5. **Technical and UX explanation.** The screens follow the prototype. These rules were added to the document later or got lost on the way.
6. **User impact.** Low. Filters outside of the screen edge may be overlooked.
7. **Severity.** `P3`.
8. **Recommended fix.** Add icons to the badge, a fade at the end of the rows, `h1` for screen titles, one button on the welcome screen, a sheet for the search engine, and 12 px as the smallest size. Add `:active` and `:disabled` rules for all button classes. Show the full title and the link first in the details. Let "Go" start "Quick Pull".
9. **Alternatives considered and risks.** If the owner prefers badges without icon, the rule in the document should change instead.
10. **Verification.** Testing Library: `getByRole('heading', {level: 1, name: 'Downloads'})`; each badge contains an `svg`. `postcss` test: no `font-size` below 12 px.

---

## 6. Screen & State Completeness Matrix (Loading, Empty, Error, Confirmation, Keyboard, Motion)

**Good** means present and in order. **Partly** means present with a gap. **Missing** means the user needs it and it is not there. A dash means that the screen does not need it.

### 6.1 Desktop

| Screen | Loading | Empty | Error | Confirmation | Keyboard and focus | Reduced motion |
|---|---|---|---|---|---|---|
| **Start screen, link** | Partly: text and wheel, silent (UIUX-013) | Good: placeholder and paste button | Partly: silent (UIUX-013) | – | Partly: weak focus mark in light (UIUX-022), tabs without keys (UIUX-060) | Good |
| **Wizard: videos** | Partly: spoken too often (UIUX-013) | Good: "all removed" with restore, "no match" | Partly: "none selected" is only red text | – (removed videos can be restored) | Missing: inner checkbox and lost focus (UIUX-011, UIUX-002) | Good |
| **Wizard: format** | Good | Good (error step) | Partly: good advice, silent message | Good: asks before it replaces changes | Partly: lost focus (UIUX-002), no heading (UIUX-047) | Good |
| **Wizard: subtitles, output** | – | Good | Partly: some errors are not linked (UIUX-012) | – | Partly: lost focus after removing a language | Good |
| **Wizard: review** | Good: buttons off while sending | Good | Good for single videos, no reason in lists (UIUX-029) | The step itself; leaving deletes the list (UIUX-009) | Partly: lost focus on arrival | Good |
| **Downloads** | Good: progress per row; FUNC-019 for sign-in waits | Good: "nothing yet" and "no match" | Good: reason, advice and retry in the row | Missing: "Cancel all", "Clear completed" (UIUX-006) | Partly: cards, sort state, details panel (UIUX-034, UIUX-035, UIUX-024) | Good |
| **Details of a download** | Partly: empty line while the log loads (UIUX-059) | Good | Partly: a failed log request says "no logs" | Missing for "Remove" (UIUX-006) | Missing: no focus handling as an overlay (UIUX-024) | Good |
| **Explore** | Good: progress line and stop button | Good: start page with eight sites | Good: reason, retry, way to Settings | Good: sign-out asks and says what is lost | Partly: roles without keys (UIUX-051), hidden list (UIUX-005) | Good |
| **Profiles** | Missing for a moment (loaded later) | Good: "no match" with clear | – | Missing: delete, reset, reset order (UIUX-008) | Partly: pins and lost focus (UIUX-036, UIUX-002) | Good |
| **Profile editor** | Good | – | Good: draft is kept when saving fails | Missing: unsaved changes (UIUX-007) | Partly: "Save" cannot be reached when off (UIUX-029) | Good |
| **Settings** | – | Good: search without result | Missing: "Saved" also after a failure (UIUX-041), silent refusal (UIUX-043) | Good for sign-out and cookies | Partly: shortcut recorder (UIUX-042) | Partly: one smooth scroll (UIUX-060) |
| **Start and repair** | Good: steps with texts, one live region | – | Good: reasons, retry, manual choice | – | Missing: the hidden app is in the Tab order (UIUX-025) | Good: own still version |
| **Whole window** | – | – | Missing: ARCH-008 | – | – | – |

### 6.2 Android

| Screen | Loading | Empty | Error | Confirmation or Undo | Focus and TalkBack | Reduced motion |
|---|---|---|---|---|---|---|
| **Start screen** | Missing for playlists (UIUX-030) | Good; blank without pinned profiles (UIUX-039) | Partly: link errors good, others vanish (UIUX-032) | "Clear" empties the field without Undo | Partly: profile state (UIUX-003) | Good |
| **Format sheet** | Partly: visible, silent (UIUX-014) | Missing for the filter (UIUX-039) | Good: advice and "Try again" | Closing drops the selection | Missing: focus and states (UIUX-004, UIUX-003) | Partly (UIUX-050) |
| **Downloads** | Good | Good: three versions with a button | Partly: reason only in the details | – | Partly: reason hidden (UIUX-031), filter state (UIUX-003) | Partly (UIUX-050) |
| **Details of a download** | Missing for the log | Good | Good | Good: "Cancel" asks and names the video, "Remove" has Undo | Missing: focus (UIUX-004) | Good |
| **Profiles** | – | Good | Partly: visible, silent (UIUX-014) | Partly: Undo for pins, editor drops changes (UIUX-040) | Partly: filter state (UIUX-003) | Good |
| **Explore** | Missing (UIUX-015) | Partly: "no links yet" without a next step | Missing (UIUX-015) | – | Partly: small targets, active tab (UIUX-033, UIUX-003) | Good |
| **Settings** | Partly: app update is silent (UIUX-014) | Good | Partly: short messages (UIUX-032) | Partly: Explore data asks, cookies file does not (UIUX-040) | Partly: full screen without focus handling (UIUX-004) | Good |
| **Welcome and start** | Good: three steps | – | – | – | Partly: Back does nothing (UIUX-040), focus (UIUX-004) | Good |

### 6.3 Questions before destructive actions

| Action | Desktop | Android |
|---|---|---|
| Cancel one download | No question | Question that names the video; first focus missing |
| Cancel all | **No question** (UIUX-006) | Not available |
| Remove a row | No question, no Undo (UIUX-006) | Undo for five seconds |
| Clear completed | **No question, also deletes failed ones** (UIUX-006) | Not available |
| Delete a profile | **No question, no Undo** (UIUX-008) | Not available |
| Leave a changed profile | **No question** (UIUX-007) | **No question** (UIUX-040) |
| Clear Explore data, sign out | Question with consequences | Question with consequences |
| Remove the cookies file | "Clear" only forgets the path, the file stays | **No question** (UIUX-040) |

The two platforms follow different rules for the same action. Android is closer to its design document. The desktop has no written rule (question 2 in section 9.3).

---

## 7. Explore UI & Core Flow UX Review (Desktop & Android)

### 7.1 Desktop Explore: the four files that AUD-005 did not read

All four were read completely, together with `ExploreTab`, `ExploreHome`, `ExploreSniffer`, `ExploreViewport`, `ExploreTabStrip`, `ExploreAddressBar`, `ExploreAddressHint`, `ExploreLinkCallout`, `ExploreZoomControl` and `exploreLayout.ts`.

| File | What it does | Good | Findings |
|---|---|---|---|
| `ExploreToolbar.tsx` | Navigation, address, download, seven switches | Each icon button has a name and a hint. States use `aria-pressed`. The ad blocker shows its state by icon and text, not only by colour. The row wraps in a narrow window | UIUX-051 (role without its keys), UIUX-052 (long hint). The "find videos" button opens the panel of UIUX-005 |
| `ExploreSettingsPanel.tsx` | Tab on or off, search engine, idle unload, sign out | Every row has a label and a description. Signing out asks first and says what is lost. A failure shows a message | The sign-out button is disabled without a reason when there is nothing to sign out from (UIUX-029); success is not confirmed. Uses `Dialog` where `AlertDialog` fits (UIUX-059) |
| `ExploreModeNudge.tsx` | Warns that downloads use other cookies than Explore | Has its own row, so the page never covers it. Uses `role="status"`. Two clear answers | none |
| `ExploreNotice.tsx` | First screen, explains the risk | Nothing loads before the user agrees. The picture of the page is hidden from assistive technology and cannot be focused | No heading (UIUX-047), and a static text with `role="alert"` (UIUX-059). There is no way to turn the tab off from here; the switch is in Settings |

### 7.2 Desktop Explore: flow

1. **Notice, start page, page.** The order is clear. The start page has eight large targets with name and description. Its cards use brand colours as decoration only.
2. **The native page paints above the app.** The team has solved this well for dialogs, menus, lists and hints: the page steps aside behind a picture, and hints keep out of its area. The one exception is the list of found videos (UIUX-005).
3. **Keyboard.** The address field, the toolbar and the zoom controls work with the keyboard. When the zoom controls are closed with Escape, the focused field disappears and the focus is lost to the page body: `src/renderer/src/components/explore/ExploreZoomControl.tsx:59` — `if (draft === null) setOpen(false)`. The number field keeps a normal way back with the toggle. This is a small case of 2.4.3 and needs one line (`toggleRef.current?.focus()`).
4. **How the focus moves between the app and the native page** cannot be judged from the code (section 9).
5. **Errors.** A page that does not load shows a reason, a retry button and a way to Settings (`ExploreViewport.tsx`). A failed search for videos shows only a word in the header of the panel, without retry.

### 7.3 Desktop: core flow (link, wizard, Downloads)

The path is: start screen, then (for lists) videos and quality, then format, subtitles, SponsorBlock and output, then review, then Downloads.

1. **Clear order, honest summary.** The step bar marks the current step with `aria-current="step"`, and the column at the side repeats what was chosen. Finished steps can be opened again.
2. **The keyboard loses its place at each step** (UIUX-002). This is the largest obstacle in the flow for people who do not use a mouse. In list downloads the checkboxes add a second one (UIUX-011).
3. **Two ways out, two results.** The navigation bar keeps the work, the link at the top left deletes it (UIUX-009). ARCH-009 is the reverse: a late answer pulls the user back in.
4. **What the app is doing is visible, but silent.** Link check, errors and counts are not announced (UIUX-013).
5. **Too many main buttons at the end** (UIUX-046), and reasons are missing where a button is off (UIUX-029).
6. **Profiles.** They shorten the flow to one click, which is the strongest idea of the interface. Their weak points are lost edits (UIUX-007), deletion without a way back (UIUX-008) and the order of the pins (UIUX-036).
7. **Downloads.** The table, the filters and the details work together well. In the default window the details lie over the list, and there they need the behaviour of a dialog (UIUX-024). The wording of "Clear completed" does not match its effect (UIUX-006).
8. **Sign-in.** The advice after a failed check offers the right next steps. FUNC-018 breaks one of them.

### 7.4 Android: Explore and core flow

1. **Start screen.** One field, one main button, the active profile directly below. This is the shortest path of both platforms. For playlists it shows no progress after the first seconds (UIUX-030).
2. **Format sheet.** Three steps in one sheet, with the number of chosen videos always in view. The chosen quality is not exposed to a screen reader (UIUX-003), and "All" ignores the filter (UIUX-039).
3. **Downloads.** The badge names the state in words. The reason for waiting is the weak point (UIUX-031). A closed search goes on filtering (UIUX-038).
4. **Explore.** The bar sits at the bottom, in reach of the thumb, as the design document asks. But the address cannot be read (UIUX-016), the main button is small (UIUX-033), and loading and errors are missing (UIUX-015). Compared with the desktop, Explore on Android is the screen that lacks most.
5. **Sheets in general.** They all share one component (`BottomSheet`), so one repair there solves focus, spacing and keyboard for all of them (UIUX-004, UIUX-010).
6. **Settings.** Search, switches and texts are clear. Undo and questions are used well for downloads, less well for the cookies file (UIUX-040).

---

## 8. UI/UX & Design-System Strengths Worth Preserving

**Desktop**

- **One token contract with a test that blocks a merge.** Both themes must define the same names, and ten text pairs are checked with `culori`. `tests/unit/style-contract.test.ts:183` — `expect(wcagContrast(textColor, surfaceColor)).toBeGreaterThanOrEqual(4.5)`. The fixes in this report mostly add pairs to this list.
- **A ratchet against raw controls and free values.** Only 5 raw `<button>` elements exist outside `components/ui/`, and no raw `input`, `select` or `textarea` (`tests/unit/ui-consistency-ratchet.test.ts`).
- **A focus ring that was thought through.** In the light theme it is dark green on purpose (11.4 to 12:1), and a comment explains why: `src/renderer/src/styles.css:1339` — `--ring: hsl(161 63% 15%);`.
- **Reduced motion is complete.** One global rule stops all animations after one step, and the start screen has its own still version. `src/renderer/src/styles.css:852` — `@media (prefers-reduced-motion: reduce) {`
- **Dialogs over the native Explore page.** The page is replaced by a picture while a dialog, menu or list is open, so these are never hidden behind it. The list of roles is in one place (`exploreLayout.ts`).
- **Hints that never use `title`.** One `Hint` component, enforced by `tests/unit/no-native-title.test.ts`. In many places, buttons that are off can still take the focus and say why (`focusableWhenDisabled`); UIUX-029 lists the others.
- **Moving columns with the keyboard, with spoken messages.** `src/renderer/src/components/queue/QueueTableHeaderRow.tsx:72` — `onDragStart: ({active}) => t('queue.table.columnPickedUp', {column: columnLabel(active.id)}),`
- **Right-to-left is designed in.** Logical classes nearly everywhere (17 physical ones in 201 files), arrow keys that follow the reading direction, and `dir="ltr"` for web addresses.
- **The state of a download is never only a colour.** Queue badges, the ad blocker and connection marks use icon and text.
- **Languages.** 50 languages, no arbitrary text sizes, `wrap-anywhere` in the shared toggles.
- **Input methods.** Enter that confirms a word in Chinese, Japanese or Korean does not start a page: `src/renderer/src/components/explore/ExploreAddressBar.tsx:48` — `if (event.nativeEvent.isComposing) return`.

**Android**

- **Text contrast is better than on the desktop.** The light theme uses dark green for accents (`--acc-fg`), so there is no lime text on white (focus marks are the exception: UIUX-023). Status badges reach 4.99:1 or more in both themes.
- **Touch targets of 48 dp are the default.** All shared button classes set `min-height: 48px`. Exceptions are in UIUX-033.
- **Destructive actions in Downloads follow the rule.** Cancelling a download asks and names the video; removing a row offers Undo for five seconds. `apps/android/src/AndroidApp.tsx:1378` — `showToast('Removed from queue', () => {`
- **Empty states help.** Downloads has three different ones (no result, empty filter, nothing yet), each with a button that leads on.
- **Real controls.** Buttons, inputs and labels are native elements; switches have `role="switch"` and `aria-checked`; icon buttons have names.
- **System bars, side rail and small phones.** The upper bar, the navigation and the footers of sheets keep clear of the system bars (gaps: UIUX-010). Wide and flat windows get a side rail, and phones under 360 dp get smaller paddings.

---

## 9. Open Visual & Assistive-Technology Checks Requiring Live Browser / Device Verification

Nothing in this report was seen on a running screen. The brief did not allow starting the app. These points need a person or a device.

### 9.1 Checks in the running app

| # | Check | How | Belongs to |
|---|---|---|---|
| 1 | Is the list of found videos really covered by the page? | Desktop app, window 760 px wide, open a page with a video, press "find videos" | UIUX-005 |
| 2 | Layout at an interface size of 125% and 150% | Default window, format step, Downloads, Settings | UIUX-026 |
| 3 | Do dialogs lose their buttons at a page zoom of 200%? | Smallest window, open About, Share, What's new, Playlist range | UIUX-027 |
| 4 | Is there a dark frame at the start in the light theme? | Record the start at 60 frames per second | UIUX-053 |
| 5 | Focus between the app and the native page | Tab from the toolbar into the page and back; Escape in cinema mode | Section 7.2 |
| 6 | Look of the light theme after the colour changes | Kit page (`?kit`), both themes, left-to-right and right-to-left | UIUX-001, UIUX-019, UIUX-020 |
| 7 | Right-to-left screens | Arabic: Downloads table, toasts at the lower right, profile editor | Section 4 |
| 8 | Do system buttons cover the end of sheets, Settings and Explore's bar? | Android with three-button navigation: phone upright and sideways, tablet; keyboard open in the profile editor | UIUX-010 |
| 9 | Text size 130%, 150% and 200% | Phone at 360 px: navigation, start screen, confirmation held sideways | UIUX-028 |
| 10 | "Remove animations" | Start a download and a link check, watch bars and wheels | UIUX-050 |
| 11 | Messages in Explore on a tablet | Tap "Pull", look for the message | UIUX-055 |
| 12 | Phone light, app dark, and the reverse | Colour of the navigation bar, scroll bars, focus ring of buttons | UIUX-056 |
| 13 | Cut texts at 720 px in German, Russian and Finnish | Network settings, review step, playlist | UIUX-045 |
| 14 | Where does the next Tab land after a lost focus? | Desktop app: "Continue" with Enter, then Tab | UIUX-002 |

### 9.2 Checks with assistive technology

| # | Tool | What to listen for | Belongs to |
|---|---|---|---|
| 1 | NVDA and Narrator, Windows | Card view of Downloads: are the buttons in a card announced? | UIUX-034 |
| 2 | NVDA, Windows | Table header: names, sort state, spoken messages when a column moves | UIUX-035 |
| 3 | NVDA, VoiceOver | Start screen: how often is progress announced? It is one live region with `aria-busy` | none, open question |
| 4 | VoiceOver, macOS | Explore: can the user reach the native page and leave it? | Section 7.2 |
| 5 | Windows contrast themes | Selected chips, switches, focus ring. There is no `forced-colors` rule in the styles, so shapes made only of background colour may disappear | UIUX-019, UIUX-020 |
| 6 | TalkBack | Does it stay inside a sheet marked with `aria-modal`? Is the opening announced? | UIUX-004 |
| 7 | TalkBack | Are messages read that appear together with their element? Can "Undo" be reached within 5 seconds? | UIUX-014, UIUX-032 |
| 8 | TalkBack | Can the user move between the web page in Explore and the bar below it? | Section 7.4 |
| 9 | NVDA, VoiceOver | Is the loading text of a playlist read again each second? | UIUX-013 |
| 10 | NVDA | Toasts: are errors of "Quick Download" read? | none, open question |
| 11 | NVDA | Shortcut recorder: what is said when recording starts? | UIUX-042 |

### 9.3 Questions for the owner

1. **Second brand colour for text.** The report proposes the existing dark green (`--selected-foreground`) for links in the light theme. Is an underlined dark green link right for the brand?
2. **Undo or question.** For "Remove" and "Clear completed" the report proposes Undo, for "Cancel all" a question. Is that the wanted rule for both platforms?
3. **Target level.** The contrast test and `PRODUCT.md` name WCAG AA. Should the limits for control edges and states (1.4.11) also become a test that blocks a merge?
4. **Android colours.** Are the values that differ from the desktop meant to differ (UIUX-058)?
5. **Undo time on Android.** The design document fixes five seconds. May errors stay longer, and may the time follow the setting of the system (UIUX-032)?
6. **Status badges on Android.** Add the icon that the design document asks for, or change the rule (UIUX-061)?
