// Compares two versions of a resume's content, deterministically, so an agent
// can prove it didn't lose or invent anything:
//   - importing an old CV (source: the PDF or text; target: the new resume.json)
//   - tailoring (source: the master resume.json; target: the tailored copy)
// It reports source lines the target doesn't cover, and numbers and names the
// target has that the source doesn't. It can't judge meaning: a reworded line
// may show as missing, and a flag is something to check, not proof of a fault.
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { readResumeFile, parseResumeText } from "./resume-file.js";
import { extractText } from "./text.js";
import { expectedContent, flat } from "./ats.js";
import { LANGUAGES, strings, stripInline } from "../dist/model.js";

// The page's own words in every page language (headings, "Present", "Issued
// by"): a printed PDF has them, a resume file doesn't, and they aren't facts.
const PAGE_WORDS = new Set(
  Object.keys(LANGUAGES).flatMap((lang) =>
    Object.values(strings(lang))
      .flatMap((v) => (v && typeof v === "object" ? Object.values(v) : [v]))
      .filter((v) => typeof v === "string")
      .flatMap((v) => flat(v).split(/[^\p{L}\p{N}]+/u))
  )
);

const INFO = ["name", "subtitle", "userdesc", "email", "contact", "address", "github", "linkedin", "portfolio"];
const MIN_WORDS = 3; // shorter lines (headings, dates, page numbers) are too ambiguous to judge
const COVERED = 0.6; // share of a line's words the target must have
// Words too common to show that a line survived. The page's own labels ("Issued by",
// "Umgesetzt mit") are skipped too, through PAGE_WORDS.
const STOP = new Set(
  "a an and are as at be by for from has have in into is it its of on or our that the their this to was were with".split(" ")
);

// A resume's printed content as lines of text, header first, in print order.
export function resumeLines(resume) {
  const out = INFO.map((k) => resume.info[k]).filter((v) => typeof v === "string" && v.trim());
  // Section headings are left out: they're the page's words, not the user's.
  for (const section of expectedContent(resume)) {
    if (section.tags) out.push(...section.tags);
    for (const e of section.entries) out.push(e.title, e.org, e.dates.join(" – "), ...e.bullets);
  }
  return out.flatMap((l) => stripInline(String(l)).split("\n")).map((l) => l.trim()).filter(Boolean);
}

export class CompareError extends Error {}

// Reads a PDF, a text or Markdown file, or a resume file, as lines of text.
export async function readContent(path) {
  const ext = extname(path).toLowerCase();
  if (ext === ".pdf") {
    const { pages, empty, warning } = await extractText(path);
    if (empty) throw new CompareError(warning); // an empty source would "match" anything
    return { kind: "pdf", lines: pages.join("\n").split("\n") };
  }
  if (ext === ".json") {
    const { resume } = await readResumeFile(path);
    return { kind: "resume", lines: resumeLines(resume) };
  }
  if ([".docx", ".doc", ".odt", ".pages", ".rtf"].includes(ext)) {
    throw new CompareError(`Can't read ${ext} files. Save it as PDF or plain text first, or read it and compare against that text.`);
  }
  return { kind: "text", lines: (await readFile(path, "utf8")).split("\n") };
}

// Inline content for the library and MCP: a resume object or plain text.
export function contentOf(value) {
  if (typeof value === "string") return { kind: "text", lines: value.split("\n") };
  const { resume } = parseResumeText(JSON.stringify(value));
  return { kind: "resume", lines: resumeLines(resume) };
}

const words = (text) => flat(text).match(/[\p{L}\p{N}][\p{L}\p{N}+#.'-]*[\p{L}\p{N}+#]|[\p{L}\p{N}]/gu) ?? [];
// "1,200" and "1200" are the same number; "40%" is "40".
const numbers = (text) => (flat(text).match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[,.]+$/, "").replace(/,/g, ""));

// Names and acronyms: capitalised words (Mixpanel, AWS, Kubernetes) and words
// with inner capitals or digits (TypeScript, S3). In a sentence, the first
// word of the sentence doesn't count; short lines (a skill, a job title) count
// whole.
function names(line) {
  const out = [];
  const tokens = line.match(/[\p{L}\p{N}][\p{L}\p{N}+#.'-]*[\p{L}\p{N}+#]|[\p{L}\p{N}]/gu) ?? [];
  const starts = new Set();
  if (tokens.length >= 4) line.replace(/(^|[.!?:;•]\s+|\s[-–—]\s+)([\p{L}\p{N}][\p{L}\p{N}+#.'-]*)/gu, (_, __, w) => starts.add(w));
  for (const t of tokens) {
    const inner = /\p{Ll}\p{Lu}|\p{L}\d|\d\p{L}/u.test(t);
    const capital = /^\p{Lu}/u.test(t) && t.length > 1;
    if (inner || (capital && !starts.has(t))) out.push(t);
  }
  return out;
}

export function compareContent(source, target) {
  const targetText = target.lines.join("\n");
  const targetWords = new Set(words(targetText));
  const sourceText = source.lines.join("\n");
  const sourceWords = new Set(words(sourceText));
  const sourceNumbers = new Set(numbers(sourceText));

  const judged = [];
  const missing = [];
  for (const raw of source.lines) {
    const line = raw.trim();
    const w = words(line).filter((x) => (x.length > 1 || /\d/.test(x)) && !STOP.has(x) && !PAGE_WORDS.has(x));
    if (w.length < MIN_WORDS) continue;
    const found = w.filter((x) => targetWords.has(x)).length / w.length;
    judged.push(line);
    if (found < COVERED) missing.push({ line, found: Math.round(found * 100) / 100 });
  }

  const newNumbers = [...new Set(numbers(targetText))].filter((n) => !sourceNumbers.has(n));
  const newNames = [...new Set(target.lines.flatMap(names))].filter((n) => !sourceWords.has(flat(n)) && !PAGE_WORDS.has(flat(n)));

  return {
    ok: missing.length === 0 && newNumbers.length === 0 && newNames.length === 0,
    source: { kind: source.kind, lines: judged.length },
    target: { kind: target.kind },
    coverage: judged.length ? Math.round(((judged.length - missing.length) / judged.length) * 100) / 100 : 1,
    missing,
    newNumbers,
    newNames,
  };
}

export async function compareFiles(sourcePath, targetPath) {
  return compareContent(await readContent(sourcePath), await readContent(targetPath));
}
