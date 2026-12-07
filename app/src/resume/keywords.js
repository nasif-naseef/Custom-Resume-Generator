// Which words of a job ad does a resume have? Deterministic, in the browser,
// no model: it finds the ad's names (tools, products, acronyms) and its
// repeated plain words, and checks each against the resume's text.
// It matches words, not meaning: "led" doesn't match "managed". That's for a
// person (or the tailor skill) to judge; this only shows where to look.

const TOKEN = /[\p{L}\p{N}][\p{L}\p{N}+#.'’-]*[\p{L}\p{N}+#]|[\p{L}\p{N}]/gu;

const STOP = new Set(
  `a about above after again all also an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up us very was we were what when where which while who whom why will with would you your
   able ability about across add apply based become being best build building business candidate candidates career company across day days deliver develop developing drive each effective empower ensure environment equal etc experience experienced familiarity first full great help high highly ideal including include includes industry join joining knowledge large like looking make many may need new offer one open opportunity part people plus position preferred product products provide required requirements responsibilities role roles skills solid strong support take team teams time using various want well within without work working world year years`.split(/\s+/)
);
// All-caps words that are filler or places, not skills.
const NOT_NAMES = new Set(["AND", "OR", "THE", "FOR", "ASAP", "EEO", "FAQ", "USA", "US", "UK", "EU", "CEO", "HR", "PM", "AM", "NOTE", "NEW"]);

const sentenceStart = (text, index) => /(^|[.!?:;•\n]\s*|\s[-–—]\s+|^\s*[-*]\s+)$/.test(text.slice(Math.max(0, index - 6), index));

// Names and repeated words in an ad: [{ term, count, kind: "name" | "word" }],
// most frequent first. Names are capitalised mid-sentence words, acronyms, and
// words with inner capitals, digits or dots (TypeScript, S3, Node.js).
export function adTerms(text, { maxNames = 24, maxWords = 12 } = {}) {
  const found = new Map(); // lowercase -> { term, count, name }
  for (const m of String(text ?? "").matchAll(TOKEN)) {
    const token = m[0].replace(/[’']s$/, "");
    const key = token.toLowerCase();
    if (token.length < 2 || STOP.has(key) || /^\d+$/.test(token)) continue;
    const inner = /\p{Ll}\p{Lu}|\p{L}\d|\d\p{L}|\p{L}[.+#]/u.test(token);
    const acronym = /^\p{Lu}{2,}\d*$/u.test(token) && !NOT_NAMES.has(token);
    const capital = /^\p{Lu}\p{Ll}/u.test(token) && !sentenceStart(text, m.index);
    const entry = found.get(key) ?? { term: token, count: 0, name: false, capital: false, plain: false };
    entry.count += 1;
    // Spelling that is only ever a name's (Kafka, AWS, TypeScript) marks a name.
    entry.name ||= (inner || acronym) && !NOT_NAMES.has(token);
    entry.capital ||= capital;
    entry.plain ||= token === key; // also written in lowercase somewhere: an ordinary word, as in "Data Engineer ... data quality"
    if (/\p{Lu}/u.test(token) && !/\p{Lu}/u.test(entry.term)) entry.term = token; // prefer the capitalised spelling
    found.set(key, entry);
  }
  const all = [...found.values()].map((e) => ({ ...e, name: e.name || (e.capital && !e.plain) }));
  const byCount = (a, b) => b.count - a.count || a.term.localeCompare(b.term);
  const names = all.filter((e) => e.name).sort(byCount).slice(0, maxNames).map((e) => ({ term: e.term, count: e.count, kind: "name" }));
  const words = all
    .filter((e) => !e.name && e.count >= 3 && e.term.length >= 4)
    .sort(byCount)
    .slice(0, maxWords)
    .map((e) => ({ term: e.term.toLowerCase(), count: e.count, kind: "word" }));
  return [...names, ...words];
}

// Every string a resume prints, as one text (not the look, letter or order).
const SKIP = new Set(["theme", "letter", "sections", "mode"]);
export function resumeText(resume) {
  const out = [];
  const walk = (value) => {
    if (typeof value === "string") out.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) if (!SKIP.has(k)) walk(v);
  };
  walk(resume);
  return out.join("\n");
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (text, term) => new RegExp(`(^|[^\\p{L}\\p{N}+#])${escape(term.toLowerCase())}(?![\\p{L}\\p{N}+#])`, "u").test(text);

// Each term with whether the resume has it, and the totals.
export function matchTerms(terms, resume) {
  const text = resumeText(resume).toLowerCase().replace(/[‘’]/g, "'");
  const matched = terms.map((t) => ({ ...t, found: has(text, t.term) }));
  return { terms: matched, found: matched.filter((t) => t.found).length, total: matched.length };
}
