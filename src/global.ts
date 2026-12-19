import { defineUwucornElements } from "./elements.js";
import { mountUnicornTrail } from "./trail.js";
import type { UnicornTrailOptions } from "./types.js";

export * from "./index.js";

defineUwucornElements();

function parseScriptOptions(script: HTMLScriptElement): UnicornTrailOptions {
  const options: UnicornTrailOptions = {};

  const zIndex = script.dataset.zIndex;
  if (zIndex) {
    const asNumber = Number(zIndex);
    options.zIndex = Number.isFinite(asNumber) ? asNumber : zIndex;
  }

  if (script.dataset.scale) {
    const scale = Number(script.dataset.scale);
    if (Number.isFinite(scale)) options.scale = scale;
  }

  if (script.dataset.palette) {
    const colors = script.dataset.palette
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    if (colors.length > 0) options.palette = colors;
  }

  if ("noGlitter" in script.dataset || script.dataset.glitter === "false") {
    options.glitter = false;
  }

  if (script.dataset.mediaQuery !== undefined) {
    options.mediaQuery =
      script.dataset.mediaQuery === "false" ? false : script.dataset.mediaQuery;
  }

  if (script.dataset.storageKey !== undefined) {
    options.storageKey =
      script.dataset.storageKey === "false" || script.dataset.storageKey === ""
        ? false
        : script.dataset.storageKey;
  }

  return options;
}

if (typeof document !== "undefined") {
  const current = document.currentScript;
  if (
    current instanceof HTMLScriptElement &&
    current.hasAttribute("data-auto-mount")
  ) {
    const options = parseScriptOptions(current);
    const start = () => {
      mountUnicornTrail(options);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
      start();
    }
  }
}
