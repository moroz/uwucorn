import {
  defineUwucornElements,
  parseTrailOptionsFromElement,
} from "./elements.js";
import { mountUnicornTrail } from "./trail.js";

export * from "./index.js";

defineUwucornElements();

if (typeof document !== "undefined") {
  const current = document.currentScript;
  if (
    current instanceof HTMLScriptElement &&
    current.hasAttribute("data-auto-mount")
  ) {
    const options = parseTrailOptionsFromElement(current, false, "data-");
    const start = () => mountUnicornTrail(options);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
      start();
    }
  }
}
