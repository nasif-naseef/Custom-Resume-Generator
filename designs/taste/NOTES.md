# taste-skill redesign: Custom Resume Generator

Skill: tasteskill 2.5.1 (design-taste-frontend), invoked through the Skill tool. The assigned tone was soft and friendly, and the current warm-paper editorial look was the anti-reference.
Final gate line: **`GATE: OPEN 19 (rounds used up)`**, with 5 waivers. All 19 open FAILs are website-layout checks on an app screen; details below.

## The flow I ran, step by step

0. **Stack.** This is an existing React + Vite project, so I built in its own stack. I read all of `src/` first. I did not copy the kit's `system.css`, `system.js` or `motion.js` into the app, for the reason given under "What did not apply". I ported its numbers into `src/styles/app.css` instead: tokens, radius scale, button looks, hover and press distances, focus ring, field ring and entrance timings.
1. **Brief and gate arming.** Kind: `software`. What is sold: a resume builder app for students, professionals and developers. Main action: *Save as PDF* (print). Real material: the app and its screenshots only. There are no photographs, logos, prices or users, and I invented none.
   - Armed with `gate.mjs --start build/index.html --root build --kind software ...`.
   - Re-pointed with `--start http://127.0.0.1:4303/` so every check ran against `vite preview` on port 4303. The rounds were kept.
2. **Copy first.** I read `copy.md`, `copy-voice.md`, `copy-registers.md`, `system.md`, `layout-v4.md`, `sections.md`, `gate.md`, `motion.md` and `moments.md`.
   - Fact sheet:
     - It writes a resume onto a live A4 page and saves it as a PDF.
     - It is for the three modes.
     - It stays in this browser.
     - Limit: no accounts and no sync.
   - Voice card: register 11, "product as the hero", with microcopy borrowed from 12, "conversational". Second person, sentences of 6 to 14 words, no virtue words, no exclamation marks. House words: resume, page, section, mode.
   - h1 (new, visible): "Resume builder for students, professionals and developers".
   - Copy changes:
     - Print button label "Print / PDF" became "Save as PDF" (the accessible name is still "Print or save as PDF").
     - "Theme" became "Edit theme".
     - The phone placeholder `+1 555 0100` became "Number with area code", because the checker FAILs a dialable number.
     - The Profile hint became friendlier for a first resume.
     - New empty-sheet line, mode-card lines, layout chip and theme panel note.
3. **Plan.** The app is one screen, not a page of sections. The plan as built:
   - Top bar: initial mark, name, saved pill and actions.
   - Row 1: the h1 over the editor, and the three mode cards over the sheet they change.
   - Row 2: the editor (tabs, then the panel) beside the sheet on a sage desk.
   - Phone: title, then mode cards, then one pane, with the Edit/Preview switch.
4. **Deal** (all histories are in `designs/taste/.taste-skill/`):
   - Hero (`deal.mjs --type software --has ui`): `triptych`. Not used: there is no hero on an app screen.
   - Palette (`start.mjs deal`), first one taken: **mint-pink-accounts**. Off-white `#f8f8f8`, ink `#0a0a0a`, green accent `#1f6b3a`. Why it fits: a pastel mint-and-pink family on a near-white ground reads as gentle and approachable for a first resume. It is the opposite of the cream, ink-blue, serif anti-reference.
   - Type, first one taken: **funnel** (Funnel Display and Funnel Sans, "friendly, bold"). Self-hosted: the woff2 files were downloaded into `src/fonts/` (SIL OFL).
   - `start.mjs css`: radius **round** ("round for consumer apps"). Its `:root` block is pasted as printed.
   - Lists one-liner: nav-centre, footer-columns, close-word, rhythm **space**, buttons **tonal**, mark **initial**. Lit ground: **sage**.
   - Moment (`moments.mjs pick --page software`): **letters-assemble**. Not used: it is scroll-driven, and an app screen does not scroll as a page.
5. **Build.** I rewrote `app.css` from scratch and `resumestyling.css` in full. Markup changes:
   - `ModeSwitch` is now three cards with icons and a visible radio, and its description is wired with `aria-describedby`.
   - New `EmptySheet`: the chosen layout sketched in soft bars.
   - Layout chip in the preview bar.
   - Named swatches in the theme panel.
   - A visible "Photo" label for the file input.
   - A lead-contact class for the developer layout.
   - `index.html`: the page-type and site-kind metas, a new title and description, `twitter:card`, an SVG favicon (the dealt initial mark) and the entrance head line.
6. **Check and look.**
   - copy-lint on the rendered DOM (every tab panel and the theme panel), because the page file holds no copy.
   - `consistency.mjs`, full, at 1440, 1024, 820, 768 and 390.
   - `check.mjs`.
   - `shoot.mjs` at 1440, 1024, 820, 768 and 390.
   - `perf.mjs`.
   - Then `gate.mjs` by hand, three rounds.
7. **Report:** this file.

## Decisions

- **The mode switch is first-class.** It is three large cards (icon, name, one-line effect, visible radio) placed directly over the A4 sheet they change, and the selected card carries a green ring. On a phone it sits under the title and is visible in both Edit and Preview.
  - The preview bar names the active layout ("Developer layout, two columns").
  - The blank sheet sketches the mode's layout (one or two columns), so switching visibly changes something even before you type.
- **Soft and friendly look:**
  - Pill buttons; 24px cards; 16px fields.
  - Mint tints for state (the saved pill, the entry index, skill chips, the selected font). Pink and rose for over-page and danger.
  - The sheet rests on the sage lit ground with a soft green-tinted shadow.
  - One filled button: Save as PDF.
- **Resume template.** Each mode now has its own look, and all three still print cleanly.
  - Common to all: rounded accent markers before headings, round accent bullets, tinted skill chips and date pills.
  - Student: a soft tinted header card.
  - Professional: one plain column with contacts on one ruled line, the ATS-friendly option.
  - Developer: two columns, the side column on a tinted rounded panel, and the GitHub contact as a filled lead chip.
  - Spacing was tightened so the seed fits one page in Professional mode (the first draft spilled onto two).
- **Entrance (motion.md).** Once on load:
  - The h1 rises (700ms).
  - The mode cards and the bar fade up 12px (520ms, 60ms apart).
  - The sheet settles from 0.98 (900ms).
  - It is gated by `html:not(.is-settled)` so the phone's pane switch never replays it. It is off under reduced motion.
- **Hover layer (motion.md numbers).** Buttons step up 1px and darken 14% on hover. On press they sink 1px and scale to 0.985. Timings are 150, 120 and 90ms.
- **Kept on purpose:** the five resume fonts and the default theme, because the tests and saved data depend on them.

## Bugs found and fixed along the way

- **Phone layout widened to 715px once the resume had content.** The visually hidden ", has content" spans in the scrolling tab row were absolutely positioned against the viewport, so they escaped the row's clipping. This was in the original app too; it only shows with real data. Fixed with `position: relative` on the tabs and a full visually-hidden recipe.
- **Fixed Edit/Preview bar covered the last field at 320x640** (checker `collide`). Fixed by letting the document scroll on phones and small tablets: no nested scroll areas, a sticky top bar, and bottom padding so the last field clears the switch.
- **Checker FAILs from the original that were real, now fixed:**
  - Dialable phone number in a placeholder.
  - `.editor-body:focus { outline: none }`, which removed the focus ring.
  - Invisible radio inputs taking focus (focus-visible).
  - A file input named only by `aria-label`.
  - Hints in grey at 4.5:1 where body text needs 7:1.
  - 40px inputs, under 44px on a phone.
  - A selected tab in a fill no button used (now the primary fill).
  - h2 larger than h1.
  - Off-grid left edges, now one `--edge` line.
  - Badge overlapping the name at 768 and 820.
  - `data-motion` declared without the kit's motion.css (removed).
  - Tonal buttons at 1.2:1 against the ground, now mint at 1.5:1 or more.
  - Status chips that looked like buttons, now plain text.

## Checker and finish-gate results

**First run** (`consistency.mjs --quick` on the untouched app; output in `.taste-skill/baseline/consistency.txt`): **32 FAIL, 11 WARN**. That run served the built file on the checker's own port 5200 before I switched to 4303 (see "Skipped or failed").

**First full run on the redesign** (`.taste-skill/consistency-r1.txt`): 151 FAIL, 36 WARN across five widths. Most are the same handful of section and hero checks repeated at every width.

**Gate rounds** (`.taste-skill/gate-r1.txt`, `gate-r2.txt`, `gate-r3.txt`):

| Round | Result | What changed before it |
|---|---|---|
| 1 | `GATE: FAIL 24 (round 1 of 3)` | The fixes listed above |
| 2 | `GATE: FAIL 20 (round 2 of 3)` | Tonal contrast, status chips, "Edit theme", a new test, 5 waivers (one target typo, so only 4 applied) |
| 3 | **`GATE: OPEN 19 (rounds used up)`** | The waiver target fixed |

**Waivers** (5, the maximum; in `.taste-skill/waivers.json`):

| Check | Where | Reason |
|---|---|---|
| `moment-none` | the page | The dealt moment (letters-assemble) is scroll-driven, and the app does not scroll as a page |
| `container` | page | An app shell has no `.wrap`; every pane shares one `--edge` line instead |
| `hero-fill` | 1440 | No marketing hero; the mode switch must be on the first screen |
| `hero-fill` | 390 | Same as above |
| `cta` | `div.intro` | The main action lives in the top bar, so a second filled copy would repeat it |

**Open FAILs at the end (19).** All of them treat the app's grid areas as website sections:
- `section-height`, `one-section`, `hero-screen`, `section-air`: each pane would have to be one or two full screens tall.
- `container-edges` (x7): there is no 1280px `.wrap`.
- `flush`: the intro and mode cells sit side by side, not stacked.
- `text-only`, `cta` and `empty-area` on the preview pane: the gate runs without content, so the pane shows the empty sheet.
- `no-visual` on the editor at 390.

I judged these false for an editor screen. Fixing them would mean turning the tool into a scrolling marketing page, and more waivers are not allowed.

**Other step 6 results:**
- copy-lint: 0 FAIL, 0 WARN on 382 words of rendered copy.
- `perf.mjs`: 0 FAIL, 0 WARN, PASS. 2 font families, 35 KiB of fonts, layout shift 0, no long tasks.
- `check.mjs` (layout): **crashed** with `r.sections is not iterable`, because the app has no `main > section` structure. No layout result. Output in `.taste-skill/layout-check.txt`.
- `shoot.mjs`: shots saved in `.taste-skill/shots/`.
- WARNs kept on purpose:

| WARN | Why it stays |
|---|---|
| `font-load` DM Mono | It is in the dealt `:root` block but never used |
| `tap-size` on the mode radio | The whole 64px card is the tap target |
| `section-gaps` | It reads app padding as section gaps |
| `copy-actions` | It wants the main action repeated in a "closing section" the app does not have |
| `share-meta` | There is no `og:image` or canonical URL yet |

## What did not apply to an app, and why

- **The section model:** one section per screen, a page of `.wrap` sections, `main > section` at 100svh, the judge tiles and `footer.closing`. The app is one screen with two independently scrolling panes.
- **Heroes.** The dealt `triptych` hero (a collage that changes every 2.8s) has nothing to show and would distract from editing. I kept the hero idea only as the h1 and the entrance.
- **Nav, footer and close types** (nav-centre, footer-columns, close-word). An app has a toolbar, not site navigation, and there is no footer or closing call.
- **Moments and big scenes.** letters-assemble needs a scrolling statement section, and an effect or shader would hurt a writing tool.
- **Photographs, real-logo icons, diagram cards, UI fragments on panels and CSS grounds.** The app has no photographs or partners, and the brief forbids invented proof. The one lit ground (sage) is used as the preview desk.
- **The kit's files.** I did not load `system.css`, `system.js` or `motion.js`. system.css sizes sections to the screen and styles generic `.btn` and `.card` classes that clash with the app. motion.js runs its entrance before React renders. I ported their numbers into the app's CSS instead.
- **Forms recipe (mailto, status line), contacts and addresses rules, credits line, `share.jpg`.** There are no site forms, addresses or photographs. `og:image` and the canonical URL wait for the app's public URL.
- **Copy rules about prices, proof and place.** These have nothing to apply to.

## Skipped or failed, stated honestly

- **Ports.** The first baseline `consistency.mjs` run served the file on the skill's default port 5200, not 4303. Everything after that went through `vite preview` on 4303.
  - The skill's scripts still launch Chrome with `--remote-debugging-port=0`, an internal debug port the OS picks.
  - The 4303 server was stopped at the end.
- **Layout check:** `check.mjs` crashed on the app (no sections), so there is no layout-check result.
- **No reading by a fresh reader.** Copy-voice step 6 suggests having a subagent read the copy cold; I did not have spare subagents.
- **Gate:** ended `OPEN` with 19 FAILs after 3 rounds, not `PASS`.
- **`print.png`** is Chromium's `page.pdf()` with print media emulated on the app (which hides everything but the sheet), rendered with `pdftoppm`. It is not a capture of react-to-print's iframe. Both use the same stylesheet and A4 at 12mm margins.
- **Mobile screenshots** are a 390x844 viewport at device scale 2, so the files are 780x1688.

## Files

- Code:
  - `src/styles/app.css` (rewritten)
  - `src/component/resumestyling.css` (rewritten)
  - `src/component/ModeSwitch.jsx`, `Header.jsx`, `Homepage.jsx`, `ThemePicker.jsx`, `icons.jsx`
  - `src/component/editor/InfoEditor.jsx`, `EntryListEditor.jsx`
  - `src/component/preview/ContactList.jsx`
  - `src/resume/modes.js` (adds `short` and `layoutLabel`)
  - `src/main.jsx`, `src/fonts/*`, `index.html`, `favicon.svg`
- Tests: `src/App.test.jsx` gained one test covering the layout chip, the per-mode empty sketch and the mode cards' descriptions. All existing behaviour tests are kept.
- Skill state: `.taste-skill/` (deal histories, gate rounds, waivers, checker reports, shots).
