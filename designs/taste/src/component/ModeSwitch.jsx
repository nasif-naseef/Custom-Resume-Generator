import { useId } from "react";
import { MODES, MODE_IDS } from "../resume/modes";
import { Icon } from "./icons";

// "Resume for: Student / Professional / Developer". A radio group, because it is
// one choice among three; switching only reorders and re-lays-out, never deletes.
// Each choice is a card: the label names it, the short line says what changes.
function ModeSwitch({ mode, onChange }) {
  const id = useId();
  return (
    <fieldset className="mode-switch">
      <legend className="mode-legend">Resume for</legend>
      <div className="mode-options">
        {MODE_IDS.map((m) => (
          <div key={m} className="mode-option" data-mode={m}>
            <span className="mode-icon" aria-hidden="true">
              <Icon name={m} />
            </span>
            <input
              type="radio"
              id={`${id}-${m}`}
              name="resume-mode"
              value={m}
              checked={mode === m}
              onChange={() => onChange(m)}
              aria-describedby={`${id}-${m}-d`}
            />
            <label className="mode-label" htmlFor={`${id}-${m}`}>
              {MODES[m].label}
            </label>
            <span className="mode-short" id={`${id}-${m}-d`}>
              {MODES[m].short}
            </span>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

export default ModeSwitch;
