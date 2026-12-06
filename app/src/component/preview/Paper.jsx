import { useLayoutEffect, useRef, useState } from "react";

// A4 at 96dpi. These match PAGE_STYLE in Homepage and the print rules in
// resumestyling.css, so the break markers land where the printed pages break.
export const PAGE_WIDTH = 794;
const MM = 96 / 25.4;
const PAGE_HEIGHT = 297 * MM; // 1122.5px: exact; a rounded 1123 drifts across a boundary
const PRINT_MARGIN = 12 * MM; // 12mm top and bottom (45.35px)
const CONTENT_TOP = 48; // .resume padding-top on screen (3px + the 12mm margin in print)
export const PAGE_CONTENT = PAGE_HEIGHT - 2 * PRINT_MARGIN; // 1031.8px of content per page

// Leaf elements used to find where each page starts.
const LEAVES = "h1, h2, h3, p, li, .r-dates, img";

export function pageCount(contentHeight) {
  return Math.max(1, Math.ceil(contentHeight / PAGE_CONTENT));
}

// Paginate the way the printer will, by letting the browser do it. A hidden
// clone of the resume is laid out in a multi-column box whose columns are
// exactly one printed page of content tall. Column fragmentation uses the same
// engine as print, so break-inside / break-after and two-column grids break
// in the same places they will in the PDF. Each overflow column is a page.
// Returns the page count and, for each later page, where on the screen sheet
// it starts (px from the top of the content).
export function paginate(measure, resume) {
  measure.replaceChildren(resume.cloneNode(true));
  const clone = measure.firstChild;
  clone.classList.add("is-measuring");
  const pages = Math.max(1, Math.round(measure.scrollWidth / PAGE_WIDTH));
  if (pages === 1) return { pages, breaks: [] };

  const box = measure.getBoundingClientRect();
  const sheetBox = resume.getBoundingClientRect();
  const scale = resume.offsetHeight ? sheetBox.height / resume.offsetHeight : 1;
  const padTop = parseFloat(getComputedStyle(resume).paddingTop) || 0;
  const originals = resume.querySelectorAll(LEAVES);
  const starts = Array(pages - 1).fill(Infinity);
  clone.querySelectorAll(LEAVES).forEach((el, i) => {
    const first = el.getClientRects()[0];
    const original = originals[i];
    if (!first || !original) return;
    const page = Math.floor((first.left - box.left + 1) / PAGE_WIDTH);
    if (page < 1 || page >= pages) return;
    const y = (original.getBoundingClientRect().top - sheetBox.top) / scale - padTop;
    starts[page - 1] = Math.min(starts[page - 1], y);
  });
  const breaks = starts.map((y, i) => (Number.isFinite(y) ? y : (i + 1) * PAGE_CONTENT));
  measure.replaceChildren();
  return { pages, breaks };
}

// Lays the resume out at real A4 width and scales it to fit the pane,
// so the preview always matches what prints. Reports the page count.
function Paper({ children, onPages }) {
  const frameRef = useRef(null);
  const sheetRef = useRef(null);
  const measureRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState();
  const [layout, setLayout] = useState({ pages: 1, breaks: [] });
  const pages = layout.pages;

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const sheet = sheetRef.current;
    const measure = measureRef.current;
    if (!frame || !sheet || !measure || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const s = Math.min(1, frame.clientWidth / PAGE_WIDTH);
      const resume = sheet.querySelector(".resume");
      setScale(s);
      setHeight(sheet.offsetHeight * s);
      if (resume) {
        const next = paginate(measure, resume);
        setLayout((prev) =>
          prev.pages === next.pages && prev.breaks.join() === next.breaks.join() ? prev : next
        );
      }
    };
    let frameId = 0;
    const schedule = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(frame);
    ro.observe(sheet);
    const resume = sheet.querySelector(".resume");
    if (resume) ro.observe(resume);
    // Content can change without changing the height (a reorder, a new font).
    const mo = new MutationObserver(schedule);
    if (resume) mo.observe(resume, { subtree: true, childList: true, characterData: true, attributes: true });
    // Web fonts change line wrapping once they arrive.
    document.fonts?.ready.then(schedule);
    update();
    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    onPages?.(pages);
  }, [pages, onPages]);

  return (
    <div className="paper-frame" ref={frameRef} style={{ height }}>
      <div
        className="sheet"
        ref={sheetRef}
        style={{
          transform: scale < 1 ? `scale(${scale})` : undefined,
          minHeight: pages > 1 ? CONTENT_TOP + pages * PAGE_CONTENT + PRINT_MARGIN : undefined,
        }}
      >
        {children}
        {layout.breaks.map((top, i) => (
          <div key={i} className="page-break" style={{ top: CONTENT_TOP + top }} aria-hidden="true">
            <span>Page {i + 2}</span>
          </div>
        ))}
      </div>
      <div className="page-measure-box" aria-hidden="true" inert>
        <div className="page-measure" ref={measureRef} style={{ height: PAGE_CONTENT, columnWidth: PAGE_WIDTH }} />
      </div>
    </div>
  );
}

export default Paper;
