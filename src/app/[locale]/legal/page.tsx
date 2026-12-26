import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LegalDocument } from '@/components/sections/LegalDocument';
import { legalNotice } from '@/data/legal';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]/legal'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  // A template until the real details are filled in: kept out of search results.
  return pageMetadata({ locale, href: '/legal', title: t('legalTitle'), description: t('legalDescription'), noIndex: true });
}

export default async function LegalPage({ params }: PageProps<'/[locale]/legal'>) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  return <LegalDocument title={t('legalTitle')} blocks={legalNotice} locale={locale} />;
}
