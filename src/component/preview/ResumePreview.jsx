import "../resumestyling.css";
import ContactList from "./ContactList";
import PreviewSection from "./PreviewSection";
import EntryItem from "./EntryItem";

const filled = (list, key) => list.filter((item) => item[key]);

// The printable resume. `ref` points at the root element for react-to-print.
function ResumePreview({ resume, ref }) {
  const { info, theme } = resume;
  const experience = filled(resume.experience, "postname");
  const education = filled(resume.education, "school");
  const projects = filled(resume.projects, "name");
  const certificates = filled(resume.certificates, "name");
  const hasHeader = info.name || info.subtitle || info.userdesc || info.photourl;

  return (
    <div
      className="resume"
      ref={ref}
      style={{ "--r-primary": theme.primary, "--r-secondary": theme.secondary, fontFamily: theme.fontFamily }}
    >
      {hasHeader && (
        <header>
          <div className="r-header">
            {info.photourl && <img className="r-photo" src={info.photourl} alt="" />}
            <div>
              {info.name && <h1 className="r-name">{info.name}</h1>}
              {info.subtitle && <p className="r-role">{info.subtitle}</p>}
            </div>
          </div>
          {info.userdesc && <p className="r-summary">{info.userdesc}</p>}
        </header>
      )}
      <ContactList info={info} />

      <div className="r-body">
        <div className="r-col">
          <PreviewSection title="Experience" show={experience.length > 0}>
            <div className="r-items">
              {experience.map((e, i) => (
                <EntryItem key={i} title={e.postname} org={e.company} from={e.from} to={e.to} desc={e.expdesc} bullets />
              ))}
            </div>
          </PreviewSection>
          <PreviewSection title="Projects" show={projects.length > 0}>
            <div className="r-items">
              {projects.map((p, i) => (
                <EntryItem key={i} title={p.name} link={p.link} metaLabel="Built with" meta={p.tech} desc={p.desc} />
              ))}
            </div>
          </PreviewSection>
        </div>

        <div className="r-col">
          <PreviewSection title="Skills" show={resume.skills.length > 0}>
            <ul className="r-skills">
              {resume.skills.map((skill, i) => (
                <li key={i} className="r-skill">
                  {skill}
                </li>
              ))}
            </ul>
          </PreviewSection>
          <PreviewSection title="Education" show={education.length > 0}>
            <div className="r-items">
              {education.map((e, i) => (
                <EntryItem key={i} title={e.school} org={e.course} from={e.from} to={e.to} desc={e.ach} bullets />
              ))}
            </div>
          </PreviewSection>
          <PreviewSection title="Certificates" show={certificates.length > 0}>
            <div className="r-items">
              {certificates.map((c, i) => (
                <EntryItem key={i} title={c.name} link={c.link} metaLabel="Issued by" meta={c.certified} desc={c.desc} />
              ))}
            </div>
          </PreviewSection>
          <PreviewSection title="Achievements" show={resume.achievements.length > 0}>
            <ul className="r-achievements">
              {resume.achievements.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </PreviewSection>
        </div>
      </div>
    </div>
  );
}

export default ResumePreview;
