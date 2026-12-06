import { useEffect } from "react";

export const SECTIONS = [
  { id: "info", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "certificates", label: "Certificates" },
  { id: "achievements", label: "Achievements" },
];

// Tabs wrap onto a second row rather than scrolling, so no section is hidden.
// `filled` marks sections that have content, so it's clear what's left to do.
function SectionNav({ active, onSelect, filled = {} }) {
  // On phones the row scrolls; keep the active tab in view.
  useEffect(() => {
    document.getElementById(`tab-${active}`)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active]);

  // Roving focus: arrow keys move between tabs, Home/End jump to the ends.
  const onKeyDown = (e) => {
    const i = SECTIONS.findIndex((s) => s.id === active);
    const n = SECTIONS.length;
    const target = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const next = SECTIONS[target];
    onSelect(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <ul className="section-nav" role="tablist" aria-label="Resume sections" onKeyDown={onKeyDown}>
      {SECTIONS.map(({ id, label }) => (
        <li
          key={id}
          id={`tab-${id}`}
          role="tab"
          tabIndex={active === id ? 0 : -1}
          aria-selected={active === id}
          aria-controls="editor-panel"
          className="section-tab"
          onClick={() => onSelect(id)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(id))}
        >
          {label}
          {filled[id] && (
            <>
              <span className="tab-dot" aria-hidden="true" />
              <span className="visually-hidden">, has content</span>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

export default SectionNav;
