# Combined design: one form, three hands

Date: 2026-12-06. This plan combines the three redesigns in `designs/` into the main app in `src/`.

- Impeccable's "Form 01" is the base structure.
- The look switches per audience mode:
  - Student uses taste-skill's look;
  - Professional uses Emil's look;
  - Developer uses Impeccable's look.
- Emil's interactions apply in every mode.

`DESIGN.md` (root) is the reference for the system. `PRODUCT.md` (root) holds the product context.

## Decisions

1. **One structure, three token sets.**
   - The markup, grid and spacing come from Impeccable's Form 01 in every mode.
   - The look lives entirely in custom properties on `.app[data-mode]`. `:root` doubles as the Developer set, so the app has a correct look before React mounts.
   - Nothing that affects layout changes between modes. A Playwright check at 1440, 390 and 320px finds no layout differences between modes, and the document width equals the viewport each time.
   - Two places needed help to stay stable:
     - the mode summary always reserves 2 lines (3 lines at 360px and below);
     - Student's rounder radii are drawn inside the same boxes.
2. **Mode crossfade.**
   - Choosing a mode with the pointer sets `data-fading` on `.app` for 320ms.
   - While it is set, colour, border, outline, shadow, radius, fill and stroke transition for 220ms on `cubic-bezier(0.23, 1, 0.32, 1)` (Emil's ease-out).
   - The preview sheet blurs out of the re-layout: blur 3px plus opacity 0.4, clearing over 280ms.
   - A keyboard mode change (the arrow keys) is instant and starts no resume animation.
   - Under reduced motion the colour fade stays but the blur and the clip travel are removed. Colour changes explain the state.
3. **Fonts are self-hosted** in `src/fonts/`, with their licences:
   - Funnel Display and Funnel Sans: `OFL-Funnel.txt`;
   - Geist and Geist Mono: `OFL-Geist.txt`;
   - Public Sans: `OFL-PublicSans.txt`.

   `fonts.css` holds all ten `@font-face` rules, each with `font-display: swap`.
4. **Printed templates.** Each template uses the user's theme colours (`--r-primary`, `--r-secondary`) and the user's font.
   - **Student:** taste's soft header card, tinted chips and date pills. Spacing was tightened, and the card's negative top margin removed (print clipped it), so the seed fits on 1 page.
   - **Professional:** Emil's left-rail single column. Section labels sit in a rail and the body reads as one column, which applicant-tracking systems parse cleanly. The bullet dash is 1.5px, because 1px rasterised unevenly at fractional positions.
   - **Developer:** Impeccable's two-column, with Emil's stacked dates in the side column. I chose Impeccable's over Emil's for three reasons:
     - Emil's forces Geist Mono on dates, contacts and skills, which overrides the user's chosen resume font;
     - Impeccable's slash-separated skills parse well;
     - it matches the Developer UI.
5. **Pagination comes from the browser, not a model.**
   - The first approach modelled break-avoid blocks per column. It missed two Developer cases (24 and 27 extra bullet lines), because Chromium fragments a two-column grid differently from the model.
   - `Paper` now lays out a hidden clone of the resume in an off-screen multi-column box. Each column is exactly one printed page of content (A4 297mm minus 2 × 12mm, at 96dpi). The clone uses the print padding and the same `break-inside` / `break-after` rules.
   - The page count is the number of columns. Each break marker sits at the screen position of the first element whose first fragment lands in the next column.
   - It re-measures on resize, on DOM mutation (debounced with requestAnimationFrame) and on `document.fonts.ready`.
   - The measurer is `display: none` in print and inert to assistive technology.
6. **The over-length flag follows the audience.** PRODUCT.md calls a one- or two-page PDF success, so the count turns to the danger colour only past 1 page in Student and past 2 pages elsewhere. This came from critique F2.
7. **Clear all can be undone** (critique F1).
   - Holding the button for 2s, or confirming the dialog, clears the resume, but the cleared resume is kept in the existing undo toast ("Resume cleared · Undo", 6s, pauses on hover and focus).
   - Undo restores everything except the mode, which stays as the user has it now.
   - The confirm copy now says the clear can be undone. The native `confirm()` stays: the behaviour tests pin it.
8. **Short brand on small phones** (critique F5).
   - At 420px and below the bar shows "Resume" instead of the truncated "Custom Resume Genera…".
   - The full name stays in the DOM (visually hidden) for screen readers and tests.
9. **The renumber flash runs on keyboard too.** This is a deliberate exception to "keyboard actions never animate". It is Impeccable's signature: when a mode reorders sections, the renumbered tabs flash for 900ms. It is a colour hold-then-fade with no movement, and it tells every user, keyboard users included, which sections moved. It also survives reduced motion for the same reason.
10. **`PRODUCT.md` was copied to the root and adjusted, not moved.** The brief forbids editing `designs/`, so the original stays there.
11. **Phones get the save error as a strip below the topbar** (audit P2). The icon-only status was not enough. The workspace pads down 35px while the error is shown.

## Per-mode tokens

The main tokens are listed here. The full sets are in `src/styles/app.css` (`:root, .app[data-mode="developer"]`, `.app[data-mode="student"]`, `.app[data-mode="professional"]`).

| Token | Student (taste) | Professional (Emil) | Developer (Impeccable) |
|---|---|---|---|
| `--font-ui` | Funnel Sans | Geist Variable | Public Sans |
| `--font-display` | Funnel Display | = UI | = UI |
| `--font-meta` (numbers, facts) | = UI | Geist Mono Variable | = UI (tabular figures) |
| `--display-weight` / `--w-strong` | 600 / 650 | 600 / 600 | 750 / 700 |
| `--ink` / `--ink-2` / `--ink-3` | #0a0a0a / #353535 / #5e5e5e | #0b0b0c / #4b4b50 / #6a6a70 | #0b0b0b / #3a3a3a / #696969 |
| `--form` (editor) | #f8f8f8 | #ffffff | #f7f7f7 |
| `--tray` (preview desk) | #cdd6c6 (sage) | #f4f4f4 | #e4e4e4 |
| `--cell-rule` | #bfc8bb | #c6c6cb | #9e9e9e |
| `--signal` / `--on-signal` | #1f6b3a / #fff (forest) | #0b0b0c / #fff (black primary) | #ff5a1f / #0b0b0b (orange) |
| `--select-bg` / `--select-ink` | #d2e1d8 / #0a0a0a (mint) | #0b0b0c / #fff | #0b0b0b / #fff |
| `--focus` / `--focus-on-select` | #1f6b3a / #0a0a0a | #0b0b0c / #fff | #0b0b0b / #ff5a1f |
| `--danger` | #9a1f33 | #b3261e | #b3261e |
| `--bar-bg` / `--bar-ink` (topbar) | #f8f8f8 / #0a0a0a | #fff / #0b0b0c | #0b0b0b / #fff |
| `--tab-mark` / size | #6f9a7e / 6px | #8e8e94 / 5px | #0b0b0b / 6px |
| `--tab-bar` (current tab) | 3px | 2px | 3px |
| `--radius` / `-btn` / `-card` | 10 / 999 / 20px | 6 / 6 / 10px | 2 / 2 / 0px |
| `--stack-gap` | 18px | 16px | 16px |
| `meta[name=theme-color]` | #f8f8f8 | #ffffff | #0b0b0b |

The motion tokens are shared by every mode:
- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` and `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`;
- press: 160ms;
- popover: 180ms in, 120ms out;
- the mode fade: 220ms.

## Where each interaction came from

| Interaction | Source | Notes |
|---|---|---|
| Form grid, numbered section tabs with print order, has-content dots, roving focus, Home/End | Impeccable | Tokenised per mode |
| Renumber flash when a mode reorders sections | Impeccable | Colour only (decision 9) |
| Mode switch: clip-path highlight travelling over an inverted label copy | Emil | Driven by `--i` set inline on the overlay; turns vertical at 360px and below; a 200ms opacity settle under reduced motion |
| Mode colour crossfade and preview blur | Emil technique, new here | Decision 2 |
| Mode summary keyed remount (blur 3px → 0, 220ms) | Emil | |
| Button press `scale(0.97)` (0.94 on icon buttons and swatches) | Emil | |
| Hold-to-clear (2s linear fill, 200ms snap-back; click or Enter confirms) | Emil | Now undoable (decision 7) |
| Undo toast: pause on hover, focus and hidden tab; flick to dismiss; drag friction; pointer capture; multi-touch guard | Emil | Also used for Clear all |
| Tooltips: 500ms first delay, instant neighbours, pointer-only | Emil | Replace `title` with `data-tip` |
| Theme popover pinned to the trigger's right edge, origin top right, instant on Enter/Space | Emil | |
| Entry FLIP on move and remove, fresh-card entrance, focus follows the entry | Emil | Keyboard actions never animate |
| Mobile Edit/Preview clip-path switch | Emil | |
| First-paint staggered rise (0 / 40 / 110ms) | Emil | |
| Soft header card, chips, date pills (printed) | taste-skill | Student template |
| Left-rail single column (printed) | Emil | Professional template |
| Two-column with slash skills (printed) | Impeccable, plus Emil's stacked side dates | Developer template |
| Browser-measured pagination | New here | Decision 5 |

## Quality pass

The steps ran in order: audit, polish, critique, then the Emil checklist.

### Audit: 15/20 (Good)

Saved as `.impeccable/audit/2026-12-06T12-08-02Z__src-component.md`.
- Dimension scores: A11y 3, Performance 3, Theming 3, Responsive 3, Integrity 3.
- Findings: P0 0, P1 1, P2 4, P3 3.

All fixed except the accepted ones:
- **P1, the focus ring was invisible on selected options:** fixed with `--focus-on-select` per mode.
- **P2, the Student over-page count was 4.44:1:** fixed by deepening `--danger` in Student to #9a1f33 (5.4:1 on sage).
- **P2, field cell edges were below 3:1:** partly fixed. Professional is now #c6c6cb and Student #bfc8bb, which is darker, but the cells still sit below 3:1. This is accepted and documented in DESIGN.md: every field also has a visible label and a focus ring, and the cell edge is not the only cue.
- **P2, the storage error was icon-only on phones:** fixed with the strip below the topbar.
- **P2, the DESIGN.md type ramp was incomplete:** fixed with the full ramp, resume roles included.
- **P3, the crossfade wildcard:** kept. It is pointer-only, runs for 320ms and has a tight property list.
- **P3, the Professional has-content dot was 2.57:1:** improved to #8e8e94. The state is also announced as text.

### Polish

Polish fixed:
- the focus-on-select tokens;
- the cell rules;
- the scrollbar colour per mode;
- the swatch ring (moved to `::after`);
- the 320px layout jump.

The detector afterwards reported 0 findings on the rendered page at 1280 and 390. Before polish it gave 4 `overused-font` advisories on Geist. Those were false positives, because the brief pins Geist, and the final source scan is clean.

### Critique: 29/40 (Good)

The original app scored 21/40 (`.impeccable/critique/`), and Impeccable's redesign alone scored 30/40. Saved as `.impeccable/critique/2026-12-06T12-19-23Z__src-component.md`.

The run was degraded to single context: I had no sub-agent tool. Assessment A was recorded before the detector ran.

Heuristic scores:

| H1 | H2 | H3 | H4 | H5 | H6 | H7 | H8 | H9 | H10 |
|---|---|---|---|---|---|---|---|---|---|
| 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 2 |

The detector found 0 findings in `src/component` and on the live page at 1440x900 and 390x844.

Findings:
- **F1 (P1), Clear all was irreversible:** fixed (decision 7). A behaviour test was added.
- **F2 (P2), 2 pages showed in the danger colour:** fixed (decision 6).
- **F3 (P2), the phone topbar is icon-only:** accepted. The actions keep their aria-labels, a tap on Clear confirms, and F1 makes a mistaken hold recoverable.
- **F4 (P3), the native confirm:** kept, because the tests pin it.
- **F5 (P3), the truncated brand:** fixed (decision 8).
- **F6, the VTTC badge:** kept, as institution branding.
- **F7, export and import:** out of scope.
- **F8, writing guidance:** out of scope.
- **F9:** in Developer mode one break marker spans both columns, while the side column breaks on its own. Noted.

After the F1, F2 and F5 fixes, H3 (control) and H1 (status) would each earn their next point. That makes an estimated 31/40, which I did not re-run.

### Emil checklist (`designs/emil/NOTES.md`)

I re-checked every applicable item against the combined code.
- **Greps:** no `transition: all`, no `ease-in` (only ease-out and ease-in-out), no `scale(0)`, and every `:hover` is inside `(hover: hover) and (pointer: fine)`.
- **Durations over 300ms:** only the toast (400ms, a Sonner exception), its 6s linear timer, the 2s hold, the 320ms `data-fading` window (the transitions themselves are 220ms), and the 900ms renumber flash (decision 9).
- **Playwright re-run, with and without `reducedMotion: "reduce"`.** It confirmed:
  - the clip-path interpolates mid-flight (the final inset under reduced motion);
  - keyboard mode changes are instant, with no `data-fading` and 0 resume animations;
  - the tooltip is absent at 200ms and present at 650ms, and neighbours open instantly;
  - the popover's right edge equals the trigger's;
  - FLIP runs on move and remove;
  - the toast pauses on hover and a flick dismisses it;
  - letting go of the hold early keeps the data;
  - holding to the end clears, and Undo brings everything back, including after a reload.

## Verification

- **Seed, PDF pages per mode:** Student 1, Professional 1, Developer 1. The preview agrees in each mode.
- **Preview against PDF sweep:** 42 cases (3 modes × 14 lengths) gave 0 mismatches. The fixed screenshot cases (x1, x2, x3 content) also all agree.
- **Screenshots:** `/tmp/claude-0/s/956155392654/scratchpad/combine/shots/`
  - `desktop-{student,professional,developer}.png` and `theme.png` at 1440x900;
  - `mobile-edit.png` and `mobile-preview.png` at 390x844;
  - `print-{student,professional,developer}.png`, page 1 of each Chromium PDF.
- **Tests:** `npx vitest run` gives 3 files and 58 tests passed. The impeccable and emil behaviour tests are merged, none were deleted, and one test was added: "Clear all can be undone from the toast".
- **Build:** `npx vite build` passes.

## Skipped or accepted

- taste-skill's layout-chip test was not merged: it tests taste-only UI that the combined design does not have.
- The tooltip on the disabled Print button never shows, because disabled buttons get no pointer events. Its aria-label still describes it.
- There are no springs (no animation library is allowed). There was no real-device test and no next-day review.
- Field cell edges are still below 3:1 in Student and Professional. This is accepted, and DESIGN.md records why.
- The critique was single-context, not dual-agent, because no sub-agent tool was available.
- In Developer mode, a single break marker is drawn across both columns.
