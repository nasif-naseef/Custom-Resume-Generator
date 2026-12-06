import { Icon } from "../icons";

// One resume entry: title (+ optional link), dates, organisation, meta line, description.
function EntryItem({ title, link, from, to, org, metaLabel, meta, desc }) {
  const dates = [from, to].filter(Boolean).join(" – ");
  return (
    <article>
      <div className="r-item-head">
        <h3 className="r-item-title">
          {title}
          {link && (
            <a className="r-link" href={link} target="_blank" rel="noreferrer" aria-label={`${title} link`}>
              <Icon name="link" />
            </a>
          )}
        </h3>
        {dates && <span className="r-dates">{dates}</span>}
      </div>
      {org && <p className="r-org">{org}</p>}
      {meta && (
        <p className="r-meta">
          {metaLabel} <span>{meta}</span>
        </p>
      )}
      {desc && <p className="r-desc">{desc}</p>}
    </article>
  );
}

export default EntryItem;
