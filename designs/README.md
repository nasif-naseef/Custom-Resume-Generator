# Five redesigns, one per design skill

Each folder is a complete, standalone copy of the app, redesigned from scratch by one skill running its full flow. All five keep every feature, including the Student / Professional / Developer audience modes. Every screenshot uses the same sample resume (`seed.json`).

![Side-by-side comparison](comparison.png)

Columns: desktop (Professional), desktop (Developer), phone editor, printed page 1.

| Folder | Skill | Direction | What it became | Skill's own result | Tests | Sample resume prints on |
|---|---|---|---|---|---|---|
| [`impeccable/`](impeccable/NOTES.md) | Impeccable | Utilitarian / technical | "Form 01": an application form with ruled cells, a black top bar, Public Sans, one orange signal colour; tab numbers follow the mode | Critique 28 → 30/40, audit 15/20, detector 0 findings on the rendered page | 55 ✓ | 1 page |
| [`hallmark/`](hallmark/NOTES.md) | Hallmark | Brutalist | Dealt theme "Brutal": a full-width band of three word cells for the modes, 3px black rules, Libre Franklin 900, numbered section column | sloplint final sweep: 0 FAIL, 0 REFLEX, 0 WARN; finish review "fix", 6 of 7 fixed | 55 ✓ | 2 pages (taller template) |
| [`taste/`](taste/NOTES.md) | taste-skill | Soft / friendly | Mint and sage, pill buttons, Funnel type, three large mode cards above the sheet | Finish gate **left open**: 19 FAILs after 3 rounds, all website-layout checks (hero, sections, CTA) that don't fit an editor screen; 5 waivers | 55 ✓ | 1 page |
| [`emil/`](emil/NOTES.md) | emil-design-eng | Luxury / austere | Cool greys, Geist type, a clip-path sliding mode switch, carefully timed motion (popover origin, swipeable undo toast, hold-to-clear) | 35-item checklist, 13 problems found and fixed in the skill's review table | 56 ✓ | 1 page |
| [`frontend-design/`](frontend-design/NOTES.md) | frontend-design | Playful / bold | "Riso plates": each mode is a spot ink (yellow, blue, pink) that recolours the app; halftone backdrop, Anybody display type | Self-review against every guideline | 55 ✓ | 1 page |

I checked each design's page count in the preview against a real PDF of the sample resume; all five match.

## Run one

```sh
npx vite designs/impeccable          # dev server
npx vitest run --root designs/impeccable
npx vite build designs/impeccable    # output in designs/impeccable/build/
```

## Caveats, as the agents reported them

- No real print dialog was driven in any of them: `print.png` is Chromium's own PDF of the page with the app's print styles.
- Impeccable's and Hallmark's fresh-context reviews ran in the same agent or a separate CLI process, because no sub-agent tool was available to them.
- Hallmark's render checks ran through a small substitute for puppeteer-core (installs were off-limits).
- taste-skill's layout checker crashed on an app with no page sections, so it has no layout-check result.
- Three agents independently found a phone bug that was also in the main app: hidden "has content" text in the tab row widened the page on phones. It's fixed in the main app too.
