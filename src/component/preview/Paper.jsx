import { useLayoutEffect, useRef, useState } from "react";

const PAGE_WIDTH = 794; // A4 at 96dpi

// Lays the resume out at real A4 width and scales it to fit the pane,
// so the preview always matches what prints.
function Paper({ children }) {
  const frameRef = useRef(null);
  const sheetRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState();

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const sheet = sheetRef.current;
    if (!frame || !sheet || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const s = Math.min(1, frame.clientWidth / PAGE_WIDTH);
      setScale(s);
      setHeight(sheet.offsetHeight * s);
    };
    const ro = new ResizeObserver(update);
    ro.observe(frame);
    ro.observe(sheet);
    update();
    return () => ro.disconnect();
  }, []);

  return (
    <div className="paper-frame" ref={frameRef} style={{ height }}>
      <div className="sheet" ref={sheetRef} style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}>
        {children}
      </div>
    </div>
  );
}

export default Paper;
