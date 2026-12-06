import { useId, useState } from "react";

const FONTS = [
  "Arial", "Brush Script MT", "Comic Sans MS", "Courier New", "Futura", "Garamond",
  "Georgia", "Helvetica", "Instrument Sans Variable", "Lucida Bright", "Lucida Sans",
  "Segoe UI", "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana",
];

function Swatch({ colors, ...props }) {
  return (
    <span {...props}>
      <span style={{ background: colors[0] }} />
      <span style={{ background: colors[1] }} />
    </span>
  );
}

// Uses the native popover attribute: light-dismiss and Escape come for free.
function ThemePicker({ theme, onChoosePalette, onSavePalette, onFontChange }) {
  const id = useId();
  const panelId = `theme-${id}`;
  const [newPrimary, setNewPrimary] = useState("#2c4ea3");
  const [newSecondary, setNewSecondary] = useState("#e2725b");

  return (
    <>
      <button type="button" className="btn btn-ghost" popoverTarget={panelId} aria-label="Theme">
        <Swatch className="theme-trigger-swatch" colors={[theme.primary, theme.secondary]} />
        <span className="btn-label-sm">Theme</span>
      </button>
      <div id={panelId} popover="auto" className="theme-panel" aria-label="Theme">
        <h3 className="group-title">Palette</h3>
        <div className="swatches">
          {theme.palette.map((colors, index) => (
            <button
              key={index}
              type="button"
              className="swatch"
              aria-label={`Palette ${index + 1}`}
              aria-pressed={index === theme.activeIndex}
              onClick={() => onChoosePalette(index)}
            >
              <span style={{ background: colors[0] }} />
              <span style={{ background: colors[1] }} />
            </button>
          ))}
        </div>

        <h3 className="group-title">Custom palette</h3>
        <div className="color-inputs">
          <label className="color-field">
            <input type="color" value={newPrimary} onChange={(e) => setNewPrimary(e.target.value)} />
            Primary
          </label>
          <label className="color-field">
            <input type="color" value={newSecondary} onChange={(e) => setNewSecondary(e.target.value)} />
            Accent
          </label>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: "100%" }}
          onClick={() => onSavePalette([newPrimary, newSecondary])}
        >
          Add to palettes
        </button>

        <h3 className="group-title">Font</h3>
        <select
          className="input"
          aria-label="Resume font"
          value={theme.fontFamily}
          onChange={(e) => onFontChange(e.target.value)}
        >
          {FONTS.map((font) => (
            <option key={font} value={font} style={{ fontFamily: font }}>
              {font.replace(" Variable", "")}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

export default ThemePicker;
