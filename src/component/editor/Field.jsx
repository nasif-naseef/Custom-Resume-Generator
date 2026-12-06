import { useId } from "react";

// A labelled text input or textarea. `aside` sits opposite the label (e.g. a checkbox).
function Field({ label, value, onChange, multiline, help, type = "text", aside, ...rest }) {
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
        {...rest}
      />
      {help && (
        <p className="field-help" id={`${id}-help`}>
          {help}
        </p>
      )}
    </div>
  );
}

export default Field;
