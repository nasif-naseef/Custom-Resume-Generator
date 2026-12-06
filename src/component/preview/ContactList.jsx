import { Icon } from "../icons";

const CONTACTS = [
  { key: "email", icon: "mail", href: (v) => `mailto:${v}` },
  { key: "contact", icon: "phone", href: (v) => `tel:${v.replace(/[^\d+]/g, "")}` },
  { key: "address", icon: "pin" },
  { key: "github", icon: "github", href: (v) => v, external: true },
  { key: "linkedin", icon: "linkedin", href: (v) => v, external: true },
  { key: "portfolio", icon: "globe", href: (v) => v, external: true },
];

const pretty = (v) => v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function ContactList({ info }) {
  const present = CONTACTS.filter((c) => info[c.key]);
  if (present.length === 0) return null;
  return (
    <ul className="r-contacts">
      {present.map(({ key, icon, href, external }) => (
        <li key={key}>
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
