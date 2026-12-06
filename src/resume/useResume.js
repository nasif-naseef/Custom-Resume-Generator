import { useCallback, useEffect, useMemo, useState } from "react";
import { DEFAULT_PALETTE, blankEntry, clearResume, emptyResume, loadResume, saveResume, sectionOrder } from "./model";
import { getMode } from "./modes";

const isBlank = (entry) => Object.values(entry).every((v) => !v.trim());

// Holds the whole resume in one piece of state and saves it on every change.
export function useResume() {
  // Lazy initialiser: read storage once, synchronously, before the first render.
  const [resume, setResume] = useState(() => loadResume());
  const [saved, setSaved] = useState(true);
  // The last removed entry (or, after Clear all, the whole resume), kept so
  // the removal can be undone.
  const [removed, setRemoved] = useState(null);

  useEffect(() => {
    setSaved(saveResume(resume));
  }, [resume]);

  const setInfo = useCallback(
    (field, value) => setResume((r) => ({ ...r, info: { ...r.info, [field]: value } })),
    []
  );

  const updateEntry = useCallback(
    (section, index, field, value) =>
      setResume((r) => ({
        ...r,
        [section]: r[section].map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)),
      })),
    []
  );

  const addEntry = useCallback(
    (section) => setResume((r) => ({ ...r, [section]: [...r[section], blankEntry(section)] })),
    []
  );

  const removeEntry = useCallback(
    (section, index) =>
      setResume((r) => {
        const entry = r[section][index];
        setRemoved(isBlank(entry) ? null : { section, index, entry });
        const rest = r[section].filter((_, i) => i !== index);
        return { ...r, [section]: rest.length ? rest : [blankEntry(section)] };
      }),
    []
  );

  // Reads `removed` from render rather than nesting updaters, which
  // StrictMode would run twice and insert the entry twice.
  const undoRemove = useCallback(() => {
    if (!removed) return;
    const { section, index, entry } = removed;
    setRemoved(null);
    // Clear all keeps the mode the user is in now; everything else comes back.
    if (section === "all") return setResume((r) => ({ ...removed.resume, mode: r.mode }));
    setResume((r) => {
      // Removing the only entry left a blank one in its place; replace it.
      const list = r[section].length === 1 && isBlank(r[section][0]) ? [] : [...r[section]];
      list.splice(Math.min(index, list.length), 0, entry);
      return { ...r, [section]: list };
    });
  }, [removed]);

  const dismissUndo = useCallback(() => setRemoved(null), []);

  const moveEntry = useCallback(
    (section, index, step) =>
      setResume((r) => {
        const to = index + step;
        if (to < 0 || to >= r[section].length) return r;
        const list = [...r[section]];
        [list[index], list[to]] = [list[to], list[index]];
        return { ...r, [section]: list };
      }),
    []
  );

  const addTag = useCallback((section, text) => {
    const tag = text.trim();
    if (!tag) return;
    setResume((r) => ({ ...r, [section]: [...r[section], tag] }));
  }, []);

  const removeTag = useCallback(
    (section, index) => setResume((r) => ({ ...r, [section]: r[section].filter((_, i) => i !== index) })),
    []
  );

  const setTheme = useCallback(
    (patch) => setResume((r) => ({ ...r, theme: { ...r.theme, ...patch } })),
    []
  );

  const choosePalette = useCallback(
    (index) =>
      setResume((r) => {
        const [primary, secondary] = r.theme.palette[index];
        return { ...r, theme: { ...r.theme, primary, secondary, activeIndex: index } };
      }),
    []
  );

  // Saving a custom palette also applies it. Saving one that exists just selects it.
  const savePalette = useCallback(
    (pair) =>
      setResume((r) => {
        const key = pair.join().toLowerCase();
        const existing = r.theme.palette.findIndex((p) => p.join().toLowerCase() === key);
        const palette = existing === -1 ? [...r.theme.palette, pair] : r.theme.palette;
        const activeIndex = existing === -1 ? palette.length - 1 : existing;
        return { ...r, theme: { ...r.theme, palette, primary: pair[0], secondary: pair[1], activeIndex } };
      }),
    []
  );

  // Only palettes the user added can be removed.
  const removePalette = useCallback(
    (index) =>
      setResume((r) => {
        if (index < DEFAULT_PALETTE.length) return r;
        const palette = r.theme.palette.filter((_, i) => i !== index);
        const { activeIndex } = r.theme;
        const next = activeIndex === index ? -1 : activeIndex > index ? activeIndex - 1 : activeIndex;
        return { ...r, theme: { ...r.theme, palette, activeIndex: next } };
      }),
    []
  );

  // A new audience brings its own section order; hidden sections stay hidden.
  const setMode = useCallback(
    (mode) => setResume((r) => ({ ...r, mode, sections: { ...r.sections, order: null } })),
    []
  );

  // Moves a section one place up or down the printed page. The first move
  // copies the mode's order, so the resume then keeps its own.
  const moveSection = useCallback(
    (id, step) =>
      setResume((r) => {
        const order = sectionOrder(r, getMode(r.mode));
        const from = order.indexOf(id);
        const to = from + step;
        if (from === -1 || to < 0 || to >= order.length) return r;
        [order[from], order[to]] = [order[to], order[from]];
        return { ...r, sections: { ...r.sections, order } };
      }),
    []
  );

  const toggleSection = useCallback(
    (id) =>
      setResume((r) => {
        const { hidden } = r.sections;
        const next = hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id];
        return { ...r, sections: { ...r.sections, hidden: next } };
      }),
    []
  );

  const resetSections = useCallback(
    () => setResume((r) => ({ ...r, sections: { order: null, hidden: [] } })),
    []
  );

  // Clearing content keeps the chosen audience mode. The cleared resume is
  // held for the undo toast: the one destructive action is never final at once.
  const reset = useCallback(() => {
    clearResume();
    setResume((r) => {
      setRemoved({ section: "all", resume: r });
      return { ...emptyResume(), mode: r.mode };
    });
  }, []);

  return useMemo(
    () => ({
      resume, saved, removed,
      setInfo, updateEntry, addEntry, removeEntry, undoRemove, dismissUndo, moveEntry,
      addTag, removeTag, setTheme, choosePalette, savePalette, removePalette, setMode, reset,
      moveSection, toggleSection, resetSections,
    }),
    [resume, saved, removed, setInfo, updateEntry, addEntry, removeEntry, undoRemove, dismissUndo, moveEntry,
      addTag, removeTag, setTheme, choosePalette, savePalette, removePalette, setMode, reset,
      moveSection, toggleSection, resetSections]
  );
}
