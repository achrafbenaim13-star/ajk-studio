import { Children, Fragment, isValidElement, type CSSProperties, type ElementType, type ReactNode } from 'react';

/**
 * Entrance animations for content that is on screen when a page opens (hero, page
 * headers). They are plain CSS (see "Entrances" in globals.css), so the content
 * appears on time even while the JavaScript bundle is still downloading on a slow
 * phone. With reduced motion the content is simply shown.
 */

type Common = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Seconds before the entrance starts. */
  delay?: number;
  /** Waits for the first-visit intro to lift before playing. */
  afterIntro?: boolean;
  stagger?: number;
};

function vars(delay: number, stagger: number | undefined, extra?: Record<string, string>) {
  return { '--enter-delay': `${delay}s`, ...(stagger !== undefined && { '--enter-stagger': `${stagger}s` }), ...extra } as CSSProperties;
}

/** Fade-and-rise of a block, or of each of its direct children in turn (`items`). */
export function EnterReveal({ as: Tag = 'div', children, className, id, delay = 0, y = 36, items, stagger, afterIntro }: Common & { y?: number; items?: boolean }) {
  return (
    <Tag
      id={id}
      className={className}
      data-enter={items ? 'items' : 'block'}
      data-enter-intro={afterIntro ? '' : undefined}
      style={vars(delay, stagger, { '--enter-y': `${y}px` })}
    >
      {children}
    </Tag>
  );
}

function flatten(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (child == null || typeof child === 'boolean') return;
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) out.push(...flatten(child.props.children));
    else out.push(child);
  });
  return out;
}

/**
 * Masked line reveal: each child element is one line that rises from behind its own
 * mask. Plain text becomes a single line. Whitespace between lines is kept, so the
 * heading reads normally to screen readers and search engines.
 */
export function EnterLines({ as: Tag = 'div', children, className, id, delay = 0, stagger, afterIntro }: Common) {
  let line = 0;
  const lines = flatten(children).map((child, key) => {
    if (typeof child === 'string' && !child.trim()) return child;
    const content = isValidElement(child) ? child : <span>{child}</span>;
    return (
      <span key={key} className="enter-line" style={{ '--enter-i': line++ } as CSSProperties}>
        {content}
      </span>
    );
  });
  return (
    <Tag id={id} className={className} data-enter="lines" data-enter-intro={afterIntro ? '' : undefined} style={vars(delay, stagger)}>
      {lines}
    </Tag>
  );
}
