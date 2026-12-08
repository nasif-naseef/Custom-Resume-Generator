// The resume data model: shape, defaults, persistence and legacy migration.
// Everything here is pure (apart from the storage argument) so it is easy to test.

import { DEFAULT_MODE, MODES } from "./modes";

export const STORAGE_KEY = "resume:v2";

const ENTRY_FIELDS = {
  experience: ["postname", "company", "from", "to", "expdesc"],
  education: ["school", "course", "from", "to", "ach"],
  projects: ["name", "link", "tech", "desc"],
  certificates: ["name", "link", "certified", "desc"],
};

// Every entry section starts with one empty entry; users add more as needed.
const DEFAULT_SLOTS = { experience: 1, education: 1, projects: 1, certificates: 1 };

export const ENTRY_SECTIONS = Object.keys(ENTRY_FIELDS);
export const TAG_SECTIONS = ["skills", "achievements"];

const INFO_FIELDS = [
  "photourl", "name", "subtitle", "userdesc",
  "email", "contact", "address", "github", "linkedin", "portfolio",
];

// [primary, accent]. Every accent stays readable (>= 3:1) against the white page,
// because it colours the link icons and heading rules.
// Restrained pairs: a near-black primary for the name and headings, and a quiet
// accent for rules and markers. Every pair prints well in greyscale.
export const DEFAULT_PALETTE = [
  ["#161616", "#8a8a85"],
  ["#1b2433", "#5f7189"],
  ["#2b1d1b", "#94503f"],
  ["#1d2a23", "#5b7a64"],
  ["#12283a", "#3b6a8a"],
  ["#2a241e", "#9a7448"],
  ["#261d2b", "#76587f"],
  ["#202528", "#64727c"],
  ["#000000", "#000000"],
];

export const PALETTE_NAMES = [
  "Graphite", "Midnight", "Oxblood", "Fern", "Harbour",
  "Umber", "Mulberry", "Pewter", "Pure black",
];

export const DEFAULT_FONT = "Geist Variable";

// Make "github.com/you" a real link instead of one relative to this app.
export function normalizeUrl(value) {
  const v = value.trim();
  if (!v || /^[a-z][a-z\d+.-]*:/i.test(v)) return v;
  return `https://${v.replace(/^\/+/, "")}`;
}

const fromKeys = (keys) => Object.fromEntries(keys.map((k) => [k, ""]));

export const blankEntry = (section) => fromKeys(ENTRY_FIELDS[section]);

const defaultTheme = () => ({
  primary: DEFAULT_PALETTE[0][0],
  secondary: DEFAULT_PALETTE[0][1],
  fontFamily: DEFAULT_FONT,
  activeIndex: 0,
  palette: DEFAULT_PALETTE.map((pair) => [...pair]),
});

export function emptyResume() {
  const resume = {
    mode: DEFAULT_MODE,
    info: fromKeys(INFO_FIELDS),
    skills: [],
    achievements: [],
    theme: defaultTheme(),
  };
  for (const section of ENTRY_SECTIONS) {
    resume[section] = Array.from({ length: DEFAULT_SLOTS[section] }, () => blankEntry(section));
  }
  return resume;
}

const hasText = (obj) => Object.values(obj).some((v) => typeof v === "string" && v.trim() !== "");

export function isResumeEmpty(resume) {
  if (hasText(resume.info)) return false;
  if (TAG_SECTIONS.some((s) => resume[s].length > 0)) return false;
  return !ENTRY_SECTIONS.some((s) => resume[s].some(hasText));
}

// ---- normalisation: make any stored blob safe to render ----

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const str = (v) => (typeof v === "string" ? v : "");

function normalizeEntries(section, raw, { dropBlank = false } = {}) {
  const list = Array.isArray(raw) ? raw : [];
  let entries = list.map((item) => {
    const base = blankEntry(section);
    if (isObject(item)) for (const k of Object.keys(base)) base[k] = str(item[k]);
    return base;
  });
  // The old format always stored a fixed number of slots, mostly empty.
  if (dropBlank) entries = entries.filter(hasText);
  while (entries.length < DEFAULT_SLOTS[section]) entries.push(blankEntry(section));
  return entries;
}

function normalizeTheme(raw) {
  const theme = defaultTheme();
  if (!isObject(raw)) return theme;
  for (const k of ["primary", "secondary", "fontFamily"]) if (str(raw[k])) theme[k] = raw[k];
  if (Number.isInteger(raw.activeIndex)) theme.activeIndex = raw.activeIndex;
  if (Array.isArray(raw.palette) && raw.palette.length) {
    const valid = raw.palette.filter((p) => Array.isArray(p) && p.length === 2).map((p) => p.map(String));
    if (valid.length) theme.palette = valid;
  }
  return theme;
}

function normalize(raw, { dropBlank = false } = {}) {
  const resume = emptyResume();
  if (!isObject(raw)) return resume;
  if (typeof raw.mode === "string" && raw.mode in MODES) resume.mode = raw.mode;
  if (isObject(raw.info)) for (const k of INFO_FIELDS) resume.info[k] = str(raw.info[k]);
  for (const s of TAG_SECTIONS) {
    resume[s] = Array.isArray(raw[s]) ? raw[s].filter((t) => typeof t === "string" && t) : [];
  }
  for (const s of ENTRY_SECTIONS) {
    if (s in raw) resume[s] = normalizeEntries(s, raw[s], { dropBlank });
  }
  resume.theme = normalizeTheme(raw.theme);
  return resume;
}

// ---- legacy format (one localStorage key per field, before v2) ----

const LEGACY_KEYS = [
  ...INFO_FIELDS, "skills", "list", "edu", "exp", "project", "certificate",
  "themes", "theme_primary", "theme_secondary", "activeColor",
];

function parseJSON(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export function migrateLegacyStorage(storage) {
  if (!LEGACY_KEYS.some((k) => storage.getItem(k) !== null)) return null;
  const get = (k) => storage.getItem(k);
  const json = (k) => (get(k) === null ? undefined : parseJSON(get(k)));
  const edu = json("edu");

  return normalize(
    {
      info: Object.fromEntries(INFO_FIELDS.map((k) => [k, get(k)])),
      skills: json("skills"),
      achievements: json("list"),
      experience: json("exp"),
      education: isObject(edu) ? Object.values(edu) : undefined,
      projects: json("project"),
      certificates: json("certificate"),
      theme: {
        primary: get("theme_primary"),
        secondary: get("theme_secondary"),
        activeIndex: Number.parseInt(get("activeColor"), 10),
        palette: json("themes"),
      },
    },
    { dropBlank: true }
  );
}

// ---- persistence ----

export function loadResume(storage = window.localStorage) {
  const stored = storage.getItem(STORAGE_KEY);
  if (stored !== null) {
    const parsed = parseJSON(stored);
    if (parsed !== undefined) return normalize(parsed);
  }
  return migrateLegacyStorage(storage) ?? emptyResume();
}

// Returns false instead of throwing when storage is full or unavailable,
// so a failed save never takes the editor down with it.
export function saveResume(resume, storage = window.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(resume));
    return true;
  } catch {
    return false;
  }
}

export function clearResume(storage = window.localStorage) {
  storage.removeItem(STORAGE_KEY);
  for (const k of LEGACY_KEYS) storage.removeItem(k);
}
