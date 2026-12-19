import { renderUnicornIconMarkup } from "./artwork.js";
import { mountUnicornTrail } from "./trail.js";
import type {
  UnicornToggleController,
  UnicornToggleOptions,
  UnicornTrailOptions,
} from "./types.js";

export function createUnicornToggle(
  options: UnicornToggleOptions = {},
): UnicornToggleController {
  if (typeof document === "undefined") {
    throw new Error("createUnicornToggle() requires a browser DOM environment.");
  }

  const {
    target,
    controller: externalController,
    iconSize = 28,
    label = "Unicorn cursor trail",
    titleOn = "Hide unicorn and glitter",
    titleOff = "Show unicorn and glitter",
    hideWhenUnavailable = true,
    className,
    styled = true,
    ...trailOptions
  } = options;

  const ownsController = !externalController;
  const resolvedTrailOptions: UnicornTrailOptions = {
    storageKey: "uwucorn",
    ...trailOptions,
  };
  const trail = externalController ?? mountUnicornTrail(resolvedTrailOptions);

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.setAttribute("data-uwucorn-toggle", "");

  if (className) {
    button.className = className;
  }

  if (styled) {
    button.style.display = "inline-grid";
    button.style.placeItems = "center";
    button.style.width = "44px";
    button.style.height = "44px";
    button.style.padding = "0";
    button.style.border = "0";
    button.style.background = "transparent";
    button.style.color = "inherit";
    button.style.cursor = "pointer";
  }

  let renderedEnabled: boolean | null = null;

  const syncButton = (): void => {
    const enabled = trail.isEnabled();
    const available = trail.isAvailable();

    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled ? titleOn : titleOff;

    if (hideWhenUnavailable) {
      button.hidden = !available;
    }

    if (renderedEnabled !== enabled) {
      renderedEnabled = enabled;
      button.innerHTML = renderUnicornIconMarkup({ enabled, size: iconSize });
    }
  };

  const onClick = (): void => {
    trail.toggle();
  };

  button.addEventListener("click", onClick);
  const unsubscribe = trail.subscribe(syncButton);
  syncButton();

  if (target) {
    target.appendChild(button);
  }

  let destroyed = false;

  return {
    element: button,
    trail,
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      button.removeEventListener("click", onClick);
      unsubscribe();
      if (target && button.parentElement === target) {
        button.remove();
      }
      if (ownsController) {
        trail.destroy();
      }
    },
  };
}
