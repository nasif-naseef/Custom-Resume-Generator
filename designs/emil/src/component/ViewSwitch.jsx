import { useState } from "react";
import { fromKeyboard } from "../motion/motion";

// Phones show one pane at a time. Same construction as the mode switch: an
// inverted copy of the labels, clipped to the active half, so highlight and
// text colour change as one.
const VIEWS = [
  { id: "edit", label: "Edit" },
  { id: "preview", label: "Preview" },
];

function ViewSwitch({ view, onChange }) {
  const i = view === "preview" ? 1 : 0;
  // Enter/Space switches instantly; only a tap slides the highlight.
  const [instant, setInstant] = useState(false);
  return (
    <div className="view-switch" role="group" aria-label="View" data-instant={instant || undefined}>
      {VIEWS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          onClick={(e) => {
            setInstant(fromKeyboard(e));
            onChange(id);
          }}
        >
          {label}
        </button>
      ))}
      <div
        className="view-overlay"
        style={{ clipPath: `inset(0 ${(1 - i) * 50}% 0 ${i * 50}% round 999px)` }}
        aria-hidden="true"
      >
        {VIEWS.map(({ id, label }) => (
          <span key={id}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export default ViewSwitch;
