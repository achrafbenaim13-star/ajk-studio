import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ButtonLink } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';

/** Closing call to action of an inner page (replaces the footer's own, see .footer-cta-block). */
export async function PageCta({ title1, title2, body, label }: { title1: string; title2: string; body?: string; label?: string }) {
  const c = await getTranslations('Common');
  const f = await getTranslations('Footer');

  return (
    <section aria-labelledby="page-cta-title" data-page-cta="" data-keep-clear="" className="border-t border-line">
      <div className="container-x py-28 md:py-40">
        <SectionLabel>{label ?? f('ctaLabel')}</SectionLabel>
        <SplitReveal as="h2" id="page-cta-title" className="display mt-8 text-display-lg">
          <span className="block">{title1}</span>{' '}
          <span className="serif-accent block pl-[0.8em] text-lime">{title2}</span>
        </SplitReveal>
        <div className="mt-12 grid gap-8 md:grid-cols-12 md:items-end">
          {body && (
            <Reveal className="md:col-span-5">
              <p className="text-lead text-mute">{body}</p>
            </Reveal>
          )}
          <Reveal className="flex md:col-span-6 md:col-start-7 md:justify-end">
            <ButtonLink href="/contact" variant="lime" size="lg">
              {c('startProject')}
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
