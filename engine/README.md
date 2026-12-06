# shortlist-resume

The engine behind [Shortlist](https://github.com/nasif-naseef/Custom-Resume-Generator): validate, render and check resumes from a JSON file. It prints the PDF **through the Shortlist web app itself**, so the PDF is exactly what the editor previews, page breaks included.

It works on its own, and it's what the Shortlist skills call from any agent (Claude Code, Codex, Gemini CLI, …). There's no AI in it and no network calls: everything runs on your machine.

```sh
npx shortlist-resume validate resume.json     # is the file valid? what would the app drop or change?
npx shortlist-resume pages resume.json        # page count, as the editor's preview shows it
npx shortlist-resume render resume.json --out cv.pdf
npx shortlist-resume render resume.json --letter   # the cover letter instead
npx shortlist-resume text cv.pdf              # the text an ATS parser would read
npx shortlist-resume open resume.json         # edit it in the web editor (imported as a new resume)
```

Add `--json` to any command for machine-readable output. Exit codes: `0` ok, `1` failed, `2` usage mistake.

**Resume files:** a Shortlist backup ("Save file" in the editor: `{ "format": "shortlist", "version": 1, "name", "resume" }`) or a bare resume object.

**A browser for printing:** `render` and `pages` use Chrome, Edge or Chromium. If none is installed, run `npx playwright install chromium`, or set `SHORTLIST_CHROME` to a browser executable. No browser is bundled.

## As a library

```js
import { readResumeFile, render, extractText } from "shortlist-resume";
const { resume } = await readResumeFile("resume.json");
const { pages, match } = await render(resume, { out: "cv.pdf" });
```

## Developing

From the repo root: `npm run build:engine` (builds the app and copies the editor into `engine/dist`), then `npm test --workspace engine`. `npm run test:engine` does both.
