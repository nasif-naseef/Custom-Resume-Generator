import "../resumestyling.css";
import ContactList from "./ContactList";
import PreviewSection from "./PreviewSection";
import TimelineItem from "./TimelineItem";
import LinkedItem from "./LinkedItem";

const filled = (list, key) => list.filter((item) => item[key]);

// The printable resume. `ref` points at the root element for react-to-print.
function ResumePreview({ resume, ref }) {
  const { info, theme } = resume;
  const { primary, secondary, fontFamily } = theme;
  const experience = filled(resume.experience, "postname");
  const education = filled(resume.education, "school");
  const projects = filled(resume.projects, "name");
  const certificates = filled(resume.certificates, "name");

  return (
    <div className="resume" ref={ref} style={{ fontFamily }}>
      <div className="info">
        {info.photourl && <img src={info.photourl} alt="" width="100" />}
        <div className="main-info">
          <h1 style={{ color: primary, textTransform: "capitalize" }}>{info.name}</h1>
          <h3>{info.subtitle}</h3>
          <p>{info.userdesc}</p>
        </div>
      </div>
      <ContactList info={info} color={primary} />

      <div className="section">
        <div className="left-section">
          <PreviewSection title="Experience" className="experiences" color={primary} show={experience.length > 0}>
            {experience.map((e, i) => (
              <TimelineItem
                key={i}
                title={e.postname}
                subtitle={e.company}
                from={e.from}
                to={e.to}
                detailLabel="Experience"
                detail={e.expdesc}
                color={secondary}
              />
            ))}
          </PreviewSection>
          <PreviewSection title="Education" className="education" color={primary} show={education.length > 0}>
            {education.map((e, i) => (
              <TimelineItem
                key={i}
                title={e.school}
                subtitle={e.course}
                from={e.from}
                to={e.to}
                detailLabel="Achievements"
                detail={e.ach}
                color={secondary}
              />
            ))}
          </PreviewSection>
        </div>

        <div className="right-section">
          <PreviewSection title="Skills" className="skills" color={primary} show={resume.skills.length > 0}>
            <div>
              {resume.skills.map((skill, i) => (
                <p key={i} className="skill" style={{ backgroundColor: secondary }}>
                  {skill}
                </p>
              ))}
            </div>
          </PreviewSection>
          <PreviewSection title="Projects" className="projects" color={primary} show={projects.length > 0}>
            {projects.map((p, i) => (
              <LinkedItem
                key={i}
                name={p.name}
                link={p.link}
                metaLabel="Technology Used"
                meta={p.tech}
                metaClassName="technology-used"
                desc={p.desc}
                color={secondary}
              />
            ))}
          </PreviewSection>
          <PreviewSection title="Certificates" className="certificates" color={primary} show={certificates.length > 0}>
            {certificates.map((c, i) => (
              <LinkedItem
                key={i}
                name={c.name}
                link={c.link}
                metaLabel="Certified By"
                meta={c.certified}
                metaClassName="certified-by"
                desc={c.desc}
                color={secondary}
              />
            ))}
          </PreviewSection>
          <PreviewSection title="Achievements" className="achiec" color={primary} show={resume.achievements.length > 0}>
            <div>
              {resume.achievements.map((a, i) => (
                <p key={i} style={{ fontWeight: 600 }}>
                  - {a}
                </p>
              ))}
            </div>
          </PreviewSection>
        </div>
      </div>
    </div>
  );
}

export default ResumePreview;
