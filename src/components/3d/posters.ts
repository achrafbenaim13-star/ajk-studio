/** Static renders of the sculpture (npm run posters), one per view. Shared by server and client code. */
export type PosterView = 'threeQuarter' | 'front' | 'side' | 'top';

export const POSTERS: Record<PosterView, string> = {
  threeQuarter: '/assets/sculpture/three-quarter.webp',
  front: '/assets/sculpture/front.webp',
  side: '/assets/sculpture/side.webp',
  top: '/assets/sculpture/top.webp',
};

/** Rendered size (square) and the fraction of the frame the sculpture fills. */
export const POSTER_SIZE = 1600;
export const POSTER_FILL = 0.64;
