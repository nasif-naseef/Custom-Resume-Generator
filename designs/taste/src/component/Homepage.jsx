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
  if (section === "info") return <InfoEditor info={resume.info} onChange={store.setInfo} />;
  if (ENTRY_EDITORS[section]) {
    return (
      <EntryListEditor
        config={hint ? { ...ENTRY_EDITORS[section], hint } : ENTRY_EDITORS[section]}
        entries={resume[section]}
        onChange={(index, field, value) => store.updateEntry(section, index, field, value)}
        onAdd={() => store.addEntry(section)}
        onRemove={(index) => store.removeEntry(section, index)}
        onMove={(index, step) => store.moveEntry(section, index, step)}
      />
    );
  }
  return (
    <TagListEditor
      {...TAG_EDITORS[section]}
      {...(hint ? { hint } : {})}
      items={resume[section]}
      onAdd={(text) => store.addTag(section, text)}
      onRemove={(index) => store.removeTag(section, index)}
    />
  );
}

// The blank page sketches the chosen layout in soft bars, so a new resume
// already shows what the mode does before anything is typed.
function EmptySheet({ layout }) {
  const bars = (n, prefix) =>
    Array.from({ length: n }, (_, i) => <span key={i} className={`ghost-bar ${prefix}-${i % 3}`} />);
  return (
    <div className="sheet-empty" data-layout={layout}>
      <div className="ghost" aria-hidden="true">
        <div className="ghost-head">
          <span className="ghost-avatar" />
          <span className="ghost-lines">{bars(2, "h")}</span>
        </div>
        <div className="ghost-body">
          <div className="ghost-col">
            <span className="ghost-title" />
            {bars(4, "b")}
            <span className="ghost-title" />
            {bars(3, "b")}
          </div>
          {layout === "two-column" && (
            <div className="ghost-col ghost-side">
              <span className="ghost-title" />
              <span className="ghost-chips">{bars(5, "c")}</span>
            </div>
          )}
        </div>
      </div>
      <div className="sheet-empty-text">
        <strong>Your resume starts here</strong>
        <span>Fill in your profile and it shows up on this page as you type.</span>
      </div>
    </div>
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
      <main className="workspace" data-view={view} data-mode={mode.id}>
        <div className="intro" data-enter>
          <h1 className="intro-title">Resume builder for students, professionals and developers</h1>
        </div>
        <div className="modes">
          <ModeSwitch mode={mode.id} onChange={store.setMode} />
        </div>
        <div className="editor">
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
            <span className={pages > 1 ? "chip page-count is-over" : "chip page-count"} aria-live="polite">
              {pages === 1 ? "1 page" : `${pages} pages`}
            </span>
            <span className="chip layout-chip">
              <Icon name={mode.id} />
              {mode.layoutLabel}
            </span>
            <span className="print-hint">Choose “Save as PDF” in the print window to get a file.</span>
          </div>
          <Paper onPages={setPages}>
            <ResumePreview resume={resume} ref={previewRef} />
            {empty && <EmptySheet layout={mode.layout} />}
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
