import type { ReactNode } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { cn } from '@/lib/utils';

/**
 * Opening block of the inner pages: kicker, oversized title (one line per child span)
 * and an introduction set to the right on wide screens.
 */
export function PageHeader({
  label,
  title,
  intro,
  children,
  size = 'xl',
  className,
}: {
  label: string;
  title: ReactNode;
  intro?: string;
  children?: ReactNode;
  size?: 'xl' | 'lg';
  className?: string;
}) {
  return (
    <header className={cn('container-x pb-20 pt-[calc(var(--header-h)+4.5rem)] md:pb-28 md:pt-[calc(var(--header-h)+7rem)]', className)}>
      <Reveal play="load" afterIntro delay={0.1} y={12}>
        <SectionLabel>{label}</SectionLabel>
      </Reveal>
      <SplitReveal as="h1" play="load" afterIntro delay={0.2} className={cn('display mt-7', size === 'xl' ? 'text-display-xl' : 'text-display-lg')}>
        {title}
      </SplitReveal>
      {(intro || children) && (
        <Reveal play="load" afterIntro delay={0.55} className="mt-12 grid gap-8 md:mt-16 md:grid-cols-12">
          {intro && <p className="text-lead text-mute md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">{intro}</p>}
          {children}
        </Reveal>
      )}
    </header>
  );
}
