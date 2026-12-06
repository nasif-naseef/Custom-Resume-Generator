# Brainstorm: the resume builder as a Claude plugin

Written 2026-12-07. The user asked: turn this into a proper Claude plugin (skills, commands, tools), in the spirit of Impeccable and Superpowers, so anyone can use it. Then name the project after that.

## The idea in one line

Claude does the writing and the judgement; this app does the page.

- **The plugin's skills** interview you, tailor the resume to a job ad, critique it the way a recruiter and an ATS would, and write the cover letter.
- **The web app** (what we built) renders it on a true A4 page and prints the PDF.
- **One file** (`resume.json`, the backup format we already have) passes between them in both directions.

## Why this is a good shape

- **The hard part is already done.** The app's renderer is exact: the preview's page count matches the PDF in every case tested, and three audience layouts are print-tested. Most "AI resume" tools generate text and leave you to a Word template. This one would hand Claude a real typesetter.
- **The data format is already done.** The backup file is versioned, normalised on load, refuses bad input with reasons, and imports as a new resume, never overwriting one. That is exactly the contract a plugin needs.
- **It stays local-first.**
  - Claude Code runs on your machine, and the app runs in your browser.
  - No server and no API keys.
  - The app itself still never calls an AI model.
  - The AI lives in Claude, where the user already is.

## What goes in the plugin

### Skills (each a `SKILL.md`, loaded only when relevant)

| Skill | What it does | Modelled on |
|---|---|---|
| `interview` | Builds `resume.json` from a conversation, asking one question at a time. It asks for numbers instead of inventing them. | Superpowers' *brainstorming* |
| `tailor` | Takes a job ad (file, paste or URL) and produces a tailored copy: picks the mode, reorders sections, rewrites bullets toward the ad's own words, and reports keyword coverage. It never adds facts. | — |
| `critique` | A scored review, P0–P3. It covers a recruiter's six-second scan, ATS readability, impact and metrics per bullet, length against the mode's norm, and dated or risky content. | Impeccable's *critique* |
| `bullets` | Rewrites weak bullets as action + result + number. It flags bullets with no outcome and asks rather than guesses. | — |
| `cover-letter` | Writes the letter into `resume.letter`, using the tailored resume and the ad. It aims for 200–400 words, like the editor's counter. | — |
| `render` | Produces the PDF through the app's own print path, checks the page count, and if a page spills over, tightens it with the page options (spacing, then text size, then margins) before cutting words. | Impeccable's "look at the rendered result" |
| `ats-check` | Extracts the text from the PDF and checks that headings, order, dates and keywords survive. | — |
| `track` | Keeps `applications.json` (the tracker's format). Each `tailor` run offers to log the application, with which resume was sent. | — |
| `translate` | Sets the page language and translates the content too, keeping names, titles and numbers intact. | — |

### Commands (thin entry points that load the skills)

*Research update:* the docs now say to prefer `skills/` over `commands/` in new plugins. Every skill can be called as `/<plugin>:<skill>`, so these entries become skills with `disable-model-invocation` where they should only run when called.

`/<name>` (menu) · `/<name> new` · `/<name> tailor <ad>` · `/<name> critique` · `/<name> pdf` · `/<name> letter` · `/<name> track` · `/<name> doctor` (checks the files and the renderer)

### Agents

- **`recruiter`**: a fresh-context reviewer used by `critique`, so the review isn't anchored on what Claude just wrote. This is the same reason Impeccable delegates its first assessment.
- **`ats-parser`**: reads only the extracted PDF text, as a machine would, and reports what got lost.

### Tools (a CLI bundled with the plugin; later an MCP server)

- `<name> render resume.json --out cv.pdf` builds the PDF with headless Chromium through the built app, using the same Paper/print code, so the PDF is the preview.
- `<name> pages resume.json` gives the page count without writing a file.
- `<name> validate resume.json` runs the app's normaliser and reports what it would change or drop.
- `<name> text cv.pdf` extracts the text, for `ats-check`.
- `<name> open resume.json` opens the web editor with the file loaded, for visual polishing.

An MCP server exposing the same four operations would let Claude Desktop and claude.ai users use it without a shell.

### Hooks

- **Optional PostToolUse hook:** after Claude edits `resume.json`, validate it and warn if anything would be dropped. This mirrors Impeccable's detector hook.
- **No SessionStart injection by default.** Resumes aren't every session's business, so the skills should load on demand.

### Iron rules (written into every skill, Superpowers-style)

1. **Never invent an employer, title, date, degree or number.** If a bullet needs a metric, ask.
2. **The user's file is the source of truth.** Tailored versions are copies (`resume.acme.json`), never edits to the master.
3. **Look at the PDF before saying it's done.** That means the page count and the ATS text, not just the JSON.
4. **Personal data stays local.** Nothing is sent anywhere except the job-ad URL the user gives.

## How the two halves meet

```
you ──talk──▶ Claude + skills ──writes──▶ resume.json ──render──▶ cv.pdf
                    ▲                         │
                    └──reads── "Save file" ◀──┘ open in the web editor, polish by eye
```

The web app gains one small feature for this: opening a file passed in the URL (`/#import=...` or a local file picker prompt). Everything else exists.

## Repository layout (one repo, two products)

```
<name>/
  .claude-plugin/plugin.json        name, version, description
  .claude-plugin/marketplace.json   so anyone can: /plugin marketplace add <owner>/<name>
  skills/<skill>/SKILL.md (+ reference/*.md)
  agents/recruiter.md, agents/ats-parser.md
  hooks/hooks.json
  .mcp.json                         MCP server (npx) exposing render/pages/validate/text
  evals/<case>/                     prompt.md + graders, for `claude plugin eval`
  schema/resume.schema.json         JSON Schema generated from the normaliser
  app/                              this web app (also hosted on GitHub Pages)
  examples/                         a sample resume.json per mode, a sample job ad
```

## Names

What makes a good plugin name: short to type after a slash, a real word, says the outcome rather than the mechanism, and doesn't clash with code terms.

| Name | Command reads as | Why | Against |
|---|---|---|---|
| **Shortlist** | `/shortlist tailor job.md` | The goal of every resume is to get shortlisted. It's plain English, says the outcome, and reads well as a verb and as a noun. It's aspirational in the way Impeccable and Superpowers are. | Longer to type (9 letters). |
| **Vita** | `/vita critique` | From *curriculum vitae*: means "CV" in many languages, which fits the six page languages. Four letters. | Several existing products are called Vita. |
| **Folio** | `/folio pdf` | A sheet of paper: fits the real A4 page and the resume + letter set. | Very common name. |
| **Quire** | `/quire new` | A gathered set of sheets: resume, letter, applications. The least likely to clash. | Few people know the word. |

**Recommendation: Shortlist.** It names what the user wants, not what the tool is, and every command reads naturally (`/shortlist tailor`, `/shortlist critique`, `/shortlist pdf`). The backup format id would become `"shortlist"` (the app still accepts the old id). Before committing to it, check that the GitHub repo name, the npm package name for the CLI, and the plugin marketplaces are free.

## Suggested build order (each a step with tests, like tonight)

1. **Rename and restructure:** create the repo layout above, move the app under `app/`, and rename the brand.
2. **CLI:** `validate`, `pages`, `render` and `text` against the built app, with tests comparing against PDFs.
3. **Plugin skeleton:** `plugin.json` and `marketplace.json`, `/shortlist` menu, `doctor`.
4. **Skills:** `interview`, `critique` (plus the `recruiter` agent), `render`.
5. **Skills:** `tailor`, `bullets`, `cover-letter`, `track`.
6. **ATS:** `ats-check`, the `ats-parser` agent, `translate`.
7. **Web app:** open-from-URL import; hosting on GitHub Pages.
8. **Evals:** a few sample resumes and job ads, with expected findings. Run `claude plugin eval` so changes to the skills can be measured.
9. **Optional:** an MCP server for Claude Desktop and claude.ai.

## Research (2026-12-06)

### What the official docs require

- **Layout:** only `plugin.json` goes in `.claude-plugin/`. Every component sits at the plugin root. `CLAUDE.md` inside a plugin is ignored, so instructions belong in skills.
- **Skill rules:**
  - `name` is at most 64 characters: lowercase, digits and hyphens, and it may not contain "claude" or "anthropic".
  - `description` is at most 1024 characters, written in the third person, and says *what* the skill does and *when* to use it.
  - The body stays under 500 lines. References go one level deep, and any reference over 100 lines gets a table of contents.
  - Deterministic work goes in scripts.
- **`bin/` blocks claude.ai and Cowork.** Plugins that ship `bin/` are not installed there.
  - **Decision:** don't ship `bin/`. Put the renderer in an npm package that the skills call with `npx` and that `.mcp.json` starts as an MCP server. The same plugin then works in Claude Code, claude.ai and Cowork.
- **Paths and settings:**
  - `${CLAUDE_PLUGIN_DATA}` survives plugin updates. It's a good place for the Chromium cache, but not for resumes, which stay in the user's folder.
  - `userConfig` can ask for a `resumeDir` directory and a default page size.
- **Tooling:**
  - `claude plugin validate --strict` goes in CI.
  - `claude plugin eval` runs `evals/<case>/{prompt.md,graders/}` against a no-plugin baseline, so we can prove each skill helps. Anthropic suggests at least three evals per skill, tested on Haiku, Sonnet and Opus.
- **Distribution:**
  - Our own repo doubles as a marketplace: `/plugin marketplace add <owner>/<repo>`, then `/plugin install <name>@<marketplace>`.
  - For the Anthropic directory, submit at claude.ai/directory/manage (needs a paid plan). `claude-plugins-official` doesn't take submissions.
- **Versioning:** bump `version` on every release, or leave it out so the git SHA is used. Never rename a published plugin without a `renames` map. So the name has to be settled **before** step 3.

### What already exists (the space is crowded)

| Project | Overlap with our plan |
|---|---|
| jirawatp/resume-career-toolkit | A plugin with 20 skills: ATS, interview prep, salary |
| amigoscode/resume | One-page LaTeX, bullet scoring, page-count and overflow check |
| ItsmeBlackOps/ats-resume-forge | `resume.json` → HTML → verified PDF. Searches font size to fit the page limit |
| paulo-amaral/ats-resume-optimizer | ATS audit per vendor, PDF/DOCX export, EN + PT-BR, "zero fabrication" |
| xungirl/jd-resume-tailor | Job-ad fetcher for 6 ATSs, bullet bank, no invention |
| Resume Matcher (MCP) | `verify_resume`: page count, parse check, keyword score |
| farhan0167/cv-claw | CLI + skill, JSON → HTML → PDF |

**So these are not differentiators any more:** tailoring, "never invent", ATS keyword checks, page-count fitting, PDF export.

**What still is ours:**

1. **A visual editor round-trip.** Claude writes the file, you polish it by eye in a real WYSIWYG app, and Claude reads it back. Nobody else has the app half.
2. **Three audience layouts** (Professional, Developer, Academic) with print-tested rendering, plus page options.
3. **The whole application set:** resume, cover letter in the matching look, and the application tracker, all in one file family.
4. **Six page languages** with translated headings.
5. **Local-first, no account**, in both halves.

Lead the README with 1 and 3.

### Name check

- **Shortlist**
  - No Claude plugin or skill uses it.
  - The npm packages `shortlist` and `shortlist-cli` are taken. We'd publish as `shortlist-resume` or under a scope.
  - It has a real drawback: GitHub has about 1,000 "resume shortlisting" repos, and those are tools for *recruiters* screening candidates. The name may read as recruiter-side.
- **Vita / Folio:** generic, with many existing products.
- **Quire:** the npm name is taken (a stale 0.0.2 package), but no resume tool uses it.

**Still recommend Shortlist,** for the job seeker's goal and `/shortlist:tailor` reads well. The tagline should make the side obvious: *"Get shortlisted."* If the recruiter reading is a dealbreaker, the next pick is **Quire**.
