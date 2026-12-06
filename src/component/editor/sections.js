// Field definitions for the entry-list editors. `row` puts fields side by side.
export const ENTRY_EDITORS = {
  experience: {
    title: "Experience",
    hint: "Roles you've held, most recent first.",
    noun: "experience",
    titleKey: "postname",
    fields: [
      { key: "postname", label: "Job title", placeholder: "Senior Product Designer" },
      { key: "company", label: "Company", placeholder: "Acme Inc." },
      { row: [
        { key: "from", label: "From", placeholder: "Jan 2021" },
        { key: "to", label: "To", placeholder: "Mar 2024", present: true },
      ] },
      { key: "expdesc", label: "What you did", placeholder: "Led the redesign of…\nCut onboarding time by 30%…", multiline: true, help: "Each line becomes a bullet point." },
    ],
  },
  education: {
    title: "Education",
    hint: "Degrees, courses and schools.",
    noun: "education",
    titleKey: "school",
    fields: [
      { key: "school", label: "School", placeholder: "State University" },
      { key: "course", label: "Course", placeholder: "BSc Computer Science" },
      { row: [
        { key: "from", label: "From", placeholder: "Sep 2016" },
        { key: "to", label: "To", placeholder: "Jun 2020", present: true },
      ] },
      { key: "ach", label: "Highlights", placeholder: "First-class honours\nThesis on…", multiline: true, help: "Each line becomes a bullet point." },
    ],
  },
  projects: {
    title: "Projects",
    hint: "Things you've built. Add a link so people can see them.",
    noun: "project",
    titleKey: "name",
    fields: [
      { key: "name", label: "Name", placeholder: "Resume Builder" },
      { key: "link", label: "Link", placeholder: "https://github.com/you/project", type: "url" },
      { key: "tech", label: "Tech used", placeholder: "React, Vite, Node" },
      { key: "desc", label: "Description", placeholder: "What it does and why it matters.", multiline: true },
    ],
  },
  certificates: {
    title: "Certificates",
    hint: "Certifications and licences.",
    noun: "certificate",
    titleKey: "name",
    fields: [
      { key: "name", label: "Name", placeholder: "AWS Certified Developer" },
      { key: "link", label: "Link", placeholder: "https://verify.example.com/…", type: "url" },
      { key: "certified", label: "Certified by", placeholder: "Amazon Web Services" },
      { key: "desc", label: "Description", placeholder: "Associate level, 2024.", multiline: true },
    ],
  },
};
