'use client';

import { useMemo, useRef, useState } from 'react';
import { stillTrack, VIEWS } from '@/components/3d/poses';
import SculptureCanvas, { type Pointer } from '@/components/3d/SculptureCanvas';

export function SculpturePreview({ view, rotation }: { view: keyof typeof VIEWS; rotation?: [number, number, number] }) {
  const progress = useRef(0);
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const [rx, ry, rz] = rotation ?? VIEWS[view];
  const track = useMemo(() => stillTrack([rx, ry, rz]), [rx, ry, rz]);
  const [ready, setReady] = useState(false);
  return (
    <div className="fixed inset-0 z-[95]" data-ready={ready}>
      <style>{`html,body{background:transparent!important}.site-header,footer,.intro,.cursor,.scroll-progress,nextjs-portal{display:none!important}`}</style>
      <SculptureCanvas track={track} progress={progress} pointer={pointer} active quality="high" still preserveDrawingBuffer onReady={() => setReady(true)} />
    </div>
  );
}
