'use client';

export type Quality = 'high' | 'low' | 'off';

let cached: Quality | null = null;

/**
 * Chooses how much 3D a device gets:
 *  - off:  no WebGL, reduced motion or a very constrained device -> static poster
 *  - low:  phones, tablets and modest hardware -> lower resolution and lighting
 *  - high: everything else
 * `?quality=high|low|off` in the URL forces a tier (useful for testing).
 */
export function detectQuality(): Quality {
  if (cached) return cached;
  const forced = new URLSearchParams(window.location.search).get('quality');
  if (forced === 'high' || forced === 'low' || forced === 'off') return (cached = forced);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return (cached = 'off');

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  try {
    const canvas = document.createElement('canvas');
    gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
  } catch {
    gl = null;
  }
  if (!gl) return (cached = 'off');
  gl.getExtension('WEBGL_lose_context')?.loseContext();

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  if (nav.connection?.saveData || memory <= 2 || cores <= 2) return (cached = 'off');

  const touch = window.matchMedia('(pointer: coarse)').matches;
  const small = window.matchMedia('(max-width: 767px)').matches;
  return (cached = touch || small || memory <= 4 || cores <= 4 ? 'low' : 'high');
}
