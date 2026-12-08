function SectionHead({ title, hint }) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      {hint && <p className="section-hint">{hint}</p>}
    </div>
  );
}

export default SectionHead;
