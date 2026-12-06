import "../info.css";
import "../Homepage.css";

const MAIN_FIELDS = [
  { key: "name", label: "Name", placeholder: "Your Name" },
  { key: "subtitle", label: "Subtitle", placeholder: "Your Subtitle" },
  { key: "userdesc", label: "Description", placeholder: "Description", multiline: true },
];

const EXTRA_FIELDS = [
  { key: "email", label: "Email", placeholder: "Email Address", type: "email" },
  { key: "contact", label: "Contact", placeholder: "Number", type: "tel" },
  { key: "address", label: "Address", placeholder: "Address" },
  { key: "github", label: "Github", placeholder: "Url here" },
  { key: "linkedin", label: "Linkedin", placeholder: "Url here" },
  { key: "portfolio", label: "Portfolio", placeholder: "Url here" },
];

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function TextField({ field, value, onChange }) {
  const Input = field.multiline ? "textarea" : "input";
  return (
    <label className={field.multiline ? "input-box textarea" : "input-box"}>
      <span className="details">{field.label}</span>
      <Input
        type={field.multiline ? undefined : field.type ?? "text"}
        placeholder={field.placeholder}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
      />
    </label>
  );
}

function InfoEditor({ info, onChange }) {
  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (file) onChange("photourl", await readAsDataURL(file));
  };

  return (
    <div className="form">
      <h1 className="heading">Information</h1>
      <div className="form">
        <label className="input-box">
          <span className="details">Photo</span>
          <input
            type="file"
            accept="image/*"
            onChange={onPhoto}
            title=" "
            style={{ color: "transparent" }}
            className="custom-file-input"
          />
        </label>
        {MAIN_FIELDS.map((f) => (
          <TextField key={f.key} field={f} value={info[f.key]} onChange={onChange} />
        ))}
      </div>
      <h1 className="heading">Extra Information</h1>
      <div className="form">
        {EXTRA_FIELDS.map((f) => (
          <TextField key={f.key} field={f} value={info[f.key]} onChange={onChange} />
        ))}
      </div>
    </div>
  );
}

export default InfoEditor;
