import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AboutReveal } from '@/components/sections/home/AboutReveal';
import { ContactCta } from '@/components/sections/home/ContactCta';
import { HeroStage } from '@/components/sections/home/HeroStage';
import { Process } from '@/components/sections/home/Process';
import { SelectedWork } from '@/components/sections/home/SelectedWork';
import { ServicesList } from '@/components/sections/home/ServicesList';
import type { Locale } from '@/i18n/routing';
import { JsonLd } from '@/components/seo/JsonLd';
import { contactDetails } from '@/data/contact-details';
import { siteConfig } from '@/data/site';
import { absoluteUrl, localizedUrl, pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  return pageMetadata({ locale, href: '/', absoluteTitle: t('homeTitle'), description: t('homeDescription') });
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${siteConfig.url}/#studio`,
        name: siteConfig.name,
        url: localizedUrl('/', locale),
        description: t('homeDescription'),
        logo: absoluteUrl('/icons/icon-512.png'),
        image: absoluteUrl(`/og/og-${locale}.png`),
        founder: siteConfig.founders.map(({ name }) => ({ '@type': 'Person', name })),
        address: { '@type': 'PostalAddress', addressCountry: 'ES' },
        knowsLanguage: ['en', 'es'],
        email: contactDetails.email,
        ...(siteConfig.socials.length ? { sameAs: siteConfig.socials.map((s) => s.href) } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.name,
        inLanguage: locale,
        publisher: { '@id': `${siteConfig.url}/#studio` },
      },
    ],
  };

  return (
    <>
      <JsonLd data={structured} />
      <HeroStage />
      <SelectedWork />
      <ServicesList />
      <Process />
      <AboutReveal />
      <ContactCta />
    </>
  );
}
