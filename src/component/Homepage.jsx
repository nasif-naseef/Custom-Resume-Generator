import { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import "./Homepage.css";
import Header from "./Header";
import SectionNav from "./SectionNav";
import ThemePicker from "./ThemePicker";
import InfoEditor from "./editor/InfoEditor";
import EntryListEditor from "./editor/EntryListEditor";
import TagListEditor from "./editor/TagListEditor";
import { ENTRY_EDITORS } from "./editor/sections";
import ResumePreview from "./preview/ResumePreview";
import { useResume } from "../resume/useResume";
import { isResumeEmpty } from "../resume/model";

const TAG_EDITORS = {
  skills: { title: "Skills", placeholder: "Type Your Skills Here", variant: "chips" },
  achievements: { title: "Achievements", placeholder: "Type Your Achievements Here", variant: "list" },
};

function Editor({ section, store }) {
  const { resume } = store;
  if (section === "info") return <InfoEditor info={resume.info} onChange={store.setInfo} />;
  if (ENTRY_EDITORS[section]) {
    return (
      <EntryListEditor
        config={ENTRY_EDITORS[section]}
        entries={resume[section]}
        onChange={(index, field, value) => store.updateEntry(section, index, field, value)}
        onAdd={() => store.addEntry(section)}
      />
    );
  }
  return (
    <TagListEditor
      {...TAG_EDITORS[section]}
      items={resume[section]}
      onAdd={(text) => store.addTag(section, text)}
      onRemove={(index) => store.removeTag(section, index)}
    />
  );
}

function Homepage() {
  const store = useResume();
  const { resume } = store;
  const [section, setSection] = useState("info");
  const previewRef = useRef(null);
  const print = useReactToPrint({ contentRef: previewRef });

  const handlePrint = () => {
    if (isResumeEmpty(resume)) {
      alert("Can't Print Empty Document");
      return;
    }
    print();
  };

  return (
    <div id="main">
      <Header />
      <main className="maincomponent">
        <div className="left">
          <SectionNav active={section} onSelect={setSection} />
          <Editor section={section} store={store} />
          <div className="scroller"></div>
        </div>
        <div className="right">
          <div className="up">
            <div className="buttons">
              <button className="print-button" onClick={handlePrint}>
                Print this out!
              </button>
              <button className="print-button" onClick={store.reset}>
                Clear All
              </button>
            </div>
            <ThemePicker
              theme={resume.theme}
              onChoosePalette={store.choosePalette}
              onSavePalette={store.savePalette}
              onFontChange={(fontFamily) => store.setTheme({ fontFamily })}
            />
          </div>
          <div className="resume-preview">
            <ResumePreview resume={resume} ref={previewRef} />
          </div>
        </div>
      </main>
      <footer className="footer">
        <p>Custom Resume Generator © 2021.</p>
      </footer>
    </div>
  );
}

export default Homepage;
