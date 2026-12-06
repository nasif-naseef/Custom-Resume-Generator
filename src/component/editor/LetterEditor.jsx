import Field from "./Field";
import SectionHead from "./SectionHead";
import { todayLong } from "../preview/CoverLetter";
import { strings } from "../../resume/i18n";

// The cover letter's own words. Name, contacts and look come from the resume.
function LetterEditor({ letter, onChange, personName, language }) {
  const t = strings(language);
  const field = (key) => ({ value: letter[key], onChange: (v) => onChange(key, v) });
  return (
    <>
      <SectionHead
        title="Cover letter"
        hint="Your name, contacts and colours come from the resume, so the two match when you send them together."
      />
      <div className="stack">
        <div className="cells">
          <Field label="Date" placeholder={todayLong(language)} help="Leave empty to print today's date." {...field("date")} />
        </div>
        <div>
          <h3 className="group-title">To</h3>
          <div className="cells">
            <Field label="Recipient" placeholder="Alex Morgan, Hiring Manager" {...field("recipient")} />
            <Field label="Company" placeholder="Acme Inc." {...field("company")} />
            <Field label="Address" placeholder={"1 Market Street\nSpringfield"} multiline rows={2} formatting={false} {...field("address")} />
          </div>
        </div>
        <div>
          <h3 className="group-title">Letter</h3>
          <div className="cells">
            <Field label="Greeting" placeholder={t.greeting} {...field("greeting")} />
            <Field
              label="Body"
              placeholder={"I'm applying for the Senior Engineer role…\n\nAt Globex I…"}
              multiline
              rows={12}
              wordTarget={[200, 400]}
              help="Leave an empty line between paragraphs. Aim for three or four short ones."
              {...field("body")}
            />
            <Field
              label="Sign-off"
              placeholder={t.closing}
              help={personName ? `Your name, ${personName}, is printed under it.` : "Your name from the profile is printed under it."}
              {...field("closing")}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default LetterEditor;
