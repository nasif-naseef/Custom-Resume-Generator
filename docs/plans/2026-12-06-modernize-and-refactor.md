# Modernize tooling and refactor Homepage

**Goal:** Make the project build on current Node, and break the 955-line
`Homepage.jsx` into small, testable pieces without changing how the app looks.

## Phase 1 — Tooling

1. Replace Create React App 4 (`react-scripts`) with Vite.
   - Move `public/index.html` to `/index.html`, entry `src/main.jsx`.
   - `base: "./"` so the GitHub Pages build works from a sub-path.
   - Add `gh-pages` as a dev dependency (the `deploy` script needed it).
2. React 17 → 19 (`createRoot`).
3. Material-UI v4 → MUI v9 (`@mui/material`, `@mui/icons-material`).
   - Drop `material-ui-color` (MUI v4 only); use `<input type="color">`.
4. `react-to-print` v2 → v3 (`contentRef` API).
5. Add Vitest + Testing Library + jsdom; `npm test`.

## Phase 2 — Refactor

1. **State model** — `src/resume/model.js`: one `resume` object
   (`info`, `experience[]`, `education[]`, `skills[]`, `projects[]`,
   `certificates[]`, `achievements[]`, `theme`) plus pure helpers:
   `emptyResume()`, `isResumeEmpty()`, `loadResume()`/`saveResume()`
   and `migrateLegacyStorage()` (reads the old per-field localStorage keys
   so existing users keep their data). Tested first (TDD).
2. **Hook** — `src/resume/useResume.js`: holds the resume, persists on
   change, exposes `updateInfo`, `updateItem`, `addItem`, `removeItem`,
   `addListEntry`, `removeListEntry`, `setTheme`, `reset`.
3. **Editor components** — `Info`, a generic `EntryListEditor` used by
   Experience / Education / Projects / Certificates, a generic
   `TagListEditor` used by Skills / Achievements, `SectionNav`, `Header`,
   `ThemePicker`.
4. **Preview** — `ResumePreview` (replaces `ComponentToPrint`) built from
   small section components driven by arrays.
5. `Homepage` becomes layout + wiring only.

Files live under `src/component/` (`editor/`, `preview/`) and `src/resume/`.

## Small behaviour changes

- Every entry list gets an "Add more" button (Education already had one).
- Empty dates / descriptions are no longer printed as a bare "-".
- Nav tabs, delete icons and palette swatches are keyboard and
  screen-reader accessible; editor fields are real `<label>`s.

## Bugs fixed by the refactor

- Typing in Certificate #4 crashed the app (`setcertificate4={certificate4}`).
- "Certified by" was never shown on the resume (rendered `.tech`).
- Project #3 / Certificate #3 linked to entry #2's URL.
- Empty-check compared projects instead of certificates.
- Projects/Certificates section hidden when only entry #4 was filled.
- Email/phone links were not `mailto:` / `tel:`.
- Selected font was not persisted.

## Verification

- `npm test` passes, `npm run build` succeeds.
- Screenshot old vs new build with the same sample data; layout matches.
