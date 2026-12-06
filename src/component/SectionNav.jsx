import { useEffect, useRef, useState } from "react";

export const SECTION_LABELS = {
  info: "Profile",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certificates: "Certificates",
  achievements: "Achievements",
  languages: "Languages",
  volunteering: "Volunteering",
  interests: "Interests",
  references: "References",
};

const DEFAULT_ORDER = [
  "experience",
  "education",
  "skills",
  "projects",
  "certificates",
  "achievements",
];

const pad = (n) => String(n).padStart(2, "0");

// Every section is shown in a grid, even ones hidden from the resume (marked "––"). Each tab carries its
// position on the printed page (drawn from data-n), which is what the audience
// mode changes; tabs whose position just changed flash so the reorder is visible.
// `filled` marks sections that have content, so it's clear what's left to do.
// `labels` names sections not in SECTION_LABELS (custom ones).
function SectionNav({ active, onSelect, filled = {}, order = DEFAULT_ORDER, hidden = [], labels = {}, children }) {
  const SECTIONS = ["info", ...order].map((id) => ({
    id,
    label: labels[id] ?? SECTION_LABELS[id],
  }));
  const printed = ["info", ...order.filter((id) => !hidden.includes(id))];
  const key = order.join();
  const prev = useRef(key);
  const [moved, setMoved] = useState({ ids: [], gen: 0 });

  useEffect(() => {
    if (prev.current === key) return;
    const before = ["info", ...prev.current.split(",")];
    const after = ["info", ...key.split(",")];
    prev.current = key;
    setMoved((m) => ({
      ids: after.filter((id, i) => before[i] !== id),
      gen: m.gen + 1,
    }));
  }, [key]);

  // On phones the grid can scroll out of view; keep the active tab visible.
  useEffect(() => {
    document
      .getElementById(`tab-${active}`)
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active]);

  // Roving focus: arrow keys move between tabs, Home/End jump to the ends.
  const onKeyDown = (e) => {
    const i = SECTIONS.findIndex((s) => s.id === active);
    const n = SECTIONS.length;
    const target = {
      ArrowRight: (i + 1) % n,
      ArrowLeft: (i - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const next = SECTIONS[target];
    onSelect(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <div className="section-grid">
      <ul
        className="section-nav"
        role="tablist"
        aria-label="Resume sections"
        onKeyDown={onKeyDown}
      >
        {SECTIONS.map(({ id, label }) => (
          <li
            key={id}
            id={`tab-${id}`}
            role="tab"
            tabIndex={active === id ? 0 : -1}
            aria-selected={active === id}
            aria-controls="editor-panel"
            data-n={hidden.includes(id) ? "––" : pad(printed.indexOf(id) + 1)}
            className={[
              "section-tab",
              moved.ids.includes(id) && `is-moved-${moved.gen % 2}`,
              hidden.includes(id) && "is-off",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onSelect(id)}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") &&
              (e.preventDefault(), onSelect(id))
            }
          >
            {label}
            {hidden.includes(id) && <span className="visually-hidden">, hidden from resume</span>}
            {filled[id] && (
              <>
                <span className="tab-mark" aria-hidden="true" />
                <span className="visually-hidden">, has content</span>
              </>
            )}
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

export default SectionNav;
