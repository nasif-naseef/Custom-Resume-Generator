import { normalizeUrl } from "../../resume/model";

const CONTACTS = [
  { key: "email", href: (v) => `mailto:${v}` },
  { key: "contact", href: (v) => `tel:${v.replace(/[^\d+]/g, "")}` },
  { key: "address" },
  { key: "github", href: normalizeUrl, external: true },
  { key: "linkedin", href: normalizeUrl, external: true },
  { key: "portfolio", href: normalizeUrl, external: true },
];

const pretty = (v) => v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// Plain text, no icons: the labels are self-evident and the page stays quiet.
// `lead` moves one contact (e.g. GitHub for developers) to the front.
function ContactList({ info, lead = null }) {
  const present = CONTACTS.filter((c) => info[c.key]).sort((a, b) => (b.key === lead) - (a.key === lead));
  if (present.length === 0) return null;
  return (
    <ul className="r-contacts">
      {present.map(({ key, href, external }) => (
        <li key={key}>
          <a href={href ? href(info[key]) : undefined} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
            {external ? pretty(info[key]) : info[key]}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default ContactList;
