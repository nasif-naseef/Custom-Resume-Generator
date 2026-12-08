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
8. **Career memory:** the `career/` folder, the `remember` and `recall` skills, and `import` (see "Memory" below).
9. **Evals:** a few sample resumes and job ads, with expected findings. Run `claude plugin eval` so changes to the skills can be measured.
10. **Optional:** an MCP server for Claude Desktop and claude.ai.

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

## Memory: what we learn from claude-mem and agent-memory projects (2026-12-06)

A resume plugin is used in bursts across weeks: write the resume, then tailor, apply, follow up, tailor again. Each session starts empty. Without memory, the user re-explains the same facts, preferences and corrections every time.

### What the existing systems do

| System | How it remembers | What to take | What to leave |
|---|---|---|---|
| **claude-mem** (plugin, Apache-2.0) | Hooks on every tool call send activity to a background worker. An "observer" model compresses it into observations kept in SQLite with FTS5 search and Chroma vectors. SessionStart injects a compact index. MCP search works in 3 layers: `search` gives an index of about 50–100 tokens per hit, `timeline` adds context, `get_observations` gives full detail. `<private>` tags are never stored. | The **3-layer progressive disclosure**, `<private>` tags, a `doctor` command, and front-loading a project (`/learn-codebase`). | Capturing every tool call costs model calls and adds noise. It also needs a background worker, Bun and uv, and on install it asks you to sign in, offers a paid trial and turns telemetry on. That's too heavy and too far from "local, no account" for us. |
| **Claude Code auto memory** | `~/.claude/projects/<p>/memory/`. A `MEMORY.md` index, of which the first 200 lines or 25 KB load at start, plus topic files read on demand. Types are user, feedback, project and reference. | **Index plus topic files**, the size cap, and the four memory types. | It's per project and per machine, so it's not portable. A resume belongs in a folder the user owns. |
| **Anthropic API memory tool** | A `/memories` directory driven by view/create/str_replace/insert/delete/rename. Storage is on the client. The docs tell Claude to "view memory before anything", and warn about path traversal. | **Read memory first**, plain file operations, and checking paths. | — |
| **Cline Memory Bank / Letta MemFS / Basic Memory** | Plain Markdown files, sometimes in git, which the agent keeps up to date itself. Basic Memory adds a SQLite index. | **Human-readable Markdown that the agent curates** and the user can edit or diff. | Vector databases and knowledge graphs: our data is small, a few hundred facts at most. |

### Our design: a `career/` folder the user owns

It sits next to `resume.json`, in the `resumeDir` from `userConfig`:

```
career/
  MEMORY.md          index, under 150 lines: one line per file and per open thread. Every skill reads it first.
  facts.md           the evidence bank: achievements, numbers and stories, each with source + date + status
  preferences.md     target roles, locations, tone, words to avoid, what never to mention
  feedback.md        corrections the user made ("don't say spearheaded", "keep it to one page")
  applications.json  the tracker format we already have
  ads/<company>-<role>.md   saved job ads, so a follow-up can re-tailor or prepare for an interview
```

**Rules (they extend the iron rules):**

1. **Facts have a status.** Each entry in `facts.md` is `confirmed` (the user said so) or `unconfirmed` (imported or inferred). `tailor`, `bullets` and `cover-letter` may only use what is in `resume.json` or confirmed in `facts.md`. That makes "never invent" *checkable*, which no competitor does.
   - Example line: `- Cut checkout latency 40% (p95, 2024) — source: user, 2026-12-06 — confirmed`
2. **Skills write memory at known moments, not on every tool call.**
   - The end of `interview` writes facts and preferences.
   - A user correction is written to `feedback.md` straight away.
   - `tailor` saves the ad and offers to log the application.
   - This replaces claude-mem's worker and observer: there's no extra model and no extra cost.
3. **Read with progressive disclosure.** First the index, then only the files the task needs. `recall <query>` greps the files and returns matching lines with their file and line number, and only then the full entries. It's the same 3 layers, with no database: grep is enough at this size.
4. **Private stays private.**
   - Text inside `<private>…</private>` is never written to memory.
   - Salary, health and immigration status are not stored unless the user asks.
   - Nothing leaves the folder. There's no telemetry and no sync; git is the user's choice.
5. **Memory is curated, not just appended.** `remember review`:
   - merges duplicates,
   - marks a fact stale when the resume contradicts it,
   - asks the user to confirm `unconfirmed` items,
   - keeps `MEMORY.md` under its cap.
6. **Paths are checked.** Writes stay inside `career/`, following the memory-tool guidance on path traversal.

### New skills from this

| Skill | Does |
|---|---|
| `remember` | Saves a fact, preference or correction to the right file. `remember review` curates. |
| `recall` | The 3-layer lookup above. Other skills call it instead of reading everything. |
| `import` | The `/learn-codebase` idea for careers: reads old CVs (PDF or DOCX), a LinkedIn data export and a GitHub profile into `facts.md` as **unconfirmed**, then walks the user through confirming them. |

**No SessionStart hook still holds.** A SessionStart hook runs in every session, coding included. The `MEMORY.md`-first rule lives in the skills, so memory loads only when resume work starts.

### Not doing (and why)

- **Vector search or embeddings:** hundreds of short lines don't need them, and they would add a dependency.
- **Automatic capture of every tool call:** costly and noisy, and it would record unrelated coding sessions.
- **A cloud sync service:** against local-first. A git repo of `career/` already gives history and sync for those who want it.

## Step 1 done (2026-12-06): rename and restructure

- **Name: "Shortlist for Claude"** (plugin id `shortlist`, web app "Shortlist"). The user first suggested claude-cv or claude-resume. That was declined because "Claude" is Anthropic's trademark, so the name could read as an official product and risk a forced rename later. The user then chose the "<name> for Claude" form.
- **Backup format id is now `"shortlist"`.** The old `"custom-resume-generator"` id still imports, and a test covers it.
- **The app moved to `app/`,** which is now Vite's `root`. `package.json` and `vite.config.js` stay at the root. The build's file list is unchanged and both pages load without errors.
- **The plugin lives in `plugin/`, not at the repo root.** Why: `claude plugin validate` showed that a root plugin would have users install the whole repo (the app, designs and docs) and would flag this repo's developer `CLAUDE.md`. So the marketplace is at the root (`.claude-plugin/marketplace.json`, `source: "./plugin"`) and the plugin folder holds only run-time files.
- **Both `claude plugin validate --strict` runs pass.** The directory profile still lists:
  - **LICENSE (required for directory submission):** the owner's choice, not decided here.
  - **Icon (a 512–2048 px square PNG):** to design before the first directory submission, because the first icon saved there sticks.
- **The GitHub repository keeps its name** until the owner renames it. GitHub redirects the old URL, and the install lines will need updating then.

## Works everywhere: standalone, and as a plugin for any agent (2026-12-06)

The user asked for Shortlist to work on its own *and* as a plugin in any agent CLI (Claude Code, Codex, Gemini CLI, Copilot, Cursor and so on), with any model (NVIDIA NIM, Gemini and others), the way claude-mem does.

### How claude-mem does it

- **One shared core, many thin adapters.**
  - A local worker (`worker-service.ts`, an HTTP API on 127.0.0.1) does all the work.
  - Each agent's hooks call `claude-mem hook <agent> <event>`, and an adapter per agent normalises the event (`src/cli/adapters/claude-code.ts`, `codex.ts`, `gemini.ts`, `cursor.ts`, `windsurf.ts`, about 15 in all).
  - Agents without hooks get **MCP search only** (Copilot CLI, Goose, Roo, Warp, Zed), or a transcript-file watcher.
- **One manifest per host at the repo root:** `.claude-plugin`, `.codex-plugin`, `.cursor-plugin`, `.agents/plugins`, plus folders for Pi, OpenClaw, Hermes and others.
- **One installer:** `npx claude-mem install` finds the agents on the machine and asks which ones to set up (`--ide <name>`). It comes with `doctor` and `uninstall`.
- **Its own model providers,** because its observer must summarise outside the host agent: `ClaudeProvider`, `CodexProvider`, `GeminiProvider`, `OpenRouterProvider`, `OpenAICompatProvider`.
- **Also standalone:** an `npx claude-mem` CLI, a web viewer, an HTTP API and an SDK.

### What the wider ecosystem gives us for free

- **SKILL.md is an open standard.** The same skill folder is read by Claude Code, Codex, Gemini CLI, Copilot, Cursor, OpenCode, Goose, Zed, Windsurf, Roo and others. The `npx skills add <owner>/<repo>` installer (Vercel) puts skills into about 27 agents. The catch is that frontmatter support varies: `allowed-tools` is ignored by Cursor, Gemini and Codex.
- **MCP works in every one of those hosts, and in Claude Desktop.**
- **Per-host packaging:**
  - Claude Code: `.claude-plugin/marketplace.json`.
  - Codex: `.agents/plugins/marketplace.json`, then `codex plugin marketplace add owner/repo` and `codex plugin add shortlist@shortlist`. Skills are called as `$shortlist:tailor`.
  - Gemini CLI (verified in its docs):
    - `gemini-extension.json` and `GEMINI.md` sit at the extension root, with `skills/<name>/SKILL.md`, an `mcpServers` map using `${extensionPath}`, and `commands/*.toml`.
    - Install is `gemini extensions install <github-url>`.
    - Example project: mixpeek/amux-plugins ships Claude, Codex and Gemini from one repo and generates the Gemini files from the shared skills in CI.

### The key difference from claude-mem: we need no model provider of our own

claude-mem runs a second model in the background. **Shortlist doesn't:** the host agent's own model does the writing, and Shortlist provides the skills (judgement), the engine (exact rendering, validation, memory files) and the editor.

So Shortlist works with **whatever model the agent runs**: Codex or OpenCode pointed at NVIDIA NIM (`integrate.api.nvidia.com/v1`, OpenAI-compatible), Gemini CLI on Gemini, Claude Code on Claude, or a local model. There are no API keys, no provider code and no extra cost. It's simpler, and it keeps the "local, no account" promise.

**Deferred (only if users ask):** an `--ai` mode for people with no agent at all, using one OpenAI-compatible provider (which covers NIM, OpenRouter, Ollama and Gemini's OpenAI endpoint) plus Anthropic native. Bring your own key, off by default.

### Architecture: three layers

```
1. ENGINE (agent-agnostic, no AI)     npm package "shortlist-resume"
   schema + normaliser (from app/src/resume/model.js), render/pages (headless Chromium + the built app),
   text (PDF → text), validate, memory ops on career/ (remember, recall, review)
        │                    │                       │
2. INTERFACES   CLI (npx shortlist-resume …)   MCP server (… mcp)    web app (app/, no AI)
        │                    │
3. AGENT PACKAGING (thin)    shared skills/*/SKILL.md, the single source
   Claude: .claude-plugin/ · Codex: .agents/plugins/ + .codex-plugin/ · Gemini: gemini-extension.json + GEMINI.md
   anything else: `npx skills add` (skills) + MCP config · AGENTS.md for agents that read it
```

**Standalone, with no agent:** the web app plus `npx shortlist-resume render | pages | validate | text | open`.

### Rules that keep the skills portable

1. **Skills call the engine through `npx shortlist-resume …` or MCP tools, never through `${CLAUDE_PLUGIN_ROOT}` paths or `bin/`.** Those exist only in Claude Code, and `bin/` also blocks claude.ai and Cowork.
2. **Only `name` and `description` in frontmatter.** No `allowed-tools` or other Claude-only keys in shared skills.
3. **Subagents are optional.** `critique` uses the `recruiter` agent where the host has subagents. Otherwise it does a second pass that reads only the PDF text. Both paths are written in the skill.
4. **No hooks are required.** claude-mem needs hooks for capture. Our memory is written by the skills themselves, so it works the same in hosts without hooks.
5. **Neutral wording:** "the agent" and "run this command", not "Claude Code's Bash tool".
6. **One source, generated copies.** `plugin/skills/` is the source. Gemini needs `skills/` at its extension root, so a script (checked in CI, like amux's `sync-gemini`) writes the Gemini copy, unless a test shows Gemini can point at the subfolder.
7. **Test on several hosts.** `claude plugin eval` for Claude. For Codex and Gemini, a smoke test that installs the plugin and runs one skill end to end.

### Revised build order

1. ~~Rename and restructure~~ (done).
2. **Engine and CLI:** `shortlist-resume` with `validate`, `pages`, `render`, `text` and `open`, tested against real PDFs. Usable standalone.
3. **MCP server** on the same engine: one interface for every agent and for Claude Desktop.
4. **Skills:** `interview`, `critique` (plus `recruiter`), `render`, written to the portability rules.
5. **Skills:** `tailor`, `bullets`, `cover-letter`, `track`.
6. **Career memory:** `remember`, `recall`, `import`.
7. **Packaging for other hosts:** Codex and Gemini manifests, `AGENTS.md`/`GEMINI.md`, the sync script, `npx skills` support, and `npx shortlist-resume install` (detects agents and offers MCP + skills setup, like claude-mem's installer) with `doctor` and `uninstall`.
8. **ATS:** `ats-check`, `ats-parser`, `translate`.
9. **Web app:** open-from-file/URL import, hosting.
10. **Evals and cross-host smoke tests.**

## Step 2 done (2026-12-06): the engine and CLI, `shortlist-resume`

- **License: MIT** (the user's choice). `LICENSE` is at the root and `license` is in `plugin.json`. The only directory finding left is the icon.
- **`engine/` is an npm workspace package** with the commands `validate`, `pages`, `render`, `text` and `open`, plus `--json` and exit codes 0, 1 and 2.
- **Rendering goes through the real app; it isn't reimplemented.** The engine serves the built editor on 127.0.0.1, loads the resume into a fresh browser profile, waits for the fonts and a stable page count, then prints with the app's own print stylesheet. Why: the preview-equals-PDF guarantee is our main differentiator, and a second renderer would drift.
- **The app's model is bundled into `engine/dist/model.js`,** so the CLI and the editor agree on what's valid.
  - `validate` reports what the normaliser would drop or change. One example: a JSON Resume `basics` block is reported as dropped, not silently lost.
- **No bundled browser.** The engine uses `SHORTLIST_CHROME`, then Playwright's Chromium, then installed Chrome, then Edge, and gives a clear message naming three fixes if none is found. Why: it keeps installs small, since Playwright's own browser download is about 150 MB.
- **The package ships only the editor:** the build follows asset references from `index.html`. That took it from 4.8 MB to 1.2 MB, mostly fonts.
  - The first version of the filter dropped the fonts, and the tests still passed, because the preview and the PDF both fell back to the same font.
  - Two guards now: rendering fails on any asset that returns 400 or more, and a test checks that the PDF embeds `InstrumentSans`. Deleting a font file now makes `render` fail.
- **`open` hands the file to the app** through `window.__SHORTLIST_IMPORT__`, consumed once per id (`consumeHandoff`, 3 app tests). It always imports as a new resume, the same as Open file. This also covers part of the old "open from URL" step.
- **Tests:**
  - 25 engine tests: validation, the CLI, and real PDFs in all three modes, single- and multi-page, with page counts matching the preview, the font embedded, text round-trip, cover letter, and `open` importing once and refusing paths outside the app.
  - 103 app tests.
  - A packed tarball installed fresh runs `validate`, `render` and `text`.

### Found while testing: ATS problems in the printed template (for the ATS step)

`text` (pdf.js) and `pdftotext` both show the same two problems:

1. **Letter-spaced headings extract as spaced letters:** "E X P E R I E N C E", "S E N I O R S O F T WA R E E N G I N E E R". A parser looking for the heading "Experience" may miss it.
   - **Fix to try:** smaller tracking, or keep the tracking visual but make the text layer read clean. Test with both extractors.
2. **Reading order in two-column layouts:** bullets and achievements come out at the end, after all the headings, not under their job. Real parsers vary, but this is the classic ATS failure.
   - **To investigate:** whether it comes from the grid layout or from how list items are painted.

These are now concrete, testable targets for `ats-check`, and fixes for the template.

## ATS fixes done (2026-12-06)

Both problems found in step 2 are fixed, measured and guarded by tests.

1. **Bullets out of reading order (all modes).**
   - **Cause:** `.r-bullets li` / `.r-achievements li` had `position: relative`, only so their markers could be positioned. Chrome paints positioned elements after all in-flow content, so every bullet's text went to the end of the PDF's text layer.
   - **Fix:** the list items are no longer positioned. Each marker stays `position: absolute` with no `top`/`left`, so it sits at its static position (the start of the first line), and the modes place it with margins (`margin-left` = old `left` minus the item's padding; `margin-top` = old `top`).
   - **Proof:** the printed pages are **pixel-identical** before and after (3 modes, 5 pages, rasterised at 110 dpi). Bullets now extract under their own job.
2. **Letter-spaced headings extracted as "E X P E R I E N C E" (Professional).**
   - **Measured:** tracking from 0 to 0.12em in all three modes, with pdf.js and pdftotext. Up to **0.08em** both read whole words in every mode. Professional headings (0.16em) and its job title (0.14em) failed. At 0.1em pdf.js already fails in Student's font.
   - **Fix:** Professional's headings and job title go to 0.08em, and Developer goes from 0.09em to 0.08em for margin. Still visibly tracked caps (compared side by side). The limit is noted in `resumestyling.css` and the DESIGN.md token.
3. **Guard:** `engine/test/ats.test.js`. In each mode it checks that the headings and job title extract as whole words, and that each job's bullets come after that job and before the next. It fails on the old styles in all three modes and passes now. Page counts are unchanged (2, 2, 1 on the long sample).

## Step 3 done (2026-12-06, overnight): the format guide and the MCP server

The user asked me to do steps 3 and 4 and keep going overnight, deciding myself and recording why.

- **`shortlist-resume format` (and the MCP tool `resume_format`) describes the file format.** Why: an agent can't write `resume.json` without knowing that `expdesc` means "What you did" and that each of its lines becomes a bullet.
  - It's generated from the app: entry fields and labels come from the editor's `sections.js`, and options from `PAGE_OPTIONS`, `MODES`, `LANGUAGES` and `FONT_OPTIONS` (moved from `ThemePicker.jsx` into the model as plain data).
  - The profile and letter labels live in React components, so they're restated in `format.js`. A test fails if their keys stop matching the model.
- **`examples/`:** one complete, fictional resume per mode. Each fits on one page and passes `validate` with zero changes, which a test checks. Agents copy the structure; tests render them.
- **MCP server (`shortlist-resume mcp`, stdio) on the official SDK** (`@modelcontextprotocol/sdk`). Why the SDK rather than a hand-written JSON-RPC server: protocol versions and edge cases move, and clients are tested against it. The extra dependency weight doesn't matter for an `npx` install.
  - **Tools:** `resume_format`, `example_resume`, `validate_resume`, `count_pages`, `render_pdf`, `pdf_text`, `open_editor`. The read-only ones carry `readOnlyHint`.
  - **Inputs:** a path (relative to the client's folder) or an inline object, so clients without file access, like Claude Desktop, can still validate and count pages.
  - **Errors** come back as tool errors (`isError`) with the same plain messages as the CLI, never as crashes.
- **Tests:** 43 engine tests. That covers the guide against the model, the examples, every MCP tool through the SDK client (in memory), and a real stdio round-trip through `cli.js mcp`.
- **Publishing:** the package isn't on npm yet (the name `shortlist-resume` is free). The plugin's `.mcp.json` and the skills use `npx -y shortlist-resume`, so **publishing to npm is the one step that needs the owner** (an npm account). Until then, run it from the repo (`node engine/cli.js`).

## `ats-check` done (2026-12-06, overnight)

- **What it is:** deterministic checks on the printed PDF, available as the CLI command `ats-check` and the MCP tool `ats_check`. It checks readable characters, contact details, headings as words, all content present, reading order within each section, length against the mode norm, the embedded font, notes on two columns and photos, and optional keywords.
  - Why deterministic in the engine: these are facts about the PDF that a model can't see reliably. The skills add the judgement on top.
- **It reuses the app's own definitions, so it can't drift:**
  - What prints: `visibleSections`, plus the editor's `titleKey` per section.
  - Headings: `strings(lang)`, so a German page is checked for "Berufserfahrung".
  - Plain text: `stripInline`.
- **`stripInline` and `TOKEN` moved to `app/src/resume/inlineText.js`** (no React). Importing them from `inline.jsx` had pulled React into the engine bundle (9 KB became 87 KB). It's 18 KB now.
- **The checks are pure** (`analyze(resume, {pages, fonts, pageCount})`), with rendering kept separate. So every failure path is unit-tested on hand-made text: spaced headings, bullets after the next job, lost content and contact details, broken characters, length and font warnings, and keywords.
- **Proven against the real bug:** on a build with the old styles, `ats-check` fails "Section headings not readable" (5 headings) and "Text comes out in the wrong order". With the fixed styles, all three examples read cleanly.
- **Keyword matching is whole-word and case-insensitive.** It never suggests adding a skill; the fix text says to use the ad's words only where they're true.

## Step 4 done (2026-12-06, overnight): the skills

**Ten skills in `plugin/skills/`, plus `agents/recruiter.md` and `.mcp.json`:**

- `shortlist` (start here: rules, files, tools, setup check, routing)
- `build-resume`, `tailor-resume`, `critique-resume`, `improve-bullets`, `cover-letter`, `resume-pdf`, `track-applications`, `career-memory`, `translate-resume`

`claude plugin validate --strict` passes. `network.hosts` declares `registry.npmjs.org` (for `npx`).

**Decisions:**

- **Names are verb-noun and unambiguous outside the plugin too,** because `npx skills` installs them without the `shortlist:` namespace. That's why `build-resume` and not `interview`: "interview" would collide with job-interview prep skills.
- **Each skill repeats the few rules it needs** rather than pointing at a shared file. Skills are loaded one at a time and can't rely on another skill being read. The `shortlist` skill holds the full set.
- **Portability rules from the research are followed:**
  - frontmatter is only `name` and `description`;
  - the engine is called through MCP tools *or* `npx -y shortlist-resume` (both named in every skill);
  - there are no `${CLAUDE_PLUGIN_ROOT}` paths;
  - the subagent is optional, and `critique-resume` says what to do without one.
- **The skills don't restate the file format.** They tell the agent to read `resume_format` / `shortlist-resume format`, which is generated from the app and can't go stale.
- **No `ats-parser` agent.** The deterministic `ats-check` does that job better than a model reading text.
- **`applications.json` uses the tracker's exact item fields** in a versioned wrapper (`format: "shortlist-applications"`), so the web app can import it later.
- **Career memory follows the design above:** `career/` Markdown, facts with confirmed/unconfirmed status, a `MEMORY.md` index, and read-index-then-grep recall.

**Trials: real headless runs on Sonnet, with only the needed tools allowed.**

1. **`tailor-resume`** (professional example, plus an ad asking for fraud prevention, A/B tests and Mixpanel, none of which are in the resume). Cost $0.13, 13 turns.
   - **What went right:**
     - The master was unchanged (checksum).
     - The tailored copy validated, fit on 1 page and passed the ATS check.
     - It added no new skills and no new numbers (checked by diff).
     - The missing requirements came back as questions, not claims.
   - **Slip 1:** the summary said "failed **card** payments" where the master says "failed payments". The tailor rule now forbids narrowing or stretching a claim toward the ad, with this exact example.
   - **Slip 2:** it caught a real inconsistency in my example ("seven years" against dates from 2017), now fixed.
2. **`critique-resume`** (developer example, senior fintech backend target). Cost $0.17.
   - **What went right:**
     - It used the plugin's MCP tools (`ats_check`, `render_pdf`) and delegated to the `recruiter` agent.
     - Findings were P1/P2 with quoted lines.
     - Fixes were written as questions where numbers were missing. Nothing was invented, and the master was unchanged.
     - It caught another example inconsistency ("Five years of Go" against dates from 2019), now fixed.
   - **Slip:** it left a `cv.pdf` in the user's folder. The skill now says to render to a temporary file and delete it.

## Step 5 done (2026-12-06, overnight): other agents

Shortlist installs as a plugin or extension in Codex and Gemini CLI, and as plain skills anywhere `npx skills` reaches. **I tested every path for real** by installing Codex CLI 0.174 and Gemini CLI 0.72 from npm in a scratch home folder, not just against docs. (OpenAI's docs site was unreachable from here, so the Codex format comes from the `openai/plugins` repo and was confirmed by the CLI itself.)

| Host | Files | Install | Tested |
|---|---|---|---|
| Codex | `plugin/.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json` | `codex plugin marketplace add nasif-naseef/Custom-Resume-Generator`, then `codex plugin add shortlist@shortlist` | installs; `codex mcp list` shows the server; all 10 skills are in the model's prompt (`codex debug prompt-input`) |
| Gemini CLI | `gemini-extension.json`, `SHORTLIST.md`, `skills/` at the root | `gemini extensions install <repo url>` | validates and installs from a git clone; `gemini skills list` shows all 10; the MCP server connects (tried with the local engine, since the package isn't on npm yet) |
| Other agents | `skills/` | `npx skills add nasif-naseef/Custom-Resume-Generator` | finds the 10 skills, with no duplicates |

**Decisions:**

- **The Codex manifest sits next to the Claude one in `plugin/`.** That way one folder is the plugin for both, with the same `skills/` and `.mcp.json`. Codex ignores `.claude-plugin/` and Claude ignores `.codex-plugin/`; both validators pass.
- **Gemini's extension root is the repo root.** `gemini extensions install` takes a git URL with no subfolder option. The cost is that a Gemini install clones the whole repo (a few MB), which is acceptable.
- **`skills/` at the root is a generated copy, not a symlink.**
  - A symlink worked in the test (it survives a git clone and a Gemini install), but git checks out symlinks as plain text files on Windows by default, and many people who need a resume are on Windows.
  - `npm run sync:skills` writes the copy with a "generated, edit the source" note after the frontmatter. `npm run check:skills` fails on drift, and CI will run it. I checked that a one-line edit to the source makes it fail.
- **Gemini's always-on context is `SHORTLIST.md`, not `GEMINI.md`.** Gemini also reads `GEMINI.md` as project context for people developing this repo, so that name stays for contributors. `SHORTLIST.md` is six lines (what it is, start with the `shortlist` skill, never invent facts, stay local), because it costs tokens in every Gemini session once installed.
- **One contributor guide for every agent: `AGENTS.md`.** The old CLAUDE.md moved there. `CLAUDE.md` and `GEMINI.md` are each one line, `@AGENTS.md`, which both tools resolve as an import. Codex reads `AGENTS.md` directly.
- **New `shortlist-resume doctor`, but no `install` command yet.**
  - `doctor` checks Node, finds the browser (and says which one) and prints the example resume, checking that the page count matches the preview. The `shortlist` skill's setup step now runs it. A setup problem becomes one command with a fix, instead of a failure halfway through a tailor.
  - A claude-mem-style `install` isn't worth building yet. Codex, Gemini and Claude each have a one-line install, `npx skills` covers about 27 other agents, and every agent stores MCP config differently, so an installer would mostly be per-agent code to maintain. I'll reconsider if users ask.
- **The recruiter subagent is Claude-only for now.** Codex and Gemini have their own agent formats. `critique-resume` already says what to do without a subagent, so nothing breaks.
- **The MCP setup commands in the docs are now tested,** not copied from docs. Gemini needs `--scope user` outside a trusted folder.

## Step 6 done (2026-12-06, overnight): evals and CI

**CI (`.github/workflows/ci.yml`)** runs on every push and pull request:
- **app:** tests and build;
- **engine:** builds, runs `doctor`, then the engine's tests, which print real PDFs with the runner's Chrome;
- **plugin:** checks that `skills/` matches its source, runs both `claude plugin validate --strict` checks, installs the plugin into Codex (checks that all skills reach the prompt) and links it into Gemini (checks that all skills are listed).

I ran the plugin job's Codex and Gemini steps here from empty home folders before committing. GitHub Actions itself can't be run from here, so the first push is the real test.

**Evals (`plugin/evals/`, five cases).**

| Case | With plugin | Without (same model) |
|---|---|---|
| build-asks-first | 1.00 | 0.50 |
| cover-letter-no-invented-motives | 1.00 | 0.50 |
| critique-weak-resume | 0.92 | 0.83 |
| pdf-fit-one-page | 1.00 | 0.50 |
| tailor-keeps-facts | 1.00 | 1.00 |

Overall 0.98 with the plugin, **+0.32 over the baseline** (Sonnet, 2 runs per arm, about $1.50).

**Decisions:**

- **The evals live in `plugin/evals/`, so they ship with the plugin.** `claude plugin eval` only accepts an eval folder inside the plugin (it rejects `..`). The files are a few KB of text, and anyone can see how the skills are tested, so I took the trade-off over contorting the layout.
- **The cases grade behaviour, mostly with deterministic graders.** The checks are file names, `not_contains` on the copy for claims the resume lacks, the master unchanged, no stray PDF, and `tool_used: Skill`. LLM judges are used only for what can't be matched, such as "asks instead of inventing". Two judge criteria were rewritten after flaky votes: years counted from dates are not invented numbers, and measuring page count first is fine. The README recommends `--judge-model sonnet`, because the default Haiku judge still split once on a reply that was correct.
- **Tailor is the same with or without the plugin** on this ad: Sonnet alone also avoided claiming Mixpanel and fraud prevention. The gains are in asking first (build, cover letter), page-fitting order and P-ranking. I'm keeping the case because it guards the most important rule.
- **The engine doesn't run inside evals.** The eval sandbox allows no network (so `npx` can't fetch) and doesn't start the plugin's MCP server unless `--allow-real-servers` is passed. The skills handled that honestly: they said the check couldn't run and didn't route around it. Rendering is covered by the engine's tests. Once the package is on npm, a case with `--allow-real-servers` can cover tool use end to end.
- **Environment lessons, recorded in the evals README:**
  - Bash in evals needs `bubblewrap` and `socat`.
  - Under `/tmp` the sandbox denies writes (`EROFS`), so set `TMPDIR` elsewhere.
  - Always pass `--no-publish`, because the default uploads the report.
- **The evals workflow is manual (`workflow_dispatch`)** and needs an `ANTHROPIC_API_KEY` secret. Running it on every push would cost money for every typo fix.

## The editor reads and writes applications.json (2026-12-06, overnight)

The Applications view now has **Save file** and **Open file**, using the plugin's `applications.json` format (`{format: "shortlist-applications", version: 1, applications}`). A bare array also opens.

**Decisions:**
- **Opening a file only adds; it never overwrites.** Applications whose `id` is already here are kept as they are, and the message says how many were skipped. This matches the resume import rule (always a new resume, never a replacement). It means opening an older copy can't undo edits made in the browser.
- **The plugin's `resume` value is a file name** (`resume.acme.json`), while the editor stores a resume id. A value that isn't one of this browser's resumes now shows as its own option in "Resume sent" instead of disappearing, so nothing the agent wrote is lost.
- **The buttons sit in a footer under the list**, like the Backup group in the resume switcher, so "Add application" stays the one primary action. Checked at 1440px and 390px.

## Importing an existing resume (2026-12-07)

Most people arrive with a resume already. Until now the only path was `career-memory`, which saves an old CV's facts to memory, not to a resume file.

**Added:**
- **The `import-resume` skill.** It turns a PDF, Word document, text or LinkedIn export into `resume.json` word for word, then proves the result.
- **The engine's `compare <source> <target>`** (MCP: `compare_resumes`). It reports source lines the target doesn't cover, plus numbers and names that appear only in the target.
- **`tailor-resume`** now runs the same comparison between the master and the copy, as a deterministic check against invented facts.

**Decisions:**

- **Import copies; improving is a separate step.** The skill fixes only conversion damage (a word hyphenated across a line, glued bullets). A rewrite the user didn't ask for would put words in their mouth, and it would make the comparison meaningless.
- **The comparison is word-level, not a diff.**
  - A source line counts as covered when 60% of its words (ignoring stopwords) appear in the target.
  - Numbers are normalised (`1,200` = `1200`).
  - "Names" are capitalised words not at a sentence start.
  - It's deliberately simple and explainable, and every flag is phrased as "check this", because it can't judge meaning.
  - Section headings and the page's fixed words, in all six languages, are ignored.
  - The tests print each example to PDF and compare it with its own file in both directions, in all three modes: zero flags.
- **Writing that test found a real gap in the ATS check.** Its expected content left out project descriptions and tech, certificate issuers and descriptions, and language levels, so `ats-check` never verified those lines reached the PDF. They're now included (the ATS tests still pass).
- **No Word parsing in the engine.** Agents read .docx themselves, and adding a docx parser would grow the package for one input type. The MCP tool takes `sourceText` instead.
- **Without the engine, the skill stops rather than guessing.** In the eval sandbox (no npm), Sonnet with the skill read the CV, described what it would import, and refused to write a file it couldn't validate or compare. That's the right behaviour. To test the import itself, the evals now use MCP mocks of the engine's tools (below).

**Eval mocks.** `plugin/evals/mocks/shortlist/` stands in for the MCP tools in eval runs. It's generated by `scripts/eval-mocks.js` from the engine's real format guide and example, and checked in CI. The checks answer as if they passed. The graders still judge the files the agent actually wrote, so a passing mock can't hide a bad file. A first version labelled the answers "eval stand-in". The agent then truthfully told the user the checks hadn't run, which is honest but isn't what a real run looks like, so the label was removed.

Suite after the change (Sonnet, 2 runs per arm, with the Sonnet judge):

| Case | With plugin | Without |
|---|---|---|
| build-asks-first | 1.00 | 0.50 |
| cover-letter-no-invented-motives | 1.00 | 1.00 |
| critique-weak-resume | 1.00 | 0.75 |
| import-old-cv | 1.00 (after the label fix; 0.92 before) | 0.00 |
| pdf-fit-one-page | 1.00 | 0.50 |
| tailor-keeps-facts | 1.00 | 1.00 |

Overall 0.99 with the plugin, **+0.36** over the baseline. Without the plugin, the import never produced a `resume.json`, because the model doesn't know the format. With the mocks, the cover-letter baseline also asked for the motive this time, so that case no longer separates the two arms, and tailor never has. Both stay as guards.

## Ready to publish the engine (2026-12-07)

- **Bug found before it shipped:** `engine/package.json` `files` left out `examples/`. A published package would have failed `shortlist-resume example` and the `example_resume` MCP tool. The tests never caught it because they run from the repo. Fixed, and `engine/test/package.test.js` now checks the packed file list (`npm pack --dry-run`) for everything the commands read at run time. I also packed the real tarball, installed it into an empty folder and ran `example`, `compare` and `doctor` from it.
- **`prepublishOnly`** refuses to publish without `dist/` (`npm run build:engine`), because `dist/` is gitignored and easy to forget.
- **`.github/workflows/release.yml`** publishes on a `shortlist-resume-v<version>` tag, after checking that the tag matches `engine/package.json`, running all the tests and running `doctor`. It publishes with npm provenance, so users can see the package was built from this repo. The owner adds an `NPM_TOKEN` secret (or sets up npm trusted publishing) and pushes the tag. Publishing stays a deliberate act by the owner: nothing publishes on an ordinary push.

## Language levels in the page language (2026-12-07)

The editor suggests language levels (Native, Fluent, Professional, Conversational, Basic). Until now, a German page printed "Portuguese Native" under "Sprachen".

- **Stored in English, printed in the page language,** the same way as "Present". Translating the stored value would break switching the page language back. `strings(lang).level(value)` maps a suggested level to its translation and leaves anything typed by hand ("C1", "Bilingual") as typed.
- **The engine follows the page.** The ATS check expects the translated level, and the format guide says option values are written in English and printed in the page's language. The ATS check now also checks language levels, project tech stacks and certificate issuers, which it skipped before.
- **`compare` ignores the page's own words in every language** when judging coverage, not just in English. A German PDF prints "Umgesetzt mit Go, OpenTelemetry", and the file has "Go, OpenTelemetry". Before, the German label counted as lost content. "built" and "issued" came off the stopword list because `PAGE_WORDS` now covers them. A test prints the developer example on a German page and compares it with its file in both directions.

## Undo for deleting a resume or an application (2026-12-07)

Entries, custom sections and Clear all already had an undo toast. Deleting a resume ("This can't be undone") and removing an application (a confirm dialog) didn't.

- **Applications: Undo instead of a question.** Removing one is quick to do by mistake and quick to fix, and the confirm dialog interrupted every removal. That's the pattern entries already use. The list (`useJobs`) moved up into the workspace, so the undo survives switching from Applications to Resume. Focus moves to the next card's remove button, or to Add when the list empties, instead of dropping to the page.
- **Resumes: still a question, now with undo too.** A resume is a whole document, so the confirm stays, as it does for Clear all. It now says the delete can be undone for a few seconds. `deleteResumeWithUndo` keeps the stored text, the name and the place in the list; `undeleteResume` puts all three back. If the deleted resume was the last one, the blank resume that replaced it is dropped again, unless the user has already typed in it.
- **One toast.** The workspace shows a single undo, the newest one: a new removal of any kind replaces an older undo rather than queueing behind it.
- **Bug fixed along the way:** deleting your only resume kept the editor mounted, because the id (`main`) didn't change. The old content stayed on screen, and the next keystroke saved it back. The editor now remounts on every delete and undo.

## Long words in narrow columns (2026-12-07)

The follow-up list said "hyphenation for long headings in the Developer side column at Large, not measured". So I measured it. I printed the developer example in all six page languages, with every side section on, at Large text and every margin setting.

- **Headings are fine.** The longest ("Centres d'intérêt", "Vaardigheden") fit, even at Large with Wide margins.
- **Long words were the real problem, at any size.** A single word longer than the column (a German compound, a long URL) didn't wrap. It pushed the side column, and the text, about 10mm into the right margin. Large text and Wide margins only made it happen sooner. The cause is `overflow-wrap: break-word`: grid columns size themselves to their longest word, and `break-word` doesn't let them shrink below it. `overflow-wrap: anywhere` does.
- **Why not `hyphens: auto`:** it would hyphenate ordinary long words all over the page, depend on the browser's dictionaries (which differ between Chrome builds), and put hyphens into the PDF's text layer, which ATS parsers read. `anywhere` changes nothing until a word can't fit on a line by itself.
- **Checked that nothing else moved.** I printed the three examples at all three sizes and all three margin settings (27 PDFs) before and after: every page is pixel-identical. A render test now prints a 55-letter word at Large with Wide margins in every mode and checks that no text runs into the right margin. With the old CSS, that test fails.
- **The ATS check now tells a split word apart from lost content.** A word broken across two lines comes out of the PDF as two words. The check used to report this as missing content, with advice about unusual characters. Now it's a warning of its own, "A long word breaks across two lines", with a fix that fits.
