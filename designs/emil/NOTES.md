# emil: design-engineering redesign (luxury / austere)

I ran the `emil-design-eng` skill (Emil Kowalski's design-engineering philosophy) in full. The skill's "Initial Response" step (reply with one line, then wait for a question) didn't apply, because this was a build brief. The user wasn't available, so every point where the skill would ask for input was decided from the brief and is recorded under "Decisions".

## Direction

- **Tone:** austere and exact. Neutral, slightly cool greys, never cream. A single ink (#0b0b0c) is the only accent colour, plus a green save dot and danger red. Detail comes from 1px hairlines and generous spacing. The craft is in the motion.
- **Anti-reference:** the old warm-paper editorial look (Instrument Serif, cream, ink-blue). None of those tokens survive. The UI has no serif face, and the new canvas is #f4f4f4 and #fff.
- **Type:**
  - Geist Variable for UI and the default resume face.
  - Geist Mono Variable for micro-labels, indices, page and mode metadata, and developer-resume metadata.
  - Both are self-hosted in `src/fonts/` (SIL OFL licence included). The woff2 files came from the npm tarballs of `@fontsource-variable/geist` and `geist-mono`, via `npm pack` into a scratch folder; nothing was installed.
- **Resume fonts (five, all bundled or system):** Geist (precise), Instrument Sans (warm), IBM Plex Sans (technical), Source Serif 4 (classic), Georgia (traditional). Arial was dropped for Geist. A resume saved with "Arial" still renders, because it is a system font.
- **Default palette:** nine restrained pairs: Graphite, Midnight, Oxblood, Fern, Harbour, Umber, Mulberry, Pewter and Pure black. Each is a near-black primary with a muted accent.
  - `DEFAULT_FONT` is now `Geist Variable`.
  - Model and hook tests were updated to the new default values. They test the same behaviour.

### Mode switch as a first-class control

- It is the first thing in the editor: a "RESUME FOR" micro-label, then a full-width three-segment control 40px tall (44px on touch), then the mode's summary.
- The preview bar repeats it: `PROFESSIONAL · ONE COLUMN · 1 PAGE`.
- The resume template gives each mode a clearly different arrangement:
  - **Professional:** one column. Section labels sit in a 116px left rail with hairlines between sections. DOM order is still heading then content, so applicant-tracking systems read it cleanly.
  - **Student:** one column with a centred masthead. Headings sit above their content, followed by a hairline that runs to the margin. Education comes first.
  - **Developer:** two columns with a hairline divider. GitHub is the first contact. Dates, tech and contacts are monospaced, and skills are small mono tags. In the narrow side column, dates sit under the title.

## Checklist from the skill (all applicable sections)

| # | Skill section | Item | Status |
|---|---|---|---|
| 1 | Animation decision: frequency | 100+/day actions (typing, autosave, Ctrl/Cmd+P, tab switching, page count) never animate | Done |
| 2 | Animation decision: keyboard | Keyboard-initiated actions never animate: mode arrows, tab arrows, Enter on move/remove/add, Enter adding tags, Theme opened by Enter, Edit/Preview by keyboard | Done |
| 3 | Purpose | Every animation has a stated purpose (table below) | Done |
| 4 | Easing | ease-out for enter/exit, ease-in-out for on-screen movement, `ease` for colour/hover, linear for constant motion. Custom curves only, no `ease-in` anywhere | Done |
| 5 | Duration | UI ≤ 300ms. Exceptions are the toast (400ms, Sonner) and hold-to-clear (2s, deliberate) | Done |
| 6 | Perceived performance | Tooltip warm-up skips delay and animation; fast exits; nothing blocks input | Done |
| 7 | Springs | No library allowed, and nothing here is gesture-driven enough to need one. The toast drag uses direct transforms plus a CSS transition snap-back | Skipped (documented) |
| 8 | Buttons respond to press | `scale(0.97)` at 160ms ease-out on `.btn`, `.toast-action` and the hold button; 0.94 on small icon buttons and swatches | Done |
| 9 | Never from scale(0) | Entrances start from `scale(0.97)`/`0.99` plus opacity; the tab dot starts at 0.5 | Done |
| 10 | Origin-aware popovers | Theme panel is pinned to the trigger's right edge at open time, with `transform-origin: top right`. Tooltips grow from the side they hang from | Done |
| 11 | Tooltips | 500ms first delay, instant neighbours (no delay, no animation) for 400ms after one closes. Gated to `(hover: hover) and (pointer: fine)` | Done |
| 12 | Transitions over keyframes | Toast, popover, entry and tooltip use transitions plus `@starting-style`. Keyframes only for the one-off page entrance and the linear toast timer | Done |
| 13 | Blur masks imperfect crossfades | Mode change: the preview sheet goes from blur(3px)/opacity .4 to clear in 280ms; the mode summary goes from blur(3px) to clear in 220ms | Done |
| 14 | `@starting-style` for enter | Tooltip, toast, popover, fresh entry card, tab dot, mode summary | Done |
| 15 | translate with percentages | Toast enters and exits at `translateY(100%)`; swiped exit goes to `160%` | Done |
| 16 | clip-path: tabs with perfect colour transitions | Mode switch and mobile Edit/Preview switch: an inverted label copy is clipped to the active segment, so highlight and text colour move as one | Done |
| 17 | clip-path: hold-to-delete | "Clear" button: hold for 2s linear, release snaps back in 200ms ease-out. A click or Enter falls back to `confirm()` | Done |
| 18 | clip-path image reveal / comparison slider | No images or comparisons in this product | N/A |
| 19 | Gestures: momentum dismissal | Toast flicks away downward at ≥ 40px or velocity > 0.11 px/ms | Done |
| 20 | Gestures: damping / friction | Dragging the toast up gives `-sqrt(d)·1.5` resistance instead of a wall | Done |
| 21 | Gestures: pointer capture | `setPointerCapture` on drag start | Done |
| 22 | Gestures: multi-touch protection | A second pointer is ignored while a drag is active | Done |
| 23 | Perf: only transform/opacity | Animated properties are transform, opacity, clip-path and filter (blur ≤ 3px). Hover and focus transition colour or shadow only | Done |
| 24 | Perf: CSS variables cascade | Drag writes `style.transform` on the toast; the mode clip is set inline on the overlay, not through an inherited variable | Done |
| 25 | WAAPI for programmatic animation | FLIP for entry move/remove, card exit, preview crossfade, reduced-motion opacity settles | Done |
| 26 | Reduced motion | Movement removed; opacity and colour kept. Clip wipes become fades or a 200ms opacity settle; FLIP becomes an opacity settle | Done |
| 27 | Touch hover | Every `:hover` rule sits inside `@media (hover: hover) and (pointer: fine)` | Done |
| 28 | Sonner principles: edge cases | Toast pauses on hover, focus and hidden tab. Countdown keeps the remaining time. Exits stay rendered for 200ms. Undo is disabled while leaving | Done |
| 29 | Cohesion | One curve family, one ink. The toast is slightly slower and uses `ease` to feel elegant; the rest is crisp | Done |
| 30 | Asymmetric enter/exit | Popover 180/120, toast 400/200, entry 240/150, hold 2000/200, tooltip 125/instant | Done |
| 31 | Stagger | One entrance per region on first paint: 0 / 40 / 110ms (non-uniform), 280ms | Done |
| 32 | Opacity + height | Removing a card: the card fades and scales in 150ms, then the cards below FLIP up in 220ms ease-out | Done |
| 33 | Debugging: slow motion / frame-by-frame | Playwright sampled mid-flight states (clip-path at 90ms, getAnimations() counts). No DevTools slow-mo was possible headless | Partly |
| 34 | Real devices | No phone available. Mobile was checked in Chromium emulation at 390x844 with touch | Not possible |
| 35 | Review next day | The same-session review pass below stands in for it | Not possible |

## Decisions, with timing and easing

Shared values (`:root` in `src/styles/app.css` and `src/motion/motion.js`):

- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`
- `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`
- Press 160ms; hover and colour 150ms `ease`; popover 180 in / 120 out; slide 240ms.

| Interaction | Animates? | Value | Purpose |
|---|---|---|---|
| Mode switch (pointer) | clip-path on the inverted overlay | 240ms `--ease-in-out` | State change; the highlight travels on screen |
| Mode switch (keyboard arrows) | No | `data-instant`, transition none | Keyboard action |
| Mode switch (reduced motion) | Opacity only | Overlay .35→1, 200ms `ease` (WAAPI) | Legible state change without movement |
| Mode summary text | Keyed remount | opacity, blur 3px→0, translateY 2px; 220ms ease-out | Blur bridges the text swap |
| Preview sheet on mode change | WAAPI | opacity .4→1 plus blur 3px→0, 280ms ease-out (opacity only when reduced) | Masks a jarring re-layout |
| Section tabs | No movement | Instant underline; colour on hover only | Tens of switches a session, plus arrow keys |
| "Has content" dot | `@starting-style` | scale .5→1 plus opacity, 200ms ease-out | Quiet acknowledgement; shows once per section |
| Button press | transform | scale(.97), 160ms ease-out | Feedback |
| Theme popover | opacity plus scale(.97) | in 180ms / out 120ms ease-out, origin top-right at the trigger | Spatial link to the trigger |
| Theme popover via Enter/Space | No | `data-instant` | Keyboard action |
| Tooltip | opacity plus scale(.97) | 125ms ease-out; 500ms first delay; instant within 400ms of the last | Prevents accidental tooltips without slowing the toolbar |
| Add entry (pointer) | `@starting-style` | translateY 6px, scale .99, opacity; 240ms ease-out; focus moves to the first field | Shows where the new thing is |
| Move entry (pointer) | WAAPI FLIP on both swapped cards | 260ms `--ease-in-out`; focus follows the moved entry | Index-keyed DOM means content teleports; FLIP shows the swap |
| Remove entry (pointer) | WAAPI | exit 150ms ease-out to scale .98 plus opacity 0; cards below FLIP up 220ms ease-out | Exit faster than enter; gap closes smoothly |
| Undo toast | transitions | enter 400ms `ease` from translateY(100%); exit 200ms ease-out | Sonner cohesion; leaves faster than it arrives |
| Toast countdown hairline | keyframes, linear | 6000ms scaleX 1→0, paused together with the timer | Constant motion; shows time left to undo |
| Toast swipe | direct transform | ≥ 40px or > 0.11 px/ms dismisses; upward drag damped | Momentum dismissal |
| Hold to clear | clip-path | press 2s linear, release 200ms ease-out (opacity fill when reduced) | Deliberate destructive action |
| Mobile Edit/Preview | clip-path overlay | 240ms ease-in-out (instant from keyboard) | Same construction as the mode switch, for cohesion |
| First paint | keyframes `rise` | 280ms ease-out, delays 0/40/110ms, fill `backwards` | One calm arrival per region; never blocks input |
| Autosave status | No | static | Fires on every keystroke |

Other decisions taken in place of asking the user:

- **Clear all** keeps a confirm dialog for click and keyboard, and adds hold-to-clear for the pointer. The existing "asks first" test still passes, and a new test covers the hold path.
- **Contacts** on the resume are plain text separated by small accent dots. The icons were dropped as noise for this tone.
- **Theme panel:** palette names show beside "Colours" for the active pair. Tooltips can't render above a top-layer popover, so swatches have no tooltips.
- **Kept from the old header:** the "VTTC" badge (meaning unknown, so not removed) and the GitHub link.

## Review pass (skill's required format)

Problems found in my first build, and the fixes:

| Before | After | Why |
|---|---|---|
| `.mode-option:active span { transform: scale(0.97) }` | Removed; the travelling highlight is the feedback | The scaled base label went out of register with the unscaled overlay copy during the clip transition |
| Theme popover always animated in | `data-instant` when opened with Enter/Space | Never animate keyboard-initiated actions |
| Edit/Preview switch always slid | Instant when `event.detail === 0` | Same rule |
| Theme panel at a fixed `right: 120px` | `right` set from the trigger rect on `beforetoggle` | `transform-origin: top right` only means something if that corner is the trigger |
| `.editor { scrollbar-gutter: stable }` | Removed | Left a dead 16px strip where hairlines stopped short |
| Section tabs vanished on phones (flex child with `overflow-x: auto` shrank to 0) | `flex: none` on the mode block and tab row | Layout bug found in the 390px screenshot |
| Developer side column: "State University" wrapped against the mono dates | Dates stack under the title in the side column | Narrow column; keeps the grid calm |
| Entrance keyframes with `fill: both` | `fill: backwards` | A persisting transform animation keeps a stacking context and a containing block for no reason |
| Chips keyed by `${index}-${item}` | Keyed by text plus repeat count | Removing one tag remounted every tag after it |
| `onChange(id, instant)` read stale state | Ref updated synchronously on keydown/pointerdown | The keyboard flag must be known in the same event that changes the mode |
| ModeSwitch layout effect depended on `instant` | Depends on `index` only | Toggling input modality alone fired a reduced-motion settle |
| Undo timer kept running on a second removal | `removed` added to timer deps; remaining time reset | The second toast must get its full 6 seconds |
| A toast reused for a new removal kept the same node | Keyed by a per-removal serial | So a new removal re-enters instead of silently swapping text |

Full sweep against the skill's review checklist:

| Check | Result |
|---|---|
| `transition: all` | None (grep) |
| `scale(0)` entry | None |
| `ease-in` on UI | None |
| Popover origin | Top right, pinned to the trigger. No modals exist |
| Animation on keyboard action | None (verified: keyboard mode change gives `data-instant`, overlay transition none, 0 animations on `.resume`) |
| Duration > 300ms on UI | Only the toast (400) and hold (2000), both documented exceptions |
| Hover without media query | None; every `:hover` rule is gated |
| Keyframes on rapidly-triggered elements | None; toasts and popovers use transitions |
| Same enter/exit speed | None; every exit is faster |
| Everything appears at once | First paint is staggered 0/40/110ms |

Verified in Chromium with Playwright (port 4304), with and without `reducedMotion: "reduce"`:

- Mid-flight clip-path at 90ms is an interpolated inset (motion) or the final inset (reduced).
- Tooltip is absent at 200ms, present at 650ms, and the neighbour opens instantly with `data-instant`.
- FLIP runs one animation per swapped card, and focus follows the moved entry.
- The Undo toast appears; a 20px fast flick dismisses it.
- Cancelled hold (pointer leaves at 700ms) leaves the data intact.
- No console errors.

## Skipped or failed

- **No springs:** no animation libraries were allowed. The toast's snap-back is a CSS transition, so it doesn't carry release velocity the way a spring would.
- **No real-device gesture test, and no next-day review:** neither is possible in this environment.
- **Tooltips are pointer-only by design**, and none appear inside the theme popover (top-layer stacking).
- **The removed card has no height-collapse animation of its own:** cards are keyed by index. The exit is fade plus scale, then the cards below FLIP into place, which reads the same.
- **The print screenshot came from Chromium's PDF output** using the app's `@media print` rules (`page.pdf`, A4), not from react-to-print's iframe. Both use the same resume CSS and the same 12mm `@page` margins. Rendered to PNG with `pdftoppm`.

## Tests and build

- `npx vitest run`: 3 files, 56 tests passed. That is the 54 original behaviour tests (none deleted) plus 2 new ones: hold-to-clear, and changing mode with the arrow keys.
- `npx vite build`: built.

## Files

- New: `src/motion/motion.js`, `src/component/Tooltips.jsx`, `src/component/UndoToast.jsx`, `src/component/ViewSwitch.jsx`, `src/fonts/*`
- Rewritten: `src/styles/app.css`, `src/component/resumestyling.css`, `ModeSwitch.jsx`, `Header.jsx`, `EntryListEditor.jsx`
- Edited: `Homepage.jsx`, `ThemePicker.jsx`, `TagListEditor.jsx`, `InfoEditor.jsx`, `ContactList.jsx`, `main.jsx`, `index.html`, `resume/model.js` (palette and font defaults), tests
- Screenshots: `screenshots/desktop.png`, `desktop-student.png`, `desktop-developer.png`, `theme.png`, `mobile-edit.png`, `mobile-preview.png`, `print.png`
