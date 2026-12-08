import Field from "./Field";
import SectionHead from "./SectionHead";
import { Icon } from "../icons";

function renderField(field, entry, onChange) {
  if (field.row) {
    return (
      <div className="row-2" key={field.row.map((f) => f.key).join("-")}>
        {field.row.map((f) => renderField(f, entry, onChange))}
      </div>
    );
  }
  const { key, ...props } = field;
  return <Field key={key} {...props} value={entry[key]} onChange={(v) => onChange(key, v)} />;
}

// Generic editor for a list of entries (experience, education, projects, certificates).
function EntryListEditor({ config, entries, onChange, onAdd, onRemove, onMove, number }) {
  return (
    <>
      <SectionHead title={config.title} hint={config.hint} number={number} />
      <div className="stack">
        {entries.map((entry, index) => {
          const title = entry[config.titleKey];
          return (
            <section className="entry" key={index} aria-label={`${config.noun} ${index + 1}`}>
              <div className="entry-head">
                <span className="entry-index">{index + 1}</span>
                <span className={title ? "entry-title" : "entry-title is-empty"}>
                  {title || `New ${config.noun}`}
                </span>
                {entries.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Move ${config.noun} ${index + 1} up`}
                      title="Move up"
                      disabled={index === 0}
                      onClick={() => onMove(index, -1)}
                    >
                      <Icon name="up" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Move ${config.noun} ${index + 1} down`}
                      title="Move down"
                      disabled={index === entries.length - 1}
                      onClick={() => onMove(index, 1)}
                    >
                      <Icon name="down" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  aria-label={`Remove ${config.noun} ${index + 1}`}
                  title="Remove"
                  onClick={() => onRemove(index)}
                >
                  <Icon name="trash" />
                </button>
              </div>
              <div className="cells">
                {config.fields.map((field) => renderField(field, entry, (key, value) => onChange(index, key, value)))}
              </div>
            </section>
          );
        })}
        <button type="button" className="btn btn-add" onClick={onAdd}>
          <Icon name="plus" />
          Add {config.noun}
        </button>
      </div>
    </>
  );
}

export default EntryListEditor;
