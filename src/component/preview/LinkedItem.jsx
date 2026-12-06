import AttachmentIcon from "@mui/icons-material/Attachment";

// One project or certificate entry: name (+ link icon), a labelled detail, description.
function LinkedItem({ name, link, metaLabel, meta, metaClassName, desc, color }) {
  return (
    <div className="div" style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", flexWrap: "wrap", color }}>
        <h2 style={{ fontSize: "1rem" }}>{name}</h2>
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            aria-label={`${name} link`}
            className="attachments"
            style={{ fontSize: "1rem", fontWeight: 400 }}
          >
            <AttachmentIcon style={{ color }} />
          </a>
        )}
      </div>
      {meta && (
        <h5 style={{ fontWeight: 400, display: "flex", alignItems: "center", flexWrap: "wrap" }}>
          {metaLabel}:
          <span className={metaClassName} style={{ fontSize: "1rem", fontWeight: 400, color }}>
            {meta}
          </span>
        </h5>
      )}
      {desc && <p>- {desc}</p>}
    </div>
  );
}

export default LinkedItem;
