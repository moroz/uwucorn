import { GALLOPING_UNICORN_SVG, TRAIL_OVERLAY_STYLES } from "./artwork.js";
import {
  GAITS,
  gaitForDistance,
  resolveGait,
  type FixedGait,
  type UnicornGait,
} from "./gaits.js";
import {
  clearSharedPile,
  configureOverlayCanvas,
  GlitterField,
  resetPersistedPile,
  type CompanionPose,
} from "./glitter.js";
import { DEFAULT_PALETTE } from "./palettes.js";
import { Rainbow } from "./rainbow.js";
import type {
  UnicornTrailController,
  UnicornTrailOptions,
  UnicornTrailState,
} from "./types.js";

export { resetPersistedPile };

export const DEFAULT_MEDIA_QUERY = "(prefers-reduced-motion: no-preference)";

const BASE_COMPANION_W = 58;
const BASE_COMPANION_H = 48;
const VIEWPORT_MARGIN = 6;
const BOTTOM_MARGIN = 2;

const SPRING_OMEGA = 12.5;
const MAX_SPEED = 1350;
const FLIP_VX_THRESHOLD = 22;
const MAX_PITCH_RAD = 0.56; // ~32 deg, keeps the unicorn upright
const PITCH_SMOOTH_RATE = 13;

const RUN_START_SPEED = 16;
const RUN_STOP_SPEED = 7;
const FADE_IN_RATE = 7.5;
const FADE_OUT_RATE = 2.2;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

interface MountedSession {
  clearPile(): void;
  unmount(): void;
}

interface ResolvedConfig {
  container: HTMLElement | undefined;
  zIndex: number | string;
  scale: number;
  palette: readonly string[];
  glitter: boolean;
  persistPile: boolean;
  maxActiveParticles: number;
  maxSettledFlakes: number;
  maxPileHeight: number | undefined;
  gait: UnicornGait;
  rainbow: boolean;
  strideDuration: number | undefined;
  followOffsetY: number;
  idleFadeDelay: number;
  touch: boolean;
}

function mountOverlaySession(
  config: ResolvedConfig,
  setRunning: (value: boolean) => void,
): MountedSession {
  const parent = config.container ?? document.body ?? document.documentElement;
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.setAttribute("data-uwucorn-trail", "");
  host.style.position = "fixed";
  host.style.inset = "0";
  host.style.pointerEvents = "none";
  host.style.overflow = "hidden";
  host.style.zIndex = String(config.zIndex);

  const companionW = BASE_COMPANION_W * config.scale;
  const companionH = BASE_COMPANION_H * config.scale;
  const halfW = companionW / 2;
  const halfH = companionH / 2;

  const root =
    typeof host.attachShadow === "function"
      ? host.attachShadow({ mode: "open" })
      : host;

  const style = document.createElement("style");
  style.textContent = TRAIL_OVERLAY_STYLES;
  root.appendChild(style);

  const layer = document.createElement("div");
  layer.className = "trail";
  layer.setAttribute("aria-hidden", "true");

  const companion = document.createElement("div");
  companion.className = "companion";
  companion.style.setProperty("--uwucorn-width", `${companionW}px`);
  companion.style.setProperty("--uwucorn-height", `${companionH}px`);
  companion.innerHTML = GALLOPING_UNICORN_SVG;

  const unicornSvg = companion.querySelector("svg");
  let gait: FixedGait = config.gait === "auto" ? "walk" : config.gait;
  let strideDuration = config.strideDuration ?? GAITS[gait].duration;
  let stridePhase = 0;

  const applyGait = (next: FixedGait): void => {
    gait = next;
    strideDuration = config.strideDuration ?? GAITS[gait].duration;
    unicornSvg?.setAttribute("data-gait", gait);
    unicornSvg?.style.setProperty("--gallop-duration", `${strideDuration}s`);
  };
  applyGait(gait);

  layer.appendChild(companion);
  root.appendChild(layer);
  parent.appendChild(host);

  const measureViewport = (): { w: number; h: number; dpr: number } => ({
    w: Math.max(1, Math.round(host.clientWidth || window.innerWidth)),
    h: Math.max(1, Math.round(host.clientHeight || window.innerHeight)),
    dpr: Math.min(window.devicePixelRatio || 1, 2),
  });

  let { w: vw, h: vh, dpr } = measureViewport();
  const palette = config.palette.length > 0 ? config.palette : DEFAULT_PALETTE;
  const scale = config.scale;

  const glitter = config.glitter
    ? new GlitterField({
        width: vw,
        height: vh,
        dpr,
        scale,
        palette,
        persistPile: config.persistPile,
        maxActiveParticles: config.maxActiveParticles,
        maxSettledFlakes: config.maxSettledFlakes,
        maxPileHeight: config.maxPileHeight,
      })
    : null;

  if (glitter) {
    layer.insertBefore(glitter.settledCanvas, companion);
  }

  let activeCanvas: HTMLCanvasElement | null = null;
  let activeCtx: CanvasRenderingContext2D | null = null;
  if (config.glitter || config.rainbow) {
    activeCanvas = document.createElement("canvas");
    configureOverlayCanvas(activeCanvas);
    activeCanvas.width = Math.max(1, Math.round(vw * dpr));
    activeCanvas.height = Math.max(1, Math.round(vh * dpr));
    layer.insertBefore(activeCanvas, companion);
    activeCtx = activeCanvas.getContext("2d");
  }

  const rainbow = config.rainbow ? new Rainbow() : null;

  // Companion physics state
  let hasPosition = false;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let speed = 0;
  let targetX = 0;
  let targetY = 0;
  let facing: 1 | -1 = 1;
  let pitch = 0;
  let opacity = 0;
  let running = false;
  let idleElapsed = config.idleFadeDelay;

  let rafId = 0;
  let lastTime = 0;
  let destroyed = false;

  const localToWorld = (localX: number, localY: number): [number, number] => {
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    // Transform order matches CSS: translate3d(x, y) scaleX(facing) rotate(pitch)
    const rx = localX * cosP - localY * sinP;
    const ry = localX * sinP + localY * cosP;
    return [x + facing * rx, y + ry];
  };

  const worldToLocal = (wx: number, wy: number): [number, number] => {
    const dx = (wx - x) * facing;
    const dy = wy - y;
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    return [dx * cosP + dy * sinP, -dx * sinP + dy * cosP];
  };

  const pose: CompanionPose = {
    get x() {
      return x;
    },
    get y() {
      return y;
    },
    get vx() {
      return vx;
    },
    get vy() {
      return vy;
    },
    get speed() {
      return speed;
    },
    get facing() {
      return facing;
    },
    get pitch() {
      return pitch;
    },
    get opacity() {
      return opacity;
    },
    get hasPosition() {
      return hasPosition;
    },
    get running() {
      return running;
    },
    localToWorld,
    worldToLocal,
  };

  const updateRunning = (next: boolean): void => {
    if (running !== next) {
      running = next;
      if (next) stridePhase = 0;
      unicornSvg?.classList.toggle("running", next);
      setRunning(next);
    }
  };

  const renderCompanion = (): void => {
    const tx = (x - halfW).toFixed(2);
    const ty = (y - halfH).toFixed(2);
    const deg = ((pitch * 180) / Math.PI).toFixed(2);
    companion.style.transform = `translate3d(${tx}px, ${ty}px, 0) scaleX(${facing}) rotate(${deg}deg)`;
    companion.style.opacity = opacity.toFixed(3);
  };

  const renderActiveLayer = (): void => {
    if (!activeCtx || !activeCanvas) return;
    activeCtx.setTransform(1, 0, 0, 1, 0, 0);
    activeCtx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
    if (!rainbow?.visible && !glitter?.hasActive) return;

    activeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rainbow?.draw(activeCtx, scale);
    glitter?.drawActive(activeCtx);
  };

  const step = (now: number): void => {
    rafId = 0;
    if (destroyed) return;

    const dt =
      lastTime === 0 ? 1 / 60 : clamp((now - lastTime) / 1000, 0.001, 0.05);
    lastTime = now;
    speed = 0;

    if (hasPosition) {
      // Critically damped spring toward follow target
      const dx = targetX - x;
      const dy = targetY - y;
      const ax = SPRING_OMEGA * SPRING_OMEGA * dx - 2 * SPRING_OMEGA * vx;
      const ay = SPRING_OMEGA * SPRING_OMEGA * dy - 2 * SPRING_OMEGA * vy;
      vx += ax * dt;
      vy += ay * dt;

      speed = Math.hypot(vx, vy);
      if (speed > MAX_SPEED) {
        const ratio = MAX_SPEED / speed;
        vx *= ratio;
        vy *= ratio;
        speed = MAX_SPEED;
      }

      x = clamp(
        x + vx * dt,
        halfW + VIEWPORT_MARGIN,
        vw - halfW - VIEWPORT_MARGIN,
      );
      y = clamp(
        y + vy * dt,
        halfH + VIEWPORT_MARGIN,
        vh - halfH - BOTTOM_MARGIN,
      );

      const dist = Math.hypot(targetX - x, targetY - y);

      if (vx > FLIP_VX_THRESHOLD) facing = 1;
      else if (vx < -FLIP_VX_THRESHOLD) facing = -1;

      const pitchWeight = clamp((speed - 16) / 70, 0, 1);
      const rawPitch = Math.atan2(vy, Math.max(Math.abs(vx), 90));
      const targetPitch =
        clamp(rawPitch, -MAX_PITCH_RAD, MAX_PITCH_RAD) * pitchWeight;
      pitch += (targetPitch - pitch) * (1 - Math.exp(-PITCH_SMOOTH_RATE * dt));

      if (config.gait === "auto") {
        const next = gaitForDistance(dist, gait);
        if (next !== gait) {
          applyGait(next);
          if (running) {
            for (const animation of unicornSvg?.getAnimations?.({
              subtree: true,
            }) ?? []) {
              animation.currentTime = stridePhase * strideDuration * 1000;
            }
          }
        }
      }

      if (!running && (speed > RUN_START_SPEED || dist > 8)) {
        updateRunning(true);
      } else if (running && speed < RUN_STOP_SPEED && dist < 3) {
        updateRunning(false);
        vx = 0;
        vy = 0;
      }

      if (running) {
        stridePhase = (stridePhase + dt / strideDuration) % 1;
        idleElapsed = 0;
        opacity = Math.min(1, opacity + FADE_IN_RATE * dt);
      } else {
        idleElapsed += dt;
        if (idleElapsed >= config.idleFadeDelay) {
          opacity = Math.max(0, opacity - FADE_OUT_RATE * dt);
        } else {
          opacity = Math.min(1, opacity + FADE_IN_RATE * dt);
        }
      }

      if (rainbow) {
        const [tailX, tailY] = localToWorld(-19 * scale, 4 * scale);
        rainbow.update(dt, tailX, tailY, running, facing);
      }

      const beats = GAITS[gait].beats;
      glitter?.emit(pose, beats, stridePhase, dt);
      glitter?.kickSettled(pose, beats, stridePhase);
      renderCompanion();
    }

    glitter?.step(dt, pose);
    renderActiveLayer();

    const shouldContinue =
      rainbow?.visible ||
      glitter?.hasActive ||
      running ||
      (opacity > 0 && Number.isFinite(config.idleFadeDelay)) ||
      (hasPosition &&
        Number.isFinite(config.idleFadeDelay) &&
        idleElapsed < config.idleFadeDelay);

    if (shouldContinue) {
      rafId = window.requestAnimationFrame(step);
    } else {
      lastTime = 0;
    }
  };

  const ensureLoop = (): void => {
    if (destroyed || rafId !== 0) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(step);
  };

  const handlePointer = (
    event: PointerEvent,
    isTapStart: boolean,
  ): void => {
    const isTouch = event.pointerType === "touch";
    if (isTouch && !config.touch) return;
    if (event.isPrimary === false) return;

    // Position below mouse cursors, but above touch points so fingers don't cover the unicorn.
    const offsetY = isTouch ? -config.followOffsetY : config.followOffsetY;
    targetX = clamp(
      event.clientX,
      halfW + VIEWPORT_MARGIN,
      vw - halfW - VIEWPORT_MARGIN,
    );
    targetY = clamp(
      event.clientY + offsetY,
      halfH + VIEWPORT_MARGIN,
      vh - halfH - BOTTOM_MARGIN,
    );

    if (!hasPosition) {
      if (isTouch && isTapStart) {
        // Enter from slightly off to the side so even a single tap animates.
        const entryOffset = targetX > vw / 2 ? -96 * scale : 96 * scale;
        x = clamp(
          targetX + entryOffset,
          halfW + VIEWPORT_MARGIN,
          vw - halfW - VIEWPORT_MARGIN,
        );
        facing = targetX >= x ? 1 : -1;
      } else {
        x = targetX;
      }
      y = targetY;
      vx = 0;
      vy = 0;
      hasPosition = true;
    } else if (opacity <= 0.001) {
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);
      if (dist > 180) {
        const snapScale = 64 / dist;
        x = targetX - dx * snapScale;
        y = targetY - dy * snapScale;
        vx = 0;
        vy = 0;
      }
    }

    idleElapsed = 0;
    ensureLoop();
  };

  const onPointerMove = (event: PointerEvent): void => {
    handlePointer(event, false);
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === "mouse") return;
    handlePointer(event, true);
  };

  const onResize = (): void => {
    const next = measureViewport();
    if (next.w === vw && next.h === vh && next.dpr === dpr) return;

    vw = next.w;
    vh = next.h;
    dpr = next.dpr;

    glitter?.resize(vw, vh, dpr);
    if (activeCanvas) {
      activeCanvas.width = Math.max(1, Math.round(vw * dpr));
      activeCanvas.height = Math.max(1, Math.round(vh * dpr));
    }

    if (hasPosition) {
      targetX = clamp(
        targetX,
        halfW + VIEWPORT_MARGIN,
        vw - halfW - VIEWPORT_MARGIN,
      );
      targetY = clamp(
        targetY,
        halfH + VIEWPORT_MARGIN,
        vh - halfH - BOTTOM_MARGIN,
      );
      x = clamp(x, halfW + VIEWPORT_MARGIN, vw - halfW - VIEWPORT_MARGIN);
      y = clamp(y, halfH + VIEWPORT_MARGIN, vh - halfH - BOTTOM_MARGIN);
      renderCompanion();
    }

    renderActiveLayer();
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });

  return {
    clearPile(): void {
      glitter?.clear();
      renderActiveLayer();
    },
    unmount(): void {
      if (destroyed) return;
      destroyed = true;

      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }

      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);

      activeCanvas?.remove();
      glitter?.destroy();
      updateRunning(false);
      host.remove();
    },
  };
}

function resolveStorage(
  storageOption: UnicornTrailOptions["storage"],
): Pick<Storage, "getItem" | "setItem"> | null {
  if (storageOption !== undefined) return storageOption;
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

export function mountUnicornTrail(
  options: UnicornTrailOptions = {},
): UnicornTrailController {
  const isBrowser =
    typeof window !== "undefined" && typeof document !== "undefined";

  const storageKey = options.storageKey ?? false;
  const storage = isBrowser && storageKey ? resolveStorage(options.storage) : null;

  let enabled = options.enabled ?? true;
  if (storageKey && storage) {
    try {
      const saved = storage.getItem(storageKey);
      if (saved === "off") enabled = false;
      else if (saved === "on") enabled = true;
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }

  const config: ResolvedConfig = {
    gait: resolveGait(options.gait),
    rainbow: options.rainbow ?? false,
    container: options.container,
    zIndex: options.zIndex ?? 30,
    scale: Math.max(0.25, options.scale ?? 1),
    palette: options.palette ?? DEFAULT_PALETTE,
    glitter: options.glitter ?? true,
    persistPile: options.persistPile ?? true,
    maxActiveParticles: Math.max(1, options.maxActiveParticles ?? 420),
    maxSettledFlakes: Math.max(1, options.maxSettledFlakes ?? 16000),
    maxPileHeight:
      options.maxPileHeight === undefined
        ? undefined
        : Math.max(0, options.maxPileHeight),
    strideDuration:
      options.gallopDuration === undefined
        ? undefined
        : Math.max(0.15, options.gallopDuration),
    followOffsetY: options.followOffsetY ?? 34,
    idleFadeDelay: Math.max(0, options.idleFadeDelay ?? 1.0),
    touch: options.touch ?? true,
  };

  const respectReducedMotion = options.respectReducedMotion ?? true;
  const mediaQuery =
    options.mediaQuery === undefined ? DEFAULT_MEDIA_QUERY : options.mediaQuery;

  const mediaLists: MediaQueryList[] = [];
  if (isBrowser && typeof window.matchMedia === "function") {
    if (mediaQuery !== false) {
      mediaLists.push(window.matchMedia(mediaQuery));
    }
    if (
      respectReducedMotion &&
      (mediaQuery === false || !mediaQuery.includes("prefers-reduced-motion"))
    ) {
      mediaLists.push(
        window.matchMedia("(prefers-reduced-motion: no-preference)"),
      );
    }
  }

  let available = isBrowser && mediaLists.every((mql) => mql.matches);
  let running = false;
  let destroyed = false;
  let session: MountedSession | null = null;
  const listeners = new Set<(state: UnicornTrailState) => void>();

  const getState = (): UnicornTrailState => ({
    enabled,
    available,
    running,
  });

  const notify = (): void => {
    const state = getState();
    for (const listener of listeners) {
      listener(state);
    }
  };

  const setRunning = (next: boolean): void => {
    if (running !== next) {
      running = next;
      options.onRunningChange?.(next);
      notify();
    }
  };

  const syncMount = (): void => {
    if (destroyed || !isBrowser) return;
    if (available && enabled) {
      if (!session) {
        session = mountOverlaySession(config, setRunning);
      }
    } else if (session) {
      session.unmount();
      session = null;
      setRunning(false);
    }
  };

  const setEnabled = (next: boolean): void => {
    if (destroyed || enabled === next) return;
    enabled = next;
    if (storageKey && storage) {
      try {
        storage.setItem(storageKey, enabled ? "on" : "off");
      } catch {
        // Ignore storage access errors.
      }
    }
    syncMount();
    options.onEnabledChange?.(enabled);
    notify();
  };

  const onMediaChange = (): void => {
    if (destroyed) return;
    const nextAvailable = mediaLists.every((mql) => mql.matches);
    if (nextAvailable !== available) {
      available = nextAvailable;
      syncMount();
      options.onAvailableChange?.(available);
      notify();
    }
  };

  for (const mql of mediaLists) {
    mql.addEventListener("change", onMediaChange);
  }

  syncMount();

  return {
    enable(): void {
      setEnabled(true);
    },
    disable(): void {
      setEnabled(false);
    },
    toggle(): boolean {
      setEnabled(!enabled);
      return enabled;
    },
    clearPile(): void {
      if (session) {
        session.clearPile();
      } else if (config.persistPile) {
        clearSharedPile();
      }
    },
    isEnabled: () => enabled,
    isAvailable: () => available,
    isRunning: () => running,
    getState,
    subscribe(listener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      for (const mql of mediaLists) {
        mql.removeEventListener("change", onMediaChange);
      }
      if (session) {
        session.unmount();
        session = null;
      }
      if (running) {
        running = false;
        options.onRunningChange?.(false);
      }
      listeners.clear();
    },
  };
}
