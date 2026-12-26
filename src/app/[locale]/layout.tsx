import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Instrument_Serif, Inter_Tight } from 'next/font/google';
import { notFound } from 'next/navigation';
import { locale as rootLocale } from 'next/root-params';
import { Cursor } from '@/components/animations/Cursor';
import { PageTransition } from '@/components/animations/PageTransition';
import { ScrollProgress } from '@/components/animations/ScrollProgress';
import { SmoothScroll } from '@/components/animations/SmoothScroll';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Hydrated } from '@/components/layout/Hydrated';
import { Intro } from '@/components/layout/Intro';
import { WhatsAppFloatingButton } from '@/components/ui/WhatsAppFloatingButton';
import { siteConfig } from '@/data/site';
import { INTRO_KEY, TRANSITION_KEY } from '@/lib/constants';
import { routing } from '@/i18n/routing';
import '../globals.css';

const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' });
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

// Runs before first paint: enables JS-only styles, decides whether the intro plays
// (first visit of the session) and keeps the transition curtain down after a reload.
const HEAD_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var s=window.sessionStorage;if(s.getItem('${INTRO_KEY}')){d.classList.add('intro-seen')}else{s.setItem('${INTRO_KEY}','1');setTimeout(function(){d.classList.add('intro-seen')},3600)}if(s.getItem('${TRANSITION_KEY}')==='1'){d.classList.add('is-transitioning','intro-seen')}}catch(e){d.classList.add('intro-seen')}})();`;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations({ locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale, namespace: 'Meta' });
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t('homeTitle'), template: `%s — ${siteConfig.name}` },
    description: t('homeDescription'),
    applicationName: siteConfig.name,
    authors: siteConfig.founders.map(({ name }) => ({ name })),
    creator: siteConfig.name,
    formatDetection: { telephone: false, email: false, address: false },
    openGraph: { siteName: siteConfig.name, locale: t('ogLocale'), type: 'website' },
    twitter: { card: 'summary_large_image' },
  };
}

export const viewport: Viewport = {
  themeColor: '#08090b',
  colorScheme: 'dark',
};

export default async function LocaleLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations('Common');

  return (
    <html lang={locale} className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body>
        <NextIntlClientProvider>
          <Hydrated />
          <a href="#main" className="skip-link">
            {t('skip')}
          </a>
          <Intro />
          <SmoothScroll>
            <PageTransition>
              <Header />
              <main id="main" tabIndex={-1} className="outline-none">
                {children}
              </main>
              <Footer />
            </PageTransition>
          </SmoothScroll>
          <ScrollProgress />
          {/* Outside the page transition: one instance for the whole visit, never duplicated. */}
          <WhatsAppFloatingButton />
          <Cursor />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
