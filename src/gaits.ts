// Footfall times as fractions of a stride (far-hind, near-hind, far-front, near-front),
// shared by CSS leg delays and glitter hoof kicks.
export const GAITS = {
  walk: { duration: 1.15, beats: [0, 0.5, 0.25, 0.75] },
  trot: { duration: 0.76, beats: [0, 0.5, 0.5, 0] },
  canter: { duration: 0.66, beats: [0, 0.3, 0.3, 0.6] },
  gallop: { duration: 0.54, beats: [0, 0.14, 0.4, 0.54] },
} as const;

export type FixedGait = keyof typeof GAITS;
export type UnicornGait = FixedGait | "auto";

// Leave a gap between upshift and downshift distances (CSS pixels) so
// small pointer movements near a boundary don't alternate between gaits.
export function gaitForDistance(distance: number, current: FixedGait): FixedGait {
  if (distance >= 170 || (current === "gallop" && distance >= 135)) return "gallop";
  if (distance >= 90 || (current !== "walk" && current !== "trot" && distance >= 70)) return "canter";
  if (distance >= 36 || (current !== "walk" && distance >= 26)) return "trot";
  return "walk";
}

export function resolveGait(value: unknown): UnicornGait {
  return typeof value === "string" && Object.hasOwn(GAITS, value)
    ? (value as UnicornGait)
    : "auto";
}
