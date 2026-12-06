// A titled block in the resume. Renders nothing when it has no content.
function PreviewSection({ title, color, className, show = true, children }) {
  if (!show) return null;
  return (
    <div className={className}>
      <h2 className="section-heading" style={{ color }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

export default PreviewSection;
