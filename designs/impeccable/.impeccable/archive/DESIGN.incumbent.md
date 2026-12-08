---
name: Custom Resume Generator (incumbent)
description: Editorial workbench captured before the Impeccable redesign. Anti-reference for the replacement world.
colors:
  paper: "#f3f0e9"
  surface: "#fbfaf6"
  card: "#fffefb"
  page: "#ffffff"
  ink: "#1f1d1a"
  ink-2: "#514c45"
  ink-3: "#736d64"
  line: "#e6e1d6"
  line-strong: "#cdc6b8"
  accent: "#2c4ea3"
  accent-hover: "#233f86"
  accent-soft: "#e6ebf7"
  danger: "#b42318"
  danger-soft: "#fbeae8"
typography:
  display:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: 1.1
  body:
    fontFamily: "Instrument Sans Variable, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Instrument Sans Variable, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 550
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    height: "36px"
    padding: "0 14px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "40px"
  section-tab-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
  entry-card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.lg}"
---

<!-- Captured by `/impeccable document` (scan mode) before the redesign. It records the
     incumbent so the replacement can be measured against it. new-work replaces this file. -->

# Design System: Custom Resume Generator (incumbent)

## Overview

**Creative North Star: "The Editorial Workbench"**

A warm, paper-toned workspace: cream backgrounds, ink text, an Instrument Serif display face for the brand and section titles, and one royal-blue accent for the primary action and "has content" dots. Generous padding, rounded cards (16px), pill-shaped tabs. The resume sheet floats on a soft shadow over a beige canvas.

The brief for the redesign names this look as the anti-reference: warmth, serif display type, soft cards and pill tabs are the things to leave behind.

**Key Characteristics:**
- Warm off-white neutrals (#f3f0e9 canvas, #fbfaf6 panels).
- Serif display (Instrument Serif) + humanist sans UI (Instrument Sans).
- One blue accent; red for destructive.
- Rounded everything (8 / 12 / 16 / pill).
- Low density: 15px body, 40px inputs, 32px section titles.

## Colors

Warm paper neutrals with a single royal-blue accent.

### Primary
- **Royal Ink Blue** (accent): Print/PDF button, focus ring, tab "has content" dots.

### Neutral
- **Oat Paper** (paper): app canvas behind the sheet.
- **Linen** (surface) and **Cream Card** (card): editor panel and entry cards.
- **Warm Ink** (ink, ink-2, ink-3): text tiers.
- **Parchment Line** (line, line-strong): borders.

## Typography

**Display Font:** Instrument Serif. **Body Font:** Instrument Sans Variable.

- **Display** (400, 32px, 1.1): section titles in the editor, brand name at 22px.
- **Body** (400, 15px, 1.5): inputs and copy.
- **Label** (550, 13px): field labels, mode legend.

## Layout

Fixed 60px top bar. Two panes: a ~460px editor column and a preview pane that scales the A4 sheet to fit. Under 900px the panes stack behind a floating Edit/Preview pill.

## Elevation & Depth

Soft ambient shadows: cards `0 1px 2px` at 4% ink; popover `0 12px 32px -8px` at 18%; the sheet `0 18px 48px -18px` at 22%.

## Shapes

Rounded throughout: 8px controls, 12px add button, 16px entry cards, pill tabs and segmented mode switch.

## Components

### Buttons
- **Shape:** gently rounded (8px), 36px tall.
- **Primary:** royal blue fill, cream text. Ghost and danger-ghost variants.

### Inputs / Fields
- **Style:** cream fill, 1px parchment border, 8px radius, 40px tall; focus ring in accent.

### Navigation
- **Section tabs:** wrapping pills; active is ink-filled; a blue dot marks content.
- **Mode switch:** segmented control on oat paper, white thumb.

## Do's and Don'ts

### Don't (for the redesign):
- **Don't** carry over warm paper neutrals, serif display type, pill tabs or soft floating cards.
