# UI/UX redesign

**Direction:** an editorial workbench. A warm paper workspace, ink text, one
blue accent, a serif display face (Instrument Serif) over a clean sans
(Instrument Sans). The resume is shown as a real A4 sheet.

## What changed and why

| Problem | Change |
| --- | --- |
| Six empty Experience forms, four Projects, four Certificates on first load | Each section starts with one entry; "Add …" and a remove button per entry. Old saved data keeps only filled entries. |
| Underline inputs, low-contrast placeholders, labels beside fields in a narrow panel | Boxed inputs with labels above, visible focus ring, example placeholders, helper text where it matters. |
| 7 fixed-width tabs, "Achievements" squeezed | Scrollable pill tabs with an edge fade, arrow-key navigation, active tab kept in view. |
| "Clear All" styled like "Print", no confirmation | Quiet red button, confirms before wiping. |
| `alert()` when printing an empty resume | Print button is disabled until there's content; the empty sheet explains what to do. |
| Mobile: `width: 120%`, page scrolled sideways, everything cramped | One pane at a time with a floating Edit / Preview switch; preview is the A4 page scaled to fit. |
| Preview reflowed to the pane width, so it didn't match the print | `<Paper>` lays out at 794px (A4) and scales down. |
| Neon theme secondaries used for text (unreadable) | Primary colours the name and headings; secondary is for accents (rules, chip tint, link icons). Titles are ink. |
| Description line breaks lost | `white-space: pre-line`; each line prints as written. |
| CSS file-input hack for the photo | Avatar preview with Upload / Change / Remove. |
| MUI + Emotion for one popover and some icons (435 KB JS) | Native `popover` + inline SVG icons; MUI removed (253 KB JS). |

## Motion

Only on interaction, never on frequent navigation (tab switches don't animate):
150–160ms colour transitions on a strong ease-out, a 0.97 press scale on
buttons, and the theme popover scales in from its top-right origin. Hover
effects are gated behind `(hover: hover)`. Everything is disabled under
`prefers-reduced-motion`.
