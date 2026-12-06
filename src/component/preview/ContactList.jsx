import { Icon } from "../icons";
import { normalizeUrl } from "../../resume/model";

const CONTACTS = [
  { key: "email", icon: "mail", href: (v) => `mailto:${v}` },
  { key: "contact", icon: "phone", href: (v) => `tel:${v.replace(/[^\d+]/g, "")}` },
  { key: "address", icon: "pin" },
  { key: "github", icon: "github", href: normalizeUrl, external: true },
  { key: "linkedin", icon: "linkedin", href: normalizeUrl, external: true },
  { key: "portfolio", icon: "globe", href: normalizeUrl, external: true },
];

const pretty = (v) => v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// `lead` moves one contact (e.g. GitHub for developers) to the front.
function ContactList({ info, lead = null }) {
  const present = CONTACTS.filter((c) => info[c.key]).sort((a, b) => (b.key === lead) - (a.key === lead));
  if (present.length === 0) return null;
  return (
    <ul className="r-contacts">
      {present.map(({ key, icon, href, external }) => (
        <li key={key} className={key === lead ? "is-lead" : undefined}>
          <a href={href ? href(info[key]) : undefined} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
            <Icon name={icon} />
            {external ? pretty(info[key]) : info[key]}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default ContactList;
