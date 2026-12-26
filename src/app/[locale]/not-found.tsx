import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ButtonLink } from '@/components/ui/Button';
import { Wordmark } from '@/components/ui/Logo';

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getTranslations('Meta');
  return { title: meta('notFoundTitle'), robots: { index: false, follow: true } };
}

export default async function NotFound() {
  const t = await getTranslations('NotFound');

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-20 pt-[calc(var(--header-h)+4rem)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[18%] flex justify-center opacity-[0.07]">
        <Wordmark className="w-[min(90vw,70rem)] text-paper" lineColor={null} />
      </div>
      <div className="container-x relative">
        <p className="label mb-8 flex items-center gap-3 text-mute">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />
          {t('code')}
        </p>
        <SplitReveal as="h1" play="load" className="display max-w-5xl text-display-lg">
          {t('title')}
        </SplitReveal>
        <p className="mt-8 max-w-md text-lead text-mute">{t('text')}</p>
        <div className="mt-12 flex flex-wrap gap-4">
          <ButtonLink href="/" size="lg">
            {t('home')}
          </ButtonLink>
          <ButtonLink href="/work" size="lg" variant="ghost">
            {t('work')}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
