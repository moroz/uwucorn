import markup from "./demo.html?raw";
import styles from "./demo.css?inline";
import { resolveGait } from "./gaits.js";
import { createPalettePicker } from "./picker.js";
import { mountUnicornTrail } from "./trail.js";
import type { UnicornTrailController, UnicornTrailOptions } from "./types.js";

export interface UnicornDemoOptions {
  /** Overrides keyed by the English UI text. Missing strings use English. */
  messages?: Readonly<Record<string, string>>;
  /** Persist the on/off switch in sessionStorage. Off by default. */
  storageKey?: string | false;
  /** Called on mount and whenever the settings or pointer availability change. */
  onChange?: (settings: UnicornTrailOptions, active: boolean) => void;
}

/** Mount an isolated playground with its own trail. Call destroy on unmount. */
export function mountUnicornDemo(
  target: HTMLElement,
  options: UnicornDemoOptions = {},
) {
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${styles}</style>${markup}`;
  const t = (text: string) => options.messages?.[text] ?? text;
  if (options.messages) {
    // Translate only static labels. Keep values, IDs and code independent of locale.
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement?.tagName === "STYLE") continue;
      const label = node.textContent?.trim();
      if (label) node.textContent = t(label);
    }
    for (const element of root.querySelectorAll(
      "[aria-label], [placeholder]",
    )) {
      for (const attr of ["aria-label", "placeholder"]) {
        const value = element.getAttribute(attr);
        if (value) element.setAttribute(attr, t(value));
      }
    }
  }
  target.appendChild(host);

  const get = <T extends HTMLElement>(id: string) =>
    root.getElementById(id) as T;
  const enabled = get<HTMLInputElement>("enabled");
  const gait = get<HTMLSelectElement>("gait");
  const scale = get<HTMLInputElement>("scale");
  const rainbow = get<HTMLInputElement>("rainbow");
  const glitter = get<HTMLInputElement>("glitter");
  const swatches = get<HTMLDivElement>("swatches");
  const clear = get<HTMLButtonElement>("clear");
  const touch = window.matchMedia("(pointer: coarse)");
  const palette = createPalettePicker(root, t, () => {
    showColors();
    rebuild();
  });

  let trail: UnicornTrailController | undefined;
  let timer: number | undefined;

  function settings(): UnicornTrailOptions {
    const result: UnicornTrailOptions = { scale: scale.valueAsNumber };
    if (palette.value !== "CONFETTI") result.palette = palette.colors;
    if (!glitter.checked) result.glitter = false;
    if (gait.value !== "auto") result.gait = resolveGait(gait.value);
    if (rainbow.checked) result.rainbow = true;
    return result;
  }

  function statusMessage(available: boolean): string {
    if (!available) return "Reduced motion is on. The trail is paused.";
    if (!enabled.checked) return "Turn on the unicorn to try the trail.";
    if (touch.matches) {
      if (!glitter.checked) {
        return "Tap or drag to try the unicorn without glitter.";
      }
      return "Tap or drag along the bottom edge to kick up the glitter pile.";
    }
    if (!glitter.checked) {
      return "Move your cursor to try the unicorn without glitter.";
    }
    return "Move your cursor along the bottom edge to kick up the glitter pile.";
  }

  function updateStatus() {
    if (!trail) return;
    const available = trail.isAvailable();
    const active = available && enabled.checked;
    get("status").textContent = t(statusMessage(available));
    options.onChange?.(settings(), active);
  }

  function rebuild() {
    trail?.destroy();
    trail = mountUnicornTrail({
      ...settings(),
      enabled: enabled.checked,
      mediaQuery: false,
      storageKey: options.storageKey,
      onAvailableChange: updateStatus,
    });
    enabled.checked = trail.isEnabled();
    get<HTMLOutputElement>("value").value =
      scale.valueAsNumber.toFixed(1) + "×";
    scale.style.setProperty(
      "--percent",
      ((scale.valueAsNumber - Number(scale.min)) /
        (Number(scale.max) - Number(scale.min))) *
        100 +
        "%",
    );
    updateStatus();
  }

  function showColors() {
    swatches.replaceChildren();
    palette.colors.forEach((color, i) => {
      const input = document.createElement("input");
      input.type = "color";
      input.value = color;
      input.setAttribute("aria-label", t("Glitter color") + " " + (i + 1));
      swatches.append(input);
    });
  }

  swatches.oninput = () => {
    palette.setCustom(
      Array.from(swatches.querySelectorAll("input"), (el) => el.value),
    );
    rebuild();
  };
  enabled.onchange = () => {
    if (enabled.checked) trail?.enable();
    else trail?.disable();
    updateStatus();
  };
  scale.addEventListener("input", rebuild);
  gait.addEventListener("change", rebuild);
  rainbow.addEventListener("change", rebuild);
  glitter.addEventListener("change", rebuild);
  clear.onclick = () => {
    trail?.clearPile();
    clear.dataset.note = t("Pile cleared");
    window.clearTimeout(timer);
    timer = window.setTimeout(() => delete clear.dataset.note, 1700);
  };
  touch.addEventListener("change", updateStatus);
  showColors();
  rebuild();

  return {
    destroy() {
      touch.removeEventListener("change", updateStatus);
      window.clearTimeout(timer);
      trail?.destroy();
      trail = undefined;
      palette.destroy();
      host.remove();
    },
  };
}
