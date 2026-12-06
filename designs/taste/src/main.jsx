import React from "react";
import { createRoot } from "react-dom/client";
// The app's own faces (Funnel Display / Funnel Sans), self-hosted in src/fonts.
import "./fonts/fonts.css";
import "@fontsource-variable/instrument-sans";
// Resume fonts are bundled so the preview and the PDF match on every machine.
import "@fontsource-variable/source-serif-4";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./styles/app.css";
import App from "./App";

// The entrance runs once on load (styles/app.css); after it, nothing replays it.
setTimeout(() => document.documentElement.classList.add("is-settled"), 1600);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
