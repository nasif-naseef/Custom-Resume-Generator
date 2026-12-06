import { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import Header from "./Header";
import SectionNav from "./SectionNav";
import InfoEditor from "./editor/InfoEditor";
import EntryListEditor from "./editor/EntryListEditor";
import TagListEditor from "./editor/TagListEditor";
import { ENTRY_EDITORS } from "./editor/sections";
import ResumePreview from "./preview/ResumePreview";
import Paper from "./preview/Paper";
import { useResume } from "../resume/useResume";
import { isResumeEmpty } from "../resume/model";

const TAG_EDITORS = {
  skills: {
    title: "Skills",
    hint: "Tools, languages and strengths. Press Enter after each one.",
    label: "Add a skill",
    placeholder: "e.g. TypeScript",
    empty: "No skills yet. Add a few you'd want to be hired for.",
    variant: "chips",
  },
  achievements: {
    title: "Achievements",
    hint: "Awards, wins and things you're proud of.",
    label: "Add an achievement",
    placeholder: "e.g. Won the 2023 regional hackathon",
    empty: "Nothing here yet.",
    variant: "list",
  },
};

const PAGE_STYLE = `
  @page { size: A4; margin: 0; }
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`;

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
        onRemove={(index) => store.removeEntry(section, index)}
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
  const [view, setView] = useState("edit"); // small screens show one pane at a time
  const previewRef = useRef(null);
  const print = useReactToPrint({ contentRef: previewRef, documentTitle: resume.info.name || "Resume", pageStyle: PAGE_STYLE });
  const empty = isResumeEmpty(resume);

  const clearAll = () => {
    if (window.confirm("Clear everything on your resume? This can't be undone.")) store.reset();
  };

  return (
    <div className="app">
      <Header
        theme={resume.theme}
        onChoosePalette={store.choosePalette}
        onSavePalette={store.savePalette}
        onFontChange={(fontFamily) => store.setTheme({ fontFamily })}
        onClear={clearAll}
        onPrint={print}
        canPrint={!empty}
      />
      <main className="workspace" data-view={view}>
        <div className="editor">
          <SectionNav active={section} onSelect={setSection} />
          <div className="editor-body" id="editor-panel" role="tabpanel" aria-labelledby={`tab-${section}`}>
            <Editor section={section} store={store} />
          </div>
        </div>
        <div className="preview-pane" aria-label="Resume preview">
          <Paper>
            <ResumePreview resume={resume} ref={previewRef} />
            {empty && (
              <div className="sheet-empty">
                <strong>Your resume starts here</strong>
                <span>Fill in your profile and it appears on this page as you type.</span>
              </div>
            )}
          </Paper>
        </div>
        <div className="view-switch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "edit"} onClick={() => setView("edit")}>
            Edit
          </button>
          <button type="button" aria-pressed={view === "preview"} onClick={() => setView("preview")}>
            Preview
          </button>
        </div>
      </main>
    </div>
  );
}

export default Homepage;
