import { FlaskConical } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LocalTime } from '@/components/layout/FooterClient';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ContactForm } from '@/components/sections/ContactForm';
import { contactLinkValues } from '@/components/ui/contact-links';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { contactDetails, emailHref, whatsappHref } from '@/data/contact-details';
import { siteConfig } from '@/data/site';
import type { Locale } from '@/i18n/routing';
import { isMailerConfigured } from '@/lib/mailer';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]/contact'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  return pageMetadata({ locale, href: '/contact', title: t('contactTitle'), description: t('contactDescription') });
}

export default async function ContactPage() {
  const t = await getTranslations('Contact');
  const f = await getTranslations('Footer');
  const c = await getTranslations('Common');
  const demo = !isMailerConfigured();

  const details = [
    {
      label: t('emailLabel'),
      value: (
        <a href={emailHref} className="link-underline wrap-anywhere">
          {contactDetails.email}
        </a>
      ),
    },
    {
      label: t('whatsappLabel'),
      value: (
        <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="link-underline whitespace-nowrap">
          {contactDetails.whatsapp.display}
          <span className="sr-only"> ({c('newTab')})</span>
        </a>
      ),
    },
    { label: t('locationLabel'), value: t('location') },
    { label: t('languagesLabel'), value: t('languages') },
    { label: f('localTime'), value: <LocalTime timeZone={siteConfig.timeZone} /> },
  ];

  return (
    <section aria-labelledby="contact-title" data-page-cta="" className="container-x pb-28 pt-[calc(var(--header-h)+4.5rem)] md:pb-40 md:pt-[calc(var(--header-h)+7rem)]">
      <Reveal play="load" afterIntro delay={0.1} y={12}>
        <SectionLabel>{t('label')}</SectionLabel>
      </Reveal>
      <SplitReveal as="h1" id="contact-title" play="load" afterIntro delay={0.2} className="display mt-7 text-display-lg">
        <span className="block">{t('title1')}</span>{' '}
        <span className="serif-accent block pl-[0.8em] text-lime">{t('title2')}</span>
      </SplitReveal>

      <div className="mt-16 grid gap-16 md:mt-24 md:grid-cols-12 md:gap-6">
        <Reveal play="load" afterIntro delay={0.45} className="md:col-span-4">
          <p className="text-lead text-mute">{t('intro')}</p>
          <dl className="mt-12 flex flex-col">
            {details.map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-6 border-t border-line py-4 text-sm">
                <dt className="label text-mute">{item.label}</dt>
                <dd className="text-right text-paper">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* data-keep-clear: the floating WhatsApp button steps aside while the form passes under it. */}
        <div data-keep-clear="" className="md:col-span-7 md:col-start-6">
          <Reveal play="load" afterIntro delay={0.55}>
            {demo && (
              <div role="note" className="mb-12 flex gap-4 rounded-lg border border-lime/35 bg-lime/[0.05] p-5 md:p-6">
                <FlaskConical aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-lime" strokeWidth={1.75} />
                <div>
                  <p className="label text-lime">{t('demoTitle')}</p>
                  <p className="mt-2 text-sm leading-relaxed text-paper/85">{t.rich('demoText', contactLinkValues(c('newTab'), 'link-underline text-lime'))}</p>
                </div>
              </div>
            )}
            <ContactForm demo={demo} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
