import { useEffect, useRef, useState } from "react";
import { CUSTOM_EDITOR, ENTRY_EDITORS } from "./editor/sections";

const UNDO_MS = 6000;
const EXIT_MS = 200; // matches .toast[data-leaving] in app.css: leaves faster than it arrives (400ms)
const SWIPE_DISTANCE = 40; // px down that dismisses
const SWIPE_VELOCITY = 0.11; // px/ms: a quick flick dismisses whatever the distance

const label = (section) => {
  if (section === "all") return "Resume cleared";
  if (section === "custom") return "Section removed";
  const noun = ENTRY_EDITORS[section]?.noun ?? CUSTOM_EDITOR.noun;
  return `${noun[0].toUpperCase()}${noun.slice(1)} removed`;
};

// The undo toast. Edge cases handled quietly:
// - the countdown pauses while the pointer is over it, while it has focus,
//   and while the tab is hidden (you can't undo what you didn't see);
// - it can be flicked away downwards, by distance or by velocity;
// - dragging up meets increasing friction rather than a wall;
// - a second finger during a drag is ignored.
function UndoToast({ removed, onUndo, onDismiss }) {
  const [shown, setShown] = useState(null); // the toast on screen, kept while it leaves
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const drag = useRef(null);
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);

  // Keep the last toast on screen while it leaves.
  useEffect(() => {
    if (removed) {
      // A fresh object per removal, so a second removal re-enters instead of reusing the old toast.
      setShown({ text: removed.label ?? label(removed.section), serial: Math.random() });
      setLeaving(false);
      return;
    }
    setLeaving(true);
    const t = setTimeout(() => {
      setShown(null);
      setLeaving(false);
      setPaused(false);
    }, EXIT_MS);
    return () => clearTimeout(t);
  }, [removed]);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Countdown with pause: track what's left rather than restarting.
  const remaining = useRef(UNDO_MS);
  useEffect(() => {
    remaining.current = UNDO_MS;
  }, [removed]);
  const running = Boolean(removed) && !paused && !hidden;
  useEffect(() => {
    if (!running) return;
    const started = Date.now();
    const t = setTimeout(onDismiss, remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [running, onDismiss, removed]);

  const onPointerDown = (e) => {
    if (drag.current || e.target.closest("button")) return; // multi-touch / button press
    drag.current = { id: e.pointerId, y: e.clientY, t: performance.now(), dy: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget.style.transition = "none";
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const raw = e.clientY - d.y;
    // Upwards there is nowhere to go: allow a little, with growing resistance.
    d.dy = raw >= 0 ? raw : -Math.sqrt(-raw) * 1.5;
    // Set transform on the element itself, not a CSS variable, to avoid restyling children.
    e.currentTarget.style.transform = `translateY(${d.dy}px)`;
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    const el = e.currentTarget;
    el.style.transition = "";
    const velocity = Math.abs(d.dy) / (performance.now() - d.t);
    if (d.dy >= SWIPE_DISTANCE || (d.dy > 0 && velocity > SWIPE_VELOCITY)) {
      el.dataset.swiped = "";
      el.style.transform = "";
      onDismiss();
    } else {
      el.style.transform = "";
    }
  };

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {shown && (
        <div
          className="toast"
          key={shown.serial}
          data-leaving={leaving || undefined}
          data-paused={!running || undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className="toast-text">{shown.text}</span>
          <button type="button" className="toast-action" onClick={onUndo} disabled={leaving}>
            Undo
          </button>
          <span className="toast-timer" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export default UndoToast;
