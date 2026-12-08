import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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
import UndoToast from "./UndoToast";
import Tooltips from "./Tooltips";
import ViewSwitch from "./ViewSwitch";
import { EASE_OUT, canAnimate, reducedMotion } from "../motion/motion";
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

const hasText = (obj) => Object.values(obj).some((v) => v.trim() !== "");

function filledSections(resume) {
  const filled = { info: hasText(resume.info) };
  for (const s of ENTRY_SECTIONS) filled[s] = resume[s].some(hasText);
  for (const s of TAG_SECTIONS) filled[s] = resume[s].length > 0;
  return filled;
}

function Editor({ section, store, mode }) {
  const { resume } = store;
  const hint = mode.hints[section];
  if (section === "info") return <InfoEditor info={resume.info} onChange={store.setInfo} />;
  if (ENTRY_EDITORS[section]) {
    return (
      <EntryListEditor
        key={section}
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

  const confirmClear = () => {
    if (window.confirm("Clear everything on your resume? This can't be undone.")) store.reset();
  };

  // Switching audience re-lays-out the whole sheet. A hard cut between two
  // layouts reads as a glitch, and a plain crossfade shows two documents
  // overlapping; a short blur bridges them into one change. Pointer only.
  const modeByKeyboard = useRef(false);
  const changeMode = useCallback(
    (id, keyboard) => {
      modeByKeyboard.current = keyboard;
      store.setMode(id);
    },
    [store]
  );
  const firstMode = useRef(true);
  useLayoutEffect(() => {
    if (firstMode.current) {
      firstMode.current = false;
      return;
    }
    const el = previewRef.current;
    if (modeByKeyboard.current || !canAnimate(el)) return;
    el.animate(
      reducedMotion()
        ? [{ opacity: 0.4 }, { opacity: 1 }]
        : [{ opacity: 0.4, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0px)" }],
      { duration: 280, easing: EASE_OUT }
    );
  }, [mode.id]);

  return (
    <div className="app">
      <a className="skip-link" href="#editor-panel">
        Skip to editor
      </a>
      <Header
        theme={resume.theme}
        saved={store.saved}
        themeActions={themeActions}
        onClear={store.reset}
        onConfirmClear={confirmClear}
        onPrint={print}
        canPrint={!empty}
      />
      <main className="workspace" data-view={view}>
        <div className="editor">
          <ModeSwitch mode={mode.id} onChange={changeMode} />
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
            <span className="preview-meta">
              <span className="preview-mode">{mode.label}</span>
              <span className="preview-sep" aria-hidden="true" />
              <span>{mode.layout === "two-column" ? "Two columns" : "One column"}</span>
              <span className="preview-sep" aria-hidden="true" />
              <span className={pages > 1 ? "page-count is-over" : "page-count"} aria-live="polite">
                {pages === 1 ? "1 page" : `${pages} pages`}
              </span>
            </span>
            <span className="print-hint">For a PDF, choose “Save as PDF” in the print dialog.</span>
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
        <ViewSwitch view={view} onChange={setView} />
      </main>
      <UndoToast removed={store.removed} onUndo={store.undoRemove} onDismiss={store.dismissUndo} />
      <Tooltips />
    </div>
  );
}

export default Homepage;
