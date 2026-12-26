'use client';

import { ArrowUpRight, Monitor, Play, Smartphone } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Shot = { src: string; width: number; height: number };

type Labels = {
  load: string;
  loadNote: string;
  loading: string;
  blocked: string;
  open: string;
  newTab: string;
  device: string;
  desktop: string;
  mobile: string;
  frameTitle: string;
};

const DEVICES = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
} as const;

type Device = keyof typeof DEVICES;

/**
 * The real, live website inside the page. Nothing loads until the visitor asks for it
 * (third-party pages can be heavy). The site renders at a real device size and is
 * scaled to fit, so it looks exactly as it does in a browser. Sites that forbid
 * framing get their screenshot and a link instead.
 */
export function LivePreview({
  url,
  host,
  embeddable,
  desktopShot,
  mobileShot,
  labels,
}: {
  url: string;
  host: string;
  embeddable: boolean;
  desktopShot: Shot;
  mobileShot: Shot;
  labels: Labels;
}) {
  const [device, setDevice] = useState<Device>('desktop');
  const [requested, setRequested] = useState(false);
  const [loaded, setLoaded] = useState<Record<Device, boolean>>({ desktop: false, mobile: false });
  const viewport = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const size = DEVICES[device];
  const shot = device === 'desktop' ? desktopShot : mobileShot;

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / size.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, [size.width]);

  const showFrame = embeddable && requested;

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-ink-2">
      {/* Window bar: address, size switch and a way out to the real tab. */}
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-3 py-2.5 sm:px-4">
        <span aria-hidden="true" className="hidden gap-1.5 sm:flex">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        <span className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-ink px-3.5 text-xs text-mute">
          <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', showFrame && loaded[device] ? 'bg-lime' : 'bg-line-strong')} />
          <span className="truncate">{host}</span>
        </span>
        <div role="group" aria-label={labels.device} className="flex rounded-full bg-ink p-1">
          {(['desktop', 'mobile'] as const).map((option) => {
            const Icon = option === 'desktop' ? Monitor : Smartphone;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={device === option}
                onClick={() => setDevice(option)}
                className={cn(
                  'flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-300',
                  device === option ? 'bg-paper text-ink' : 'text-mute hover:text-paper',
                )}
              >
                <Icon aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                <span>{option === 'desktop' ? labels.desktop : labels.mobile}</span>
              </button>
            );
          })}
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex size-8 items-center justify-center rounded-full bg-ink text-mute transition-colors hover:text-lime"
          aria-label={`${labels.open} (${labels.newTab})`}
          title={labels.open}
        >
          <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
        </a>
      </div>

      {/* Viewport */}
      <div className={cn('relative flex justify-center bg-ink', device === 'mobile' && 'px-4 py-6 sm:py-10')}>
        <div
          ref={viewport}
          className={cn('relative w-full overflow-hidden', device === 'mobile' && 'max-w-[22rem] rounded-[1.75rem] border border-line-strong')}
          style={{ aspectRatio: `${size.width} / ${size.height}` }}
        >
          {!loaded[device] && (
            <Image src={shot.src} alt="" fill sizes={device === 'desktop' ? '(max-width: 767px) 92vw, 80vw' : '22rem'} className="object-cover object-top" />
          )}

          {showFrame && scale > 0 && (
            <iframe
              key={device}
              src={url}
              title={labels.frameTitle}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              onLoad={() => setLoaded((state) => ({ ...state, [device]: true }))}
              className={cn('absolute left-0 top-0 origin-top-left border-0 bg-ink transition-opacity duration-700', loaded[device] ? 'opacity-100' : 'opacity-0')}
              style={{ width: size.width, height: size.height, transform: `scale(${scale})` }}
            />
          )}

          {!showFrame && (
            <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-ink/95 via-ink/40 to-transparent p-5 sm:items-center sm:bg-ink/55 sm:p-8">
              {embeddable ? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <button
                    type="button"
                    onClick={() => setRequested(true)}
                    className="group/play flex h-14 items-center gap-3 rounded-full bg-lime pl-2 pr-6 text-sm font-semibold text-ink transition-colors duration-500 hover:bg-paper"
                  >
                    <span className="flex size-10 items-center justify-center rounded-full bg-ink text-lime transition-transform duration-500 group-hover/play:scale-110">
                      <Play aria-hidden="true" className="size-4 translate-x-px fill-current" />
                    </span>
                    {labels.load}
                  </button>
                  <p className="text-xs text-paper/75">{labels.loadNote}</p>
                </div>
              ) : (
                <div className="flex max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-ink/85 p-6 text-center backdrop-blur-md sm:p-8">
                  <p className="text-sm leading-relaxed text-paper/85">{labels.blocked}</p>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 items-center gap-2 rounded-full bg-paper px-6 text-sm font-medium text-ink transition-colors duration-500 hover:bg-lime"
                  >
                    {labels.open}
                    <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    <span className="sr-only"> ({labels.newTab})</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {showFrame && !loaded[device] && (
            <div role="status" className="absolute inset-0 flex items-center justify-center bg-ink/60">
              <span className="label flex items-center gap-3 text-paper">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-lime [animation:pulse-dot_1.2s_ease-in-out_infinite]" />
                {labels.loading}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
