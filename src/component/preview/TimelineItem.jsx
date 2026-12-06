const dateStyle = { fontSize: "13px", color: "gray", fontWeight: 600, marginLeft: "1rem", fontStyle: "italic" };

// One experience or education entry: title, organisation, dates, details.
function TimelineItem({ title, subtitle, from, to, detailLabel, detail, color }) {
  return (
    <div className="div">
      <h2 style={{ fontSize: "1rem", color }}>{title}</h2>
      {subtitle && <h2 style={{ fontSize: "1rem", fontWeight: 400 }}>{subtitle}</h2>}
      {(from || to) && (
        <p className="fromto" style={dateStyle}>
          {from} - {to}
        </p>
      )}
      {detail && (
        <>
          <h5 style={{ fontWeight: 400 }}>{detailLabel}:</h5>
          <p>- {detail}</p>
        </>
      )}
    </div>
  );
}

export default TimelineItem;
