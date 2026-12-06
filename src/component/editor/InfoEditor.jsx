import { useRef } from "react";
import Field from "./Field";
import SectionHead from "./SectionHead";
import { Icon } from "../icons";

const BASICS = [
  { key: "name", label: "Name", placeholder: "Jane Doe", autoComplete: "name" },
  { key: "subtitle", label: "Headline", placeholder: "Software Engineer", autoComplete: "organization-title" },
  { key: "userdesc", label: "Summary", placeholder: "Two or three sentences about you and what you're looking for.", multiline: true },
];

const CONTACT = [
  { key: "email", label: "Email", placeholder: "jane@example.com", type: "email", autoComplete: "email" },
  { key: "contact", label: "Phone", placeholder: "+1 555 0100", type: "tel", autoComplete: "tel" },
  { key: "address", label: "Location", placeholder: "City, Country", autoComplete: "address-level2" },
  { key: "github", label: "GitHub", placeholder: "https://github.com/you", type: "url" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/you", type: "url" },
  { key: "portfolio", label: "Website", placeholder: "https://you.dev", type: "url" },
];

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function InfoEditor({ info, onChange }) {
  const fileRef = useRef(null);
  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (file) onChange("photourl", await readAsDataURL(file));
    e.target.value = "";
  };
  const fields = (list) =>
    list.map(({ key, ...f }) => <Field key={key} {...f} value={info[key]} onChange={(v) => onChange(key, v)} />);

  return (
    <>
      <SectionHead title="Profile" hint="The basics at the top of your resume." />

      <div className="photo-field">
        <div className="avatar">{info.photourl ? <img src={info.photourl} alt="" /> : <Icon name="user" />}</div>
        <div className="photo-actions">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="visually-hidden"
            aria-label="Photo"
            tabIndex={-1}
            onChange={onPhoto}
          />
          <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
            {info.photourl ? "Change photo" : "Upload photo"}
          </button>
          {info.photourl && (
            <button type="button" className="btn btn-ghost" onClick={() => onChange("photourl", "")}>
              Remove
            </button>
          )}
        </div>
      </div>

      <h3 className="group-title">About you</h3>
      <div className="stack">{fields(BASICS)}</div>

      <h3 className="group-title">Contact & links</h3>
      <div className="stack">{fields(CONTACT)}</div>
    </>
  );
}

export default InfoEditor;
