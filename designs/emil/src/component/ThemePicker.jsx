import { useEffect, useId, useRef } from "react";
import { DEFAULT_PALETTE, PALETTE_NAMES } from "../resume/model";
import { Icon } from "./icons";

// All bundled or installed everywhere, so the PDF looks like the preview.
const FONTS = [
  { value: "Geist Variable", label: "Geist", note: "precise" },
  { value: "Instrument Sans Variable", label: "Instrument Sans", note: "warm" },
  { value: "IBM Plex Sans", label: "IBM Plex Sans", note: "technical" },
  { value: "Source Serif 4 Variable", label: "Source Serif", note: "classic" },
  { value: "Georgia", label: "Georgia", note: "traditional" },
];

// Colour inputs only accept #rrggbb; palette colours can be any CSS colour,
// so let the browser parse them once and remember the answer.
const hexCache = new Map();
const HEX = /^#[\da-f]{6}$/i;
function toHex(color) {
  if (HEX.test(color)) return color;
  if (!hexCache.has(color)) {
    const probe = document.createElement("span");
    probe.style.color = color;
    const m = probe.style.color.match(/\d+/g);
    hexCache.set(color, m ? `#${m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("")}` : "#000000");
  }
  return hexCache.get(color);
}

function paletteName(index) {
  return PALETTE_NAMES[index] ?? `Custom ${index - DEFAULT_PALETTE.length + 1}`;
}

// Uses the native popover attribute: light-dismiss and Escape come for free.
// It scales in from its top-right corner, where the trigger sits.
function ThemePicker({ theme, onChoosePalette, onSavePalette, onRemovePalette, onThemeChange }) {
  const id = useId();
  const panelId = `theme-${id}`;
  const isCustom = theme.activeIndex < 0 || theme.activeIndex >= theme.palette.length;
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  // Hang the panel from the trigger's right edge, so scaling from the top-right
  // corner really is scaling out of the button.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const place = (e) => {
      if (e.newState !== "open" || !triggerRef.current) return;
      const r = triggerRef.current.getBoundingClientRect();
      panel.style.right = `${Math.max(12, window.innerWidth - r.right)}px`;
    };
    panel.addEventListener("beforetoggle", place);
    return () => panel.removeEventListener("beforetoggle", place);
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="btn btn-quiet"
        // Keyboard-opened popovers appear at once; pointer-opened ones scale out of the button.
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && panelRef.current?.setAttribute("data-instant", "")}
        onPointerDown={() => panelRef.current?.removeAttribute("data-instant")}
        popoverTarget={panelId} aria-label="Theme" data-tip="Colours and font">
        <span className="theme-trigger-swatch" aria-hidden="true">
          <span style={{ background: theme.primary }} />
          <span style={{ background: theme.secondary }} />
        </span>
        <span className="btn-label-sm">Theme</span>
      </button>
      <div ref={panelRef} id={panelId} popover="auto" className="theme-panel" aria-label="Theme">
        <div className="panel-head">
          <h3 className="micro panel-title">Colours</h3>
          <span className="panel-current">{isCustom ? "Custom" : paletteName(theme.activeIndex)}</span>
        </div>
        <div className="swatches">
          {theme.palette.map((colors, index) => {
            const custom = index >= DEFAULT_PALETTE.length;
            return (
              <span className="swatch-wrap" key={index}>
                <button
                  type="button"
                  className="swatch"
                  aria-label={paletteName(index)}
                  aria-pressed={index === theme.activeIndex}
                  onClick={() => onChoosePalette(index)}
                >
                  <span style={{ background: colors[0] }} />
                  <span style={{ background: colors[1] }} />
                </button>
                {custom && (
                  <button
                    type="button"
                    className="swatch-remove"
                    aria-label={`Remove ${paletteName(index)}`}
                    onClick={() => onRemovePalette(index)}
                  >
                    <Icon name="x" />
                  </button>
                )}
              </span>
            );
          })}
        </div>

        <div className="color-inputs">
          <label className="color-field">
            <input
              type="color"
              value={toHex(theme.primary)}
              aria-label="Primary colour"
              aria-describedby={`${panelId}-pri`}
              onChange={(e) => onThemeChange({ primary: e.target.value, activeIndex: -1 })}
            />
            <span aria-hidden="true">
              Primary
              <small id={`${panelId}-pri`}>Name and headings</small>
            </span>
          </label>
          <label className="color-field">
            <input
              type="color"
              value={toHex(theme.secondary)}
              aria-label="Accent colour"
              aria-describedby={`${panelId}-acc`}
              onChange={(e) => onThemeChange({ secondary: e.target.value, activeIndex: -1 })}
            />
            <span aria-hidden="true">
              Accent
              <small id={`${panelId}-acc`}>Rules, links, bullets</small>
            </span>
          </label>
        </div>
        {isCustom && (
          <button
            type="button"
            className="btn btn-outline btn-block"
            onClick={() => onSavePalette([toHex(theme.primary), toHex(theme.secondary)])}
          >
            Save these colours
          </button>
        )}

        <h3 className="micro panel-title">Font</h3>
        <div className="font-list" role="radiogroup" aria-label="Resume font">
          {FONTS.map((font) => (
            <label key={font.value} className="font-option" style={{ fontFamily: font.value }}>
              <input
                type="radio"
                name={`${panelId}-font`}
                value={font.value}
                checked={theme.fontFamily === font.value}
                onChange={() => onThemeChange({ fontFamily: font.value })}
              />
              <span>{font.label}</span>
              <small>{font.note}</small>
              <Icon name="check" className="font-check" />
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

export default ThemePicker;
