import { useId } from "react";

// A labelled text input or textarea.
function Field({ label, value, onChange, multiline, help, type = "text", ...rest }) {
  const id = useId();
  const Input = multiline ? "textarea" : "input";
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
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
