import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { TransitionLink } from '@/components/animations/PageTransition';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ArrowLink } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { pad } from '@/lib/utils';

const ITEMS = ['webDesign', 'webDevelopment', 'ecommerce', 'interactive3d', 'booking', 'automation', 'loyalty'] as const;

/** Seven services as editorial rows; hovering a row fills it and slides its title. */
export async function ServicesList() {
  const t = await getTranslations('ServicesTeaser');

  return (
    <section aria-labelledby="services-title" data-defer-render="" className="relative border-t border-line bg-ink py-28 md:py-40">
      <div className="container-x">
        <header className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionLabel>{t('label')}</SectionLabel>
            <SplitReveal as="h2" id="services-title" className="display mt-6 text-display-lg">
              <span className="block">{t('title1')}</span>{' '}
              <span className="serif-accent block pl-[1.1em]">{t('title2')}</span>
            </SplitReveal>
          </div>
          <Reveal className="flex flex-col items-start gap-6 md:col-span-4 md:col-start-9 md:pb-3">
            <p className="text-lead text-mute">{t('intro')}</p>
            <ArrowLink href="/services">{t('cta')}</ArrowLink>
          </Reveal>
        </header>

        <Reveal as="ul" items=":scope > li" stagger={0.06} className="mt-16 border-t border-line md:mt-24">
          {ITEMS.map((key, i) => (
            <li key={key} className="border-b border-line">
              <TransitionLink href="/services" className="service-row group">
                <span className="label text-mute transition-colors duration-500 group-hover:text-lime">{pad(i + 1)}</span>
                <h3 className="service-row__title display">{t(`items.${key}.title`)}</h3>
                <p className="service-row__text text-sm leading-relaxed text-mute">{t(`items.${key}.text`)}</p>
                <ArrowUpRight aria-hidden="true" strokeWidth={1.25} className="service-row__arrow" />
              </TransitionLink>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
