// A titled block in the resume. Renders nothing when it has no content.
function PreviewSection({ title, show = true, children }) {
  if (!show) return null;
  return (
    <section>
      <h2 className="r-heading">{title}</h2>
      {children}
    </section>
  );
}

export default PreviewSection;
