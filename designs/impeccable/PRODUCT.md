# Product

<!-- impeccable:product-schema 1 -->

> Scope: this record belongs to the Impeccable redesign in `designs/impeccable/` only.
> No one could be interviewed (subagent run, no question tool). Every fact below is
> taken from the launch brief or the code in `src/`; items marked *(inferred from brief)*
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

Local-first: nothing leaves the browser. The audience mode is the mechanism a generic template picker lacks: it reorders sections, changes the layout and swaps the editor's guidance without touching the person's content.

## Operating Context

- Single-page React 19 + Vite 8 app, no backend. Data autosaves to `localStorage` key `resume:v2`.
- The preview is laid out at 794px (A4 at 96dpi) and scaled to fit; page count and page-break markers mirror the printed pages (12mm top/bottom print margin).
- Printing goes through react-to-print; Ctrl/Cmd+P prints only the resume. "Save as PDF" in the browser's print dialog is the PDF path.
- On small screens the editor and preview are two views behind an Edit/Preview switch.

## Capabilities and Constraints

- Audience modes: Student / Professional / Developer (`src/resume/modes.js`): section order, single vs two-column layout, side-column sections, per-mode hints. Switching never deletes content.
- Section tabs with a "has content" marker; roving focus with arrows and Home/End.
- Entry cards (experience, education, projects, certificates): add, remove with a 6-second Undo toast, move up/down. Each description line becomes a bullet where the section uses bullets.
- Tag lists: skills (chips) and achievements (list).
- Photo upload, centre-cropped and re-encoded to a small JPEG before storage.
- Theme popover: nine named palettes, custom primary/accent colours (saveable, removable), five bundled or universal fonts (Instrument Sans, IBM Plex Sans, Source Serif 4, Georgia, Arial).
- Saved status ("Saved in this browser" / storage full error). Clear all asks for confirmation.
- Tests (`vitest`) cover the behaviours above and must keep passing.
- The printed resume template is in scope for redesign and must honour each mode's layout.

## Brand Commitments

- Name: "Custom Resume Generator". Source link to the GitHub repository in the header.
- No other binding brand assets. The previous warm-paper editorial look is explicitly an anti-reference for this redesign *(from brief)*.

## Evidence on Hand

- Screenshots of the running app only. Seed content for demos: `designs/seed.json` (a sample "Jane Doe" resume).
- The product is an MVP with no users. Never invent user counts, testimonials, ratings, customer logos, or ATS pass-rate claims.

## Product Principles

1. The page is the truth: what the preview shows is what prints, page breaks included.
2. Audience first: the mode switch is a primary decision, not a buried setting.
3. Never lose work: autosave, undo on removal, confirmation on clear, mode switches that never delete.
4. Local and honest: no accounts, no tracking, no claims the product cannot back.

## Accessibility & Inclusion

Keyboard-complete editor (skip link, tablist semantics, roving focus), 44px touch targets, visible focus, live regions for save status, page count and undo, and `prefers-reduced-motion` respected.
