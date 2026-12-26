import { COMPACT, layoutStudio, layoutWordmark, REGULAR } from '@/lib/glyphs';
import { cn } from '@/lib/utils';

type MarkProps = {
  className?: string;
  /** Accessible name. Without it the mark is decorative (aria-hidden). */
  title?: string;
  /** Colour of the line through the crossbars. Pass `null` to hide it. */
  lineColor?: string | null;
};

function a11y(title?: string) {
  return title ? ({ role: 'img', 'aria-label': title } as const) : ({ 'aria-hidden': true } as const);
}

const wordmark = layoutWordmark(REGULAR);

/** AJK letterforms with the lime line through the crossbars. Inherits `color`. */
export function Wordmark({ className, title, lineColor = 'var(--color-lime)' }: MarkProps) {
  const [lx, ly, lw, lh] = wordmark.line;
  return (
    <svg viewBox={`0 0 ${wordmark.width} 100`} className={cn('block h-auto', className)} {...a11y(title)}>
      <path d={wordmark.paths.join('')} fill="currentColor" fillRule="evenodd" />
      {lineColor && <rect x={lx} y={ly} width={lw} height={lh} fill={lineColor} />}
    </svg>
  );
}

const STUDIO_CAP = 30;
const STUDIO_GAP = 64;
const studio = layoutStudio(STUDIO_CAP, 34);
const lockupWidth = wordmark.width + STUDIO_GAP + studio.width;

/** "AJK — STUDIO": the line leaves the K and points at STUDIO. */
export function Lockup({ className, title, lineColor = 'var(--color-lime)' }: MarkProps) {
  const [, ly, , lh] = wordmark.line;
  const studioY = REGULAR.bar - STUDIO_CAP / 2;
  return (
    <svg viewBox={`0 0 ${lockupWidth} 100`} className={cn('block h-auto', className)} {...a11y(title)}>
      <path d={wordmark.paths.join('')} fill="currentColor" fillRule="evenodd" />
      <path d={studio.path} transform={`translate(${wordmark.width + STUDIO_GAP} ${studioY})`} fill="currentColor" fillRule="evenodd" />
      {lineColor && <rect x={0} y={ly} width={wordmark.width + STUDIO_GAP - 18} height={lh} fill={lineColor} />}
    </svg>
  );
}

const compact = layoutWordmark(COMPACT, 9, 6);

/** Compact AJK on a rounded ink tile: favicon, app icon and small placements. */
export function Monogram({
  className,
  title,
  lineColor = 'var(--color-lime)',
  tile = 'var(--color-ink)',
  ink = 'var(--color-paper)',
}: MarkProps & { tile?: string; ink?: string }) {
  const size = 240;
  const scale = 196 / compact.width;
  const offsetX = (size - compact.width * scale) / 2;
  const offsetY = (size - 100 * scale) / 2;
  const [lx, ly, lw, lh] = compact.line;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cn('block h-auto', className)} {...a11y(title)}>
      <rect width={size} height={size} rx={48} fill={tile} />
      <g transform={`translate(${offsetX} ${offsetY}) scale(${scale})`}>
        <path d={compact.paths.join('')} fill={ink} fillRule="evenodd" />
        {lineColor && <rect x={lx} y={ly} width={lw} height={lh} fill={lineColor} />}
      </g>
    </svg>
  );
}

/** Header/footer logo: the wordmark with a short line leading into "Studio". */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <Wordmark className="h-[1.15rem] w-auto md:h-5" />
      <span aria-hidden className="relative -top-[0.03em] -ml-3 h-px w-5 bg-lime md:w-7" />
      <span className="label text-[0.625rem] tracking-[0.32em] md:text-[0.6875rem]">Studio</span>
    </span>
  );
}
