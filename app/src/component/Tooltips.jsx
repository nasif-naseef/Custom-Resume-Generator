import { useEffect, useRef, useState } from "react";

const DELAY = 500; // first tooltip waits, so passing the cursor over a toolbar shows nothing
const WARM = 400; // ms after one closes during which the next opens instantly

// One tooltip for the whole app, driven by `data-tip` attributes. Controls keep
// their aria-label, so this is a visual hint only (aria-hidden).
// Pointer-only: touch has no hover, and keyboard users get the accessible name.
function Tooltips() {
  const [tip, setTip] = useState(null);
  const open = useRef(false);

  useEffect(() => {
    const fine = window.matchMedia?.("(hover: hover) and (pointer: fine)");
    if (!fine?.matches) return;
    let timer;
    let current = null;
    let closedAt = -Infinity;

    const show = (el, instant) => {
      const r = el.getBoundingClientRect();
      // Near the right edge, hang the tooltip from its right side instead of centring it,
      // and grow it from that corner (origin-aware).
      const alignRight = r.right > window.innerWidth - 120;
      open.current = true;
      setTip({
        text: el.dataset.tip,
        top: r.bottom + 8,
        left: alignRight ? undefined : r.left + r.width / 2,
        right: alignRight ? window.innerWidth - r.right : undefined,
        instant,
      });
    };
    const hide = () => {
      clearTimeout(timer);
      current = null;
      if (open.current) closedAt = performance.now();
      open.current = false;
      setTip(null);
    };

    const onOver = (e) => {
      const el = e.target.closest?.("[data-tip]");
      if (!el || el === current) return;
      clearTimeout(timer);
      current = el;
      // Once one tooltip has been seen, neighbours open with no delay and no animation.
      if (open.current || performance.now() - closedAt < WARM) show(el, true);
      else timer = setTimeout(() => show(el, false), DELAY);
    };
    const onOut = (e) => {
      const el = e.target.closest?.("[data-tip]");
      if (!el || el.contains(e.relatedTarget)) return;
      hide();
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    // Pressing, typing or scrolling means the hint has done its job.
    document.addEventListener("pointerdown", hide, true);
    document.addEventListener("keydown", hide, true);
    window.addEventListener("scroll", hide, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", hide, true);
      document.removeEventListener("keydown", hide, true);
      window.removeEventListener("scroll", hide, true);
    };
  }, []);

  if (!tip) return null;
  return (
    <div
      className="tooltip"
      data-instant={tip.instant || undefined}
      data-align={tip.right !== undefined ? "right" : "center"}
      style={{ top: tip.top, left: tip.left, right: tip.right }}
      aria-hidden="true"
    >
      {tip.text}
    </div>
  );
}

export default Tooltips;
