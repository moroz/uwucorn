import { renderUnicornIconMarkup } from "./artwork.js";
import { mountUnicornTrail } from "./trail.js";
import type {
  UnicornToggleController,
  UnicornToggleOptions,
  UnicornTrailController,
  UnicornTrailOptions,
} from "./types.js";

export interface BindToggleButtonOptions {
  iconSize?: number;
  label?: string;
  titleOn?: string;
  titleOff?: string;
  hideWhenUnavailable?: boolean;
  hiddenTarget?: HTMLElement;
}

export function bindToggleButton(
  button: HTMLButtonElement,
  trail: UnicornTrailController,
  options: BindToggleButtonOptions = {},
): () => void {
  const {
    iconSize = 28,
    label = "Unicorn cursor trail",
    titleOn = "Hide unicorn and glitter",
    titleOff = "Show unicorn and glitter",
    hideWhenUnavailable = true,
    hiddenTarget = button,
  } = options;

  button.setAttribute("aria-label", label);
  let renderedEnabled: boolean | null = null;

  const sync = (): void => {
    const enabled = trail.isEnabled();
    const available = trail.isAvailable();

    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled ? titleOn : titleOff;

    if (hideWhenUnavailable) {
      hiddenTarget.hidden = !available;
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
  const unsubscribe = trail.subscribe(sync);
  sync();

  return () => {
    button.removeEventListener("click", onClick);
    unsubscribe();
  };
}

export function createUnicornToggle(
  options: UnicornToggleOptions = {},
): UnicornToggleController {
  if (typeof document === "undefined") {
    throw new Error(
      "createUnicornToggle() requires a browser DOM environment.",
    );
  }

  const {
    target,
    controller: externalController,
    iconSize,
    label,
    titleOn,
    titleOff,
    hideWhenUnavailable,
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
  button.setAttribute("data-uwucorn-toggle", "");

  if (className) {
    button.className = className;
  }

  if (styled) {
    Object.assign(button.style, {
      display: "inline-grid",
      placeItems: "center",
      width: "44px",
      height: "44px",
      padding: "0",
      border: "0",
      background: "transparent",
      color: "inherit",
      cursor: "pointer",
    });
  }

  const unbind = bindToggleButton(button, trail, {
    iconSize,
    label,
    titleOn,
    titleOff,
    hideWhenUnavailable,
  });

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
      unbind();
      if (target && button.parentElement === target) {
        button.remove();
      }
      if (ownsController) {
        trail.destroy();
      }
    },
  };
}
