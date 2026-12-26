'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Euler, MathUtils, Quaternion, type Group } from 'three';
import { createPoseSampler } from '@/components/3d/pose-sampler';
import type { PoseTrack } from '@/components/3d/poses';
import { Sculpture } from '@/components/3d/Sculpture';
import { Studio } from '@/components/3d/Studio';

export type Pointer = { x: number; y: number };

export type SculptureCanvasProps = {
  track: PoseTrack;
  /** Scroll progress 0..1, written by the DOM side (ScrollTrigger). */
  progress: RefObject<number>;
  /** Pointer in -1..1, written by the DOM side. */
  pointer: RefObject<Pointer>;
  /** Renders frames only while true (offscreen sections pause the GPU). */
  active: boolean;
  quality: 'high' | 'low';
  onReady?: () => void;
  /** Fixed seed for posters: disables idle motion and pointer. */
  still?: boolean;
  preserveDrawingBuffer?: boolean;
};

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Seconds the DOM side takes to cross-fade from the poster to the canvas (globals.css). */
const CROSSFADE = 1;

function Rig({ track, progress, pointer, onReady, still, children }: Omit<SculptureCanvasProps, 'active' | 'quality'> & { children: ReactNode }) {
  const group = useRef<Group>(null);
  const sample = useMemo(() => createPoseSampler(track), [track]);
  const tmp = useMemo(() => ({ euler: new Euler(), wobble: new Quaternion() }), []);
  const motion = useRef({ p: progress.current ?? 0, px: 0, py: 0, frames: 0, start: -1 });

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const m = motion.current;
    const dt = Math.min(delta, 1 / 30);
    const time = state.clock.elapsedTime;

    m.frames++;
    if (m.frames === 3) {
      m.start = time;
      onReady?.();
    }

    m.p = still ? (progress.current ?? 0) : MathUtils.damp(m.p, progress.current ?? 0, 7, dt);
    const layout = state.size.width < 768 || state.size.width / state.size.height < 0.9 ? 'mobile' : 'desktop';
    const pose = sample(m.p, layout);
    const vp = state.viewport.getCurrentViewport(state.camera, [0, 0, 0]);

    // Idle and pointer motion wait until the cross-fade from the identical poster is
    // over, then ease in: during the fade both images must stay exactly aligned.
    const wake = m.start < 0 ? 0 : smooth(Math.min(1, Math.max(0, (time - m.start - CROSSFADE) / 2.2)));
    const freedom = still ? 0 : (1 - pose.calm) * wake;
    m.px = MathUtils.damp(m.px, pointer.current?.x ?? 0, 2.6, dt);
    m.py = MathUtils.damp(m.py, pointer.current?.y ?? 0, 2.6, dt);

    tmp.euler.set(
      (Math.sin(time * 0.45) * 0.045 - m.py * 0.16) * freedom,
      (Math.sin(time * 0.3) * 0.08 + m.px * 0.26) * freedom,
      Math.sin(time * 0.38) * 0.015 * freedom,
    );
    tmp.wobble.setFromEuler(tmp.euler);
    g.quaternion.copy(pose.q).premultiply(tmp.wobble);

    g.scale.setScalar(Math.min(pose.size * vp.height, (pose.maxWidth * vp.width) / 0.84));
    // Place the sculpture by shifting the lens rather than moving it: it stays on the
    // camera axis, so it keeps exactly the perspective of the centred posters wherever
    // it sits on screen, and the poster-to-canvas cross-fade lines up.
    const { width, height } = state.size;
    state.camera.setViewOffset(width, height, (-pose.x * width) / 2, (pose.y * height) / 2, width, height);
    g.position.set(0, Math.sin(time * 0.7) * 0.012 * freedom, 0);
  });

  return <group ref={group}>{children}</group>;
}

/** WebGL canvas with the sculpture, its lighting and the scroll-driven rig. */
export default function SculptureCanvas({ active, quality, preserveDrawingBuffer, ...rig }: SculptureCanvasProps) {
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 1.75] : [1, 1.3]}
      gl={{ antialias: true, alpha: true, powerPreference: quality === 'high' ? 'high-performance' : 'default', preserveDrawingBuffer }}
      camera={{ fov: 11, position: [0, 0, 12.8], near: 4, far: 30 }}
      // Measure the layout size, not the on-screen box: the canvas mounts while the
      // stage is still scaling in (CSS transform), which would leave it a few percent
      // too small. No pointer events here, so scroll offsets aren't needed either.
      resize={{ offsetSize: true, scroll: false }}
      frameloop={active ? 'always' : 'never'}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <Studio quality={quality} />
      <Rig {...rig}>
        <Sculpture />
      </Rig>
    </Canvas>
  );
}
