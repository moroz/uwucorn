import gallopingUnicornSvg from "./assets/galloping-unicorn.svg?raw";
import toggleButtonCss from "./assets/toggle-button.css?inline";
import trailOverlayCss from "./assets/trail-overlay.css?inline";
import unicornIconOffSvg from "./assets/unicorn-icon-off.svg?raw";
import unicornIconOnSvg from "./assets/unicorn-icon-on.svg?raw";
import type { UnicornIconOptions } from "./types.js";

export const GALLOPING_UNICORN_SVG: string = gallopingUnicornSvg;
export const TRAIL_OVERLAY_STYLES: string = trailOverlayCss;
export const TOGGLE_BUTTON_STYLES: string = toggleButtonCss;

export function renderUnicornIconMarkup(
  options: UnicornIconOptions = {},
): string {
  const enabled = options.enabled ?? true;
  const size = options.size ?? 28;
  const base = enabled ? unicornIconOnSvg : unicornIconOffSvg;
  return base
    .replace(/\bwidth="[^"]*"/, `width="${size}"`)
    .replace(/\bheight="[^"]*"/, `height="${size}"`);
}

export function createUnicornIcon(
  options: UnicornIconOptions = {},
): SVGSVGElement {
  if (typeof document === "undefined") {
    throw new Error("createUnicornIcon() requires a browser DOM environment.");
  }
  const template = document.createElement("template");
  template.innerHTML = renderUnicornIconMarkup(options);
  return template.content.firstElementChild as SVGSVGElement;
}
