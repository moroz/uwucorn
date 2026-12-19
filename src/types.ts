import type { UnicornGait } from "./gaits.js";

export interface UnicornTrailOptions {
  /**
   * Element where the fixed overlay host is appended.
   * Defaults to `document.body`.
   */
  container?: HTMLElement;
  /**
   * CSS `z-index` for the overlay layer.
   * Defaults to `30`.
   */
  zIndex?: number | string;
  /**
   * Scale multiplier for the unicorn companion (1 = 58x48px).
   * Defaults to `1`.
   */
  scale?: number;
  /**
   * Glitter particle color palette.
   * Defaults to `DEFAULT_PALETTE`.
   */
  palette?: readonly string[];
  /** Defaults to "auto", choosing a gait by distance from the follow target. */
  gait?: UnicornGait;
  /** Draw a fading rainbow behind the tail, independently of glitter. */
  rainbow?: boolean;
  /**
   * Whether to emit sparkly glitter particles and build the bottom dust pile.
   * Defaults to `true`.
   */
  glitter?: boolean;
  /**
   * Preserve the settled glitter pile in memory across toggle/remount within the same page session.
   * Defaults to `true`.
   */
  persistPile?: boolean;
  /**
   * Maximum simultaneous airborne/sliding glitter particles.
   * Defaults to `420`.
   */
  maxActiveParticles?: number;
  /**
   * Maximum settled glitter flakes kept in the pile.
   * Defaults to `16000`.
   */
  maxSettledFlakes?: number;
  /**
   * Optional maximum height of the settled glitter pile in pixels.
   * Defaults to the full viewport height.
   */
  maxPileHeight?: number;
  /**
   * Override the selected gait’s stride duration in seconds.
   */
  gallopDuration?: number;
  /**
   * Vertical offset below the pointer cursor in pixels.
   * Defaults to `34`.
   */
  followOffsetY?: number;
  /**
   * Seconds before the unicorn fades out after the pointer stops moving.
   * Pass `Infinity` to keep the unicorn visible while idle.
   * Defaults to `1.0`.
   */
  idleFadeDelay?: number;
  /**
   * Follow touch taps and drags on touchscreens.
   * Defaults to `true`.
   */
  touch?: boolean;
  /**
   * Respect `(prefers-reduced-motion: reduce)`.
   * Defaults to `true`.
   */
  respectReducedMotion?: boolean;
  /**
   * Media query controlling when the trail is available.
   * Defaults to `DEFAULT_MEDIA_QUERY`. Pass `false` to disable viewport/pointer gating.
   */
  mediaQuery?: string | false;
  /**
   * Initial enabled state (used when `storageKey` is unset or has no saved value).
   * Defaults to `true`.
   */
  enabled?: boolean;
  /**
   * Optional Web Storage key to persist `"on"` / `"off"` across navigations.
   * Defaults to `false` in `mountUnicornTrail` and `"uwucorn"` in `createUnicornToggle`.
   */
  storageKey?: string | false;
  /**
   * Web Storage backend used when `storageKey` is set.
   * Defaults to `window.sessionStorage`.
   */
  storage?: Pick<Storage, "getItem" | "setItem"> | null;
  /**
   * Called whenever the unicorn starts or stops moving.
   */
  onRunningChange?: (running: boolean) => void;
  /**
   * Called whenever media query / reduced-motion availability changes.
   */
  onAvailableChange?: (available: boolean) => void;
  /**
   * Called whenever the enabled state changes.
   */
  onEnabledChange?: (enabled: boolean) => void;
}

export interface UnicornTrailState {
  readonly enabled: boolean;
  readonly available: boolean;
  readonly running: boolean;
}

export interface UnicornTrailController {
  /** Enable the unicorn trail. */
  enable(): void;
  /** Disable the unicorn trail. */
  disable(): void;
  /** Toggle enabled state and return the new value. */
  toggle(): boolean;
  /** Clear all settled glitter flakes from the pile. */
  clearPile(): void;
  /** Whether the trail is currently enabled. */
  isEnabled(): boolean;
  /** Whether the current environment matches the media query and motion preferences. */
  isAvailable(): boolean;
  /** Whether the unicorn is currently moving. */
  isRunning(): boolean;
  /** Return a snapshot of the current trail state. */
  getState(): UnicornTrailState;
  /** Subscribe to changes in enabled, available, or running state. Returns an unsubscribe function. */
  subscribe(listener: (state: UnicornTrailState) => void): () => void;
  /** Unmount the overlay and remove all event listeners. */
  destroy(): void;
}

export interface UnicornIconOptions {
  /** Whether the unicorn is enabled (false adds the red prohibition ring & slash). Defaults to `true`. */
  enabled?: boolean;
  /** Width and height of the SVG icon in pixels. Defaults to `28`. */
  size?: number;
}

export interface UnicornToggleOptions extends UnicornTrailOptions {
  /**
   * Optional element to append the toggle button into.
   */
  target?: HTMLElement;
  /**
   * Bind the toggle button to an existing trail controller instead of creating a new one.
   */
  controller?: UnicornTrailController;
  /**
   * Width and height of the unicorn icon inside the button in pixels.
   * Defaults to `28`.
   */
  iconSize?: number;
  /**
   * Accessible button label (`aria-label`).
   * Defaults to `"Unicorn cursor trail"`.
   */
  label?: string;
  /**
   * Tooltip (`title`) when enabled.
   * Defaults to `"Hide unicorn and glitter"`.
   */
  titleOn?: string;
  /**
   * Tooltip (`title`) when disabled.
   * Defaults to `"Show unicorn and glitter"`.
   */
  titleOff?: string;
  /**
   * Hide the button automatically when the trail is unavailable (e.g. touch device or reduced motion).
   * Defaults to `true`.
   */
  hideWhenUnavailable?: boolean;
  /**
   * Optional CSS class name added to the `<button>` element.
   */
  className?: string;
  /**
   * Apply default button reset/layout styles (44x44 grid centered transparent button).
   * Defaults to `true`.
   */
  styled?: boolean;
}

export interface UnicornToggleController {
  /** The rendered toggle `<button>` element. */
  readonly element: HTMLButtonElement;
  /** The underlying trail controller. */
  readonly trail: UnicornTrailController;
  /** Remove listeners and clean up. Also destroys the trail controller if created by this toggle. */
  destroy(): void;
}
