import { useId } from "react";

// A labelled text input or textarea. `aside` sits opposite the label (e.g. a checkbox).
// `options` become suggestions (a datalist): the field still takes any text.
function Field({ label, value, onChange, multiline, help, type = "text", aside, options, ...rest }) {
  const id = useId();
  const Input = multiline ? "textarea" : "input";
  const labelEl = (
    <label className="field-label" htmlFor={id}>
      {label}
    </label>
  );
  return (
    <div className="field">
      {aside ? (
        <div className="field-top">
          {labelEl}
          {aside}
        </div>
      ) : (
        labelEl
      )}
      <Input
        id={id}
        className="input"
        type={multiline ? undefined : type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={help ? `${id}-help` : undefined}
        list={options ? `${id}-list` : undefined}
        {...rest}
      />
      {options && (
        <datalist id={`${id}-list`}>
          {options.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
      {help && (
        <p className="field-help" id={`${id}-help`}>
          {help}
        </p>
      )}
    </div>
  );
}

export default Field;
