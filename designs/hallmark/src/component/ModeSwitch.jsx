import { MODES, MODE_IDS } from "../resume/modes";

// "Resume for: Student / Professional / Developer". A radio group, because it is
// one choice among three; switching only reorders and re-lays-out, never deletes.
// Each mode is a ruled cell across the top of the workspace; the chosen one fills.
function ModeSwitch({ mode, onChange }) {
  return (
    <fieldset className="mode-switch">
      <legend className="mode-legend">Resume for</legend>
      <div className="mode-options">
        {MODE_IDS.map((id) => (
          <div key={id} className="mode-cell">
            <label className="mode-option">
              <input
                type="radio"
                name="resume-mode"
                value={id}
                checked={mode === id}
                onChange={() => onChange(id)}
                aria-describedby={`mode-${id}-summary`}
              />
              <span className="mode-name">{MODES[id].label}</span>
            </label>
            <p className="mode-cell-summary" id={`mode-${id}-summary`}>
              {MODES[id].summary}
            </p>
          </div>
        ))}
      </div>
      {/* Phones drop the three summaries for the chosen one; screen readers already get it from aria-describedby. */}
      <p className="mode-summary" aria-hidden="true">
        {MODES[mode].summary}
      </p>
    </fieldset>
  );
}

export default ModeSwitch;
