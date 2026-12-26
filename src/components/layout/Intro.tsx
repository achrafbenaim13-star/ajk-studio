import { layoutWordmark, REGULAR } from '@/lib/glyphs';

const { width, paths, line } = layoutWordmark(REGULAR);

/**
 * First-visit intro: the AJK outlines draw themselves, the lime line crosses them and
 * the curtain lifts. Pure CSS, so it starts before any JavaScript and never blocks
 * clicks (pointer-events: none). Skipped on later visits in the same session and
 * with reduced motion (see the inline script in the layout and globals.css).
 */
export function Intro() {
  const [lx, ly, lw, lh] = line;
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__inner">
        <svg className="intro__mark" viewBox={`-4 -4 ${width + 8} 108`}>
          {paths.map((d, i) => (
            <path key={i} className="intro__glyph" d={d} pathLength={1} />
          ))}
          <rect className="intro__line" x={lx} y={ly} width={lw} height={lh} />
        </svg>
      </div>
    </div>
  );
}
