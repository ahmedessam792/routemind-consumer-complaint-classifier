import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Self-hosted fonts (bundled — no runtime network dependency).
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/hanken-grotesk";

import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
