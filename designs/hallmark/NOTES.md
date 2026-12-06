# Hallmark redesign: Custom Resume Generator (brutalist)

Skill: Hallmark v2.0.0, invoked as `/hallmark redesign designs/hallmark`. Verb `redesign`, depth **full**, scope **app screen** (`flow.md` § App screens, `redesign.md`). Every Hallmark script ran with cwd = `designs/hallmark/`, so all state is in `.hallmark/`.

## The flow, step by step

**Step 0: Pre-flight.** I read all of `src/` and `index.html`, then wrote the block below and cached it in `.hallmark/preflight.json`. There is no `design.md`, no brand file and no signal 8 (Inspo) or signal 9 (`TOGETHER_API_KEY`). I started the product on port 4302 and recorded it with `sloplint --before --scope app --url` (results in `.hallmark/before*`). I also took seeded "before" captures in `.hallmark/before-seeded/`. The verb lists the target's pages: one route `/`, an app screen.

```
Pre-flight findings:
· Font stack: Instrument Serif 400 + Instrument Sans Variable for the app (main.jsx:3-4); resume fonts Source Serif 4 + IBM Plex Sans bundled (main.jsx:6-9), Georgia and Arial (ThemePicker.jsx:6-12)
· Palette: hex custom properties, warm paper / ink / ink-blue (src/styles/app.css:5-27); 9 named resume palettes (model.js:26-36)
· Motion: no library; CSS transitions 100-200ms, popover @starting-style, reduced-motion block
· Spacing: ad hoc px, no scale (24b x43 in before.txt)
· Framework: React 19 + Vite 8, no router, no Tailwind; react-to-print
Hallmark will preserve: every handler/field/label/id/aria name, the data model and resume:v2, modes.js, the bundled resume fonts and 9 palettes, each mode's print layout.
Hallmark will introduce: a dealt theme (brutalist), tokens.css + base.css, stamp, app type scale, a recomposed editor with the mode switch as the lead control, a redesigned printed template.
```

How the render tier ran: `puppeteer-core` is not installed, and the brief forbids `npm install`. So I wrote a small puppeteer-core facade over the preinstalled Playwright + Chromium. It lives in the session scratchpad, outside the repo, and I pointed `HALLMARK_PUPPETEER` at it. With it, `sloplint --render` and the `--before`/`--kept` record ran for real. `capture.mjs` was not used. Every seeded screenshot came from my own Playwright script, which seeds `designs/seed.json` with `addInitScript`.

**Step 1: Ask once.** The user was not available, so I answered from the brief (no AskUserQuestion):
- *Material:* screenshots of the app only. No numbers, quotes or logos.
- *Audience:* three switchable modes: students and new grads, working professionals, developers. The mode switch is first-class.
- *Use:* write a resume and print or save it as a PDF.
- *Tone:* brutalist. Anti-reference: warm-paper editorial (Instrument Serif, cream, ink-blue).
- *Redesign ask:* what must stay is all features, content and wiring. What is wrong is the editorial look. Nothing new to show. So: go ahead, full.
- *Genre (silent):* none of the non-default keywords fire, so I inferred **editorial**. The dealt theme is editorial too.

**Step 2: Shape.**
- *Material inventory:* **real** = the product name, the VTTC badge, the 3 modes and their summaries, 7 sections, 9 named palettes, 5 fonts, autosave in the browser, the A4 page and page count, the Save-as-PDF hint, the GitHub repo link. **Pictures** = the live A4 sheet itself (the product renders itself). **Absent** = logos, quotes, metrics, users.
- *The job:* "try" (an app). In app scope, the action is the work itself plus Print.
- *The draw:* `theme.mjs draw --material product --job try --theme brutal` dealt **132d16**: Narrative Workflow, Banner hero, masthead nav, letter-close footer. App scope refuses a shape, a hero and a footer, so I took only the **masthead** nav. The draw's "features as named moments (Switcher)" survives as the mode band.
- *Mirror test:* would a neighbouring resume builder get "three mode cells across the top that re-lay the sheet"? No. The mode band is this product's own control.

**Step 3: Direction.** `theme.mjs deal --genre editorial --prompt "a brutalist resume builder tool: …"`:
1. **Brutal**: near-white poster stock, 3px ink rules, Libre Franklin 900 capitals, zero radius, one acid-yellow fill.
2. **Formwork**: concrete grain paper, Oswald capitals, hard shadows, safety orange.
3. **Specimen**: oat paper, hairline Bodoni Moda, ink-blue.

**Pick: Brutal (1/3).** Its keywords are literally the brief's tone. Its material (drawn grid, boxed cells, a choice set as word cells that fill yellow) maps directly onto an editor of tabs, fields and a three-way switch. Specimen is cream paper with a serif and an ink-blue signal, which is the anti-reference. Formwork's grain and hard shadows fight a dense tool.

**Step 4: Load.** I loaded:
- `themes/brutal.md` and its picture
- `layout.md` § 1-2 (app scope stops there)
- `anatomy.md` § try
- `imagery.md` (§ 4, the product)
- `craft.md` minus § 4/7/8 (app scope)
- `genres/editorial.md`
- `gates.md` § 1-4
- `patterns.md`, and `interaction-and-states.md` (forms)

**Step 5: The Picks block** (below). **Step 6: Build** (scaffold, stamp, log; details below). **Step 7: Sweep** (below).

## The Picks block

```markdown
**Hallmark · v2.0.0**

- **Redesign** · full · 1 route (/), an app screen
- **Before** · Floor 2 FAIL (39a, 40) · Reflex 46 (7b x2, 24b x43, 72) · a warm-paper editorial workbench (Instrument Serif, cream, ink-blue); what stays: the sheet beside the editor, the scaled page count, the quiet ATS-friendly single column
- **Keeps** · every handler, field, label, id, role, aria name and test hook · resume:v2 · modes.js · the 9 palettes and 5 resume fonts · the GitHub link
- **Files** · edit: src/main.jsx, src/component/{Homepage,Header,ModeSwitch,SectionNav,ThemePicker}.jsx, src/component/editor/{InfoEditor.jsx,sections.js}, src/component/preview/EntryItem.jsx, src/component/resumestyling.css, src/styles/app.css, src/App.test.jsx, index.html (theme-color) · create: src/styles/tokens.css, src/styles/base.css, src/fonts/libre-franklin/* · delete: none
- **Theme** · Brutal, dealt 1/3 (poster stock, 3px ink rules, Libre Franklin 900 capitals, zero radius, one acid-yellow fill) · clears Formwork (grain, hard shadows) and Specimen (cream + serif + ink-blue = the anti-reference)
- **Screen** · the editor workbench: a full-width mode band, a numbered section index, the form column, the A4 sheet on a ruled well · states: empty (sheet empty state, empty tag lists), full, error (storage full, unreadable photo), undo
- **Chrome** · nav: masthead, the wordmark in 900 capitals left, actions as full-height ruled cells, Print the one ink cell (draw: masthead, taken) · footer: none (app scope refuses the draw's letter close)
- **Signature** · the mode band: STUDENT / PROFESSIONAL / DEVELOPER as 900 capitals in three ruled cells across the whole workspace; the chosen one fills yellow and the sheet below re-orders and re-columns, with "Developer, two columns" set beside the big page count
- **Draw** · 132d16: Narrative Workflow, Banner hero, letter close refused by app scope; masthead taken; the Switcher moment carried by the mode band
- **Material** · real: name, VTTC, 3 modes and summaries, 7 sections, 9 palettes, 5 fonts, autosave, A4 page count, Save-as-PDF hint, repo link · pictures: the live A4 sheet · absent: logos, quotes, metrics, users
- **Sweep** · Floor 0 FAIL · Reflex 0 (0 waived) · WARN 0 · finish-review: fresh-context `claude -p` reviewer, verdict "fix", 6 of 7 resolved, 1 listed for the owner
```

## The deal, the pick, the stamp

- Deal seed: `brutalist-resume-builder-tool-1355·8f05c93d·2026-12-06·r0`. Three themes: Brutal / Formwork / Specimen. Pick: **Brutal, 1/3**.
- Scaffold: `theme.mjs scaffold brutal --dealt "1/3, seed …" --redesign full --scope app --dir src/styles` wrote `tokens.css` and `base.css`. I added the self-hosted Libre Franklin `@font-face` rules to the top of `tokens.css`. The woff2 files (400/700/900) were downloaded from the `@fontsource/libre-franklin` 5.3.0 tarball into `src/fonts/libre-franklin/`, with `OFL.txt`.
- Stamp: the first lines of `src/styles/app.css`, repeated at the top of `resumestyling.css`:

```css
/* Hallmark · shape: app screen · genre: editorial · theme: Brutal (deal 1/3, seed brutalist-resume-builder-tool-1355·8f05c93d·2026-12-06·r0) · redesign: full
 * nav: masthead top bar, wordmark left, actions as ruled cells, Print the ink cell · signature: the mode band, three word cells that re-lay the A4 sheet · states: empty, full, error (storage full, unreadable photo), undo
 * axes: light/grotesk-heavy/chromatic-yellow · posture: committed · contrast: pass · draw: 132d16 (shape, hero, footer refused by app scope) · v2.0.0 */
/* Hallmark · pre-emit critique: P4 H5 E4 S4 R4 V4 · weakest: P, a brutal skin alone argues nothing; the mode band leads the screen at full width so the audience choice is the first decision, and the sheet's own page count is set big */
```

- Log: `theme.mjs log` wrote the entry to `.hallmark/log.json` with `mode: redesign, depth: full, scope: app`. No fields were reported missing.

## What the build changed

**App shell.** A 3px-ruled masthead: the wordmark in 900 capitals, and the actions as full-height ruled cells (Saved status, GitHub, Theme, Clear all, then Print as the ink cell).

**Mode band.** The `ModeSwitch` moved out of the editor column and spans the workspace. Each mode's summary is tied to its radio with `aria-describedby`, so the radio names stay exactly "Student / Professional / Developer".

**Section index.**
- On desktop it is a numbered column; at 1360px and below it becomes a sideways strip.
- The "has content" marker is now a check icon. The visually hidden ", has content" stays.
- Up/Down arrows now work alongside Left/Right/Home/End, with a new test for them.

**Editor.**
- Entries get an ink head bar (number, title, move up/down, remove).
- Fields are 3px-ruled cells.
- Tags are ruled chips; achievements are a numbered ruled list.

**Sheet.** A ruled paper-2 well, the page count set big in 900 (filled yellow past one page), and "Professional, one column" beside it. Page breaks are an ink "Page 2" cell on a dashed line. The sheet has no shadow; it uses an outline, so its 794px layout width is unchanged.

**Printed template (`resumestyling.css`).** The user's palette and font still drive it. Changes:
- a bar rule in the primary colour under the name block
- section heads on a bar rule
- square tags and square bullets in the accent
- zero radius, square photo

Both layouts are kept: one column for Student and Professional, two columns with a hairline split for Developer.

**Copy (gate 19).** Two editor placeholders were changed:
- "Jane Doe" became "Priya Raman", and "jane@example.com" became "priya@example.com"
- "Acme Inc." became "Harbour Lane Bakery"

The en dash in date ranges was briefly changed to "to". I restored it on the finish reviewer's advice: it formats the user's own document, sloplint does not flag it, and it is the resume convention.

**Fonts.** `main.jsx` drops the Instrument Serif import (anti-reference). Instrument Sans stays, because it is the default resume font.

**Small additions** (stated, not hidden):
- the layout line beside the page count, derived from `modes.js`
- the Up/Down keys

## Sloplint results

- **Before** (`--before`): 2 FAIL (39a, 40), 46 REFLEX (7b x2, 24b x43, 72), 2 WARN (41, F24). Full list in `.hallmark/before.txt`.
- **First sweep** (`--scope app --render --kept --url`, `.hallmark/sweep-1.txt`): **3 FAIL, 0 REFLEX, 0 WARN**:
  - **20**: `resumestyling.css` had no stamp, so I added one.
  - **39a**: `.entry-head .icon-btn:disabled` used opacity only, so I added `cursor: not-allowed`.
  - **67**: `.page-count` was uppercase at label size, so I made it sentence case.
- **Second sweep:** clean.
- **Final sweep** (`.hallmark/sweep-final.txt`, after the review fixes): **clean. 0 FAIL, 0 REFLEX, 0 WARN across 23 files and 1 URL.** Kept: links 6/6, fields 24/24, handlers 41/41, headings 5/5. Before vs now: 2 FAIL / 46 REFLEX vs 0 / 0. Side by side: `.hallmark/compare.html`.

Judged gates (§ 5), walked by hand:
- **23:** yellow is about 4% of the 1280 fold, and posture is declared committed.
- **54:** "Resume for" is a `<legend>`, which is legal.
- **63:** the check marks show live state with screen-reader text.
- **67:** the capitals are the wordmark, plus mode and view-switch controls on an uppercase-display theme, untracked. Legal.
- **16:** the Undo toast offers an action.
- **70, 84, 47c:** none.
- **F25:** the two non-chosen mode summaries are hidden on phones (under 40 words, still announced through `aria-describedby`).
- **F14:** helper lines are static hints, not error slots.

## Finish review

Run in fresh context with the `claude` CLI (`claude -p`, read-only tools). The reviewer read `review-finish.md` itself; I never opened it. Its answer is in `.hallmark/finish-review-1.txt`. **Verdict: `fix`.** What I did:

1. **The sheet shrank at 1440.** Fixed: index 232 to 216px, form 460 to 424px, less padding around the preview, and the index lies down at 1360px instead of 1240px. The sheet grew from about 670px to about 755px.
2. **No Edit/Preview switch on the mobile edit screen.** This was a real bug. The visually hidden ", has content" spans inside the scrolling tab strip had no positioned ancestor. That widened the mobile layout viewport to about 1066px, so the switch was off-screen. Fixed with `position: relative` on `.section-tab`.
3. **The toast covered Add experience.** Fixed: on desktop it now sits bottom-right over the sheet well. On mobile it stays centred above the switch.
4. **Phone controls took half the screen.** Fixed: the mode summary is dropped below 640px.
5. **Page-break marker vs. the real print break.** Not built: listed for the owner. This is existing logic in `Paper.jsx`, which computes the marker from raw height while print avoids breaking inside entries. The redesign keeps wiring, so it is a logic change for the owner.
6. **The mode band was 115px tall.** Fixed: tighter padding and gap, now about 100px. The names keep their size.
7. **En dash dates.** Fixed: restored.

I checked the fixes myself on recaptured screenshots: `screenshots/` and `.hallmark/review/`. The reviewer said the old design did better on two things: a bigger sheet (now addressed) and quieter print dates (restored). It asked me not to dilute the full-width mode band or the 3px ruled grid, and both are kept.

## The material ask

- **Slots:** none. App scope uses no `data-slot` and no stand-in photographs. The only picture is the user's live resume.
- **The one piece of material that would most improve this:** three real resumes, one per mode (a student or new grad, a working professional, a developer with links). The longest should run to two pages. With those I would tune the printed template's density and column split per mode, and check the page-break markers against real content.

## Owner items

- **Page-break markers.** `Paper.jsx` places them by raw height, but print moves whole entries (`break-inside: avoid`), so the marker can cut a line that actually moves to page 2.
- **Section tab in the URL.** The active tab is not in the URL. App-screen guidance says state lives there, but adding it is new logic.

## Skipped, failed or worked around

- **The render tier ran through a facade.** I used a scratchpad puppeteer-core facade over Playwright, not real puppeteer-core, because installs were forbidden. It passed every call sloplint makes (pixel contrast probes included), but it is not the supported path.
- **`capture.mjs` was not used.** It can't seed localStorage. Every seeded screenshot came from a Playwright script on port 4302.
- **The render tier saw only the empty state.** It renders the URL without the seed, so its checks ran on the empty app at 1280/1440/1920/375. I covered the seeded states with my own screenshots and the finish review.
- **No hero stage and no hero review.** `redesign.md` says full depth on an app screen has none. The brief's "hero/first-screen review" step is therefore skipped by the skill's own rule.
- **The finish reviewer was a fresh `claude -p` process,** not an in-harness sub-agent. I had no Agent tool.
- **`print.png`** is page 1 of `screenshots/print.pdf`, rasterised with `pdftoppm`. The PDF came from Chromium's `page.pdf()` using the app's `@media print` rules (the browser print path, A4, 12mm top and bottom margins), not from the react-to-print iframe. Both use the same stylesheet and the same `@page`.
- **The git tree was not clean before the run.** `designs/` is untracked, and four sibling agents share it. I did not commit or stash, as instructed.
- **The before mobile capture** needed a DOM click: Playwright's tap was intercepted. Recorded here, nothing changed for it.

## Checks

- `npx vitest run`: **Test Files 3 passed (3) · Tests 55 passed (55)**. 54 original tests plus one new Up/Down index test. The one test edit reads tab labels from `.tab-label`, because the tabs now show their number.
- `npx vite build`: **✓ built**, into `designs/hallmark/build/`.
- The preview server on port 4302 was stopped.
