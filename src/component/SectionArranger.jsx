import { useEffect, useId, useRef } from "react";
import { Icon } from "./icons";
import { SECTION_LABELS } from "./SectionNav";

// Reorder and hide sections for this resume. Sits in the last cell of the
// section grid. A native popover: light-dismiss and Escape come for free.
// Moves are instant: they're repeated, and the tab numbers already show them.
function SectionArranger({ order, hidden, custom, modeLabel, onMove, onToggle, onReset }) {
  const id = useId();
  const panelId = `arrange-${id}`;
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const place = (e) => {
      if (e.newState !== "open" || !triggerRef.current) return;
      const r = triggerRef.current.getBoundingClientRect();
      panel.style.top = `${r.bottom + 6}px`;
      panel.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
    };
    panel.addEventListener("beforetoggle", place);
    return () => panel.removeEventListener("beforetoggle", place);
  }, []);

  let n = 1; // Profile is 01
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="section-nav-note section-arrange"
        popoverTarget={panelId}
        data-tip="Numbers show print order. Reorder or hide sections."
      >
        <span>Arrange</span>
        {(custom || hidden.length > 0) && <span className="arrange-dot" aria-label="customised" />}
      </button>
      <div ref={panelRef} id={panelId} popover="auto" className="arrange-panel" aria-label="Arrange sections">
        <h2 className="group-title">Sections on the page</h2>
        <p className="arrange-note">Profile always comes first. Hidden sections keep what you wrote.</p>
        <ol className="arrange-list">
          {order.map((sid, i) => {
            const off = hidden.includes(sid);
            const label = SECTION_LABELS[sid];
            if (!off) n += 1;
            return (
              <li key={sid} className={off ? "arrange-row is-off" : "arrange-row"}>
                <span className="arrange-n" aria-hidden="true">
                  {off ? "––" : String(n).padStart(2, "0")}
                </span>
                <label className="arrange-label">
                  <input type="checkbox" checked={!off} onChange={() => onToggle(sid)} aria-label={`Show ${label}`} />
                  <span>{label}</span>
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label={`Move ${label} up`}
                  disabled={i === 0}
                  onClick={() => onMove(sid, -1)}
                >
                  <Icon name="up" />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label={`Move ${label} down`}
                  disabled={i === order.length - 1}
                  onClick={() => onMove(sid, 1)}
                >
                  <Icon name="down" />
                </button>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          className="btn btn-secondary btn-block"
          disabled={!custom && hidden.length === 0}
          onClick={onReset}
        >
          <Icon name="reset" />
          Use the {modeLabel} order
        </button>
      </div>
    </>
  );
}

export default SectionArranger;
