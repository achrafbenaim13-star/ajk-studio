import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Small uppercase kicker with the lime dot that opens most sections. */
export function SectionLabel({ children, className, as: Tag = 'p' }: { children: ReactNode; className?: string; as?: 'p' | 'span' | 'h2' }) {
  return (
    <Tag className={cn('label flex items-center gap-3 text-mute', className)}>
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-lime" />
      {children}
    </Tag>
  );
}
