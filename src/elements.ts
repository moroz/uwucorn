import { TOGGLE_BUTTON_STYLES } from "./artwork.js";
import { resolveGait } from "./gaits.js";
import { bindToggleButton } from "./toggle.js";
import { mountUnicornTrail } from "./trail.js";
import type { UnicornTrailController, UnicornTrailOptions } from "./types.js";

function parseNumberAttr(el: Element, name: string): number | undefined {
  const raw = el.getAttribute(name);
  if (raw === null || raw.trim() === "") return undefined;
  const num = Number(raw);
  return Number.isFinite(num) ? num : undefined;
}

function parseBoolAttr(
  el: Element,
  positiveAttr: string,
  negativeAttr?: string,
): boolean | undefined {
  if (negativeAttr && el.hasAttribute(negativeAttr)) return false;
  const raw = el.getAttribute(positiveAttr);
  if (raw === null) return undefined;
  if (raw === "" || raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return undefined;
}

export function parseTrailOptionsFromElement(
  el: Element,
  defaultStorageKey: string | false = false,
  prefix = "",
): UnicornTrailOptions {
  const attr = (name: string) => `${prefix}${name}`;
  const options: UnicornTrailOptions = {};

  const gaitRaw = el.getAttribute(attr("gait"));
  if (gaitRaw !== null) options.gait = resolveGait(gaitRaw);

  const rainbow = parseBoolAttr(el, attr("rainbow"), attr("no-rainbow"));
  if (rainbow !== undefined) options.rainbow = rainbow;

  const zIndex = el.getAttribute(attr("z-index"));
  if (zIndex !== null && zIndex.trim() !== "") {
    const asNumber = Number(zIndex);
    options.zIndex = Number.isFinite(asNumber) ? asNumber : zIndex;
  }

  const scale = parseNumberAttr(el, attr("scale"));
  if (scale !== undefined) options.scale = scale;

  const paletteRaw = el.getAttribute(attr("palette"));
  if (paletteRaw !== null && paletteRaw.trim() !== "") {
    const colors = paletteRaw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (colors.length > 0) options.palette = colors;
  }

  const glitter = parseBoolAttr(el, attr("glitter"), attr("no-glitter"));
  if (glitter !== undefined) options.glitter = glitter;

  const touch = parseBoolAttr(el, attr("touch"), attr("no-touch"));
  if (touch !== undefined) options.touch = touch;

  const persistPile = parseBoolAttr(
    el,
    attr("persist-pile"),
    attr("no-persist-pile"),
  );
  if (persistPile !== undefined) options.persistPile = persistPile;

  const maxActive = parseNumberAttr(el, attr("max-active-particles"));
  if (maxActive !== undefined) options.maxActiveParticles = maxActive;

  const maxSettled = parseNumberAttr(el, attr("max-settled-flakes"));
  if (maxSettled !== undefined) options.maxSettledFlakes = maxSettled;

  const maxPileHeight = parseNumberAttr(el, attr("max-pile-height"));
  if (maxPileHeight !== undefined) options.maxPileHeight = maxPileHeight;

  const gallopDuration = parseNumberAttr(el, attr("gallop-duration"));
  if (gallopDuration !== undefined) options.gallopDuration = gallopDuration;

  const followOffsetY = parseNumberAttr(el, attr("follow-offset-y"));
  if (followOffsetY !== undefined) options.followOffsetY = followOffsetY;

  const idleRaw = el.getAttribute(attr("idle-fade-delay"));
  if (idleRaw !== null && idleRaw.trim() !== "") {
    if (idleRaw.trim().toLowerCase() === "infinity") {
      options.idleFadeDelay = Infinity;
    } else {
      const parsed = Number(idleRaw);
      if (Number.isFinite(parsed)) options.idleFadeDelay = parsed;
    }
  }

  const mediaQuery = el.getAttribute(attr("media-query"));
  if (mediaQuery !== null) {
    options.mediaQuery = mediaQuery === "false" ? false : mediaQuery;
  }

  const respectReducedMotion = parseBoolAttr(
    el,
    attr("respect-reduced-motion"),
  );
  if (respectReducedMotion !== undefined) {
    options.respectReducedMotion = respectReducedMotion;
  }

  const storageKey = el.getAttribute(attr("storage-key"));
  if (storageKey !== null) {
    options.storageKey =
      storageKey === "false" || storageKey === "" ? false : storageKey;
  } else if (defaultStorageKey !== false) {
    options.storageKey = defaultStorageKey;
  }

  if (el.hasAttribute(attr("disabled"))) {
    options.enabled = false;
  }

  return options;
}

const BaseElement: typeof HTMLElement =
  typeof HTMLElement !== "undefined"
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

abstract class UwucornElementBase extends BaseElement {
  protected _controller: UnicornTrailController | null = null;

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

export class UwucornTrailElement extends UwucornElementBase {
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
}

export class UwucornToggleElement extends UwucornElementBase {
  private _ownsController = false;
  private _unbind: (() => void) | null = null;
  private _button: HTMLButtonElement | null = null;

  connectedCallback(): void {
    if (this._controller) return;

    const shadow = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    if (!this._button) {
      shadow.innerHTML = "";
      const style = document.createElement("style");
      style.textContent = TOGGLE_BUTTON_STYLES;
      const button = document.createElement("button");
      button.type = "button";
      button.part.add("button");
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

    this._unbind = bindToggleButton(this._button, this._controller, {
      iconSize: parseNumberAttr(this, "icon-size"),
      label: this.getAttribute("label") ?? undefined,
      titleOn: this.getAttribute("title-on") ?? undefined,
      titleOff: this.getAttribute("title-off") ?? undefined,
      hideWhenUnavailable: !this.hasAttribute("always-show"),
      hiddenTarget: this,
    });
  }

  disconnectedCallback(): void {
    this._unbind?.();
    this._unbind = null;
    if (this._ownsController) {
      this._controller?.destroy();
    }
    this._controller = null;
    this._ownsController = false;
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
