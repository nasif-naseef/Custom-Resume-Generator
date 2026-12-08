import { useLayoutEffect, useRef, useState } from "react";
import { MODES, MODE_IDS } from "../resume/modes";
import { canAnimate, reducedMotion } from "../motion/motion";

const N = MODE_IDS.length;
const STEP = 100 / N;

// "Resume for: Student / Professional / Developer". A radio group, because it is
// one choice among three; switching only reorders and re-lays-out, never deletes.
//
// The active look is a second, inverted copy of the labels laid over the first
// and clipped to the selected segment. Animating the clip moves the highlight
// and changes the text colour in perfect sync, which timing separate colour
// transitions per label can never do.
function ModeSwitch({ mode, onChange }) {
  const index = Math.max(0, MODE_IDS.indexOf(mode));
  // Arrow keys on a radio group are a keyboard action: no animation for them.
  const [instant, setInstant] = useState(false);
  const instantRef = useRef(false);
  const markInput = (keyboard) => {
    instantRef.current = keyboard;
    setInstant(keyboard);
  };
  const overlayRef = useRef(null);
  const first = useRef(true);

  // Reduced motion: the highlight jumps (no movement), but a short opacity
  // settle keeps the change legible.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = overlayRef.current;
    if (!instantRef.current && reducedMotion() && canAnimate(el)) {
      el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: "ease" });
    }
  }, [index]);

  const clip = `inset(0 ${(N - 1 - index) * STEP}% 0 ${index * STEP}% round var(--mode-radius))`;

  return (
    <fieldset
      className="mode"
      data-instant={instant || undefined}
      onKeyDown={() => markInput(true)}
      onPointerDown={() => markInput(false)}
    >
      <legend className="micro mode-legend">Resume for</legend>
      <div className="mode-track">
        {MODE_IDS.map((id) => (
          <label key={id} className="mode-option">
            <input
              type="radio"
              name="resume-mode"
              value={id}
              checked={mode === id}
              onChange={() => onChange(id, instantRef.current)}
            />
            <span>{MODES[id].label}</span>
          </label>
        ))}
        <div className="mode-overlay" ref={overlayRef} style={{ clipPath: clip }} aria-hidden="true">
          {MODE_IDS.map((id) => (
            <span key={id}>{MODES[id].label}</span>
          ))}
        </div>
      </div>
      {/* Keyed so the new summary enters with a short blur crossfade. */}
      <p className="mode-summary" key={mode}>
        {MODES[mode].summary}
      </p>
    </fieldset>
  );
}

export default ModeSwitch;
