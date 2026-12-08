import React from "react";
import { createRoot } from "react-dom/client";
// App UI and the default resume face: Geist / Geist Mono, self-hosted.
import "./fonts/fonts.css";
// The other resume fonts are bundled so the preview and the PDF match on every machine.
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/source-serif-4";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./styles/app.css";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
