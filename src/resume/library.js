// Several resumes in one browser. A small index lists them; each resume is
// stored under its own key, so one large photo can't stop the others saving.
// The first resume keeps the original "resume:v2" key: data saved before
// there were several resumes simply becomes resume number one.

import { STORAGE_KEY, loadResume, saveResume, clearResume, emptyResume } from "./model";
import { getMode } from "./modes";

export const INDEX_KEY = "resumes:index";
export const MAIN_ID = "main";

export const keyFor = (id) => (id === MAIN_ID ? STORAGE_KEY : `${STORAGE_KEY}:${id}`);

const newId = () => Math.random().toString(36).slice(2, 10);
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

export function loadIndex(storage = window.localStorage) {
  let raw;
  try {
    raw = JSON.parse(storage.getItem(INDEX_KEY));
  } catch {
    raw = null;
  }
  const seen = new Set();
  const items = (isObject(raw) && Array.isArray(raw.items) ? raw.items : [])
    .filter((i) => isObject(i) && typeof i.id === "string" && /^[\w-]+$/.test(i.id) && !seen.has(i.id) && seen.add(i.id))
    .map((i) => ({ id: i.id, name: typeof i.name === "string" ? i.name : "" }));
  if (!items.length) items.push({ id: MAIN_ID, name: "" });
  const active = items.some((i) => i.id === raw?.active) ? raw.active : items[0].id;
  return { active, items };
}

export function saveIndex(index, storage = window.localStorage) {
  try {
    storage.setItem(INDEX_KEY, JSON.stringify(index));
    return true;
  } catch {
    return false;
  }
}

// What the switcher shows for a resume: its own name, else the person's name.
export function describe(item, storage = window.localStorage) {
  const resume = loadResume(storage, keyFor(item.id));
  const fallback = resume.info.name.trim() || "Untitled resume";
  return { ...item, title: item.name.trim() || fallback, mode: getMode(resume.mode).label, person: resume.info.name.trim() };
}

// The operations return the next index; they also write the resume data.
export function createResume(index, { from, name = "" } = {}, storage = window.localStorage) {
  const id = newId();
  const resume = from ? loadResume(storage, keyFor(from)) : emptyResume();
  if (!saveResume(resume, storage, keyFor(id))) return index;
  return { active: id, items: [...index.items, { id, name }] };
}

export function renameResume(index, id, name) {
  return { ...index, items: index.items.map((i) => (i.id === id ? { ...i, name } : i)) };
}

export function deleteResume(index, id, storage = window.localStorage) {
  clearResume(storage, keyFor(id));
  const items = index.items.filter((i) => i.id !== id);
  if (!items.length) return { active: MAIN_ID, items: [{ id: MAIN_ID, name: "" }] };
  const at = index.items.findIndex((i) => i.id === id);
  const active = index.active === id ? items[Math.min(at, items.length - 1)].id : index.active;
  return { active, items };
}
