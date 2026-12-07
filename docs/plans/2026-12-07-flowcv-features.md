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

### Step 3: More section types (done)

- **Four optional built-in sections:**
  - Languages: name and level.
  - Volunteering: role, organisation, dates with "Present", and bullets.
  - Interests: tags.
  - References: name, role and company, email, phone.

  Plus custom sections: a title and entries of title, subtitle, dates and bullets, as many as wanted.
- **Optional sections join the editor only when added (`sections.added`). The six core sections are always there.** Why: eleven-plus tabs on a first visit would bury the important ones, and most resumes need none of the extras. FlowCV does the same with "Add content".
- **Removing an optional section keeps its content. Deleting a custom section deletes it, with Undo in the toast.** Why: re-adding an optional section is one click, and getting your old content back then is what you'd expect. A custom section is something the user made, so deleting it is real deletion, and like every destructive action here it's undoable.
- **When a stored resume has content in an optional section that isn't marked added, the normaliser adds it.** Why: a backup import (Step 7) or a hand-edited save must never hide content.
- **Custom section ids are `custom-xxxxxx`, so they work in tab element ids.** They're valid in `sections.order` and `hidden`, and the normaliser checks them against the resume's own custom list. Entry actions go through `entriesOf`/`withEntries`, so add, remove, move and undo work for custom sections without special cases.
- **An untitled custom section prints as "Other" and its tab reads "Untitled section".** Why: a heading-less block on a resume reads as broken, while an untitled tab is a clear nudge to name it.
- **Language levels are suggestions (a datalist), not a fixed select.** Why: people write "C1", "Native" or "Professional working proficiency". The model stays all strings.
- **In the Developer two-column layout, Languages, Interests and References go in the side column; Volunteering and custom sections go in the main one.** Why: short, list-like content suits the narrow column, while entries with bullets need the width.
- **"Add & arrange" moved from the grid's eighth cell to its own full-width row under the tabs.** Why: the tab count now varies (7 to 11+) and the grid changes column count at each breakpoint, so a fixed "empty cell" no longer exists.
- **Fixed during the browser check:** the arrange panel could open past the bottom of a short window. It now moves up and scrolls inside itself.
- **Languages on the page:** in a wide column, inline "Spanish Fluent" pairs. In the side column, one per line with the level right-aligned. The first attempt (a stretched grid) pushed each level far from its language.
- **Tests:** 71/71 pass (new app tests: add, type, print, remove-keeps-content; interests and volunteering bullets; custom name, fill, delete and undo. New model tests: auto-add, custom normalisation, custom ids in order). The build passes, and the browser check covers all three modes and 390px, with no overflow and no errors.

### Step 4: Customize panel (done)

- **The options live in a new "Page" group at the bottom of the existing Theme popover, not in a new panel.** The options are text size (S/M/L), line spacing (Tight/Normal/Airy), side margins (Narrow/Normal/Wide), header (Left/Centred) and photo (Mode/Round/Square/Hide). Why: the top bar is already full on small screens, and colours, font and spacing are all "how the page looks", so one place for all of them is easier to find. The trigger's tooltip now says so.
- **Stored on `theme` as named values (`size: "large"`, never a number), each checked against an allowed list in `PAGE_OPTIONS`.** Why: named values can be re-tuned later without migrating saves, and a bad value from storage or an import falls back to the default.
- **Text size uses CSS `zoom` on an inner `.r-zoom` wrapper (0.93/1/1.07), not a font-size multiplier.** Why: the three mode stylesheets use fixed pixel sizes everywhere (deliberately, for print). Zoom scales type and spacing together, so each mode keeps its proportions, and since the wrapper sits inside the page padding, the page width never changes. Verified with real PDFs: the preview's page count matched the printed PDF in all 7 combinations tested (S/M/L, compact/relaxed, wide margins, all three modes).
- **Margins change only the sides. Top and bottom stay at the fixed 12mm.** Why: Paper.jsx and `@page` place page breaks using that fixed margin. Making it variable means changing the print pipeline for little gain, and FlowCV's top margin barely matters on a one-page resume.
- **Photo "Mode" (the default) keeps each mode's own shape; "Hide" removes the photo from the page but keeps it in the profile.** Why: Student is round with a ring and Developer is square by design, so overriding by default would undo that work. Hiding is for an application where a photo is inappropriate (US/UK norms) without losing it for the next one.
- **Date style was dropped from this step.** Why: dates are free text ("Mar 2021", "2019", "Summer 2022"), so reformatting them reliably would mean turning them into structured dates, which is a migration of everything users have typed, for a cosmetic option. Resume language (Step 10) covers the one fixed word, "Present".
- **Segmented controls switch instantly, with no animation.** Why: it's a setting whose effect is seen on the page at once. Motion would only delay that feedback.
- **Tests:** 74/74 pass (new: options change the attributes, zoom and storage; Hide removes the photo but keeps the data; the model rejects invalid values). The build passes and the browser check covers all three modes with no errors.

### Step 5: Light formatting in descriptions (done)

- **A tiny Markdown subset (`**bold**`, `*italic*`, `[text](url)`) in descriptions, bullets, achievements and the summary, rather than a rich-text editor.** Why: FlowCV uses a rich-text toolbar, but a contenteditable editor is a large dependency and a common source of messy pasted HTML. Markdown markers are plain text, so the data model stays all strings and the saved JSON stays readable.
- **The parser (`src/resume/inline.jsx`) builds React nodes and never HTML.** Only `http(s):`, `mailto:` and `tel:` links become links, using the same `normalizeUrl` as the contact links (`example.com` → `https://example.com`). Why: no `dangerouslySetInnerHTML` means typed `<b>` or `javascript:` can't inject anything. Unmatched markers print exactly as typed, so `2 * 3` is never mangled.
- **The printed page has no asterisks.** Bold becomes `<strong>` and italic `<em>`, which ATS parsers read as plain text. Links get an accent-coloured underline, so they're visible in print yet quiet.
- **The bullet-marker rule changed: `-` and `•` may touch the text, but `*` needs a space after it.** Why: otherwise a line starting with `*italic*` would lose its first asterisk as a "bullet".
- **Ctrl/⌘+B, I and K wrap the selection, and every multiline field shows the three markers as a hint under it.** Why: the markers are discoverable where you type, and the shortcuts match every editor people know. The hint is announced through `aria-describedby`, and the field declares `aria-keyshortcuts`.
- **Tests:** 79/79 pass (new: parser unit tests for plain text, formatting, unsafe links, escaping and stripping; an app test for the rendered tags, link href, no asterisks in print, and Ctrl+B). The build passes and the browser check shows no errors.

### Step 6: Multiple resumes (done)

- **No storage migration. The first resume keeps the `resume:v2` key, extra resumes use `resume:v2:<id>`, and a small `resumes:index` holds `{ active, items: [{ id, name }] }`.** Why: anyone's existing resume simply becomes resume number one, with no conversion step that could fail halfway and lose data. Separate keys also mean one resume with a large photo can't make saving fail for the others. (The plan said "migrate from `resume:v2`"; this turned out to make that unnecessary.)
- **The legacy (pre-v2) migration and the legacy-key cleanup only ever apply to the first resume's key.** Why: clearing a second resume must not delete anything belonging to the first.
- **Switching remounts the whole workspace (`key={activeId}`) instead of swapping state inside `useResume`.** Why: undo state, the open tab, the page count and the mode-switch animation all start fresh for the newly opened resume. There's no chance of an undo from resume A landing in resume B.
- **Create and delete write storage once, outside the state updater.** Why: StrictMode runs updaters twice, which would have created an orphaned duplicate in storage on every "New".
- **The switcher sits in the top bar after the brand ("R Custom Resume Generator / Jane Doe (copy) ▾"), as a popover listing each resume with its mode and person.** It has a name field and New / Duplicate / Delete. Why: which resume you're editing should always be visible, and the brand area was the only free space. On screens under 1100px the product name gives way to the resume name. Resume details are read from storage only while the panel is open, not on every keystroke.
- **A resume's own name is optional: an unnamed resume shows the person's name, then "Untitled resume".** A duplicate is named "<name> (copy)". Why: a single-resume user never has to name anything, while someone with "Frontend roles" and "Backend roles" can.
- **Delete asks with `confirm()` and isn't undoable.** Deleting the only resume leaves a blank one. Why: the undo toast belongs to one workspace, and that workspace is gone once its resume is deleted. A plain confirmation, like Clear all's click path, is honest about that. (Step 7's export is the real safety net.)
- **Fixed during the browser check:** `.topbar .btn-*` rules leaked into the popovers inside the header. In Developer mode the Delete button was white on white, and on phones the panel buttons were squashed to 44px. The rules are now scoped to `.topbar-actions > .btn`.
- **Tests:** 85/85 pass (new: library unit tests for the default index, repair, duplicate/delete isolation and deleting the last resume; app tests for create/switch/duplicate/rename/delete with separate keys, and remembering the open resume across reloads). The build passes, and the browser check at 1440, 1024 and 390 shows no overflow and no errors.

### Step 7: JSON export and import (done)

- **Backup lives in the resume switcher ("Save file" / "Open file"), not the top bar.** Why: a backup is about *which resume*, and the switcher is where resumes are managed. The top bar has no room left on phones.
- **Format: `{ format: "custom-resume-generator", version: 1, exportedAt, name, resume }`, pretty-printed.** Why: the marker and version let a later format change recognise old files. Pretty JSON can be read and hand-edited, which suits a local-first tool. A bare resume object (a raw `resume:v2` value) is accepted too.
- **Every import goes through the same `normalize` as stored data.** Unknown fields are dropped, wrong types replaced, ids checked. A file with no resume content is refused with a plain-language reason (not JSON / not a backup / empty). Why: a file from anywhere must never be able to break the editor or plant odd data, and "it didn't work" without a reason is a dead end.
- **An import always becomes a new resume and is never written over the open one.** An unnamed import is called "<person> (imported)". Why: opening a file should never destroy work. The name was added after the browser check showed two identical "Jane Doe" rows.
- **The download is built client-side with a Blob and an object URL.** The filename comes from the resume or person name ("jane-doe.json"). Nothing touches a network.
- **Tests:** 90/90 pass (new: library round-trip with name and mode preserved, bare-object cleaning, error messages, import naming; app test for a bad file showing an alert and a good file opening as a new named resume). The build passes, and the browser check downloaded a real file (3.4 KB) and re-imported it with no errors.

### Step 8: Cover letter (done)

- **One letter per resume, stored as `resume.letter` (date, recipient, company, address, greeting, body, sign-off).** Name, headline, contacts, mode, colours, font and page options all come from the resume. Why: FlowCV's main selling point here is that the letter matches the resume. Keeping the letter inside the resume object means duplicating, backing up and deleting a resume brings its letter along with no extra work.
- **A "Resume | Cover letter" switch at the top of the editor swaps both panes; Print prints whichever is showing, titled "Jane Doe – cover letter".** Why: one print button with no new decision. The preview is the document you're about to print. Paper is keyed by document, so the page count is measured afresh for each.
- **The letter page reuses the resume's root classes (`resume resume--<mode>`), plus a `.letter` body: a ~560px measure, date, recipient block, paragraphs, sign-off and the name in the primary colour.** Why: each mode's header and contact styling carries over for free, so a Student letter has the soft card and a Developer letter the rule. The narrow measure is for reading prose, not scanning.
- **An empty date prints today's date. An empty greeting or sign-off prints "Dear Hiring Manager," / "Kind regards," once there's a body.** Why: a letter without them looks broken. The placeholders show these defaults, so nothing is a surprise.
- **Blank lines separate paragraphs, and the body supports the same bold/italic/link formatting as the resume.** The address is printed as typed, so its field shows no formatting hint (new `formatting={false}` option on Field).
- **A centred header leaves the letter body left-aligned.** Why: centred paragraphs are hard to read, and no real letter does it.
- **Known limitation:** the mode switch still reads "Resume for" while the letter is showing. It sets the letter's look too, which is right, and renaming it per document was not worth the extra conditional copy for now.
- **Tests:** 92/92 pass (new: letter flow showing name/contacts from the resume, default greeting and sign-off, paragraphs, formatting, persistence, and switching back; model normalisation of `letter`). The build passes, and the browser check covers all three modes and 390px with no overflow and no errors.

### Step 9: Job tracker (done)

- **A third tab, "Applications", in the document switch. It takes the full workspace width with no preview.** Why: an application isn't a printable document, and it spans resumes (it records which resume was sent). Making it a tab in the same strip keeps it one click from the resume and letter it relates to, without another top-bar button. Print is disabled while it's open.
- **Stored separately from resumes under `jobs:v1` (one list for the browser), and normalised on load like everything else.** Why: deleting or duplicating a resume shouldn't delete or duplicate your application history. A bad status falls back to "Wishlist", and duplicate or missing ids are dropped.
- **Fields: company, role, status (Wishlist / Applied / Interview / Offer / Rejected), date, job-ad link, which resume was sent, and notes.** Why: the minimum to answer "where am I with this?" FlowCV's tracker is similar. Salary and contacts go in notes rather than getting their own fields, since few people fill them in.
- **A card list with status filter chips and counts, not a kanban board.** Why: the cards reuse the entry-card pattern the editor already teaches, work at 390px, and need no drag. A board would be a new interaction model, and drag is poor with a keyboard and on phones. Status changes come from a native select.
- **New applications go to the top, preselect the open resume as "Resume sent", and get focus.** Why: you usually add one right after tailoring a resume for it.
- **Status colours are a soft background plus the word, and Rejected is also struck through.** Why: colour is never the only signal.
- **Removing asks for confirmation unless the card is blank.** Why: same rule as resumes. There's no undo toast in this view, and an empty card is safe to drop.
- **Tests:** 94/94 pass (new: normaliser unit test; app test for adding, status, preselected resume, filters, saved order and remove). The build passes, and the browser check at 1440 and 390 shows no overflow and no errors.

### Step 10: Resume language (done)

- **Six page languages: English, German, French, Spanish, Portuguese and Dutch, chosen under Theme → Page → "Page language".** They translate the section headings, "Present", "Built with", "Issued by", the fallback "Other" for an untitled custom section, and the cover letter's default greeting, sign-off and date format. Why: these are the only words the app writes itself. FlowCV's multilingual feature is the same idea. Everything the user types stays exactly as typed.
- **The editor UI stays in English.** Why: translating the app is a different feature (UI i18n, with every hint and error string). The plan's goal is "my resume in German", not "the editor in German".
- **The language is stored as `theme.language`, validated like the other page options. The page root gets `lang="de"` etc.** Why: putting it in the theme reuses the page-options plumbing, and it's duplicated and backed up with the resume. The `lang` attribute gives screen readers, spellcheck and the PDF the right language.
- **"Present" stays stored in English and is translated only at render time (`strings(lang).end(value)`, case-insensitive).** Why: switching language back and forth never rewrites data, and the end-date checkbox keeps recognising its own value.
- **The translations follow common CV usage, not literal translation:** "Berufserfahrung … heute", "aujourd’hui", "actualidad", "Sehr geehrte Damen und Herren," / "Mit freundlichen Grüßen", "Madame, Monsieur," / "Cordialement,", and so on.
- **Fixed during the browser check:** in the Professional layout, "PROFESSIONNELLE" broke mid-word in the 116px heading rail. I measured every heading in every language with real clones of the heading element; four overflow, the longest being Vrijwilligerswerk at 133px. The rail widens to 136px only when the page isn't English, so English pages keep their exact layout and page count. (An earlier measurement attempt was wrong: Chrome returns an empty `cssText` for computed styles. Clones of the real element fixed that.)
- **Tests:** 97/97 pass (new: every language has every key, and the language list equals the allowed `PAGE_OPTIONS`; "Present" translation and fallback; an app test for a German heading, "2021 – heute", the typed text left untouched, the stored value still "Present", and the German letter defaults). The build passes, and the browser check covers fr/Professional, de/Developer and es/Student with no errors.

### Step 11: Small touches (done)

- **Spellcheck is set explicitly per field: on for text and every multiline field, off for email, phone, URL and date.** Why: the browser's own spellchecker is the local-first stand-in for FlowCV's grammar check (decided in the plan). Without the explicit attribute, single-line inputs aren't checked at all in most browsers, while red squiggles under email addresses and links are just noise.
- **Text areas grow with their content (`field-sizing: content`).** Why: a long description no longer hides behind a scrollbar inside the already-scrolling editor. It's pure CSS with no resize observer. Browsers without support keep the old drag handle, so nothing regresses. Browser check: the summary grew from 92px to 134px with no inner scroll.
- **Word counts with a suggested range: the summary aims for 30–80 words, the cover-letter body for 200–400.** The count is quiet, turning slightly bolder only when over the range. Why: these are the two fields where length is the most common mistake. The ranges are common recruiter guidance, framed as "aim for", never as an error, and the live count is announced politely.
- **Tests:** 98/98 pass (new: spellcheck attributes on prose vs email, and a live word count with the short state). Fixed along the way: single-line fields rendered no `spellcheck` attribute at all, because `false || undefined` is `undefined`. The build passes.

### Step 12: Final pass (done)

- **Accessibility audit: axe-core in Chromium on every new surface (editor, Add & arrange, theme with page options, resume switcher, cover letter, applications), in all three modes, so 18 states.** Fixed:
  - **Print's accessible name.** It's now "Print / PDF", matching its visible label (WCAG 2.5.3 Label in Name), with the longer explanation in `aria-description`.
  - **The skip link's target in the Applications view.** It was missing; that also cleared the "content outside landmarks" finding there.
  - **Remaining:** one `label-content-name-mismatch` on Clear all is a false positive. axe counts the `aria-hidden` copy of the label that the hold-to-clear fill sweeps over. The name and the visible text are both "Clear all".
- **Critique fixes from reviewing every step's screenshots:**
  - The mode switch now reads "Look, matching the resume" on the cover letter (it read "Resume for", logged as a limitation in Step 8).
  - Earlier steps already fixed: the arrange panel running off short windows, the Delete button white on white in Developer, phone popover buttons squashed by top-bar rules, the Languages layout in wide columns, and a French heading breaking mid-word.
- **Landing page copy: three small edits, each true of the app now:**
  - The hero mentions the matching cover letter.
  - The theme card adds text size and spacing.
  - The storage FAQ points to backup files.

  The section layout and its screen count were left alone, since they were tuned by the taste-skill pass. The landing still has no 404s and no errors, and no overflow at 1440 or 390.
- **PRODUCT.md and DESIGN.md** now describe the storage keys, the new capabilities and the out-of-scope line, plus new component entries (Add & arrange, resume switcher, document tabs, page options, cover letter page, applications) and two new Do's learned tonight.
- **Follow-ups worth doing next, not done tonight:**
  - *(Done 2026-12-07.)* Re-shoot the landing page's product screenshots. They show the editor before tonight: no "Add & arrange" row, no resume switcher, no document tabs. They're not false, but they're dated.
  - *(Done 2026-12-07.)* A real undo for deleting a resume or an application, rather than `confirm()`.
  - *(Measured and fixed 2026-12-07; see the plugin brainstorm doc.)* Hyphenation for long headings in the Developer side column at the Large text size. Not seen to break in testing, but not measured.
  - *(Done 2026-12-07.)* Translate the language-level suggestions ("Native", "Fluent") with the page language.
- **Final state:** 98 tests across 7 files pass (59 at the start of the night), the build passes, and every step is committed and pushed separately.
