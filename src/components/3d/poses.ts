/**
 * Scroll choreography for the sculpture, as keyframes over a 0..1 progress.
 *
 * x, y: position in half-viewport units (-1 = left/bottom edge, 1 = right/top edge).
 * size: height of the sculpture as a fraction of the viewport height.
 * maxWidth: cap on its width as a fraction of the viewport width (portrait screens).
 * rot: Euler XYZ in radians. calm: 1 freezes idle/pointer motion (exact letter views).
 *
 * Plain data on purpose: the page imports it without pulling three.js into the main
 * bundle. The sampler that turns it into rotations lives in pose-sampler.ts.
 */
export type PoseKey = {
  at: number;
  x: number;
  y: number;
  size: number;
  maxWidth?: number;
  rot: [number, number, number];
  calm?: number;
};

export type PoseTrack = { desktop: PoseKey[]; mobile: PoseKey[] };

const HALF_PI = Math.PI / 2;

/** Three-quarter view that shows the front (A), the top (J) and the side (K) at once. */
export const VIEWS = {
  threeQuarter: [0.44, -0.7, 0.05],
  front: [0, 0, 0],
  side: [0, -HALF_PI, 0],
  top: [HALF_PI, 0, 0],
} satisfies Record<string, [number, number, number]>;

const { threeQuarter: THREE_QUARTER, front: FRONT, side: SIDE, top: TOP } = VIEWS;

export const HERO_TRACK: PoseTrack = {
  desktop: [
    { at: 0, x: 0.42, y: 0.04, size: 0.56, rot: THREE_QUARTER },
    { at: 0.62, x: -0.44, y: -0.06, size: 0.66, rot: [0.22, 0.92, -0.06] },
    { at: 1, x: -0.48, y: 0.12, size: 0.6, rot: [0.58, 1.85, 0.02] },
  ],
  mobile: [
    { at: 0, x: 0, y: 0.43, size: 0.33, maxWidth: 0.7, rot: THREE_QUARTER },
    { at: 0.62, x: 0.08, y: 0.5, size: 0.3, maxWidth: 0.62, rot: [0.22, 0.92, -0.06] },
    { at: 1, x: -0.04, y: 0.62, size: 0.26, maxWidth: 0.56, rot: [0.58, 1.85, 0.02] },
  ],
};

export const REVEAL_TRACK: PoseTrack = {
  desktop: [
    { at: 0, x: 0.34, y: 0, size: 0.46, rot: THREE_QUARTER },
    { at: 0.14, x: 0.3, y: 0, size: 0.58, rot: FRONT, calm: 1 },
    { at: 0.3, x: 0.3, y: 0, size: 0.58, rot: FRONT, calm: 1 },
    { at: 0.44, x: 0.3, y: 0, size: 0.56, rot: TOP, calm: 1 },
    { at: 0.58, x: 0.3, y: 0, size: 0.56, rot: TOP, calm: 1 },
    { at: 0.72, x: 0.3, y: 0, size: 0.58, rot: SIDE, calm: 1 },
    { at: 0.86, x: 0.3, y: 0, size: 0.58, rot: SIDE, calm: 1 },
    { at: 1, x: 0.34, y: 0.02, size: 0.48, rot: [0.5, 0.75, -0.04] },
  ],
  mobile: [
    { at: 0, x: 0, y: 0.42, size: 0.3, maxWidth: 0.66, rot: THREE_QUARTER },
    { at: 0.14, x: 0, y: 0.42, size: 0.34, maxWidth: 0.7, rot: FRONT, calm: 1 },
    { at: 0.3, x: 0, y: 0.42, size: 0.34, maxWidth: 0.7, rot: FRONT, calm: 1 },
    { at: 0.44, x: 0, y: 0.42, size: 0.34, maxWidth: 0.7, rot: TOP, calm: 1 },
    { at: 0.58, x: 0, y: 0.42, size: 0.34, maxWidth: 0.7, rot: TOP, calm: 1 },
    { at: 0.72, x: 0, y: 0.42, size: 0.34, maxWidth: 0.7, rot: SIDE, calm: 1 },
    { at: 0.86, x: 0, y: 0.42, size: 0.34, maxWidth: 0.7, rot: SIDE, calm: 1 },
    { at: 1, x: 0, y: 0.44, size: 0.3, maxWidth: 0.64, rot: [0.5, 0.75, -0.04] },
  ],
};

/** Which letter the reveal is showing at a given progress (for the captions). */
export function revealLetter(progress: number): 'a' | 'j' | 'k' | null {
  if (progress >= 0.09 && progress < 0.37) return 'a';
  if (progress >= 0.37 && progress < 0.65) return 'j';
  if (progress >= 0.65 && progress < 0.93) return 'k';
  return null;
}

/** A single, centred, motionless pose (posters and previews). */
export function stillTrack(rot: [number, number, number], size = 0.64): PoseTrack {
  const key = { at: 0, x: 0, y: 0, size, maxWidth: 0.9, rot };
  return { desktop: [key, { ...key, at: 1 }], mobile: [key, { ...key, at: 1 }] };
}
