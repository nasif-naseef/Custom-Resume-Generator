import { useCallback, useEffect, useMemo, useState } from "react";
import { blankEntry, clearResume, emptyResume, loadResume, saveResume } from "./model";

// Holds the whole resume in one piece of state and saves it on every change.
export function useResume() {
  // Lazy initialiser: read storage once, synchronously, before the first render.
  const [resume, setResume] = useState(() => loadResume());

  useEffect(() => {
    saveResume(resume);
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
        const rest = r[section].filter((_, i) => i !== index);
        return { ...r, [section]: rest.length ? rest : [blankEntry(section)] };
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

  // Saving a custom palette also applies it.
  const savePalette = useCallback(
    (pair) =>
      setResume((r) => {
        const palette = [...r.theme.palette, pair];
        return {
          ...r,
          theme: { ...r.theme, palette, primary: pair[0], secondary: pair[1], activeIndex: palette.length - 1 },
        };
      }),
    []
  );

  const reset = useCallback(() => {
    clearResume();
    setResume(emptyResume());
  }, []);

  return useMemo(
    () => ({ resume, setInfo, updateEntry, addEntry, removeEntry, addTag, removeTag, setTheme, choosePalette, savePalette, reset }),
    [resume, setInfo, updateEntry, addEntry, removeEntry, addTag, removeTag, setTheme, choosePalette, savePalette, reset]
  );
}
