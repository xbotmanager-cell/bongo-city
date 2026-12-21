import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { initNativeShell } from "./native";
import "./theme.css";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("missing #root");

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Landscape lock, hidden status bar, splash away — after first paint so
// the loading art hands over to the loading screen without a white flash.
// No-ops in a plain browser.
requestAnimationFrame(() => { void initNativeShell(); });
