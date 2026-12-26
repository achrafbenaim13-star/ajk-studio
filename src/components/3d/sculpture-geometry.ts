import { BufferGeometry, Vector3 } from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { kDetail, REGULAR, type Point } from '@/lib/glyphs';

/**
 * The AJK sculpture: one solid whose three orthogonal views are the letters.
 *
 *   front (looking along -z)  -> A
 *   top   (looking along -y)  -> J
 *   side  (looking along -x)  -> K
 *
 * It is the intersection of the three extruded letters, which here simplifies to: a full
 * K-shaped plate on the right (right leg of the A, stem of the J), a short plate on the
 * left (left leg of the A, hook of the J) and two beams at the front joining them (the
 * top bar and crossbar of the A, seen from above as the base of the J). Two pairs of
 * chamfers give the A its shoulders and the J its lower corners. Every piece is convex,
 * so it's built with ConvexGeometry and merged: no CSG needed.
 *
 * Units: height 1, centred on the origin, y up. Glyph units / 100.
 */
const U = 1 / 100;
const { s: STROKE, bar: BAR, join: JOIN, reach: REACH, wide: WIDE } = REGULAR;
const { edge: EDGE, waist: WAIST } = kDetail(REGULAR);
const K_WIDTH = STROKE + EDGE; // width of a K on its own
const HOOK_DEPTH = 30; // how far back the J's hook goes

const S = STROKE * U; // stroke
const HALF_W = (WIDE * U) / 2; // half width of A / J
const HALF_D = (K_WIDTH * U) / 2; // half depth (= half width of K)
const CHAMFER = REGULAR.chamfer * U;
const TOP = 0.5;
const BAR_Y = TOP - BAR * U; // centre of the crossbars
const INNER = HALF_W - S; // inner face of the plates

/** Convex pieces of the K profile, in glyph units (u from the stem side, v downwards). */
function kProfile(): Point[][] {
  const s = STROKE;
  const top = BAR - s / 2;
  const bottom = BAR + s / 2;
  return [
    [[0, 0], [s, 0], [s, 100], [0, 100]], // stem
    [[s, top], [s + JOIN, top], [s + JOIN, bottom], [s, bottom]], // middle bar
    [[s + JOIN, top], [s + REACH, 0], [s + EDGE, 0], [s + WAIST, BAR], [s + JOIN, BAR]], // upper arm
    [[s + JOIN, BAR], [s + WAIST, BAR], [s + EDGE, 100], [s + REACH, 100], [s + JOIN, bottom]], // lower arm
  ];
}

/** The part of the K profile the J's hook leaves on the left plate. */
function hookProfile(): Point[][] {
  const s = STROKE;
  return [
    [[0, 0], [s, 0], [s, 100], [0, 100]],
    [[s, BAR - s / 2], [HOOK_DEPTH, BAR - s / 2], [HOOK_DEPTH, BAR + s / 2], [s, BAR + s / 2]],
  ];
}

type Plane = { normal: Vector3; offset: number }; // keeps points with normal·p <= offset

/** Cuts a convex set of points with a plane. Extra interior points are dropped by the hull. */
function clip(points: Vector3[], { normal, offset }: Plane): Vector3[] {
  const distance = points.map((p) => normal.dot(p) - offset);
  if (distance.every((d) => d <= 1e-9)) return points;
  const kept = points.filter((_, i) => distance[i] <= 1e-9);
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (distance[i] * distance[j] < 0) kept.push(points[i].clone().lerp(points[j], distance[i] / (distance[i] - distance[j])));
    }
  }
  return kept;
}

/** Prism from a convex (u, v) polygon, spanning x0..x1, cut by the given planes. */
function prism(polygon: Point[], x0: number, x1: number, planes: Plane[]): BufferGeometry {
  const corners = [x0, x1].flatMap((x) => polygon.map(([u, v]) => new Vector3(x, TOP - v * U, HALF_D - u * U)));
  return new ConvexGeometry(planes.reduce(clip, corners));
}

function box(min: [number, number, number], max: [number, number, number]): BufferGeometry {
  const points: Vector3[] = [];
  for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) points.push(new Vector3(x, y, z));
  return new ConvexGeometry(points);
}

/** Dark metal body of the sculpture. */
export function createSculptureGeometry(): BufferGeometry {
  const pieces: BufferGeometry[] = [];

  for (const side of [1, -1] as const) {
    const [x0, x1] = side === 1 ? [INNER, HALF_W] : [-HALF_W, -INNER];
    const planes: Plane[] = [
      { normal: new Vector3(side, 1, 0), offset: HALF_W + TOP - CHAMFER }, // shoulder of the A
      { normal: new Vector3(side, 0, 1), offset: HALF_W + HALF_D - CHAMFER }, // lower corner of the J
    ];
    (side === 1 ? kProfile() : hookProfile()).forEach((polygon) => pieces.push(prism(polygon, x0, x1, planes)));
  }

  // Top bar and crossbar of the A (base of the J from above).
  pieces.push(box([-INNER, TOP - S, HALF_D - S], [INNER, TOP, HALF_D]));
  pieces.push(box([-INNER, BAR_Y - S / 2, HALF_D - S], [INNER, BAR_Y + S / 2, HALF_D]));

  const merged = mergeGeometries(pieces, false);
  pieces.forEach((g) => g.dispose());
  if (!merged) throw new Error('Could not build the sculpture geometry');
  merged.computeBoundingSphere();
  return merged;
}

/** The lime line through the crossbars, inlaid on the faces each view looks at. */
export function createLineGeometry(thickness = 0.02, proud = 0.0012): BufferGeometry {
  const t = thickness / 2;
  /** Band laid over a vertical face, from (x0, z0) to (x1, z1), on its outer side (nx, nz). */
  const band = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number) => {
    const points: Vector3[] = [];
    for (const [x, z] of [[x0, z0], [x1, z1]]) {
      for (const y of [BAR_Y - t, BAR_Y + t]) points.push(new Vector3(x, y, z), new Vector3(x + nx * proud, y, z + nz * proud));
    }
    return new ConvexGeometry(points);
  };
  const d = Math.SQRT1_2;
  const waistZ = HALF_D - (STROKE + WAIST) * U; // z of the K notch tip
  const hookZ = HALF_D - HOOK_DEPTH * U;
  const pieces = [
    // One continuous line: left side, corner, front (A), corner and right side (K).
    band(-HALF_W, hookZ, -HALF_W, HALF_D - CHAMFER, -1, 0),
    band(-HALF_W, HALF_D - CHAMFER, -HALF_W + CHAMFER, HALF_D, -d, d),
    band(-HALF_W + CHAMFER, HALF_D, HALF_W - CHAMFER, HALF_D, 0, 1),
    band(HALF_W - CHAMFER, HALF_D, HALF_W, HALF_D - CHAMFER, d, d),
    band(HALF_W, HALF_D - CHAMFER, HALF_W, waistZ, 1, 0),
    // Back of the crossbar.
    band(-INNER, HALF_D - S, INNER, HALF_D - S, 0, -1),
    // Top (J): along its base.
    box([-INNER, TOP, HALF_D - S / 2 - t], [INNER, TOP + proud, HALF_D - S / 2 + t]),
  ];
  const merged = mergeGeometries(pieces, false);
  pieces.forEach((g) => g.dispose());
  if (!merged) throw new Error('Could not build the line geometry');
  return merged;
}

export const SCULPTURE_SIZE = { width: HALF_W * 2, height: 1, depth: HALF_D * 2 } as const;
