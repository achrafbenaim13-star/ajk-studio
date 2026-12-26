'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { HERO_TRACK, REVEAL_TRACK, type PoseKey } from '@/components/3d/poses';
import { POSTER_FILL, POSTER_SIZE, POSTERS, type PosterView } from '@/components/3d/posters';
import { detectQuality, type Quality } from '@/components/3d/quality';
import type { Pointer } from '@/components/3d/SculptureCanvas';
import { ScrollTrigger, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const SculptureCanvas = dynamic(() => import('@/components/3d/SculptureCanvas'), { ssr: false });

const TRACKS = { hero: HERO_TRACK, reveal: REVEAL_TRACK };


/** CSS position and size of the poster that match the first pose of the canvas. */
function placement(key: PoseKey) {
  const height = `min(${key.size * 100}svh, ${((key.maxWidth ?? 1) * 100) / 0.84}vw)`;
  return { x: `${50 + key.x * 50}%`, y: `${50 - key.y * 50}%`, size: `calc(${height} / ${POSTER_FILL})` };
}

type Props = {
  track: keyof typeof TRACKS;
  /** Ancestor (CSS selector) whose scroll range drives the progress. */
  scope: string;
  /** The hero poster is the largest image above the fold: fetch it first. */
  eager?: boolean;
  /** Poster shown without WebGL (reduced motion, no WebGL, constrained devices). */
  staticView?: PosterView;
  onProgress?: (progress: number) => void;
  className?: string;
};

/**
 * The sculpture in a full-viewport stage. Starts as a pre-rendered poster (instant, no
 * JavaScript needed), then loads the WebGL scene on capable devices once the page is
 * idle and cross-fades to it when the first frames are ready. Rendering pauses
 * whenever the stage is offscreen.
 */
export function SculptureStage({ track, scope, eager, staticView = 'threeQuarter', onProgress, className }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const onProgressRef = useRef(onProgress);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [idle, setIdle] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const use3d = quality === 'high' || quality === 'low';

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capabilities are only known in the browser
    setQuality(detectQuality());
  }, []);

  useGSAP(
    () => {
      const el = root.current;
      const scopeEl = el?.closest(scope);
      if (!el || !scopeEl) return;
      const update = (value: number) => {
        progress.current = value;
        el.style.setProperty('--stage-p', value.toFixed(4));
        onProgressRef.current?.(value);
      };
      ScrollTrigger.create({
        trigger: scopeEl,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => update(self.progress),
        onRefresh: (self) => update(self.progress),
      });
    },
    { scope: root },
  );

  // three.js is large: fetch it only after the page has loaded and the main thread is free.
  useEffect(() => {
    if (!use3d) return;
    let cancelled = false;
    const go = () => !cancelled && setIdle(true);
    const schedule = () => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300));
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
    };
  }, [use3d]);

  useEffect(() => {
    const el = root.current;
    if (!el || !use3d) return;
    const preload = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    const render = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '10% 0px' });
    preload.observe(el);
    render.observe(el);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      preload.disconnect();
      render.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [use3d]);

  const keys = TRACKS[track];
  const d = placement(keys.desktop[0]);
  const m = placement(keys.mobile[0]);
  const vars = {
    '--stage-x': d.x,
    '--stage-y': d.y,
    '--stage-size': d.size,
    '--stage-x-m': m.x,
    '--stage-y-m': m.y,
    '--stage-size-m': m.size,
  } as CSSProperties;

  const posterView: PosterView = use3d ? 'threeQuarter' : staticView;

  return (
    <div
      ref={root}
      className={cn('stage', className)}
      style={vars}
      data-track={track}
      data-quality={quality ?? 'pending'}
      data-ready={ready}
      aria-hidden="true"
    >
      <div className="stage__body">
        <div className="stage__halo" />
        <div className="stage__poster">
          {(Object.keys(POSTERS) as PosterView[]).map((view) =>
            view === 'threeQuarter' || quality === 'off' ? (
              <Image
                key={view}
                src={POSTERS[view]}
                alt=""
                width={POSTER_SIZE}
                height={POSTER_SIZE}
                sizes="(max-width: 767px) 112vw, 56vw"
                quality={85}
                loading={eager && view === 'threeQuarter' ? 'eager' : 'lazy'}
                fetchPriority={eager && view === 'threeQuarter' ? 'high' : 'auto'}
                className={cn('stage__poster-img', view === posterView && 'is-current')}
              />
            ) : null,
          )}
        </div>
        {use3d && idle && near && (
          <div className="stage__canvas">
            <SculptureCanvas
              track={keys}
              progress={progress}
              pointer={pointer}
              active={visible}
              quality={quality}
              onReady={() => setReady(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
