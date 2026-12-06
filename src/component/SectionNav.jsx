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

function SectionNav({ active, onSelect }) {
  useEffect(() => {
    document.getElementById(`tab-${active}`)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active]);

  // Roving focus: arrow keys move between tabs, as in a native tab list.
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = SECTIONS.findIndex((s) => s.id === active);
    const next = SECTIONS[(i + step + SECTIONS.length) % SECTIONS.length];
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
        </li>
      ))}
    </ul>
  );
}

export default SectionNav;
