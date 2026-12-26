import { Euler, Quaternion } from 'three';
import type { PoseKey, PoseTrack } from '@/components/3d/poses';

export type PoseSample = { x: number; y: number; size: number; maxWidth: number; q: Quaternion; calm: number };

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Prepared = PoseKey & { q: Quaternion };

function prepare(keys: PoseKey[]): Prepared[] {
  const euler = new Euler();
  return keys.map((key) => ({ ...key, q: new Quaternion().setFromEuler(euler.set(...key.rot)) }));
}

/** Returns a sampler that writes the interpolated pose into a reused object. */
export function createPoseSampler(track: PoseTrack) {
  const prepared = { desktop: prepare(track.desktop), mobile: prepare(track.mobile) };
  const out: PoseSample = { x: 0, y: 0, size: 0.5, maxWidth: 1, q: new Quaternion(), calm: 0 };

  return (progress: number, layout: 'desktop' | 'mobile'): PoseSample => {
    const keys = prepared[layout];
    const p = Math.min(1, Math.max(0, progress));
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1].at) i++;
    const a = keys[i];
    const b = keys[Math.min(i + 1, keys.length - 1)];
    const span = b.at - a.at || 1;
    const t = easeInOut(Math.min(1, Math.max(0, (p - a.at) / span)));
    out.x = a.x + (b.x - a.x) * t;
    out.y = a.y + (b.y - a.y) * t;
    out.size = a.size + (b.size - a.size) * t;
    out.maxWidth = (a.maxWidth ?? 1) + ((b.maxWidth ?? 1) - (a.maxWidth ?? 1)) * t;
    out.calm = (a.calm ?? 0) + ((b.calm ?? 0) - (a.calm ?? 0)) * t;
    out.q.slerpQuaternions(a.q, b.q, t);
    return out;
  };
}
