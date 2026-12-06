---
version: 1
slug: "designs-impeccable"
primary_target: "designs/impeccable"
related_targets: []
---

# Surface: resume editor workspace (designs/impeccable)

Mode: Operate. Scope: the whole single-screen app (top bar, mode switch, section tabs, editors, preview pane, theme popover, mobile switch) plus the printed resume template.

## Shape brief (no interview possible; every answer below is taken from the launch brief and marked as an assumption)

1. Job and audience: students/new grads, working professionals, developers; one person at a laptop or phone filling in a resume and watching the A4 page update. Visitor mode: Operate.
2. Outcome: a correct PDF via Print. Success = every section filled, page count known, print without surprises. Proof is the live page itself; no claims, no numbers, no testimonials.
3. Selected direction: "Form 01: the application form" (below). Mode switch becomes the form's type selector and visibly re-sequences the numbered sections, which are the print order.
4. Scope: production-ready redesign of all existing UI and the resume template. Untouched: data model, storage key, behaviours, copy meaning. Anti-goals: warm paper, serif display, pill tabs, soft floating cards (the incumbent); terminal/IDE costume; mono-as-costume.
5. States and ranges: empty resume (first run), seeded resume (1-2 pages), long content (3+ pages with break markers), storage-full error, removed-entry undo, disabled print while empty, custom palettes added/removed.
6. Interaction and layout: top bar (identity, save state, theme, clear, print) / left form column (type selector, numbered section tabs, editor) / right preview pane (page count, scaled sheet). Under 900px: Edit/Preview switch.
7. Constraints: React 19 + Vite, tests must keep covering the same behaviours, 44px touch targets, reduced motion, react-to-print, five resume fonts.

## Direction contract

THESIS: The editor is a printed application form: a numbered, ruled, monochrome document with one signal colour, where the form type (Student / Professional / Developer) sits at the top and renumbers every section in print order. It refuses the category default of a soft card stack beside a floating page.

OWN-WORLD: Cool white form ground (#fafafa), pure ink black text and 1px rules, grey tiers for secondary text; one signal, international orange, used only for the primary action, the selected form type, the current section and the "has content" ticks. Public Sans (the US government form face) for everything; tabular figures for every number. Square corners (2px max), hairline rule grid, no shadows except one under the popover and the sheet.

STORY: The visitor sees which kind of resume they are making, what order it will print in, which sections still need content, and that it is saved; they fill fields and print.

FIRST VIEWPORT: 52px top bar: wordmark + "Form type" summary left, save state, Theme, Clear, Print (orange) right. Left column 480px: form-type selector as a three-cell ruled radio row with each type's one-line effect; below it the numbered section tabs (01 Profile ... 07) as a ruled grid; then the editor with fields as ruled cells. Right: a ruled preview header (page count / sheet size / print hint) and the scaled A4 sheet on a grey ground.

FORM: application/registration form, candidate 4 of 7 on my ordered list. seed:2a2eb6484c6a5c9e. Signature move: section numbers are print positions; switching the form type re-sequences them live.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- No human confirmation of the direction (roll ran degraded, no challengers, decision page not served: no one to answer; port policy restricts servers to 4301).
