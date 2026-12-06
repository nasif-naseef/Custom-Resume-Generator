import { normalizeUrl } from "./model";

// A tiny, safe subset of Markdown for resume text: **bold**, *italic* and
// [link text](url). It renders React nodes (never HTML), so nothing typed can
// inject markup, and only http(s), mailto and tel links become links.
// Anything that doesn't match is left exactly as typed.
const TOKEN = /\*\*(?=\S)([^*]*?\S)\*\*|\*(?=\S)([^*]*?\S)\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g;
const SAFE = /^(https?:|mailto:|tel:)/i;

export function safeHref(raw) {
  const url = normalizeUrl(raw);
  return SAFE.test(url) ? url : null;
}

export function renderInline(text) {
  if (!text || !/[*[]/.test(text)) return text;
  const out = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [whole, bold, italic, label, url] = m;
    if (bold !== undefined) out.push(<strong key={key++}>{bold}</strong>);
    else if (italic !== undefined) out.push(<em key={key++}>{italic}</em>);
    else {
      const href = safeHref(url);
      out.push(
        href ? (
          <a key={key++} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        ) : (
          whole
        )
      );
    }
    last = m.index + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// The same text with the markers removed, for places that need plain text.
export function stripInline(text) {
  return text.replace(TOKEN, (whole, bold, italic, label) => bold ?? italic ?? label ?? whole);
}
