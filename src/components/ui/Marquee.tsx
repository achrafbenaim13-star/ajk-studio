import { cn } from '@/lib/utils';

/** Endless band of words (two identical groups sliding by half their width). Decorative. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const group = (copy: number) => (
    <ul key={copy} className="marquee__group">
      {items.map((item) => (
        <li key={item} className="marquee__item">
          <span>{item}</span>
          <span className="marquee__star">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn('marquee', className)} aria-hidden="true">
      <div className="marquee__track">{[0, 1].map(group)}</div>
    </div>
  );
}
