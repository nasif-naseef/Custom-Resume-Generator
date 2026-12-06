import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import GitHubIcon from "@mui/icons-material/GitHub";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import LanguageIcon from "@mui/icons-material/Language";

const CONTACTS = [
  { key: "email", Icon: EmailIcon, href: (v) => `mailto:${v}` },
  { key: "contact", Icon: PhoneIcon, href: (v) => `tel:${v.replace(/[^\d+]/g, "")}` },
  { key: "address", Icon: LocationOnIcon },
  { key: "github", Icon: GitHubIcon, href: (v) => v, external: true },
  { key: "linkedin", Icon: LinkedInIcon, href: (v) => v, external: true },
  { key: "portfolio", Icon: LanguageIcon, href: (v) => v, external: true },
];

function ContactList({ info, color }) {
  const present = CONTACTS.filter((c) => info[c.key]);
  if (present.length === 0) return null;
  return (
    <div className="extrainfo">
      {present.map(({ key, Icon, href, external }) => (
        <a
          key={key}
          href={href ? href(info[key]) : undefined}
          {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          <Icon style={{ color }} /> {info[key]}
        </a>
      ))}
    </div>
  );
}

export default ContactList;
