const HOOVES = [
  { localX: -6, localY: 20 },
  { localX: -10, localY: 21 },
  { localX: 8, localY: 21 },
  { localX: 5, localY: 22 },
] as const;

const GRAVITY = 420;
const MAX_EMIT_PER_FRAME = 6;
const MAX_KICKED_PER_FRAME = 26;
const BIN_SIZE = 2;
const FLAKE_BIN_SIZE = 8;
const MAX_SLOPE = 0.65;
const MAX_BOUNCES = 3;
const MAX_SLIDE_TIME = 0.75;

type ParticleShape = 0 | 1 | 2;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  drag: number;
  restitution: number;
  rotation: number;
  angularVel: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: string;
  shape: ParticleShape;
  bounces: number;
  slideTime: number;
  kickCooldown: number;
}

interface SettledFlake {
  x: number;
  y: number;
  size: number;
  rotation: number;
  color: string;
  shape: ParticleShape;
}

interface PersistedPile {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  dpr: number;
  heights: Float32Array;
  bins: SettledFlake[][];
  flakeCount: number;
  inUse: boolean;
}

export interface CompanionPose {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly speed: number;
  readonly facing: 1 | -1;
  readonly pitch: number;
  readonly opacity: number;
  readonly hasPosition: boolean;
  readonly running: boolean;
  localToWorld(localX: number, localY: number): [number, number];
  worldToLocal(wx: number, wy: number): [number, number];
}

export interface GlitterFieldOptions {
  width: number;
  height: number;
  dpr: number;
  scale: number;
  palette: readonly string[];
  persistPile: boolean;
  maxActiveParticles: number;
  maxSettledFlakes: number;
  maxPileHeight?: number;
}

// Session-only in-memory persistence across unmount/remount.
let sharedPersistedPile: PersistedPile | null = null;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function getMaxPileHeight(viewportHeight: number, limit?: number): number {
  const full = Math.max(0, viewportHeight - 16);
  return limit === undefined ? full : clamp(limit, 0, full);
}

export function configureOverlayCanvas(canvas: HTMLCanvasElement): void {
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
}

function sampleHeight(heights: Float32Array, x: number): number {
  const maxIdx = heights.length - 1;
  if (maxIdx < 0) return 0;
  const fx = clamp(x / BIN_SIZE, 0, maxIdx);
  const i0 = Math.floor(fx);
  const i1 = Math.min(i0 + 1, maxIdx);
  const t = fx - i0;
  const h0 = heights[i0] ?? 0;
  const h1 = heights[i1] ?? 0;
  return h0 + (h1 - h0) * t;
}

function adjustHeight(
  heights: Float32Array,
  x: number,
  amount: number,
  maxHeight: number,
): void {
  const maxIdx = heights.length - 1;
  if (maxIdx < 0) return;
  const center = clamp(Math.round(x / BIN_SIZE), 0, maxIdx);

  const add = (idx: number, delta: number): void => {
    if (idx < 0 || idx > maxIdx) return;
    heights[idx] = clamp((heights[idx] ?? 0) + delta, 0, maxHeight);
  };

  add(center, amount);
  add(center - 1, amount * 0.55);
  add(center + 1, amount * 0.55);
  add(center - 2, amount * 0.2);
  add(center + 2, amount * 0.2);

  // Relax local height deltas to maintain a natural angle of repose.
  const maxStep = BIN_SIZE * MAX_SLOPE;
  const lo = Math.max(0, center - 4);
  const hi = Math.min(maxIdx, center + 4);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = lo; i < hi; i++) {
      const a = heights[i] ?? 0;
      const b = heights[i + 1] ?? 0;
      const diff = a - b;
      if (diff > maxStep) {
        const shift = (diff - maxStep) * 0.45;
        heights[i] = Math.max(0, a - shift);
        heights[i + 1] = clamp(b + shift, 0, maxHeight);
      } else if (-diff > maxStep) {
        const shift = (-diff - maxStep) * 0.45;
        heights[i] = clamp(a + shift, 0, maxHeight);
        heights[i + 1] = Math.max(0, b - shift);
      }
    }
  }
}

function createBins(width: number): SettledFlake[][] {
  const count = Math.max(1, Math.ceil(width / FLAKE_BIN_SIZE));
  return Array.from({ length: count }, () => []);
}

function drawParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  shape: ParticleShape,
  alpha: number,
  glint: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;

  if (shape === 0) {
    // 4-point sparkle star
    const outer = size * 1.45;
    const inner = size * 0.38;
    ctx.beginPath();
    ctx.moveTo(0, -outer);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(outer, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, outer);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-outer, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 1) {
    // Faceted diamond flake
    const rx = size * 1.15;
    const ry = size * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, -ry);
    ctx.lineTo(rx, 0);
    ctx.lineTo(0, ry);
    ctx.lineTo(-rx, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    // Round metallic speck
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }

  if (glint > 0.05) {
    ctx.globalAlpha = alpha * glint;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSettledFlake(
  ctx: CanvasRenderingContext2D,
  f: SettledFlake,
): void {
  drawParticle(
    ctx,
    f.x,
    f.y,
    f.size,
    f.rotation,
    f.color,
    f.shape,
    0.92,
    f.shape === 2 ? 0.25 : 0.45,
  );
}

function redrawSettledStrip(
  pile: PersistedPile,
  ctx: CanvasRenderingContext2D,
  minBin: number,
  maxBin: number,
): void {
  const lastBin = pile.bins.length - 1;
  const lo = clamp(minBin, 0, lastBin);
  const hi = clamp(maxBin, 0, lastBin);
  const pad = 8;
  const x0 = Math.max(0, lo * FLAKE_BIN_SIZE - pad);
  const x1 = Math.min(pile.width, (hi + 1) * FLAKE_BIN_SIZE + pad);

  ctx.save();
  ctx.setTransform(pile.dpr, 0, 0, pile.dpr, 0, 0);
  ctx.beginPath();
  ctx.rect(x0, 0, x1 - x0, pile.height);
  ctx.clip();
  ctx.clearRect(x0, 0, x1 - x0, pile.height);

  const drawLo = clamp(lo - 1, 0, lastBin);
  const drawHi = clamp(hi + 1, 0, lastBin);
  for (let b = drawLo; b <= drawHi; b++) {
    const bucket = pile.bins[b];
    if (!bucket) continue;
    for (const flake of bucket) {
      drawSettledFlake(ctx, flake);
    }
  }
  ctx.restore();
}

function redrawEntirePile(
  pile: PersistedPile,
  ctx: CanvasRenderingContext2D,
): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, pile.canvas.width, pile.canvas.height);
  ctx.setTransform(pile.dpr, 0, 0, pile.dpr, 0, 0);
  for (const bucket of pile.bins) {
    for (const flake of bucket) {
      drawSettledFlake(ctx, flake);
    }
  }
}

function clearPileState(pile: PersistedPile): void {
  pile.heights.fill(0);
  for (const bucket of pile.bins) {
    bucket.length = 0;
  }
  pile.flakeCount = 0;
  const ctx = pile.canvas.getContext("2d");
  if (ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pile.canvas.width, pile.canvas.height);
    ctx.setTransform(pile.dpr, 0, 0, pile.dpr, 0, 0);
  }
}

function createPile(width: number, height: number, dpr: number): PersistedPile {
  const canvas = document.createElement("canvas");
  configureOverlayCanvas(canvas);
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  return {
    canvas,
    width,
    height,
    dpr,
    heights: new Float32Array(Math.max(1, Math.ceil(width / BIN_SIZE))),
    bins: createBins(width),
    flakeCount: 0,
    inUse: false,
  };
}

function resizePile(
  pile: PersistedPile,
  newW: number,
  newH: number,
  newDpr: number,
): void {
  const deltaH = newH - pile.height;
  pile.canvas.width = Math.max(1, Math.round(newW * newDpr));
  pile.canvas.height = Math.max(1, Math.round(newH * newDpr));

  const newBinCount = Math.max(1, Math.ceil(newW / FLAKE_BIN_SIZE));
  const nextBins = createBins(newW);
  let nextCount = 0;

  for (const bucket of pile.bins) {
    for (const flake of bucket) {
      if (flake.x > newW + 4) continue;
      flake.y = clamp(flake.y + deltaH, flake.size, newH - flake.size * 0.5);
      const nb = clamp(
        Math.floor(flake.x / FLAKE_BIN_SIZE),
        0,
        newBinCount - 1,
      );
      nextBins[nb]?.push(flake);
      nextCount += 1;
    }
  }

  const newHeightBins = Math.max(1, Math.ceil(newW / BIN_SIZE));
  const nextHeights = new Float32Array(newHeightBins);
  const copyLen = Math.min(pile.heights.length, newHeightBins);
  for (let i = 0; i < copyLen; i++) {
    nextHeights[i] = Math.min(pile.heights[i] ?? 0, newH);
  }

  pile.width = newW;
  pile.height = newH;
  pile.dpr = newDpr;
  pile.heights = nextHeights;
  pile.bins = nextBins;
  pile.flakeCount = nextCount;

  const ctx = pile.canvas.getContext("2d");
  if (ctx) {
    redrawEntirePile(pile, ctx);
  }
}

export class GlitterField {
  readonly settledCanvas: HTMLCanvasElement;
  private readonly pile: PersistedPile;
  private readonly usesSharedPile: boolean;
  private readonly settledCtx: CanvasRenderingContext2D | null;
  private readonly active: Particle[] = [];
  private readonly scale: number;
  private readonly palette: readonly string[];
  private readonly persistPile: boolean;
  private readonly maxActiveParticles: number;
  private readonly maxSettledFlakes: number;
  private readonly maxPileHeight: number | undefined;
  private vw: number;
  private vh: number;
  private emitCarry = 0;

  constructor(options: GlitterFieldOptions) {
    this.vw = options.width;
    this.vh = options.height;
    this.scale = options.scale;
    this.palette = options.palette;
    this.persistPile = options.persistPile;
    this.maxActiveParticles = options.maxActiveParticles;
    this.maxSettledFlakes = options.maxSettledFlakes;
    this.maxPileHeight = options.maxPileHeight;

    if (
      options.persistPile &&
      (!sharedPersistedPile || !sharedPersistedPile.inUse)
    ) {
      if (!sharedPersistedPile) {
        sharedPersistedPile = createPile(
          options.width,
          options.height,
          options.dpr,
        );
      } else if (
        sharedPersistedPile.width !== options.width ||
        sharedPersistedPile.height !== options.height ||
        sharedPersistedPile.dpr !== options.dpr
      ) {
        resizePile(
          sharedPersistedPile,
          options.width,
          options.height,
          options.dpr,
        );
      }
      this.pile = sharedPersistedPile;
      this.usesSharedPile = true;
    } else {
      this.pile = createPile(options.width, options.height, options.dpr);
      this.usesSharedPile = false;
    }

    this.pile.inUse = true;
    this.settledCanvas = this.pile.canvas;
    configureOverlayCanvas(this.settledCanvas);
    this.settledCtx = this.settledCanvas.getContext("2d");
    this.settledCtx?.setTransform(options.dpr, 0, 0, options.dpr, 0, 0);
  }

  get hasActive(): boolean {
    return this.active.length > 0;
  }

  emit(
    pose: CompanionPose,
    beats: readonly number[],
    stridePhase: number,
    dt: number,
  ): void {
    if (!pose.running || pose.opacity < 0.15) return;
    const rate = 24 + Math.min(pose.speed, 900) * 0.065;
    this.emitCarry = Math.min(this.emitCarry + rate * dt, MAX_EMIT_PER_FRAME);

    while (this.emitCarry >= 1 && this.active.length < this.maxActiveParticles) {
      this.emitCarry -= 1;
      const color =
        this.palette[Math.floor(Math.random() * this.palette.length)] ??
        "#ffd43b";
      const roll = Math.random();
      const shape: ParticleShape = roll < 0.36 ? 0 : roll < 0.72 ? 1 : 2;

      // Mix tail sparkle (~65%) with hoof-kick trail (~35%) timed to the stride
      let spawnX: number;
      let spawnY: number;
      let pvx: number;
      let pvy: number;
      if (Math.random() < 0.65) {
        [spawnX, spawnY] = pose.localToWorld(-22 * this.scale, 5 * this.scale);
        const kick = 24 + Math.random() * 68;
        pvx = pose.vx * 0.24 - pose.facing * kick + (Math.random() - 0.5) * 44;
        pvy = pose.vy * 0.18 - (18 + Math.random() * 64);
      } else {
        let activeHoof: (typeof HOOVES)[number] = HOOVES[0];
        let bestScore = -1;
        for (let b = 0; b < HOOVES.length; b++) {
          const hoof = HOOVES[b]!;
          const rel = (stridePhase - beats[b]! + 1) % 1;
          const score = rel < 0.35 ? 1 - Math.abs(rel - 0.18) : 0;
          // Diagonal pairs land together in a trot and on the second canter beat.
          if (score > bestScore || (score === bestScore && Math.random() < 0.5)) {
            bestScore = score;
            activeHoof = hoof;
          }
        }
        [spawnX, spawnY] = pose.localToWorld(
          (activeHoof.localX + (Math.random() - 0.5) * 6) * this.scale,
          (activeHoof.localY + (Math.random() - 0.5) * 4) * this.scale,
        );
        const hoofKick =
          55 + Math.min(pose.speed, 700) * 0.14 + Math.random() * 60;
        pvx =
          pose.vx * 0.15 - pose.facing * hoofKick + (Math.random() - 0.5) * 38;
        pvy = pose.vy * 0.12 - (32 + Math.random() * 75);
      }

      this.active.push({
        x: spawnX + (Math.random() - 0.5) * 8 * this.scale,
        y: spawnY + (Math.random() - 0.5) * 8 * this.scale,
        vx: pvx,
        vy: pvy,
        size:
          (1.6 + Math.random() * 1.9) * Math.max(0.7, Math.sqrt(this.scale)),
        drag: 1.1 + Math.random() * 1.3,
        restitution: 0.22 + Math.random() * 0.22,
        rotation: Math.random() * Math.PI * 2,
        angularVel: (Math.random() - 0.5) * 10,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 7 + Math.random() * 9,
        color,
        shape,
        bounces: 0,
        slideTime: 0,
        kickCooldown: 0.18,
      });
    }
  }

  // Disturb and kick up settled glitter like road dust when hooves run near/through the pile
  kickSettled(
    pose: CompanionPose,
    beats: readonly number[],
    stridePhase: number,
  ): void {
    if (pose.opacity < 0.18 || pose.speed < 14 || this.pile.flakeCount === 0) {
      return;
    }

    let stridePower = 0.45;
    for (let b = 0; b < HOOVES.length; b++) {
      const rel = (stridePhase - beats[b]! + 1) % 1;
      if (rel < 0.32) {
        const pulse = Math.sin((rel / 0.32) * Math.PI);
        if (pulse > stridePower) stridePower = pulse;
      }
    }

    const speedFactor = clamp(pose.speed / 280, 0.28, 1.85);
    const [hindX, hindY] = pose.localToWorld(-12 * this.scale, 20 * this.scale);
    const [frontX, frontY] = pose.localToWorld(
      10 * this.scale,
      21 * this.scale,
    );
    const hoofBottomY = Math.max(hindY, frontY) + 6 * this.scale;
    const wakeReachY = (34 + speedFactor * 14) * this.scale;

    const minX = Math.min(hindX, frontX) - 14 * this.scale;
    const maxX = Math.max(hindX, frontX) + 14 * this.scale;
    const lastBin = this.pile.bins.length - 1;
    const minBin = clamp(Math.floor(minX / FLAKE_BIN_SIZE), 0, lastBin);
    const maxBin = clamp(Math.floor(maxX / FLAKE_BIN_SIZE), 0, lastBin);

    let localPeakH = 0;
    for (let sx = Math.max(0, minX); sx <= Math.min(this.vw, maxX); sx += 8) {
      const h = sampleHeight(this.pile.heights, sx);
      if (h > localPeakH) localPeakH = h;
    }
    if (hoofBottomY + wakeReachY < this.vh - localPeakH - 6) return;

    const maxHeight = getMaxPileHeight(this.vh, this.maxPileHeight);
    const budget = Math.min(
      MAX_KICKED_PER_FRAME,
      this.maxActiveParticles - this.active.length,
      Math.ceil((5 + speedFactor * 10) * stridePower),
    );
    if (budget <= 0) return;

    let kicked = 0;
    let dirtyMinBin = lastBin + 1;
    let dirtyMaxBin = -1;

    for (let b = minBin; b <= maxBin && kicked < budget; b++) {
      const bucket = this.pile.bins[b];
      if (!bucket || bucket.length === 0) continue;

      for (let i = bucket.length - 1; i >= 0 && kicked < budget; i--) {
        const flake = bucket[i];
        if (!flake) continue;

        const dHind = Math.hypot(flake.x - hindX, flake.y - hindY);
        const dFront = Math.hypot(flake.x - frontX, flake.y - frontY);
        const dist = Math.min(dHind, dFront);
        const reach = 18 * this.scale + wakeReachY * 0.72;
        if (dist > reach) continue;

        const proximity = 1 - dist / reach;
        const liftChance =
          dist < 18 * this.scale
            ? 0.92
            : clamp(proximity * proximity * speedFactor * 0.9, 0.08, 0.85);
        if (Math.random() > liftChance) continue;

        const last = bucket.pop();
        if (last && i < bucket.length) {
          bucket[i] = last;
        }
        this.pile.flakeCount -= 1;
        adjustHeight(this.pile.heights, flake.x, -flake.size * 0.42, maxHeight);
        // Slump flakes resting above the excavated spot so tall piles don't float.
        const slump = flake.size * 0.55;
        for (const other of bucket) {
          if (other.y < flake.y) {
            other.y = Math.min(other.y + slump, this.vh - other.size * 0.5);
          }
        }
        if (b < dirtyMinBin) dirtyMinBin = b;
        if (b > dirtyMaxBin) dirtyMaxBin = b;

        if (bucket.length === 0) {
          const hStart = clamp(
            Math.floor((b * FLAKE_BIN_SIZE) / BIN_SIZE),
            0,
            this.pile.heights.length - 1,
          );
          const hEnd = clamp(
            Math.ceil(((b + 1) * FLAKE_BIN_SIZE) / BIN_SIZE),
            0,
            this.pile.heights.length - 1,
          );
          for (let hi = hStart; hi <= hEnd; hi++) {
            this.pile.heights[hi] = (this.pile.heights[hi] ?? 0) * 0.35;
          }
        }

        const kickDir = pose.vx !== 0 ? (pose.vx > 0 ? -1 : 1) : -pose.facing;
        const directHit = dist < 20 * this.scale;
        const horizontalKick =
          (directHit ? 85 : 35) +
          pose.speed * (directHit ? 0.34 : 0.16) +
          Math.random() * 110;
        const verticalKick =
          (directHit ? 115 : 55) +
          pose.speed * (directHit ? 0.3 : 0.14) +
          Math.random() * 115;

        this.active.push({
          x: flake.x,
          y: flake.y - 1.5,
          vx: kickDir * horizontalKick + (Math.random() - 0.5) * 70,
          vy: -verticalKick * (0.65 + 0.5 * proximity),
          size: flake.size,
          drag: 1.05 + Math.random() * 1.4,
          restitution: 0.24 + Math.random() * 0.22,
          rotation: flake.rotation,
          angularVel: kickDir * (6 + Math.random() * 14),
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 9 + Math.random() * 10,
          color: flake.color,
          shape: flake.shape,
          bounces: 0,
          slideTime: 0,
          kickCooldown: 0.16,
        });
        kicked += 1;
      }
    }

    if (dirtyMaxBin >= dirtyMinBin) {
      // Clamp any remaining flakes in dirty bins so none float above the lowered surface.
      for (let b = dirtyMinBin; b <= dirtyMaxBin; b++) {
        const bucket = this.pile.bins[b];
        if (!bucket) continue;
        for (const flake of bucket) {
          const surfaceY =
            this.vh -
            sampleHeight(this.pile.heights, flake.x) -
            flake.size * 0.65;
          if (flake.y < surfaceY) {
            flake.y = Math.min(surfaceY, this.vh - flake.size * 0.5);
          }
        }
      }
      if (this.settledCtx) {
        redrawSettledStrip(
          this.pile,
          this.settledCtx,
          dirtyMinBin,
          dirtyMaxBin,
        );
      }
    }
  }

  private evictNearestFlake(bucket: SettledFlake[], targetY: number): number {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < bucket.length; i++) {
      const dist = Math.abs(bucket[i]!.y - targetY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private evictDensestFlakeInPile(): boolean {
    let fullest: SettledFlake[] | null = null;
    for (const bucket of this.pile.bins) {
      if (bucket.length >= 2 && (!fullest || bucket.length > fullest.length)) {
        fullest = bucket;
      }
    }
    if (!fullest) return false;

    // Remove one flake from the tightest vertical overlap so visual coverage stays solid.
    const sorted = fullest
      .map((f, idx) => ({ y: f.y, idx }))
      .sort((a, b) => a.y - b.y);
    let removeIdx = sorted[0]!.idx;
    let minGap = Infinity;
    for (let i = 1; i < sorted.length; i++) {
      const gap = sorted[i]!.y - sorted[i - 1]!.y;
      if (gap < minGap) {
        minGap = gap;
        removeIdx = sorted[i - 1]!.idx;
      }
    }

    const last = fullest.pop();
    if (last && removeIdx < fullest.length) {
      fullest[removeIdx] = last;
    }
    this.pile.flakeCount -= 1;
    return true;
  }

  private bakeParticle(p: Particle): void {
    const flake: SettledFlake = {
      x: p.x,
      y: p.y,
      size: p.size,
      rotation: p.rotation,
      color: p.color,
      shape: p.shape,
    };

    const binIdx = clamp(
      Math.floor(p.x / FLAKE_BIN_SIZE),
      0,
      this.pile.bins.length - 1,
    );
    const bucket = this.pile.bins[binIdx];
    if (bucket) {
      if (this.pile.flakeCount >= this.maxSettledFlakes) {
        if (bucket.length > 0) {
          // Replace the flake closest in y instead of shifting the bottom foundation out.
          const replaceIdx = this.evictNearestFlake(bucket, flake.y);
          bucket[replaceIdx] = flake;
        } else if (this.evictDensestFlakeInPile()) {
          bucket.push(flake);
          this.pile.flakeCount += 1;
        }
      } else {
        bucket.push(flake);
        this.pile.flakeCount += 1;
      }
    }

    if (this.settledCtx) {
      drawSettledFlake(this.settledCtx, flake);
    }
    adjustHeight(
      this.pile.heights,
      p.x,
      p.size * 0.42,
      getMaxPileHeight(this.vh, this.maxPileHeight),
    );
  }

  step(dt: number, pose: CompanionPose): void {
    if (this.active.length === 0) return;

    const airDragYScale = 0.65;
    const canLegInteract =
      pose.hasPosition && pose.opacity > 0.2 && pose.speed > 12;
    const kickDir = pose.vx !== 0 ? (pose.vx > 0 ? -1 : 1) : -pose.facing;
    const legHitRadiusSq = 1600 * this.scale * this.scale;

    for (let i = this.active.length - 1; i >= 0; i--) {
      const p = this.active[i];
      if (!p) continue;

      if (p.kickCooldown > 0) {
        p.kickCooldown = Math.max(0, p.kickCooldown - dt);
      }

      p.twinklePhase += p.twinkleSpeed * dt;
      p.rotation += p.angularVel * dt;

      if (canLegInteract && p.kickCooldown <= 0) {
        const dx = p.x - pose.x;
        const dy = p.y - pose.y;
        if (dx * dx + dy * dy < legHitRadiusSq) {
          const [lx, ly] = pose.worldToLocal(p.x, p.y);
          if (
            lx >= -20 * this.scale &&
            lx <= 18 * this.scale &&
            ly >= 4 * this.scale &&
            ly <= 27 * this.scale
          ) {
            const strength = clamp(pose.speed / 260, 0.45, 2.0);
            p.vx =
              p.vx * 0.3 +
              kickDir * (80 + Math.random() * 120) * strength +
              (Math.random() - 0.5) * 45;
            p.vy =
              Math.min(p.vy, 0) * 0.35 -
              (65 + Math.random() * 105) * strength;
            p.angularVel = kickDir * (8 + Math.random() * 14);
            p.kickCooldown = 0.18;
            p.bounces = Math.min(p.bounces, 1);
            p.slideTime = 0;
          }
        }
      }

      const dragX = Math.exp(-p.drag * dt);
      const dragY = Math.exp(-p.drag * airDragYScale * dt);
      p.vx *= dragX;
      p.vy = (p.vy + GRAVITY * dt) * dragY;

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const pad = p.size + 1;
      if (p.x < pad) {
        p.x = pad;
        p.vx = Math.abs(p.vx) * 0.45;
      } else if (p.x > this.vw - pad) {
        p.x = this.vw - pad;
        p.vx = -Math.abs(p.vx) * 0.45;
      }

      const groundY =
        this.vh - sampleHeight(this.pile.heights, p.x) - p.size * 0.65;
      if (p.y >= groundY) {
        p.y = groundY;

        const hLeft = sampleHeight(this.pile.heights, p.x - 4);
        const hRight = sampleHeight(this.pile.heights, p.x + 4);
        const dhdx = (hRight - hLeft) / 8;

        if (p.vy > 38 && p.bounces < MAX_BOUNCES) {
          p.vy = -p.vy * p.restitution;
          p.vx = p.vx * 0.65 - dhdx * 95 + (Math.random() - 0.5) * 28;
          p.angularVel = p.vx * 0.08;
          p.bounces += 1;
        } else {
          p.vy = 0;
          p.slideTime += dt;
          p.vx = (p.vx - dhdx * 320 * dt) * Math.exp(-7.5 * dt);
          p.angularVel = p.vx * 0.06;

          const steep = Math.abs(dhdx) > MAX_SLOPE;
          const moving = Math.abs(p.vx) > 14;
          if ((!steep && !moving) || p.slideTime >= MAX_SLIDE_TIME) {
            this.bakeParticle(p);
            const last = this.active.pop();
            if (last && i < this.active.length) {
              this.active[i] = last;
            }
          }
        }
      }
    }
  }

  drawActive(ctx: CanvasRenderingContext2D): void {
    for (const p of this.active) {
      const twinkle = 0.5 + 0.5 * Math.sin(p.twinklePhase);
      const alpha = 0.52 + 0.48 * twinkle;
      const pScale = 0.82 + 0.34 * twinkle;
      const glint = twinkle > 0.84 ? (twinkle - 0.84) / 0.16 : 0;
      drawParticle(
        ctx,
        p.x,
        p.y,
        p.size * pScale,
        p.rotation,
        p.color,
        p.shape,
        alpha,
        glint,
      );
    }
  }

  resize(width: number, height: number, dpr: number): void {
    const deltaH = height - this.vh;
    this.vw = width;
    this.vh = height;

    resizePile(this.pile, width, height, dpr);
    this.settledCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const p of this.active) {
      p.x = clamp(p.x, p.size + 1, width - p.size - 1);
      p.y = Math.min(p.y + deltaH, height - p.size);
    }
  }

  clear(): void {
    clearPileState(this.pile);
    this.active.length = 0;
  }

  destroy(): void {
    this.active.length = 0;
    this.settledCanvas.remove();
    this.pile.inUse = false;
    if (!this.usesSharedPile && !this.persistPile) {
      clearPileState(this.pile);
    }
  }
}

export function clearSharedPile(): void {
  if (sharedPersistedPile) {
    clearPileState(sharedPersistedPile);
  }
}

/**
 * Reset the shared in-memory persisted glitter pile (primarily useful in tests).
 */
export function resetPersistedPile(): void {
  if (sharedPersistedPile) {
    clearPileState(sharedPersistedPile);
    sharedPersistedPile = null;
  }
}
