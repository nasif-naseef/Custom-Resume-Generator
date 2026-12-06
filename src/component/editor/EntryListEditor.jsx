import "../Homepage.css";

function Field({ field, entry, onChange }) {
  if (field.range) {
    const [fromKey, toKey] = field.range;
    return (
      <div className="input-box">
        <span className="details">From</span>
        <input
          type="text"
          placeholder="From"
          aria-label="From"
          style={{ width: "50%", marginLeft: "1.3rem" }}
          value={entry[fromKey]}
          onChange={(e) => onChange(fromKey, e.target.value)}
        />
        <span className="details" style={{ marginLeft: "1rem", width: "20%" }}>
          To
        </span>
        <input
          type="text"
          placeholder="To"
          aria-label="To"
          style={{ width: "50%", marginLeft: 0 }}
          value={entry[toKey]}
          onChange={(e) => onChange(toKey, e.target.value)}
        />
      </div>
    );
  }

  const Input = field.multiline ? "textarea" : "input";
  return (
    <label className={field.multiline ? "input-box textarea" : "input-box"}>
      <span className="details">{field.label}</span>
      <Input
        type={field.multiline ? undefined : "text"}
        placeholder={field.placeholder}
        value={entry[field.key]}
        onChange={(e) => onChange(field.key, e.target.value)}
      />
    </label>
  );
}

// Generic editor for a list of entries (experience, education, projects, certificates).
function EntryListEditor({ config, entries, onChange, onAdd }) {
  return (
    <div className={config.className}>
      {config.title && <h1 className="heading">{config.title}</h1>}
      {entries.map((entry, index) => (
        <div className="form experience" key={index}>
          <h2>
            {config.itemLabel} #{index + 1}
          </h2>
          {config.fields.map((field) => (
            <Field
              key={field.key ?? field.range.join("-")}
              field={field}
              entry={entry}
              onChange={(key, value) => onChange(index, key, value)}
            />
          ))}
        </div>
      ))}
      <button type="button" className="add-edu-button" onClick={onAdd} style={{ marginTop: "20px" }}>
        {config.addLabel}
      </button>
    </div>
  );
}

export default EntryListEditor;
