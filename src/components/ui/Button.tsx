import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Magnetic } from '@/components/animations/Magnetic';
import { TransitionLink } from '@/components/animations/PageTransition';
import { cn } from '@/lib/utils';

type Href = ComponentProps<typeof TransitionLink>['href'];

type Common = {
  children: ReactNode;
  variant?: 'primary' | 'lime' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  magnetic?: boolean;
  /** Extra props for the inner link (data attributes, aria). */
  'aria-label'?: string;
};

type Props = (Common & { href: Href; external?: never; newTabLabel?: never }) | (Common & { href: string; external: true; newTabLabel: string });

const sizes = {
  sm: 'h-10 px-5 text-[0.8125rem]',
  md: 'h-12 px-6 text-sm',
  lg: 'h-14 px-7 text-[0.9375rem] md:h-16 md:px-9 md:text-base',
};

const variants = {
  primary: 'bg-paper text-ink hover:bg-lime',
  lime: 'bg-lime text-ink hover:bg-paper',
  ghost: 'border border-line-strong text-paper hover:border-paper hover:bg-paper hover:text-ink',
};

/** Rolling label: the text slides up and a copy slides in from below on hover. */
function RollingLabel({ children }: { children: ReactNode }) {
  return (
    <span className="btn-roll">
      <span className="btn-roll__a">{children}</span>
      <span className="btn-roll__b" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

/** Pill-shaped call to action. Internal links play the page transition. */
export function ButtonLink(props: Props) {
  const { children, variant = 'primary', size = 'md', className, magnetic = true } = props;
  const classes = cn(
    'group/btn relative inline-flex select-none items-center justify-center gap-3 rounded-full font-medium tracking-tight transition-[background-color,color,border-color] duration-500 ease-expo',
    sizes[size],
    variants[variant],
    className,
  );
  const Icon = props.external ? ArrowUpRight : ArrowRight;
  const content = (
    <>
      <RollingLabel>{children}</RollingLabel>
      <Icon
        aria-hidden="true"
        className={cn(
          'size-4 shrink-0 transition-transform duration-500 ease-expo',
          props.external ? 'group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5' : 'group-hover/btn:translate-x-1',
        )}
        strokeWidth={1.75}
      />
    </>
  );

  const link = props.external ? (
    <a href={props.href} target="_blank" rel="noopener noreferrer" className={classes} aria-label={props['aria-label']}>
      {content}
      <span className="sr-only"> ({props.newTabLabel})</span>
    </a>
  ) : (
    <TransitionLink href={props.href} className={classes} aria-label={props['aria-label']}>
      {content}
    </TransitionLink>
  );

  return magnetic ? <Magnetic strength={0.22}>{link}</Magnetic> : link;
}

/** Text link with an underline that draws in on hover and an arrow. */
export function ArrowLink({
  href,
  children,
  className,
  external,
  newTabLabel,
}: {
  href: Href | string;
  children: ReactNode;
  className?: string;
  external?: boolean;
  newTabLabel?: string;
}) {
  const classes = cn('group/link inline-flex items-center gap-2 text-sm font-medium text-paper', className);
  const inner = (
    <>
      <span className="link-underline">{children}</span>
      {external ? (
        <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-500 ease-expo group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" strokeWidth={1.75} />
      ) : (
        <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-500 ease-expo group-hover/link:translate-x-1" strokeWidth={1.75} />
      )}
    </>
  );
  if (external) {
    return (
      <a href={href as string} target="_blank" rel="noopener noreferrer" className={classes}>
        {inner}
        {newTabLabel && <span className="sr-only"> ({newTabLabel})</span>}
      </a>
    );
  }
  return (
    <TransitionLink href={href as Href} className={classes}>
      {inner}
    </TransitionLink>
  );
}
