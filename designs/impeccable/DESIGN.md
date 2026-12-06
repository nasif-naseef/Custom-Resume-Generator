---
name: Custom Resume Generator
description: Form 01. A resume editor built like a printed application form, monochrome with one signal colour.
colors:
  ink: "#0b0b0b"
  ink-2: "#3a3a3a"
  ink-3: "#696969"
  form: "#f7f7f7"
  cell: "#ffffff"
  tray: "#e4e4e4"
  band: "#efefef"
  hover: "#e2e2e2"
  rule: "#cfcfcf"
  cell-rule: "#9e9e9e"
  signal: "#ff5a1f"
  signal-hover: "#ff6f3a"
  signal-press: "#e84a12"
  signal-ink: "#c2410c"
  danger: "#b3261e"
  danger-wash: "#fdecea"
  on-ink: "#ffffff"
  on-ink-2: "#b5b5b5"
  on-ink-hover: "#262626"
  on-ink-rule: "#4a4a4a"
  on-ink-danger: "#ff9b8f"
  on-ink-danger-wash: "#3a1512"
  tray-rule: "#bdbdbd"
  resume-ink: "#141414"
  resume-ink-2: "#3f3f3f"
  resume-ink-3: "#6a6a6a"
  resume-line: "#d6d6d6"
typography:
  empty-title:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 750
    letterSpacing: "-0.02em"
  empty-body:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
  section-title:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  input:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  control:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
  label:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
  print-number:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    fontFeature: "tnum"
  resume-name:
    fontFamily: "theme font (Instrument Sans default)"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  resume-heading:
    fontFamily: "theme font"
    fontSize: "10.5px"
    fontWeight: 700
    letterSpacing: "0.09em"
  resume-body:
    fontFamily: "theme font"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
  hairline: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hairline}"
    height: "40px"
    padding: "0 14px"
  button-primary-hover:
    backgroundColor: "{colors.signal-hover}"
  button-primary-disabled:
    backgroundColor: "#4a4a4a"
    textColor: "#a3a3a3"
  button-secondary:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hairline}"
    height: "40px"
  field-cell:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "7px 10px 6px"
  mode-option-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.none}"
    height: "56px"
  section-tab:
    backgroundColor: "{colors.form}"
    textColor: "{colors.ink-2}"
    height: "44px"
  section-tab-selected:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.ink}"
  topbar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    height: "52px"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
---

# Design System: Custom Resume Generator

## Overview

**Creative North Star: "Form 01"**

The editor is a printed application form. Ink on cool white, 1px rules that neighbouring cells share, labels set inside the top of each field cell, and a black band across the top. The first question on the form is its type: Student, Professional or Developer. Every section tab carries its position on the printed page, so choosing a type visibly renumbers the form. One signal colour, international orange, marks only what is acted on or selected.

Density is a feature: 14px body, 44px tab cells, 56px mode cells, fields stacked edge to edge. Nothing floats; the only shadows are under the theme popover and the A4 sheet. Light mode is chosen from the scene (a person at a desk writing a document that will end up on white paper), not from the category.

The printed resume follows the same discipline in the user's own colours: a 2px rule in the primary colour under the header, section labels hung in a left gutter in one-column modes, a main and side column in developer mode, slash-separated skills that parsers read as text.

**Key Characteristics:**
- Monochrome greys from #0b0b0b to #ffffff, cool and untinted; one signal (#ff5a1f).
- Public Sans (the US government form face) for every UI role; tabular figures everywhere.
- Square geometry: 0px cells, 2px maximum on buttons.
- Shared 1px rules instead of cards and gaps.
- Print-order numbers as navigation.

## Colors

Untinted greyscale with a single international-orange signal.

### Primary
- **International Orange** (signal): the Print / PDF button, the selected form type's mark, the current tab's underline and content mark, the mobile Edit/Preview selection, the Undo action, text selection. Always a fill with ink text on it (6.7:1); never small text on white.
- **Burnt Signal** (signal-ink): the one text-safe variant (5:1 on white), used for the caret.

### Neutral
- **Form Ink** (ink): text, the top band, strong rules, selected cells.
- **Graphite / Pencil** (ink-2, ink-3): secondary and tertiary text; ink-3 holds 4.5:1 on form and cell.
- **Form White / Cell White** (form, cell): the form column and each field cell.
- **Light Tray** (tray, tray-rule): the pane the A4 sheet sits on and the rules of its facts bar.
- **Band / Hover** (band, hover): entry header strips and hover washes.
- **Rule / Cell Rule** (rule, cell-rule): grid lines between tabs; the visible edge of an input cell.
- **On-ink set** (on-ink, on-ink-2, on-ink-hover, on-ink-rule, on-ink-danger): text, hover and error colours on the black band.

### Named Rules
**The One Signal Rule.** Orange appears only on the primary action and on current selection or completion. If a second element wants orange for emphasis, it gets weight or ink instead.

**The No Tint Rule.** Greys are pure neutral. No warm paper, no blue-grey.

## Typography

**UI Font:** Public Sans (self-hosted variable, 100-900), with system-ui fallback.
**Resume fonts:** the user's choice of Instrument Sans, IBM Plex Sans, Source Serif 4, Georgia or Arial, bundled so preview and PDF match.

**Character:** a plain institutional grotesk that reads like the small print on an official form, set tight and numeric.

### Hierarchy
- **Section title** (750, 20px, 1.2, -0.015em): the editor's section heading, preceded by its print number.
- **Input** (400, 15px): what the person types.
- **Body** (400, 14px, 1.45): hints and copy, max 60ch.
- **Control** (600, 13.5px): buttons and tab labels.
- **Label** (600, 12px): field labels inside cells, group titles, mode notes. 12px is the floor for any text.
- **Print number** (600, 11px, tabular): the 01-07 position on each tab.
- **Empty sheet** (750 26px title, 400 18px line): the first-run message on the blank A4 sheet, sized to read at the sheet's scaled-down size.

### Named Rules
**The One Face Rule.** Every UI role is Public Sans; hierarchy comes from weight and size, never a second family.

**The Number Means Something Rule.** A visible number is a print position, an entry index or a count. Numbers are never decoration.

## Layout

A 52px band on top; below it a 400-500px form column and a fluid preview pane. The form column stacks: form type (ruled three-cell row), section grid (4 columns of 44px cells, 3 columns at 420px and below, eighth cell holds the "Numbers show print order" note), then the scrolling editor. The preview pane holds a sticky ruled facts bar (sheet size, layout, length, print hint above 1240px) and the A4 sheet laid out at 794px and scaled to fit.

At 960px and below the panes swap behind a black bottom bar with Edit / Preview. Spacing steps are 4 / 8 / 12 / 16 / 24px; cells abut with shared 1px rules instead of gaps.

## Elevation & Depth

Flat. Structure is drawn with rules, fills and the black band. Two shadows exist, both soft and offset: the popover and the sheet.

### Shadow Vocabulary
- **Pop** (`0 10px 28px -10px rgb(0 0 0 / 0.35), 0 1px 3px rgb(0 0 0 / 0.12)`): theme popover and undo toast.
- **Sheet** (`0 1px 2px rgb(0 0 0 / 0.08), 0 12px 32px -16px rgb(0 0 0 / 0.3)`): the A4 page, together with a 1px outline.

### Named Rules
**The Paper Only Lifts Rule.** Only things that are paper or float over the work (the sheet, the popover, the toast) cast shadows. Controls never do.

## Shapes

Square. Cells, tabs, entries, the popover and toasts have 0px corners; buttons take 2px. Selection marks are squares (14px mode box, 12px font box, 6px content mark, 6px resume heading marker). Icons are one 1.75px stroke line set (paths adapted from Lucide).

## Components

### Buttons
- **Shape:** 2px corners, 40px tall (44px on touch).
- **Primary:** signal fill, ink text; hover lighter orange, press darker; disabled is dark grey on the band.
- **Secondary:** white with a 1px ink border. **Ghost:** transparent; on the band it inverts to white text.
- **Add entry:** full-width dashed cell-rule border that turns solid ink on hover.

### Field cells
- **Style:** white cell, 1px cell-rule border, label 12px/600 inside the top, borderless input below, help text inside the cell.
- **Focus:** border and 1px inset turn ink; the cell rises above its neighbours.
- **Grouping:** cells in a group share rules (negative 1px margins); contact fields pair two per row.

### Form type selector (signature)
A ruled three-cell radio row. Each cell: square mark, type name (14px/700), effect note ("Two columns, projects first"). The selected cell inverts to ink with an orange mark. A summary line and "Switching never deletes anything." follow.

### Section grid
Tabs as ruled cells with the print number drawn before the label. Current tab: white, bold, 3px signal underline. Content mark: 6px square in the top-right corner (ink, orange on the current tab). When the form type changes, numbers that moved flash orange for 900ms (kept under reduced motion: it is colour, not movement).

### Entries
A bordered block: grey header strip with the index in its own ruled cell, the entry title, then move up / move down / remove icon buttons; its field cells sit flush below.

### Chips and lists
Skills are square chips with a 1px ink border and a remove button. Achievements are a ruled list numbered 01, 02.

### Theme popover
Native popover, square, 1px ink border. Palettes as a 3-column ruled grid of named swatches; the active one inverts to ink. Custom colours as two paired cells. Fonts as a ruled radio list, each name set in its own face.

## Do's and Don'ts

### Do:
- **Do** draw structure with shared 1px rules and the black band before reaching for space or fills.
- **Do** keep orange on fills with ink text, and only for action, selection or completion.
- **Do** give every number a meaning (print position, index, count) and keep it tabular.
- **Do** keep 12px as the smallest UI text and 44px as the touch target on coarse pointers.

### Don't:
- **Don't** reintroduce the incumbent warm paper, serif display type, pill tabs or soft floating cards.
- **Don't** add shadows to controls or round cells.
- **Don't** use monospace for "technical" flavour; numerals are tabular Public Sans.
- **Don't** use orange as small text on white, as decoration, or as a warning colour (danger is #b3261e).
