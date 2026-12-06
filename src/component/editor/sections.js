// Field definitions for the entry-list editors. A `range` row renders the
// From/To pair on a single line.
const range = { range: ["from", "to"] };

export const ENTRY_EDITORS = {
  experience: {
    title: "Work Experience",
    itemLabel: "Experience",
    className: "form workexp",
    addLabel: "Add more Experience",
    fields: [
      { key: "postname", label: "Post Title", placeholder: "Post Name" },
      { key: "company", label: "Company", placeholder: "Company Name" },
      range,
      { key: "expdesc", label: "Experience", placeholder: "Write your Experience Here", multiline: true },
    ],
  },
  education: {
    title: "Education",
    itemLabel: "Education",
    className: "form education",
    addLabel: "Add more Education",
    fields: [
      { key: "school", label: "School", placeholder: "School Name" },
      { key: "course", label: "Course", placeholder: "Course Name" },
      range,
      { key: "ach", label: "Achievements", placeholder: "Achievements" },
    ],
  },
  projects: {
    itemLabel: "Project",
    className: "form",
    addLabel: "Add more Projects",
    fields: [
      { key: "name", label: "Name", placeholder: "Project Name" },
      { key: "link", label: "Link", placeholder: "Github/working Link" },
      { key: "tech", label: "Tech Used", placeholder: "Technology Used" },
      { key: "desc", label: "Description", placeholder: "Description", multiline: true },
    ],
  },
  certificates: {
    itemLabel: "Certificate",
    className: "form",
    addLabel: "Add more Certificates",
    fields: [
      { key: "name", label: "Name", placeholder: "Certificate Name" },
      { key: "link", label: "Link", placeholder: "Certificate Link" },
      { key: "certified", label: "Certified by", placeholder: "Certified by" },
      { key: "desc", label: "Description", placeholder: "Description", multiline: true },
    ],
  },
};
