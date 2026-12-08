import React from "react";
import { createRoot } from "react-dom/client";
// UI faces for the three audience modes (Funnel, Geist, Public Sans), self-hosted.
import "./fonts/fonts.css";
// Resume fonts are bundled so the preview and the PDF match on every machine.
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/source-serif-4";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "./styles/app.css";
import App from "./App";
import { consumeHandoff } from "./resume/library";

// A resume handed over by `shortlist-resume open` (see library.js). Runs before
// the first render, outside StrictMode, so it imports exactly once.
if (window.__SHORTLIST_IMPORT__) {
  try {
    consumeHandoff(window.__SHORTLIST_IMPORT__);
  } catch (error) {
    console.error(`Shortlist couldn't open that file: ${error.message}`);
  }
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
