import "../resumestyling.css";
import ContactList from "./ContactList";
import PreviewSection from "./PreviewSection";
import EntryItem from "./EntryItem";
import { getMode } from "../../resume/modes";
import { isCustom, visibleSections } from "../../resume/model";
import { renderInline } from "../../resume/inline";

export const TEXT_SIZE = { small: 0.93, medium: 1, large: 1.07 };

const filled = (list, key) => list.filter((item) => item[key]);

// Each section knows how to render itself; the audience mode decides the order and columns.
const SECTIONS = {
  experience: {
    title: "Experience",
    items: (r) => filled(r.experience, "postname"),
    render: (e, i) => <EntryItem key={i} title={e.postname} org={e.company} from={e.from} to={e.to} desc={e.expdesc} bullets />,
  },
  education: {
    title: "Education",
    items: (r) => filled(r.education, "school"),
    render: (e, i) => <EntryItem key={i} title={e.school} org={e.course} from={e.from} to={e.to} desc={e.ach} bullets />,
  },
  projects: {
    title: "Projects",
    items: (r) => filled(r.projects, "name"),
    render: (p, i) => <EntryItem key={i} title={p.name} link={p.link} metaLabel="Built with" meta={p.tech} desc={p.desc} />,
  },
  certificates: {
    title: "Certificates",
    items: (r) => filled(r.certificates, "name"),
    render: (c, i) => <EntryItem key={i} title={c.name} link={c.link} metaLabel="Issued by" meta={c.certified} desc={c.desc} />,
  },
  volunteering: {
    title: "Volunteering",
    items: (r) => filled(r.volunteering, "role"),
    render: (v, i) => <EntryItem key={i} title={v.role} org={v.org} from={v.from} to={v.to} desc={v.desc} bullets />,
  },
  languages: {
    title: "Languages",
    items: (r) => filled(r.languages, "name"),
    // A compact list: "Spanish  Fluent".
    wrap: (children) => <ul className="r-langs">{children}</ul>,
    render: (l, i) => (
      <li key={i}>
        <span className="r-lang">{l.name}</span>
        {l.level && <span className="r-level">{l.level}</span>}
      </li>
    ),
  },
  references: {
    title: "References",
    items: (r) => filled(r.references, "name"),
    wrap: (children) => <div className="r-refs">{children}</div>,
    render: (ref, i) => (
      <article key={i} className="r-ref">
        <h3 className="r-item-title">{ref.name}</h3>
        {ref.relation && <p className="r-org">{ref.relation}</p>}
        {(ref.email || ref.phone) && (
          <p className="r-meta">
            {ref.email && <a href={`mailto:${ref.email.trim()}`}>{ref.email}</a>}
            {ref.email && ref.phone && " · "}
            {ref.phone}
          </p>
        )}
      </article>
    ),
  },
  skills: { title: "Skills", items: (r) => r.skills, tags: true },
  interests: { title: "Interests", items: (r) => r.interests, tags: true },
  achievements: {
    title: "Achievements",
    items: (r) => r.achievements,
    list: true,
  },
};

// A section the user named. Without a name it still prints, as "Other".
function customSection(resume, id) {
  const section = resume.custom.find((c) => c.id === id);
  return {
    title: section?.title.trim() || "Other",
    items: () => (section ? section.entries.filter((e) => e.title) : []),
    render: (e, i) => <EntryItem key={i} title={e.title} org={e.subtitle} from={e.from} to={e.to} desc={e.desc} bullets />,
  };
}

function Section({ id, resume }) {
  const def = isCustom(id) ? customSection(resume, id) : SECTIONS[id];
  const items = def.items(resume);
  return (
    <PreviewSection title={def.title} show={items.length > 0}>
      {def.tags ? (
        <ul className="r-skills">
          {items.map((skill, i) => (
            <li key={i} className="r-skill">
              {skill}
            </li>
          ))}
        </ul>
      ) : def.list ? (
        <ul className="r-achievements">
          {items.map((a, i) => (
            <li key={i}>{renderInline(a)}</li>
          ))}
        </ul>
      ) : def.wrap ? (
        def.wrap(items.map(def.render))
      ) : (
        <div className="r-items">{items.map(def.render)}</div>
      )}
    </PreviewSection>
  );
}

// The printable resume. `ref` points at the root element for react-to-print.
function ResumePreview({ resume, ref }) {
  const { info, theme } = resume;
  const mode = getMode(resume.mode);
  const photo = theme.photo !== "hidden" && info.photourl;
  const hasHeader = info.name || info.subtitle || info.userdesc || photo;
  const twoCol = mode.layout === "two-column";
  const order = visibleSections(resume, mode);
  const main = twoCol ? order.filter((id) => !mode.side.includes(id)) : order;
  const side = twoCol ? order.filter((id) => mode.side.includes(id)) : [];

  return (
    <div
      className={`resume resume--${mode.id}`}
      data-layout={mode.layout}
      data-spacing={theme.spacing}
      data-margins={theme.margins}
      data-align={theme.align}
      data-photo={theme.photo}
      ref={ref}
      style={{
        "--r-primary": theme.primary,
        "--r-secondary": theme.secondary,
        fontFamily: theme.fontFamily,
      }}
    >
      {/* Text size scales everything inside the page margins, so each mode keeps its proportions. */}
      <div className="r-zoom" style={{ zoom: TEXT_SIZE[theme.size] ?? 1 }}>
        {hasHeader && (
          <header>
            <div className="r-header">
              <div className="r-ident">
                {info.name && <h1 className="r-name">{info.name}</h1>}
                {info.subtitle && <p className="r-role">{info.subtitle}</p>}
              </div>
              {photo && <img className="r-photo" src={info.photourl} alt="" />}
            </div>
            {info.userdesc && <p className="r-summary">{renderInline(info.userdesc)}</p>}
          </header>
        )}
        <ContactList info={info} lead={mode.id === "developer" ? "github" : null} />

        <div className="r-body">
          <div className="r-col r-main">
            {main.map((id) => (
              <Section key={id} id={id} resume={resume} />
            ))}
          </div>
          {twoCol && (
            <div className="r-col r-side">
              {side.map((id) => (
                <Section key={id} id={id} resume={resume} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResumePreview;
