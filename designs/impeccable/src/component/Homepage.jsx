import { useEffect, useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import Header from "./Header";
import SectionNav from "./SectionNav";
import ModeSwitch from "./ModeSwitch";
import InfoEditor from "./editor/InfoEditor";
import EntryListEditor from "./editor/EntryListEditor";
import TagListEditor from "./editor/TagListEditor";
import { ENTRY_EDITORS } from "./editor/sections";
import ResumePreview from "./preview/ResumePreview";
import Paper from "./preview/Paper";
import { useResume } from "../resume/useResume";
import { ENTRY_SECTIONS, TAG_SECTIONS, isResumeEmpty } from "../resume/model";
import { Icon } from "./icons";
import { getMode } from "../resume/modes";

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

// 12mm top and bottom so every page, not just the first, gets a margin.
// Paper.jsx uses the same numbers to draw the page breaks.
const PAGE_STYLE = `
  @page { size: A4; margin: 12mm 0; }
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`;

const UNDO_MS = 6000;

const hasText = (obj) => Object.values(obj).some((v) => v.trim() !== "");

function filledSections(resume) {
  const filled = { info: hasText(resume.info) };
  for (const s of ENTRY_SECTIONS) filled[s] = resume[s].some(hasText);
  for (const s of TAG_SECTIONS) filled[s] = resume[s].length > 0;
  return filled;
}

function UndoToast({ removed, onUndo, onDismiss }) {
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(onDismiss, UNDO_MS);
    return () => clearTimeout(t);
  }, [removed, onDismiss]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {removed && (
        <div className="toast" key={`${removed.section}-${removed.index}`}>
          <span>{ENTRY_EDITORS[removed.section].noun[0].toUpperCase() + ENTRY_EDITORS[removed.section].noun.slice(1)} removed</span>
          <button type="button" className="toast-action" onClick={onUndo}>
            Undo
          </button>
        </div>
      )}
    </div>
  );
}

function Editor({ section, store, mode }) {
  const { resume } = store;
  const hint = mode.hints[section];
  // Position on the printed page: Profile is the header, then the mode's order.
  const number = String(["info", ...mode.order].indexOf(section) + 1).padStart(2, "0");
  if (section === "info") return <InfoEditor info={resume.info} onChange={store.setInfo} number={number} />;
  if (ENTRY_EDITORS[section]) {
    return (
      <EntryListEditor
        config={hint ? { ...ENTRY_EDITORS[section], hint } : ENTRY_EDITORS[section]}
        entries={resume[section]}
        onChange={(index, field, value) => store.updateEntry(section, index, field, value)}
        onAdd={() => store.addEntry(section)}
        onRemove={(index) => store.removeEntry(section, index)}
        onMove={(index, step) => store.moveEntry(section, index, step)}
        number={number}
      />
    );
  }
  return (
    <TagListEditor
      {...TAG_EDITORS[section]}
      {...(hint ? { hint } : {})}
      items={resume[section]}
      number={number}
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
  const mode = getMode(resume.mode);
  const filled = useMemo(() => filledSections(resume), [resume]);
  const [pages, setPages] = useState(1);

  // Ctrl/Cmd+P would print the whole editor; print just the resume instead.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        if (!empty) print();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [empty, print]);

  const themeActions = useMemo(
    () => ({
      onChoosePalette: store.choosePalette,
      onSavePalette: store.savePalette,
      onRemovePalette: store.removePalette,
      onThemeChange: store.setTheme,
    }),
    [store.choosePalette, store.savePalette, store.removePalette, store.setTheme]
  );

  const clearAll = () => {
    if (window.confirm("Clear everything on your resume? This can't be undone.")) store.reset();
  };

  return (
    <div className="app">
      <a className="skip-link" href="#editor-panel">
        Skip to editor
      </a>
      <Header
        theme={resume.theme}
        saved={store.saved}
        themeActions={themeActions}
        onClear={clearAll}
        onPrint={print}
        canPrint={!empty}
      />
      <main className="workspace" data-view={view}>
        <h1 className="visually-hidden">Resume editor</h1>
        <div className="editor">
          <ModeSwitch mode={mode.id} onChange={store.setMode} />
          <SectionNav active={section} onSelect={setSection} filled={filled} order={mode.order} />
          <div
            className="editor-body"
            id="editor-panel"
            role="tabpanel"
            tabIndex={-1}
            aria-labelledby={`tab-${section}`}
          >
            <Editor section={section} store={store} mode={mode} />
          </div>
        </div>
        <section className="preview-pane" aria-label="Resume preview">
          <div className="preview-bar">
            <dl className="preview-facts">
              <div>
                <dt>Sheet</dt>
                <dd>A4, 210 × 297 mm</dd>
              </div>
              <div>
                <dt>Layout</dt>
                <dd>{mode.layout === "two-column" ? "Two columns" : "One column"}</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd className={pages > 1 ? "page-count is-over" : "page-count"} aria-live="polite">
                  {pages === 1 ? "1 page" : `${pages} pages`}
                </dd>
              </div>
            </dl>
            <span className="print-hint">
              <Icon name="printer" />
              For a PDF, choose “Save as PDF” when printing.
            </span>
          </div>
          <Paper onPages={setPages}>
            <ResumePreview resume={resume} ref={previewRef} />
            {empty && (
              <div className="sheet-empty">
                <strong>Your resume starts here</strong>
                <span>Fill in your profile and it appears on this page as you type.</span>
              </div>
            )}
          </Paper>
        </section>
        <div className="view-switch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "edit"} onClick={() => setView("edit")}>
            Edit
          </button>
          <button type="button" aria-pressed={view === "preview"} onClick={() => setView("preview")}>
            Preview
          </button>
        </div>
      </main>
      <UndoToast removed={store.removed} onUndo={store.undoRemove} onDismiss={store.dismissUndo} />
    </div>
  );
}

export default Homepage;
