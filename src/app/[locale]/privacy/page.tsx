import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LegalDocument } from '@/components/sections/LegalDocument';
import { privacyPolicy } from '@/data/legal';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]/privacy'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  // A template until the real details are filled in: kept out of search results.
  return pageMetadata({ locale, href: '/privacy', title: t('privacyTitle'), description: t('privacyDescription'), noIndex: true });
}

export default async function PrivacyPage({ params }: PageProps<'/[locale]/privacy'>) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  return <LegalDocument title={t('privacyTitle')} blocks={privacyPolicy} locale={locale} />;
}
