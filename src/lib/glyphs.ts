/**
 * AJK letterforms, shared by the SVG logo system and the 3D sculpture.
 *
 * Units: cap height = 100, y grows downwards (SVG convention). Each glyph is a list of
 * polygons drawn with the even-odd rule (outer contour + counters).
 *
 * The mark is two pieces: the A (Achraf) and the J and K sharing one stem (Juan Kepa).
 * The regular A and K are exactly the front and side views of the hero sculpture
 * (see `components/3d/sculpture-geometry.ts`), and its top view is a J.
 */
export type Point = readonly [number, number];
export type Glyph = { width: number; contours: Point[][] };

export type GlyphSpec = {
  /** Stroke thickness. */
  s: number;
  /** Width of A. */
  wide: number;
  /** Distance from the tip of the J's hook to the shared stem. */
  hook: number;
  /** Height at which the J's hook ends (y, from the cap line). */
  lip: number;
  /** K: length of the middle bar, reach of the arms at the cap line and their thickness. */
  join: number;
  reach: number;
  arm: number;
  /** Chamfer on the top corners of A and the bottom corners of J. */
  chamfer: number;
  /** Vertical centre of the crossbars (A and K share it). */
  bar: number;
};

/** Proportions of the logo and of the sculpture. */
export const REGULAR: GlyphSpec = { s: 16, wide: 84, hook: 56, lip: 62, join: 15, reach: 42, arm: 20, chamfer: 15, bar: 47 };
/** Heavier, narrower cut for the favicon and other small sizes. */
export const COMPACT: GlyphSpec = { s: 21, wide: 62, hook: 36, lip: 60, join: 7, reach: 31, arm: 26, chamfer: 13, bar: 47 };

export function glyphA({ s, wide: w, chamfer: k, bar }: GlyphSpec): Glyph {
  const top = bar - s / 2;
  const bottom = bar + s / 2;
  return {
    width: w,
    contours: [
      [[0, 100], [0, k], [k, 0], [w - k, 0], [w, k], [w, 100], [w - s, 100], [w - s, bottom], [s, bottom], [s, 100]],
      [[s, s], [w - s, s], [w - s, top], [s, top]],
    ],
  };
}

/** Where the inner edge of the K's arms leaves the middle bar and reaches the cap line. */
export function kDetail({ s, bar, join, reach, arm }: GlyphSpec) {
  const slope = (reach - join) / (bar - s / 2);
  return {
    /** Right edge of the K, measured from the right side of its stem. */
    edge: reach + arm,
    /** Tip of the notch between the arms, measured from the right side of the stem. */
    waist: reach + arm - slope * bar,
  };
}

/**
 * J and K as a single piece: they share the stem. The J hooks to the left at the
 * baseline and the arms of the K open to the right.
 */
export function glyphJK(spec: GlyphSpec): Glyph {
  const { s, bar, hook: h, lip, chamfer: k, join, reach } = spec;
  const { edge, waist } = kDetail(spec);
  const top = bar - s / 2;
  const bottom = bar + s / 2;
  const r = h + s;
  return {
    width: r + edge,
    contours: [
      [
        [h, 0], [r, 0], [r, top], [r + join, top], [r + reach, 0], [r + edge, 0], [r + waist, bar], [r + edge, 100],
        [r + reach, 100], [r + join, bottom], [r, bottom], [r, 100 - k], [r - k, 100], [k, 100], [0, 100 - k], [0, lip],
        [s, lip], [s, 100 - s], [h, 100 - s],
      ],
    ],
  };
}

/** "STUDIO", drawn in the same squared, chamfered style (cap height 100, stroke 16). */
export const STUDIO_GLYPHS: Glyph[] = [
  {
    width: 72,
    contours: [[[12, 0], [72, 0], [72, 16], [16, 16], [16, 42], [60, 42], [72, 54], [72, 88], [60, 100], [0, 100], [0, 84], [56, 84], [56, 58], [12, 58], [0, 46], [0, 12]]],
  },
  { width: 72, contours: [[[0, 0], [72, 0], [72, 16], [44, 16], [44, 100], [28, 100], [28, 16], [0, 16]]] },
  { width: 72, contours: [[[0, 0], [16, 0], [16, 84], [56, 84], [56, 0], [72, 0], [72, 88], [60, 100], [12, 100], [0, 88]]] },
  {
    width: 72,
    contours: [
      [[0, 0], [60, 0], [72, 12], [72, 88], [60, 100], [0, 100]],
      [[16, 16], [56, 16], [56, 84], [16, 84]],
    ],
  },
  { width: 16, contours: [[[0, 0], [16, 0], [16, 100], [0, 100]]] },
  {
    width: 72,
    contours: [
      [[12, 0], [60, 0], [72, 12], [72, 88], [60, 100], [12, 100], [0, 88], [0, 12]],
      [[16, 16], [56, 16], [56, 84], [16, 84]],
    ],
  },
];

const round = (n: number) => Math.round(n * 100) / 100;

/** SVG path data for a glyph placed at (x, y) and scaled. */
export function glyphPath(glyph: Glyph, x = 0, y = 0, scale = 1): string {
  return glyph.contours
    .map((contour) => `M${contour.map(([px, py]) => `${round(x + px * scale)} ${round(y + py * scale)}`).join('L')}Z`)
    .join('');
}

export type WordmarkLayout = {
  width: number;
  paths: string[];
  /** Lime line through the crossbars: [x, y, width, height]. */
  line: [number, number, number, number];
};

/** Lays out the A and the JK piece side by side. */
export function layoutWordmark(spec: GlyphSpec = REGULAR, gap = 12, lineHeight = 3): WordmarkLayout {
  const glyphs = [glyphA(spec), glyphJK(spec)];
  let x = 0;
  const paths = glyphs.map((glyph) => {
    const d = glyphPath(glyph, x);
    x += glyph.width + gap;
    return d;
  });
  const width = x - gap;
  return { width, paths, line: [0, spec.bar - lineHeight / 2, width, lineHeight] };
}

/** "STUDIO" laid out with generous tracking, scaled to `cap`. */
export function layoutStudio(cap: number, tracking = 30): { width: number; path: string } {
  const scale = cap / 100;
  let x = 0;
  const parts = STUDIO_GLYPHS.map((glyph) => {
    const d = glyphPath(glyph, x, 0, scale);
    x += (glyph.width + tracking) * scale;
    return d;
  });
  return { width: x - tracking * scale, path: parts.join('') };
}
