import { MODES, MODE_IDS } from "../resume/modes";
import ModeShape from "./ModeShape";

// "Resume for: Student / Professional / Developer". A radio group, because it is
// one choice among three; switching only reorders and re-lays-out, never deletes.
// Each mode is an ink: picking one re-inks the workspace (see data-mode on .app).
function ModeSwitch({ mode, onChange }) {
  return (
    <fieldset className="mode-switch">
      <legend className="mode-legend">Resume for</legend>
      <div className="mode-options">
        {MODE_IDS.map((id) => (
          <label key={id} className="mode-option" data-mode={id}>
            <input type="radio" name="resume-mode" value={id} checked={mode === id} onChange={() => onChange(id)} />
            <ModeShape mode={id} />
            <span className="mode-label">{MODES[id].label}</span>
          </label>
        ))}
      </div>
      <p className="mode-summary" aria-live="polite">
        {MODES[mode].summary}
      </p>
    </fieldset>
  );
}

export default ModeSwitch;
