import "../resumestyling.css";
import ContactList from "./ContactList";
import PreviewSection from "./PreviewSection";
import EntryItem from "./EntryItem";
import { getMode } from "../../resume/modes";
import { visibleSections } from "../../resume/model";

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
  skills: { title: "Skills", items: (r) => r.skills, tags: true },
  achievements: { title: "Achievements", items: (r) => r.achievements, list: true },
};

function Section({ id, resume }) {
  const def = SECTIONS[id];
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
            <li key={i}>{a}</li>
          ))}
        </ul>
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
  const hasHeader = info.name || info.subtitle || info.userdesc || info.photourl;
  const twoCol = mode.layout === "two-column";
  const order = visibleSections(resume, mode);
  const main = twoCol ? order.filter((id) => !mode.side.includes(id)) : order;
  const side = twoCol ? order.filter((id) => mode.side.includes(id)) : [];

  return (
    <div
      className={`resume resume--${mode.id}`}
      data-layout={mode.layout}
      ref={ref}
      style={{ "--r-primary": theme.primary, "--r-secondary": theme.secondary, fontFamily: theme.fontFamily }}
    >
      {hasHeader && (
        <header>
          <div className="r-header">
            <div className="r-ident">
              {info.name && <h1 className="r-name">{info.name}</h1>}
              {info.subtitle && <p className="r-role">{info.subtitle}</p>}
            </div>
            {info.photourl && <img className="r-photo" src={info.photourl} alt="" />}
          </div>
          {info.userdesc && <p className="r-summary">{info.userdesc}</p>}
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
  );
}

export default ResumePreview;
