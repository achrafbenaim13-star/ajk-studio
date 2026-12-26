import { getTranslations } from 'next-intl/server';
import type { ProjectStatus } from '@/data/projects';
import { cn } from '@/lib/utils';

/** Honest label for each project: demo, concept, own product or client work. */
export async function StatusTag({ status, accent, className }: { status: ProjectStatus; accent?: string; className?: string }) {
  const t = await getTranslations('Common.status');
  return (
    <span className={cn('label inline-flex h-7 items-center gap-2 rounded-full border border-line-strong px-3 text-paper/85', className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: accent ?? 'var(--color-lime)' }} />
      {t(status)}
    </span>
  );
}
