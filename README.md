# Shortlist

*Get shortlisted.* A resume builder that runs in your browser, and soon a plugin for Claude ("Shortlist for Claude").

## Install the Claude plugin

In Claude Code (2.1.275 or later):

```
/plugin install shortlist --marketplace nasif-naseef/Custom-Resume-Generator
```

Or in two steps: `/plugin marketplace add nasif-naseef/Custom-Resume-Generator`, then `/plugin install shortlist@shortlist`. The plugin is at an early stage: its skills are being built (see `docs/plans/2026-12-07-plugin-brainstorm.md`).

## The web app

Build a resume in the browser, pick a theme and font, and print it (or save it as PDF).
Everything you type is saved in your browser's localStorage.

## Setup

Requires Node.js 18 or newer.

```sh
cd Custom-Resume-Generator
npm install
npm run dev        # start the dev server at http://localhost:5173
```

## Scripts

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the Vite dev server (`npm start` works too) |
| `npm test`        | Run the test suite once (Vitest)              |
| `npm run build`   | Production build into `build/`                |
| `npm run preview` | Serve the production build locally            |
| `npm run deploy`  | Build and publish `build/` to GitHub Pages    |

## Stack

React 19, Vite, MUI, react-to-print, Vitest + Testing Library.
