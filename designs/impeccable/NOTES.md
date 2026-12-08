# Impeccable redesign: notes

Direction assigned by the brief: **utilitarian / technical**. Result: **"Form 01"**, the editor built like a printed application form. Monochrome, with international orange as the one signal colour.

## How this run was set up (stated up front)

- I ran as a subagent with **no question tool and no sub-agent tool**. Every point where Impeccable asks the user, I answered from the brief; each answer is listed below. Every review step that should run in a fresh sub-agent (critique Assessments A and B, the finish reviewer, the documenter) ran **in this one context instead**, using the skill's `reference/degraded/*` files. The critique reports carry the `DEGRADED: single-context` banner.
- Everything Impeccable produced is in this folder: `PRODUCT.md`, `DESIGN.md`, `.impeccable/`. I did not create or edit anything at the repo root.
- One environment problem. The scratchpad directory is shared with the sibling agents, and one of them overwrote my first screenshot script (same file name, pointing at its own port). I noticed when a run failed, moved all my scratch files into a private subfolder, and recaptured everything from my own server on port 4301.

## Skill flow as run

1. **Skill loaded** (`skill: impeccable`), SKILL.md followed.
2. **`context --target designs/impeccable`**: it reported no PRODUCT.md, an existing visual system, and that init must run first. Image tools: ffmpeg only, so no image generation.
3. **`init`** (`reference/init.md`): I read `src/` and wrote `PRODUCT.md`, marking the facts inferred from the brief. Skipped:
   - the `buildPath` question: no image generation, so code-first is the only path and nothing was recorded;
   - live-mode setup: it needs an interactive browser session and a second port.
4. **`document`** (`reference/document.md`, scan mode): recorded the incumbent warm-paper "Editorial Workbench" system as `DESIGN.md` before replacing it. That file is archived as `.impeccable/archive/DESIGN.incumbent.md`. I wrote no sidecar for the incumbent, because it was replaced in the same run.
5. **`shape`** (`reference/shape.md`): wrote the brief from the brief alone, assumptions marked. It is stored with the direction contract in `.impeccable/surfaces/designs-impeccable.md`.
6. **New work with a replacement world** (`new-work.md` + `new-work-world.md`):
   - **Mode:** Operate.
   - **Seven grounded candidates**, ordered by resonance:
     1. printer's proof / press-check sheet;
     2. engineering-drawing title block;
     3. DIN / Swiss documentation standard;
     4. government application form;
     5. component datasheet;
     6. OMR exam answer sheet;
     7. split-flap departure board.
   - **The roll:** `concept-seed --scope direction --mode operate` assigned **index 4, the application form**. Seed reference: `seed:2a2eb6484c6a5c9e`, verified with `--check-seed`.
   - **Degraded roll:** telemetry is off, so there were no challengers and no quality-bar boards.
   - **Decision page not served:** nobody could answer it, and the port rule allows only 4301. I took the assigned direction unattended, with the brief's pinned palette (monochrome + one signal) applied to it.
   - **Direction contract** written via `surface-brief write`.
   - **Font:** Public Sans, fetched with `font-fetch` and self-hosted in `src/fonts/`.
   - **Build:** I read `craft-floor.md` right before editing UI, then built.
   - **Finish pass:**
     - `first-viewport`: thesis and action both inside the first viewport. The "dead action" result was the Print button, which is disabled on an empty resume; that is correct behaviour.
     - `detect`.
     - In-thread finish review (degraded) with disposition **fix**. I applied its three fixes:
       - the save status text was `display:none` on narrow bars, so screen readers lost it too;
       - the tab grid was cramped at 390px;
       - the photo cell was empty and unexplained.
7. **`critique`** (degraded, single context): Assessment A in this context with the rubric. Assessment B = `detect` on `src` plus the rendered page at 1440x900 and 390x844. Snapshot saved.
8. **`audit`**: 5 dimensions scored. Report saved to `.impeccable/audit/`.
9. **`polish`**: `critique-storage latest` returned exit 2 (no current snapshot for the directory target), so I did an independent pass using the critique findings I had. The snapshot was therefore not closed. After polish I ran the **documenter** (degraded, in this context): `DESIGN.md` was overwritten for the new world and `.impeccable/design.json` was written.
10. **Final `critique`** (degraded). Snapshot saved; the trend is 28 then 30.

## Questions answered from the brief

| Where | Question | Answer used |
|---|---|---|
| init | Primary users and their job | The three modes from the brief: students and new grads, professionals, developers |
| init | Mechanism / positioning | Local-first; the audience mode reorders sections and changes layout without touching content |
| init | Constraints and evidence | MVP with no users: no numbers, testimonials or logos; screenshots and `designs/seed.json` only |
| init | Build path (comp or code) | Not asked: no image generation, so code-first |
| document | Refresh, overwrite or merge the existing DESIGN.md (at finish) | Overwrite (the brief asks for a redesign); the old file was archived |
| shape | Purpose, success, what must stay untouched | Print a correct PDF; keep every listed behaviour, the storage key and the tests |
| new-work | Direction choice on the decision page | Took the assigned roll (application form) under the brief's pinned palette |
| new-work | Light or dark | Light, from the scene: someone at a desk writing a document that ends up on white paper |
| critique | Priority, tone and scope questions | Skipped (delegated run); I applied all P1 and P2 fixes in polish |

## The direction and why

- **The thesis.** A resume is something you fill in. So the editor is set up as a printed form:
  - ruled cells with the label set inside the top of each one;
  - cells that share their 1px rules;
  - a black band across the top;
  - square marks for choices;
  - Public Sans (the US government's form typeface) with tabular figures.
- **Clearly not the incumbent.** No warm paper, no serif display type, no pill tabs, no floating cards.
- **The mode switch is first-class.** "Resume for" is the first question on the form. Each option states its effect ("Two columns, projects first"), with "Switching never deletes anything." beneath.
- **The signature move.** Every section tab carries its print position (01-07). Switching mode renumbers them, and the numbers that moved flash orange. This is colour, not movement, so it stays on under reduced motion. A note in the empty eighth cell says "Numbers show print order".
- **One signal colour.** International orange (#ff5a1f, always a fill with ink text on it, 6.7:1) marks only:
  - the Print action;
  - the selected mode;
  - the current tab;
  - the Edit/Preview selection;
  - Undo.
- **The printed resume** is restyled to the same discipline, in the user's own palette and font:
  - a 2px rule in the primary colour under the header;
  - section labels hung in a left gutter in one-column modes (Student, Professional);
  - main and side columns with GitHub first in Developer mode;
  - skills as a slash-separated run, which is ATS-friendly.

## Scores

**Critique** (Nielsen, out of 40; degraded single-context):

| Heuristic | After build | After polish |
|---|---|---|
| 1 Visibility of status | 3 | 3 |
| 2 Match real world | 3 | 3 |
| 3 User control | 3 | 3 |
| 4 Consistency | 3 | 3 |
| 5 Error prevention | 3 | 3 |
| 6 Recognition | 3 | 3 |
| 7 Flexibility | 2 | 3 |
| 8 Aesthetic | 3 | 3 |
| 9 Error recovery | 3 | 3 |
| 10 Help | 2 | 3 |
| **Total** | **28/40 (Good)** | **30/40 (Good)** |

- **First critique:** P1 1 / P2 6 / P3 3.
- **Final critique:** P1 0 / P2 1 / P3 4.
- **Remaining findings:**
  - the shortcut and the storage recovery step are shown only in tooltips;
  - Clear all sits next to Print on phones;
  - the "VTTC" badge is not explained anywhere;
  - the preview tray is generic grey.
- I did not score the incumbent.

**Audit:** 15/20 (Good), with P0 0 / P1 1 / P2 4 / P3 3.

| Dimension | Score |
|---|---|
| Accessibility | 3 |
| Performance | 3 |
| Theming | 3 |
| Responsive | 3 |
| Implementation integrity | 3 |

Top items:
- print hint overflowing the bar at 1024px;
- placeholder contrast 3.5:1;
- tag Add button 34px tall on touch;
- heading structure;
- stale DESIGN.md.

All were fixed in polish. I did not re-run the audit after polish.

**Audit miss, caught in polish.** The audit said there was no horizontal overflow at 320px. That was wrong: the probe's mobile emulation widened the layout viewport, which hid the problem. In polish I found that at 320px the page was laid out 388px wide, which made phones zoom out.
- **Cause:** the 3-column mode row and the tab grid were wider than the screen.
- **Fix:** an explicit grid column, plus stacked mode rows and 2-across tabs at 360px and below.
- **Verified:** the document is now exactly 320px wide.

**Detector after polish:**
- rendered page at 1440x900, 390x844 and 320x640: 0 findings;
- source scan: 4 advisory findings, all false positives (3 resume font names inside test data, 1 translucent swatch outline).

## Features kept working

All of them:
- audience modes;
- tab "has content" marks and arrow / Home / End keys;
- entry add, remove with Undo toast, and move up/down;
- tag lists;
- photo shrink;
- theme popover with 9 named palettes, custom colours and 5 fonts;
- autosave to `resume:v2` with saved status;
- scaled A4 preview with page count and break markers;
- react-to-print and the Ctrl/Cmd+P handler (now also declared with `aria-keyshortcuts`);
- mobile Edit/Preview;
- skip link, 44px targets on touch, reduced motion.

## Tests and build

- `npx vitest run`: **3 files, 55 tests passed**.
  - The original 54 tests are unchanged: the tab number is CSS-generated, so tab names and text stayed the same.
  - One test added: the print positions on the tabs and the section heading follow the mode.
- `npx vite build`: passes (`index-*.js` 264.98 kB, 83.59 kB gzip).

## Screenshots (`screenshots/`, seed data)

| File | What it shows |
|---|---|
| `desktop.png` | 1440x900, Professional mode |
| `desktop-student.png` | Student mode |
| `desktop-developer.png` | Developer mode |
| `theme.png` | Theme popover open |
| `mobile-edit.png`, `mobile-preview.png` | 390x844 viewport, captured at device scale 2 with touch emulation |
| `print.png` | Page 1 of the PDF |

**How `print.png` was made:** the `.resume` element alone was put on a page with the app's `@page` rule (A4, 12mm top and bottom), printed to PDF with Chromium in print media, and the PDF rasterised with `pdftoppm`. This mirrors what react-to-print sends; the print dialog itself was not driven.

## Skipped or degraded, honestly

- **Sub-agents:** no sub-agent tool was available. Critique A/B, the finish reviewer and the documenter ran in this single context.
- **Decision page:** not served. Nobody could answer it, and the port rule allows only 4301.
- **Degraded roll:** telemetry off, so no challengers and no quality-bar boards.
- **Not attempted:**
  - the live-server overlay in critique;
  - live mode;
  - comp images (no image generation).
- **Critique questions:** skipped (delegated run).
- **Polish:** did not close the critique snapshot, because `critique-storage latest` returned no current snapshot.
- **Audit:** not re-run after polish.
- **Formatting churn:** Prettier reformatted `InfoEditor.jsx`, `SectionNav.jsx`, `ModeSwitch.jsx` and `Header.jsx` when I edited them.
- **Not seen in a real phone browser:** the tab-number flash and the `title` tooltips were checked in desktop Chromium only.
