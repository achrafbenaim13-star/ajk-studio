import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { LoyaltyDemo } from '@/components/sections/LoyaltyDemo';
import { PageCta } from '@/components/sections/PageCta';
import { PageHeader } from '@/components/sections/PageHeader';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { getProject } from '@/data/projects';
import { faqs, services } from '@/data/services';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { pad } from '@/lib/utils';

export async function generateMetadata({ params }: PageProps<'/[locale]/services'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  return pageMetadata({ locale, href: '/services', title: t('servicesTitle'), description: t('servicesDescription') });
}

export default async function ServicesPage({ params }: PageProps<'/[locale]/services'>) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Services');

  return (
    <>
      <PageHeader label={t('label')} title={<span className="block">{t('title')}</span>} intro={t('intro')}>
        <nav aria-label={t('jump')} className="md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
          <ul className="flex flex-wrap gap-2">
            {services.map((service, i) => (
              <li key={service.id}>
                <a
                  href={`#${service.id}`}
                  className="flex h-9 items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-paper/85 transition-colors duration-300 hover:border-lime hover:text-paper"
                >
                  <span className="label text-lime">{pad(i + 1)}</span>
                  {service.title[locale]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      {services.map((service, i) => {
        const related = service.related.map(getProject).filter((p) => p !== undefined);
        return (
          <section key={service.id} id={service.id} aria-labelledby={`${service.id}-title`} className="scroll-mt-[var(--header-h)] border-t border-line">
            <div className="container-x grid gap-x-6 gap-y-12 py-20 md:grid-cols-12 md:py-28">
              <div className="md:col-span-5">
                <span aria-hidden="true" className="display block text-[clamp(4rem,9vw,9rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgb(245_245_242/0.25)]">
                  {pad(i + 1)}
                </span>
                <SplitReveal as="h2" id={`${service.id}-title`} className="display mt-6 text-display-sm">
                  {service.title[locale]}
                </SplitReveal>
                <Reveal className="mt-6">
                  <p className="serif-accent text-[clamp(1.5rem,2.2vw,2.1rem)] leading-[1.15] text-paper">{service.lead[locale]}</p>
                </Reveal>
              </div>

              <div className="md:col-span-6 md:col-start-7">
                <Reveal>
                  <p className="text-lead text-mute">{service.description[locale]}</p>
                </Reveal>
                <div className="mt-12 grid gap-10 sm:grid-cols-2 sm:gap-6">
                  <div>
                    <h3 className="label text-mute">{t('benefits')}</h3>
                    <Reveal as="ul" items=":scope > li" stagger={0.06} className="mt-5 border-t border-line">
                      {service.benefits[locale].map((benefit) => (
                        <li key={benefit} className="border-b border-line py-4 text-[0.95rem] leading-relaxed text-paper/90">
                          {benefit}
                        </li>
                      ))}
                    </Reveal>
                  </div>
                  <div>
                    <h3 className="label text-mute">{t('features')}</h3>
                    <Reveal as="ul" items=":scope > li" stagger={0.05} className="mt-5 border-t border-line">
                      {service.features[locale].map((feature) => (
                        <li key={feature} className="flex gap-3 border-b border-line py-4 text-[0.95rem] leading-relaxed text-paper/90">
                          <span aria-hidden="true" className="mt-[0.6em] size-1 shrink-0 rounded-full bg-lime" />
                          {feature}
                        </li>
                      ))}
                    </Reveal>
                  </div>
                </div>
                <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
                  <ButtonLink href="/contact" variant="lime" size="md">
                    {t('cta')}
                  </ButtonLink>
                  {related.length > 0 && (
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mute">
                      <span>{t('related')}</span>
                      {related.map((project) => (
                        <ArrowLink key={project.slug} href={{ pathname: '/work/[slug]', params: { slug: project.slug } }}>
                          {project.name}
                        </ArrowLink>
                      ))}
                    </p>
                  )}
                </div>
              </div>

              {service.id === 'loyalty' && (
                <Reveal className="md:col-span-12">
                  <LoyaltyDemo />
                </Reveal>
              )}
            </div>
          </section>
        );
      })}

      {/* Pricing note + FAQ */}
      <section aria-labelledby="faq-title" className="border-t border-line">
        <div className="container-x grid gap-12 py-20 md:grid-cols-12 md:gap-6 md:py-28">
          <div className="md:col-span-4">
            <SectionLabel>{t('faq')}</SectionLabel>
            <SplitReveal as="h2" id="faq-title" className="display mt-6 text-display-sm">
              {t('faqTitle')}
            </SplitReveal>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-mute">{t('note')}</p>
          </div>
          <Reveal as="div" items=":scope > details" stagger={0.05} className="border-t border-line md:col-span-7 md:col-start-6">
            {faqs.map((faq) => (
              <details key={faq.q.en} className="faq group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium tracking-tight md:text-xl [&::-webkit-details-marker]:hidden">
                  {faq.q[locale]}
                  <Plus aria-hidden="true" strokeWidth={1.5} className="size-5 shrink-0 text-mute transition-transform duration-500 ease-expo group-open:rotate-45 group-open:text-lime" />
                </summary>
                <p className="max-w-2xl pb-7 leading-relaxed text-mute">{faq.a[locale]}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      <PageCta title1={t('ctaTitle1')} title2={t('ctaTitle2')} body={t('ctaBody')} />
    </>
  );
}
