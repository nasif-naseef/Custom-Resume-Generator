import { useLayoutEffect, useRef, useState } from "react";

// A4 at 96dpi. These match PAGE_STYLE in Homepage and the print rules in
// resumestyling.css, so the break markers land where the printed pages break.
export const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1123;
const PRINT_MARGIN = 45; // 12mm top and bottom
const CONTENT_TOP = 48; // .resume padding-top on screen
const PAGE_CONTENT = PAGE_HEIGHT - 2 * PRINT_MARGIN;

export function pageCount(contentHeight) {
  return Math.max(1, Math.ceil((contentHeight - CONTENT_TOP) / PAGE_CONTENT));
}

// Lays the resume out at real A4 width and scales it to fit the pane,
// so the preview always matches what prints. Reports the page count.
function Paper({ children, onPages }) {
  const frameRef = useRef(null);
  const sheetRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState();
  const [pages, setPages] = useState(1);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const sheet = sheetRef.current;
    if (!frame || !sheet || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const s = Math.min(1, frame.clientWidth / PAGE_WIDTH);
      const content = sheet.querySelector(".resume")?.offsetHeight ?? 0;
      setScale(s);
      setHeight(sheet.offsetHeight * s);
      setPages(pageCount(content));
    };
    const ro = new ResizeObserver(update);
    ro.observe(frame);
    ro.observe(sheet);
    const resume = sheet.querySelector(".resume");
    if (resume) ro.observe(resume);
    update();
    return () => ro.disconnect();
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
        {Array.from({ length: pages - 1 }, (_, i) => (
          <div
            key={i}
            className="page-break"
            style={{ top: CONTENT_TOP + (i + 1) * PAGE_CONTENT }}
            aria-hidden="true"
          >
            <span>Page {i + 2}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Paper;
