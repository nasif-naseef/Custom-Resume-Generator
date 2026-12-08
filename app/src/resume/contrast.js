// WCAG contrast of the theme colours against the white page. The built-in
// palettes pass; colours a person picks (or a file carries) are free-form, so
// they're checked here. Pure functions, no DOM.

// Hex (#rgb, #rrggbb) and rgb()/rgba() are read; other CSS colours (names,
// hsl) return null, and nothing is judged for them.
export function parseColor(value) {
  const s = String(value ?? "").trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3})$/);
  if (m) return [...m[1]].map((c) => parseInt(c + c, 16));
  m = s.match(/^#([0-9a-f]{6})$/);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = s.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+[\d.]+%?)?\s*\)$/);
  if (m) return [m[1], m[2], m[3]].map((n) => Math.min(255, Number(n)));
  return null;
}

const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

const WHITE = [255, 255, 255];

// Contrast ratio of a colour on the white page (1 to 21), or null if unreadable.
export function contrastOnWhite(value) {
  const rgb = parseColor(value);
  if (!rgb) return null;
  return 1.05 / (luminance(rgb) + 0.05);
}

// What each colour does on the page decides what it must reach (WCAG 2.x):
// the primary colours text (the name, the headings): 4.5. The accent colours
// rules, bullets and link underlines: 3.
export const MINIMUM = { primary: 4.5, secondary: 3 };

// A darker version of the colour that reaches `min`, keeping its hue: mixes
// toward black in 4% steps. Returns "#rrggbb"; the colour itself if it already passes.
export function legible(value, min) {
  const rgb = parseColor(value);
  if (!rgb) return null;
  for (let step = 0; step <= 25; step++) {
    const mix = rgb.map((c) => Math.round(c * (1 - step * 0.04)));
    if (1.05 / (luminance(mix) + 0.05) >= min) return `#${mix.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
  }
  return "#000000";
}

// The theme's colours that fall short: [{ which: "primary", ratio, min, fix }].
export function weakColors(theme) {
  return Object.entries(MINIMUM).flatMap(([which, min]) => {
    const ratio = contrastOnWhite(theme[which]);
    return ratio !== null && ratio < min ? [{ which, ratio: Math.round(ratio * 10) / 10, min, fix: legible(theme[which], min) }] : [];
  });
}
