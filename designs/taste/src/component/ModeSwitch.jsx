import { MODES, MODE_IDS } from "../resume/modes";

// "Resume for: Student / Professional / Developer". A radio group, because it is
// one choice among three; switching only reorders and re-lays-out, never deletes.
function ModeSwitch({ mode, onChange }) {
  return (
    <fieldset className="mode-switch">
      <legend className="mode-legend">Resume for</legend>
      <div className="mode-options">
        {MODE_IDS.map((id) => (
          <label key={id} className="mode-option">
            <input type="radio" name="resume-mode" value={id} checked={mode === id} onChange={() => onChange(id)} />
            <span>{MODES[id].label}</span>
          </label>
        ))}
      </div>
      <p className="mode-summary">{MODES[mode].summary}</p>
    </fieldset>
  );
}

export default ModeSwitch;
