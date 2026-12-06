# Plan: FlowCV-style features, one at a time

Written 2026-12-06, for an overnight autonomous run. The user asked me to research FlowCV, add its functionality one feature at a time, run the tests after each step, and decide everything else myself while writing down why.

## What FlowCV offers (research summary)

Sources: flowcv.com, its cover-letter page, and reviews on Product Hunt, G2, TealHQ, MobileAppDaily and SourceForge.

- **Section-based editor:** many section types, sections can be reordered and hidden, and you can add custom sections.
- **"Customize" panel:** font size, spacing, margins, header layout, photo style, colours, and 100+ templates.
- **Several resumes** (Pro plan), each editable separately.
- **Cover letter builder** that reuses the resume's details and design, with one-click PDF.
- **Job tracker** for applications.
- **Import** from PDF, DOCX, images or pasted text, using AI.
- **AI writing helper** and grammar check.
- **Multilingual:** the resume's own section headings can be in other languages.
- **Text-based PDF export** with embedded fonts, so it is ATS-friendly.

## What fits this app, and what doesn't

The app is local-first: no server, no account, no API keys.

- **Out:** anything needing a server or an AI model (AI writing, PDF/DOCX/image import, hosted personal websites).
  - Why: shipping an API key in a static site would leak it, and the product promise is that nothing leaves the browser.
- **In, adapted:**
  - JSON export/import stands in for import/backup.
  - The browser's built-in spellcheck stands in for grammar checking.

## Steps

Each step is: implement, add or adjust tests, run the full test suite and the build, commit, push, and log the decisions below. A step isn't done until the tests are green.

1. **Section visibility and order.** Hide/show any section, and reorder sections per resume (overriding the mode's default order), with a reset to the mode default.
2. **"Present" for current roles.** A checkbox on experience (and education) that sets the end date to "Present" and disables the To field.
3. **More section types:**
   - Languages, with a level.
   - Volunteering (entries).
   - Interests (tags).
   - References (entries).
   - Custom sections: a title plus entries, as many as wanted.
4. **Customize panel:** font size, line spacing, page margins, header alignment, photo shape (or hidden), and date style.
5. **Light formatting in descriptions:** **bold**, *italic* and links, using a tiny markdown subset that renders in the preview and stays as text for ATS.
6. **Multiple resumes:** list, create, duplicate, rename, delete, switch; migrate storage from `resume:v2`.
7. **JSON export and import:** download a backup, restore from a file, validated through the same normaliser.
8. **Cover letter:** one per resume, reusing the header, contacts and theme; its own editor tab and printable A4 page.
9. **Job tracker:** a local list of applications with company, role, status, date, link, notes and which resume was used.
10. **Resume language:** section headings and fixed words ("Present", "Built with") in English, German, French, Spanish, Portuguese or Dutch.
11. **Small FlowCV-like touches:** spellcheck on, auto-growing text areas, a word count on the summary.
12. **Final pass:**
    - An Impeccable audit and critique of the new UI.
    - Update the landing page copy where it now understates features. It must stay true.
    - Update PRODUCT.md and DESIGN.md.

## Decision log

Each entry is written when its step is done: the decision, then why.

### Step 1: Section visibility and order (done)

- **Stored as `resume.sections = { order: null | ids[], hidden: ids[] }`.** `order: null` means "follow the audience mode", so a resume that was never arranged keeps tracking its mode. The first move copies the mode's order and the resume owns it from then on. Why: one field answers "has the user customised this?" (the Arrange dot and the reset button both need that), and older saves load unchanged.
- **The normaliser drops unknown ids and appends missing ones.** Why: Step 3 adds section types. A saved order from before that step must still list every section, or the new ones would silently never print.
- **Switching audience mode clears a custom order but keeps hidden sections.** Why: reordering is what a mode *is* (Student puts education first). If a custom order survived, switching mode would look broken. Hiding is about content ("I have no certificates"), which doesn't change with the audience.
- **Hidden sections keep their tab, marked "––" and greyed, plus a note in the editor with "Show on resume".** Why: hiding is a layout choice, not deletion. The content must stay reachable, and the note explains why typing there no longer changes the page.
- **Arrange lives in the section grid's empty eighth cell, as a popover with checkboxes and up/down buttons, and no drag.** Why: the cell already explained print order, so the control sits where the numbers it changes are. Buttons work with the keyboard and on touch with no drag library. Moves are instant (no animation), because they're repeated actions and the tab numbers already show the change.
- **Tests:** a model test for normalising and for `visibleSections`; app tests for hide/show, reorder, persistence, reset, and mode-switch behaviour. jsdom doesn't open native popovers, so the panel's buttons are queried with `hidden: true`. Result: 64/64 pass, the build passes, and the browser check shows no console errors and no overflow.

### Step 2: "Present" for current roles (done)

- **No new field: "Present" is stored as the `to` value itself.** The checkbox is checked whenever `to` reads "present" (any case). Checking it writes "Present"; unchecking clears the field. Why: every entry field is a string, and the blank-entry, has-content and undo checks all rely on that. A boolean would have touched all of them. A hand-typed "Present" from older saves also lights the checkbox, so old data and new agree with no migration.
- **On both experience and education.** Why: FlowCV offers it on both, and "Sep 2023 – Present" for a degree in progress is normal.
- **The To input is disabled while "Present" is checked, rather than hidden.** Why: the cell stays the same size, so nothing shifts, and the word "Present" stays visible exactly as it will print.
- **The checkbox sits on the label row, opposite "To", with a hit area bigger than it looks.** Why: it belongs to that one field. A separate row would make every entry taller for a control most entries don't use.
- **The English word is stored for now.** Step 10, resume language, will translate it at render time. That's why it's a stored constant (`PRESENT`) and not free text.
- **Tests:** checking locks and fills the field, the preview shows "2021 – Present", and unchecking clears it. 65/65 pass, the build passes, and the browser check covers all three modes with no errors.
