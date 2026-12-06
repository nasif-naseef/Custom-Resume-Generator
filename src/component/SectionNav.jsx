export const SECTIONS = [
  { id: "info", label: "Info" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "certificates", label: "Certificates" },
  { id: "achievements", label: "Achievements", style: { width: "25%" } },
];

function SectionNav({ active, onSelect }) {
  return (
    <ul className="navbar" role="tablist">
      {SECTIONS.map(({ id, label, style }) => (
        <li
          key={id}
          role="tab"
          tabIndex={0}
          aria-selected={active === id}
          className={active === id ? "active" : ""}
          style={style}
          onClick={() => onSelect(id)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(id)}
        >
          {label}
        </li>
      ))}
    </ul>
  );
}

export default SectionNav;
