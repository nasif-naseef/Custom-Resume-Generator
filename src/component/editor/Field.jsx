import { useId } from "react";

// Ctrl/Cmd + B, I, K wrap the selection in the resume's formatting markers.
const WRAP = { b: ["**", "**"], i: ["*", "*"], k: ["[", "](https://)"] };

function wrapSelection(e, onChange) {
  const keys = WRAP[e.key.toLowerCase()];
  if (!keys || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  e.preventDefault();
  const el = e.currentTarget;
  const { selectionStart: a, selectionEnd: b, value } = el;
  const [open, close] = keys;
  const inner = value.slice(a, b) || (e.key.toLowerCase() === "k" ? "link text" : "");
  onChange(value.slice(0, a) + open + inner + close + value.slice(b));
  // Keep the wrapped text selected, after React writes the new value.
  requestAnimationFrame(() => el.setSelectionRange(a + open.length, a + open.length + inner.length));
}

// A labelled text input or textarea. `aside` sits opposite the label (e.g. a checkbox).
// `options` become suggestions (a datalist): the field still takes any text.
// `formatting={false}` for multiline text that prints as typed (an address).
function Field({ label, value, onChange, multiline, help, type = "text", aside, options, formatting = true, ...rest }) {
  const fmt = multiline && formatting;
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
        onKeyDown={fmt ? (e) => wrapSelection(e, onChange) : undefined}
        aria-describedby={[help && `${id}-help`, fmt && `${id}-fmt`].filter(Boolean).join(" ") || undefined}
        aria-keyshortcuts={fmt ? "Control+B Control+I Control+K" : undefined}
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
      {fmt && (
        <p className="field-help field-format" id={`${id}-fmt`}>
          <code>**bold**</code> <code>*italic*</code> <code>[link](url)</code>
          <span className="visually-hidden">: formatting you can type, or use Control B, I and K.</span>
        </p>
      )}
    </div>
  );
}

export default Field;
