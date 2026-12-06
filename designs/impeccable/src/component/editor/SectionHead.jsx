// `number` is the section's position on the printed page in the current mode.
function SectionHead({ title, hint, number }) {
  return (
    <div className="section-head">
      <h2 className="section-title">
        {number && (
          <span className="section-num" aria-hidden="true">
            {number}
          </span>
        )}
        {title}
      </h2>
      {hint && <p className="section-hint">{hint}</p>}
    </div>
  );
}

export default SectionHead;
