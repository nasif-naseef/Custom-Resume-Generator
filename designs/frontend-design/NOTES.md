# Custom Resume Generator: frontend-design redesign

Assigned tone: **playful / bold**. Skill run: `frontend-design` (full guidance, start to finish).
The user was not available, so every point where the skill asks to "confirm with the client"
was decided from the brief and is recorded here.

## 1. Design thinking (written before any code)

### Subject, audience, primary job (the skill's "ground it in the subject")
- **Subject:** a resume, which is a printed sheet of paper. The product's last step is literally
  "print it". The vernacular of the subject is print: paper, ink, plates, registration, highlighter
  pens, stamps.
- **Audience:** three groups the app names itself: students and new grads, working professionals,
  developers. They come back to the tool on and off while job hunting, so it has to be a calm daily
  tool first and a character piece second.
- **Primary job:** write the resume and see the real A4 page update as you type, then print/save as PDF.
  Secondary job (first-class in this brief): pick who the resume is for.
- Confirmation with the client: skipped (user unavailable). Decision: the brief above is the proposal.

### Concept: "Riso plates"
A risograph prints one ink at a time, and each ink is a vivid spot colour (fluorescent pink, blue,
yellow) laid on paper with slight misregistration. It is playful and loud, but it comes from
printing, which is exactly what this app ends in. So:

- **Each audience mode is an ink.** Student = Riso Yellow (the highlighter of every student's
  notes), Professional = Riso Blue, Developer = Fluorescent Pink. Picking a mode "changes the plate":
  the mode tiles, the workspace behind the sheet (a halftone of that ink), the offset "second plate"
  under the sheet and the wordmark's overprint all switch to that ink. The mode switch is the most
  visible, most coloured thing in the interface, which makes it first-class.
- **Each mode also has a shape**, as a riso sticker: Student = circle, Professional = square,
  Developer = triangle. The shape is information (a mode key), not decoration: it appears on the
  tile and in the preview bar next to the layout description.
- **The one memorable thing:** the overprinted ink plate. Everything else (fields, cards, tabs) stays
  quiet: white, one dark ink, generous spacing.

### Tone, constraints, differentiation
- Tone: playful, bold, confident colour. Usable every day: body text is a high-legibility humanist
  sans, the editor is white and calm, colour is concentrated at the top (mode) and behind the sheet.
- Constraints: React 19 + Vite, no backend; every listed feature must keep working; WCAG-ish contrast
  (fluorescent inks are only used as fills/backgrounds, never as small text on white); 44px touch
  targets; reduced motion; print prints the resume only.
- Anti-reference (current app): cream paper, Instrument Serif, ink-blue. None of these survive.
- Against the other four directions: not utilitarian/technical (no mono, no grid-paper), not
  brutalist (rounded corners, no raw black borders on everything, no system fonts), not soft/friendly
  (saturated spot colour, heavy expanded display type, no pastels), not luxury/austere (loud, not
  sparse).

### Token system (first pass)

Colour (6 named values):
| Name | Hex | Role |
|---|---|---|
| Midnight | `#211A52` | text, primary buttons, selected tab (a riso "Midnight" ink, not a grey-black) |
| Riso Blue | `#0078BF` | Professional ink (also passes 4.5:1 as text on white) |
| Fluoro Pink | `#FF48B0` | Developer ink (fill only); text variant `#C2006E` |
| Riso Yellow | `#FFE14D` | Student ink (fill only, Midnight on top) |
| Plate grey | `#EEF0F7` | cool app ground, never cream |
| Paper | `#FFFFFF` | editor surface and the resume sheet |

Type:
- **Anybody** (variable, width 50-150%, weight 100-900), self-hosted. Display: wordmark, section
  titles, mode labels, empty state. Set expanded (wdth 120-135) and heavy: the width axis is used as
  a typographic device; the selected mode label widens.
- **Atkinson Hyperlegible Next** (variable weight), self-hosted. All UI text, labels, inputs. Chosen
  because the audience includes people filling forms for hours; its distinctive letterforms (open
  apertures, slab-ish i/l) also give character next to Anybody.
- Scale (UI): 12 / 13.5 / 15 (base) / 18 / 23 / 30 px, ratio ~1.25. Sentence case everywhere, no
  all-caps labels, no tracked eyebrows.

Layout:
```
+--------------------------------------------------------------------------------+
| [Custom Resume Generator]  (overprinted wordmark)   saved | gh | Theme | Clear | Print/PDF |
+-------------------------------+------------------------------------------------+
| Resume for                     |  [square] Professional: one column    1 page  |
| +--------+--------+--------+   |  .  .  .  .  .  halftone in mode ink  .  .  .  |
| |  (o)   |  [#]   |  /\    |   |    +----------------------------+             |
| |Student |Profess.|Develop.|   |    |                            |  <- offset  |
| +--------+--------+--------+   |    |     A4 sheet (white)       |   ink plate |
| summary line for the mode      |    |                            |             |
| (Profile)(Experience)(Skills)… |    +----------------------------+             |
| Section title (Anybody)        |                                                |
| fields / numbered entry cards  |                                                |
+-------------------------------+------------------------------------------------+
mobile: topbar / mode tiles / tabs / editor   OR   preview;  floating Edit|Preview pill
```
Alignment: everything left aligned (forms and resumes are read left to right, top to bottom); the
sheet is centred in its pane like paper on a table.

Principles:
1. Colour means mode. Ink colour is never used decoratively anywhere it does not follow the mode.
2. One plate of boldness. The ink lives in the mode switch, the wordmark and behind the sheet; the
   editor body stays white and quiet.
3. Structure is information: entry numbers stay because entry order is the printed order (and the
   cards can be moved); the shape markers are a mode key; the "has content" marker is a filled dot.
4. Motion only answers the user: switching mode re-inks the workspace in one move; popover, toast
   and press feedback. One page-load moment: the wordmark's two plates slide into (near) register.

### Review of the plan against the brief (and what changed)
Working through "a playful, bold resume builder" as a generic prompt, I would have landed on:
a purple-to-pink gradient, a bubbly rounded display font (Fredoka/Baloo-style), confetti, sticker
cards with hard black offset shadows (neo-brutalist), and emoji. Checked my plan against that:
- **Hard offset shadows on every card** were in my first sketch. That is the neo-brutalism default and
  overlaps the brutalist agent. Changed: only two things get an offset plate (the sheet and the
  selected mode tile), the plate is the *mode ink* not black, and it is justified by the riso
  misregistration idea. Cards get no shadow.
- **A gradient wash behind the preview** was my first idea for "bold background". Changed to a
  halftone dot screen in the mode ink, which is how riso actually renders a tint.
- **One radius for everything** (the SaaS-card tell). Changed to a hierarchy: sheet 3px (paper),
  inputs 10px, cards 14px, mode tiles 18px, buttons and tabs fully round.
- **Bubbly rounded display face.** Rejected for Anybody expanded/black: bold and fun but drawn,
  closer to a gig poster than a toy.
- **Student mode colour**: first pick was riso orange. Too close to the terracotta tell (#D97757);
  switched to yellow, which also carries the "highlighter" idea into the student resume template.
- **Near-black text**: avoided #111-style grey-black; the dark is a real ink (Midnight, indigo).

### Resume template (print) plan
The printed sheet must stay credible with recruiters and ATS. Personality comes from structure and
the user's own theme colours, not from the app's inks (the app inks never print).
- **Professional:** single column with *hanging headings*: section names in a narrow left gutter,
  content to the right. DOM order unchanged, so ATS reads it top to bottom.
- **Student:** single column; section headings carry a highlighter swipe in the accent colour (the
  student vernacular), education first.
- **Developer:** two columns; the side column (skills, education, certs, achievements) sits on a
  tinted panel; GitHub leads the contact line.
- All modes: name set large and heavy in the primary colour, a thick accent bar under the header
  (instead of hairlines), square accent markers for headings and bullets.

## 2. The flow I ran
1. Invoked the `frontend-design` skill and read all of `src/` (components, model, modes, tests, both CSS files).
2. Wrote section 1 above (subject, concept, token system, wireframe, principles), then reviewed the
   plan against the generic defaults and revised it (see "Review of the plan") before writing code.
3. Fonts: `npm pack` (download only, no install) of `@fontsource-variable/anybody` and
   `@fontsource-variable/atkinson-hyperlegible-next` into the scratchpad; copied the Latin and
   Latin-Extended woff2 files plus their OFL licences into `src/fonts/`, with my own `fonts.css`.
   Instrument Serif is no longer imported; the five resume fonts are unchanged.
4. Built the redesign:
   - `src/styles/app.css`: rewritten from scratch (tokens, mode inks, every component).
   - `src/component/resumestyling.css`: rewritten (per-mode templates).
   - `src/component/ModeShape.jsx` (new): circle / square / triangle mode key.
   - `ModeSwitch.jsx`: tiles with shape + label (still a native radio group).
   - `Homepage.jsx`: `data-mode` on `.app` drives the inks; preview bar gains a layout tag
     ("Developer layout, two columns").
   - `Header.jsx`: wordmark carries `data-text` for the overprint plate; the "R" box mark removed.
   - `main.jsx`, `index.html` (theme-color).
   - `App.test.jsx`: one test added (mode sets `data-mode` and the layout tag). No test removed or loosened.
5. Screenshot loop with Playwright on port 4305 (seed injected with `addInitScript`), reviewing each
   image and fixing what I saw (list in section 3).
6. Self-review against every guideline (section 3), final tests/build, server stopped.

## 3. Self-review against the skill

| Guideline | Verdict | Notes / fixes made |
|---|---|---|
| Ground the design in the subject | Pass | Riso printing (inks, plates, misregistration, halftone, highlighter) comes from "print your resume". |
| Confirm subject with client | Skipped (decided) | User unavailable; brief used as the confirmed proposal. |
| Hero = most characteristic thing | Pass (adapted) | It is a tool, not a page: the first view is the mode tiles plus the live sheet on its ink plate. No big-number/stat hero. |
| Typography carries personality, 1-2 distinct families | Pass | Anybody (expanded, black) + Atkinson Hyperlegible Next. The width axis is used actively: the selected mode label widens, the wordmark condenses on phones instead of truncating. |
| Not default families; clear type scale | Pass | Scale 12/13.5/15/18/23/30. Weights 400/700 for UI, 600-900 for display. |
| Line length < 80ch | Pass | Section hints capped at 60ch, resume summary at 72ch; editor column is 470px max. |
| No single-word accent in headlines | Pass | None. |
| No all-caps labels | Pass | All sentence case. The only caps is the existing "VTTC" badge, an acronym kept from the original. |
| No unnecessary labels above content | Pass | Only functional labels ("Resume for" legend, field labels). |
| Structure is information; numbering only for sequences | Pass | Entry numbers kept: entry order is the printed order and can be changed. Shapes are a mode key repeated in the preview bar. Tab dot = has content. |
| Motion sparing, one orchestrated moment | Pass | One load moment (wordmark ink plate slides into register). Everything else answers an action: mode switch re-inks (colour fades, 420ms), tile press, popover origin-aware scale, toast. No scroll/entrance effects on sections. |
| Copy: plain, user-side, active | Pass | Kept the existing plain copy; tightened the print hint ("For a PDF, choose 'Save as PDF'…"); layout tag says exactly what the mode does. Toast "Experience removed / Undo" kept consistent. |
| Avoid tell 1 (cream + serif + terracotta) | Pass | White and cool grey, no serif in the UI, no terracotta (that is why Student moved from orange to yellow). |
| Avoid tell 2 (near-black + acid accent) | Pass | Light UI; the dark is an indigo ink. |
| Avoid tell 3 (broadsheet hairlines) | Pass | No hairline-rule newspaper layout; rounded, coloured. |
| Avoid tell 4 (SaaS-card kit) | Pass | Radii follow hierarchy (3/10/14/18/pill); cards have no shadow; no gradient washes (the halftone replaced my first-draft gradient). |
| Avoid tell 5 (caps eyebrows, middots, em-dash labels, #111, mono labels, "→") | Pass | None used. |
| Two passes: plan, review, then build | Pass | Section 1; the revisions are listed there. |
| CSS specificity care | Pass, one fix | `:is(header, .r-contacts) ~ .r-body` and its student override were written at matching specificity, later rule wins on purpose. |
| Spend boldness in one place | Pass, after a fix | First build also put offset ink plates on the toast, the theme popover and the mobile switch. Removed them: only the sheet and the selected mode tile carry an offset plate. |
| Chanel: remove one accessory | Done | Removed the inset accent bar on resume skill chips (chip + tint + bar was one too many), and the three extra offset plates above. |
| Responsive to mobile | Pass, after a fix | Found that the tabs' visually-hidden "has content" text escaped the scrolling row and made the page 708px wide on phones (the browser zoomed out and the Edit/Preview switch was off-screen). Fixed with `position: relative` on tabs and `text-size-adjust: 100%`. Mobile wordmark plate offset reduced so it stays legible. |
| Visible keyboard focus | Pass | 3px Midnight outline everywhere; mode tiles show the ring via `:has(input:focus-visible)`; skip link appears on focus. |
| Reduced motion | Pass | Movement (register slide, press scales, popover scale, toast slide) removed; colour fades kept. |
| Accessible colour | Pass | Fluorescent inks never carry small text on white; Midnight on yellow/pink and white on blue all > 4.5:1. Secondary text tokens chosen >= 4.5:1. |
| 44px touch targets | Pass | `pointer: coarse` raises buttons, icon buttons, chips, tabs, swatches, colour inputs and font options to 44px. |
| Critique with screenshots | Done | Fixes from screenshots: "Professional" label overflowed its tile (tuned font-stretch per breakpoint); professional hanging headings sat at the bottom of their row (`align-self: start`); student template spilled to 2 pages with the seed (tightened student spacing, now 1 page); empty resume showed a lone accent bar (bar now only drawn under a header/contact line); empty-state headline orphaned "here" (smaller, `text-wrap: balance`); developer side column dates wrapped awkwardly (dates now sit under the title). |

### Features re-checked
Mode switch (reorders tabs and printed sections, two-column for Developer), tabs with dot and
arrow/Home/End keys, entry add/remove/Undo/move, skills and achievements, photo upload (code
untouched), theme popover (palettes, custom colours, five fonts), autosave to `resume:v2` with
status, scaled A4 preview with page count and break markers, Ctrl/Cmd+P through react-to-print,
mobile Edit/Preview, skip link, 44px targets, reduced motion. All 55 tests pass.

## 4. Skipped, failed or worth knowing
- **Client confirmation** (skill asks for it): skipped, user unavailable; decisions recorded above.
- **print.png** is rendered from Chromium's own print path (`page.pdf` with print media, which uses
  the `@media print` rules in app.css plus `resumestyling.css`), not from inside react-to-print's
  iframe, because headless Chromium cannot hand that iframe's print dialog to a PDF. I did check the
  react-to-print iframe separately (Ctrl+P with `print()` stubbed): it receives both stylesheets,
  and the professional hanging headings and the accent bar compute correctly there.
- The seed fits on one page in all three modes, but the student template is close to the limit
  (1072 of 1081px), so a little more content makes it 2 pages. The page counter shows that.
- The overprinted wordmark is decorative: the real text is the element's own text; the plate is a
  `::before` with `content: attr(data-text)`. Screen readers may read the pseudo content twice in
  some browsers; low risk, not tested with a screen reader.
- No screen-reader or real-device testing was done; everything was checked in headless Chromium.
- Palettes in `model.js` are unchanged (they are the user's resume colours, not the app's inks).
