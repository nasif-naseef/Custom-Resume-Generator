import { useId } from "react";
import { MODES, MODE_IDS } from "../resume/modes";
import { SECTION_LABELS } from "./SectionNav";

// "Resume for: Student / Professional / Developer". A radio group, because it is
// one choice among three; switching only reorders and re-lays-out, never deletes.
// Each option states what it does to the page: column count and the lead section.
const layoutNote = (mode) =>
  `${mode.layout === "two-column" ? "Two columns" : "One column"}, ${SECTION_LABELS[mode.order[0]].toLowerCase()} first`;

function ModeSwitch({ mode, onChange }) {
  const id = useId();
  return (
    <fieldset className="mode-switch">
      <legend className="mode-legend">Resume for</legend>
      <div className="mode-options">
        {MODE_IDS.map((key) => (
          <label key={key} className="mode-option">
            <input
              type="radio"
              name="resume-mode"
              value={key}
              checked={mode === key}
              onChange={() => onChange(key)}
              aria-describedby={`${id}-${key}`}
            />
            <span className="mode-box" aria-hidden="true" />
            <span className="mode-name">{MODES[key].label}</span>
            <span className="mode-note" id={`${id}-${key}`} aria-hidden="true">
              {layoutNote(MODES[key])}
            </span>
          </label>
        ))}
      </div>
      <p className="mode-summary">
        {MODES[mode].summary}{" "}
        <span className="mode-keeps">Switching never deletes anything.</span>
      </p>
    </fieldset>
  );
}

export default ModeSwitch;
