import { renderUnicornIconMarkup } from "./artwork.js";
import { mountUnicornTrail } from "./trail.js";
import type { UnicornTrailController, UnicornTrailOptions } from "./types.js";

function parseNumberAttr(el: Element, name: string): number | undefined {
  const raw = el.getAttribute(name);
  if (raw === null || raw.trim() === "") return undefined;
  const num = Number(raw);
  return Number.isFinite(num) ? num : undefined;
}

function parseBoolFlag(
  el: Element,
  positiveAttr: string,
  negativeAttr: string,
): boolean | undefined {
  if (el.hasAttribute(negativeAttr)) return false;
  const raw = el.getAttribute(positiveAttr);
  if (raw === null) return undefined;
  if (raw === "" || raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return undefined;
}

export function parseTrailOptionsFromElement(
  el: Element,
  defaultStorageKey: string | false = false,
): UnicornTrailOptions {
  const options: UnicornTrailOptions = {};

  const zIndex = el.getAttribute("z-index");
  if (zIndex !== null && zIndex.trim() !== "") {
    const asNumber = Number(zIndex);
    options.zIndex = Number.isFinite(asNumber) ? asNumber : zIndex;
  }

  const scale = parseNumberAttr(el, "scale");
  if (scale !== undefined) options.scale = scale;

  const paletteRaw = el.getAttribute("palette");
  if (paletteRaw !== null && paletteRaw.trim() !== "") {
    const colors = paletteRaw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (colors.length > 0) options.palette = colors;
  }

  const glitter = parseBoolFlag(el, "glitter", "no-glitter");
  if (glitter !== undefined) options.glitter = glitter;

  const persistPile = parseBoolFlag(el, "persist-pile", "no-persist-pile");
  if (persistPile !== undefined) options.persistPile = persistPile;

  const maxActive = parseNumberAttr(el, "max-active-particles");
  if (maxActive !== undefined) options.maxActiveParticles = maxActive;

  const maxSettled = parseNumberAttr(el, "max-settled-flakes");
  if (maxSettled !== undefined) options.maxSettledFlakes = maxSettled;

  const gallopDuration = parseNumberAttr(el, "gallop-duration");
  if (gallopDuration !== undefined) options.gallopDuration = gallopDuration;

  const followOffsetY = parseNumberAttr(el, "follow-offset-y");
  if (followOffsetY !== undefined) options.followOffsetY = followOffsetY;

  const idleRaw = el.getAttribute("idle-fade-delay");
  if (idleRaw !== null && idleRaw.trim() !== "") {
    if (idleRaw.trim().toLowerCase() === "infinity") {
      options.idleFadeDelay = Infinity;
    } else {
      const parsed = Number(idleRaw);
      if (Number.isFinite(parsed)) options.idleFadeDelay = parsed;
    }
  }

  const mediaQuery = el.getAttribute("media-query");
  if (mediaQuery !== null) {
    options.mediaQuery = mediaQuery === "false" ? false : mediaQuery;
  }

  const respectReducedMotion = el.getAttribute("respect-reduced-motion");
  if (respectReducedMotion === "false") {
    options.respectReducedMotion = false;
  } else if (respectReducedMotion === "true") {
    options.respectReducedMotion = true;
  }

  const storageKey = el.getAttribute("storage-key");
  if (storageKey !== null) {
    options.storageKey =
      storageKey === "false" || storageKey === "" ? false : storageKey;
  } else if (defaultStorageKey !== false) {
    options.storageKey = defaultStorageKey;
  }

  if (el.hasAttribute("disabled")) {
    options.enabled = false;
  }

  return options;
}

const BaseElement: typeof HTMLElement =
  typeof HTMLElement !== "undefined"
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

export class UwucornTrailElement extends BaseElement {
  private _controller: UnicornTrailController | null = null;

  get controller(): UnicornTrailController | null {
    return this._controller;
  }

  get isEnabled(): boolean {
    return this._controller?.isEnabled() ?? false;
  }

  get isAvailable(): boolean {
    return this._controller?.isAvailable() ?? false;
  }

  get isRunning(): boolean {
    return this._controller?.isRunning() ?? false;
  }

  connectedCallback(): void {
    if (this._controller) return;
    const options = parseTrailOptionsFromElement(this, false);
    this._controller = mountUnicornTrail({
      ...options,
      onEnabledChange: (enabled) => {
        this.dispatchEvent(
          new CustomEvent("uwucorn-toggle", {
            detail: { enabled },
            bubbles: true,
          }),
        );
      },
      onRunningChange: (running) => {
        this.dispatchEvent(
          new CustomEvent("uwucorn-running", {
            detail: { running },
            bubbles: true,
          }),
        );
      },
      onAvailableChange: (available) => {
        this.dispatchEvent(
          new CustomEvent("uwucorn-available", {
            detail: { available },
            bubbles: true,
          }),
        );
      },
    });
  }

  disconnectedCallback(): void {
    this._controller?.destroy();
    this._controller = null;
  }

  enable(): void {
    this._controller?.enable();
  }

  disable(): void {
    this._controller?.disable();
  }

  toggle(): boolean {
    return this._controller?.toggle() ?? false;
  }

  clearPile(): void {
    this._controller?.clearPile();
  }
}

const TOGGLE_SHADOW_STYLES = `
:host {
	display: inline-block;
	line-height: 0;
}
:host([hidden]) {
	display: none;
}
button {
	display: inline-grid;
	place-items: center;
	width: var(--uwucorn-button-size, 44px);
	height: var(--uwucorn-button-size, 44px);
	padding: 0;
	border: 0;
	background: transparent;
	color: inherit;
	cursor: pointer;
	border-radius: var(--uwucorn-button-radius, 8px);
}
button:focus-visible {
	outline: 2px solid currentColor;
	outline-offset: 2px;
}
`;

export class UwucornToggleElement extends BaseElement {
  private _controller: UnicornTrailController | null = null;
  private _ownsController = false;
  private _unsubscribe: (() => void) | null = null;
  private _button: HTMLButtonElement | null = null;
  private _renderedEnabled: boolean | null = null;

  get controller(): UnicornTrailController | null {
    return this._controller;
  }

  connectedCallback(): void {
    if (this._controller) return;

    const shadow = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    if (!this._button) {
      shadow.innerHTML = "";
      const style = document.createElement("style");
      style.textContent = TOGGLE_SHADOW_STYLES;
      const button = document.createElement("button");
      button.type = "button";
      button.part.add("button");
      button.addEventListener("click", () => {
        this._controller?.toggle();
      });
      shadow.appendChild(style);
      shadow.appendChild(button);
      this._button = button;
    }

    const forId = this.getAttribute("for");
    const linked = forId ? document.getElementById(forId) : null;
    if (linked && linked instanceof UwucornTrailElement && linked.controller) {
      this._controller = linked.controller;
      this._ownsController = false;
    } else {
      const options = parseTrailOptionsFromElement(this, "uwucorn");
      this._controller = mountUnicornTrail({
        ...options,
        onEnabledChange: (enabled) => {
          this.dispatchEvent(
            new CustomEvent("uwucorn-toggle", {
              detail: { enabled },
              bubbles: true,
            }),
          );
        },
      });
      this._ownsController = true;
    }

    const iconSize = parseNumberAttr(this, "icon-size") ?? 28;
    const label = this.getAttribute("label") ?? "Unicorn cursor trail";
    const titleOn = this.getAttribute("title-on") ?? "Hide unicorn and glitter";
    const titleOff =
      this.getAttribute("title-off") ?? "Show unicorn and glitter";
    const alwaysShow = this.hasAttribute("always-show");

    const sync = (): void => {
      if (!this._button || !this._controller) return;
      const enabled = this._controller.isEnabled();
      const available = this._controller.isAvailable();

      this._button.setAttribute("aria-label", label);
      this._button.setAttribute("aria-pressed", String(enabled));
      this._button.title = enabled ? titleOn : titleOff;

      if (!alwaysShow) {
        this.hidden = !available;
      }

      if (this._renderedEnabled !== enabled) {
        this._renderedEnabled = enabled;
        this._button.innerHTML = renderUnicornIconMarkup({
          enabled,
          size: iconSize,
        });
      }
    };

    this._renderedEnabled = null;
    this._unsubscribe = this._controller.subscribe(sync);
    sync();
  }

  disconnectedCallback(): void {
    this._unsubscribe?.();
    this._unsubscribe = null;
    if (this._ownsController) {
      this._controller?.destroy();
    }
    this._controller = null;
    this._ownsController = false;
  }

  enable(): void {
    this._controller?.enable();
  }

  disable(): void {
    this._controller?.disable();
  }

  toggle(): boolean {
    return this._controller?.toggle() ?? false;
  }

  clearPile(): void {
    this._controller?.clearPile();
  }
}

export interface DefineUwucornElementsOptions {
  trailTag?: string;
  toggleTag?: string;
}

export function defineUwucornElements(
  options: DefineUwucornElementsOptions = {},
): void {
  if (typeof customElements === "undefined") return;
  const trailTag = options.trailTag ?? "uwucorn-trail";
  const toggleTag = options.toggleTag ?? "uwucorn-toggle";

  if (!customElements.get(trailTag)) {
    customElements.define(trailTag, UwucornTrailElement);
  }
  if (!customElements.get(toggleTag)) {
    customElements.define(toggleTag, UwucornToggleElement);
  }
}
