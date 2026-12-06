# Product

<!-- impeccable:product-schema 1 -->

> Scope: the main app (`src/`, `index.html`). Carried over from the Impeccable redesign
> (`designs/impeccable/PRODUCT.md`) and adjusted for the combined design: Impeccable's
> structure, with a look per audience mode (taste-skill for Student, Emil for
> Professional, Impeccable for Developer) and Emil's interaction work everywhere.
> No one could be interviewed (subagent run, no question tool). Every fact below is
> taken from the briefs or the code in `src/`; items marked *(inferred from brief)*
> were not confirmed by a person.

## Platform

web

## Users

Three audiences, chosen inside the app with the "Resume for" switch *(inferred from brief)*:

- **Students and new graduates** writing a first resume for an internship or first job. Thin work history; education and projects carry the page.
- **Working professionals** updating a resume for an application. Experience leads; the page must survive applicant-tracking systems (single column).
- **Developers** who want projects, stack and GitHub up front, in a two-column layout.

Situation for all three: one person, at a laptop (sometimes a phone), filling in a form while watching the printed page take shape, then printing or saving a PDF to attach to an application.

## Product Purpose

Write a resume in a structured editor, see it live on a true A4 sheet, and print it or save it as a PDF. Success is a correct, good-looking one- or two-page PDF without an account, a server, or a template marketplace.

## Positioning

Local-first: nothing leaves the browser. The audience mode is the mechanism a generic template picker lacks: it reorders sections, changes the layout, swaps the editor's guidance and changes the whole look of the tool and the printed template, without touching the person's content.

The look follows the audience *(from brief: "the look can differ according to use case")*:

- **Student:** soft and friendly (taste-skill): Funnel type, mint on a sage desk, round shapes. A first resume should feel approachable, not bureaucratic.
- **Professional:** refined and austere (Emil): Geist, cool greys, hairlines, a black primary button. Quiet confidence for someone with a career to show.
- **Developer:** technical (Impeccable "Form 01"): Public Sans with tabular figures, hard rules, a black band, one orange signal. A tool that reads like a spec sheet.

The structure is the same in all three, so switching mode never moves the layout.

## Operating Context

- Single-page React 19 + Vite 8 app, no backend. Data autosaves to `localStorage` key `resume:v2`.
- The preview is laid out at 794px (A4 at 96dpi) and scaled to fit; page count and page-break markers mirror the printed pages (12mm top/bottom print margin), measured by laying a hidden copy out in page-tall columns so the browser fragments it exactly as print does. The count is flagged only past the norm: 1 page for Student, 2 otherwise.
- Printing goes through react-to-print; Ctrl/Cmd+P prints only the resume. "Save as PDF" in the browser's print dialog is the PDF path.
- On small screens the editor and preview are two views behind an Edit/Preview switch.

## Capabilities and Constraints

- Audience modes: Student / Professional / Developer (`src/resume/modes.js`): section order, single vs two-column layout, side-column sections, per-mode hints, and the app's look (tokens scoped by `data-mode` on the app root). Switching never deletes content.
- Printed template per mode: Student uses a soft header card, Professional a left label rail in one column, Developer two columns with GitHub first. Every template uses the colours and font chosen in the theme panel.
- Section tabs with a "has content" marker; roving focus with arrows and Home/End.
- Entry cards (experience, education, projects, certificates): add, remove with a 6-second Undo toast (pauses on hover and focus, swipe to dismiss), move up/down with animated reordering. Each description line becomes a bullet where the section uses bullets.
- Tag lists: skills (chips) and achievements (list).
- Photo upload, centre-cropped and re-encoded to a small JPEG before storage.
- Theme popover: nine named palettes, custom primary/accent colours (saveable, removable), five bundled or universal fonts (Instrument Sans, IBM Plex Sans, Source Serif 4, Georgia, Arial).
- Saved status ("Saved in this browser" / storage full error with the recovery step). Clear all asks for confirmation on click or Enter; holding it for two seconds clears at once. Either way the same Undo toast can bring the whole resume back.
- Tests (`vitest`) cover the behaviours above and must keep passing.
- The printed resume template is in scope for redesign and must honour each mode's layout.

## Brand Commitments

- Name: "Custom Resume Generator". Source link to the GitHub repository in the header.
- No other binding brand assets. The old warm-paper editorial look (cream, serif display, ink-blue) remains an anti-reference *(from brief)*.
- The three source designs live, unchanged, in `designs/impeccable/`, `designs/taste/` and `designs/emil/`.

## Evidence on Hand

- Screenshots of the running app only. Seed content for demos: `designs/seed.json` (a sample "Jane Doe" resume).
- The product is an MVP with no users. Never invent user counts, testimonials, ratings, customer logos, or ATS pass-rate claims.

## Product Principles

1. The page is the truth: what the preview shows is what prints, page breaks included.
2. Audience first: the mode switch is a primary decision, not a buried setting.
3. Never lose work: autosave, undo on removal and on clear, confirmation on clear, mode switches that never delete.
4. Local and honest: no accounts, no tracking, no claims the product cannot back.

## Accessibility & Inclusion

Keyboard-complete editor (skip link, tablist semantics, roving focus), 44px touch targets, visible focus, live regions for save status, page count and undo. Keyboard-initiated actions never animate. Under `prefers-reduced-motion` movement is removed but fades and colour changes stay, because they explain state. Every mode meets WCAG AA contrast for text.
