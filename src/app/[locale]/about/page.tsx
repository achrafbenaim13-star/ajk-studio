import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { POSTERS } from '@/components/3d/posters';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { PageCta } from '@/components/sections/PageCta';
import { PageHeader } from '@/components/sections/PageHeader';
import { Lockup, Monogram, Wordmark } from '@/components/ui/Logo';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { siteConfig } from '@/data/site';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { cn, pad } from '@/lib/utils';

export async function generateMetadata({ params }: PageProps<'/[locale]/about'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  return pageMetadata({ locale, href: '/about', title: t('aboutTitle'), description: t('aboutDescription') });
}

const LETTERS = [
  { key: 'a', poster: POSTERS.front },
  { key: 'j', poster: POSTERS.top },
  { key: 'k', poster: POSTERS.side },
] as const;

const PRINCIPLES = ['intention', 'craft', 'performance', 'honesty'] as const;

export default async function AboutPage() {
  const t = await getTranslations('About');
  const v = await getTranslations('AboutTeaser');

  const brandTiles = [
    { name: t('brand.wordmark'), note: t('brand.white'), className: 'bg-ink text-paper', mark: <Wordmark className="w-[62%]" /> },
    { name: t('brand.lockup'), note: t('brand.lime'), className: 'bg-ink-2 text-lime', mark: <Lockup className="w-[80%]" lineColor="var(--color-paper)" /> },
    { name: t('brand.wordmark'), note: t('brand.ink'), className: 'bg-paper text-ink', mark: <Wordmark className="w-[62%]" lineColor="var(--color-ink)" /> },
    {
      name: `${t('brand.monogram')} · ${t('brand.favicon')}`,
      note: '240 · 64 · 32 · 16 px',
      className: 'bg-ink-2 text-paper',
      mark: (
        <span className="flex items-end gap-5">
          <Monogram className="w-24 md:w-28" />
          <Monogram className="w-16" />
          <Monogram className="w-8" />
          <Monogram className="w-4" />
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        label={t('label')}
        title={
          <>
            <span className="block">{t('title1')}</span>{' '}
            <span className="serif-accent block pl-[0.8em]">{t('title2')}</span>
          </>
        }
        intro={t('intro')}
      />

      {/* The name: three views of one object */}
      <section aria-labelledby="story-title" className="border-t border-line">
        <div className="container-x grid gap-12 py-20 md:grid-cols-12 md:gap-6 md:py-28">
          <div className="md:col-span-5">
            <SectionLabel>{t('storyLabel')}</SectionLabel>
            <SplitReveal as="h2" id="story-title" className="display mt-6 text-display-lg">
              {t('storyTitle')}
            </SplitReveal>
          </div>
          <Reveal items=":scope > p" stagger={0.1} className="flex flex-col gap-6 md:col-span-6 md:col-start-7">
            <p className="text-[clamp(1.15rem,1.65vw,1.6rem)] leading-[1.45] tracking-[-0.01em] text-paper/90">{t('story1')}</p>
            <p className="text-[clamp(1.15rem,1.65vw,1.6rem)] leading-[1.45] tracking-[-0.01em] text-paper/90">{t('story2')}</p>
          </Reveal>
        </div>
        <Reveal as="ul" items=":scope > li" stagger={0.12} className="container-x grid gap-6 pb-20 sm:grid-cols-3 md:pb-28">
          {LETTERS.map(({ key, poster }) => (
            <li key={key} className="group/letter">
              <figure>
                <div className="relative aspect-square overflow-hidden rounded-lg border border-line bg-ink-2">
                  <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(198_255_59/0.07),transparent)]" />
                  <Image
                    src={poster}
                    alt={`${v(`views.${key}.view`)}: ${key.toUpperCase()}`}
                    fill
                    sizes="(max-width: 639px) 92vw, 31vw"
                    className="scale-[1.25] object-contain transition-transform duration-[1.4s] ease-expo group-hover/letter:scale-[1.32]"
                  />
                </div>
                <figcaption className="mt-4 flex items-baseline gap-4 border-b border-line pb-4">
                  <span className="display text-3xl text-lime">{key.toUpperCase()}</span>
                  <span className="text-lg font-medium">{v(`views.${key}.name`)}</span>
                  <span className="label ml-auto text-mute">{v(`views.${key}.view`)}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </Reveal>
      </section>

      {/* Founders */}
      <section aria-labelledby="founders-title" className="border-t border-line">
        <div className="container-x py-20 md:py-28">
          <SectionLabel>{t('foundersLabel')}</SectionLabel>
          <SplitReveal as="h2" id="founders-title" className="display mt-6 text-display-md">
            {t('foundersTitle')}
          </SplitReveal>
          <Reveal as="ul" items=":scope > li" stagger={0.12} className="mt-14 grid gap-x-6 gap-y-14 md:mt-20 md:grid-cols-2">
            {siteConfig.founders.map(({ key, name }) => (
              <li key={key}>
                <div className="relative flex aspect-[4/3] flex-col md:aspect-[16/10] items-center justify-center gap-6 overflow-hidden rounded-lg border border-dashed border-line-strong bg-ink-2 p-8 text-center">
                  <Monogram className="w-24 opacity-90" />
                  <p className="label max-w-[16rem] leading-relaxed text-mute">{t('photoPlaceholder')}</p>
                </div>
                <h3 className="mt-8 text-[clamp(1.5rem,2.4vw,2.2rem)] font-semibold leading-tight tracking-tight">{name}</h3>
                <p className="label mt-3 text-lime">{t(`founders.${key}.role`)}</p>
                <p className="mt-5 max-w-xl text-lead text-mute">{t(`founders.${key}.bio`)}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Principles */}
      <section aria-labelledby="principles-title" className="border-t border-line">
        <div className="container-x py-20 md:py-28">
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <SectionLabel>{t('principlesLabel')}</SectionLabel>
              <SplitReveal as="h2" id="principles-title" className="display mt-6 text-display-md">
                {t('principlesTitle')}
              </SplitReveal>
            </div>
          </div>
          <Reveal as="ol" items=":scope > li" stagger={0.08} className="mt-14 grid gap-x-6 md:mt-20 md:grid-cols-2">
            {PRINCIPLES.map((key, i) => (
              <li key={key} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-line py-8 md:py-10">
                <span className="label pt-2 text-lime">{pad(i + 1)}</span>
                <div>
                  <h3 className="text-[clamp(1.35rem,2vw,1.9rem)] font-semibold leading-tight tracking-tight">{t(`principles.${key}.title`)}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-mute">{t(`principles.${key}.text`)}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Logo system */}
      <section aria-labelledby="brand-title" className="border-t border-line">
        <div className="container-x py-20 md:py-28">
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <SectionLabel>{t('brandLabel')}</SectionLabel>
              <SplitReveal as="h2" id="brand-title" className="display mt-6 text-display-md">
                {t('brandTitle')}
              </SplitReveal>
            </div>
            <p className="text-lead text-mute md:col-span-6 md:col-start-7 md:self-end">{t('brandIntro')}</p>
          </div>
          <Reveal as="ul" items=":scope > li" stagger={0.08} className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2">
            {brandTiles.map((tile) => (
              <li key={`${tile.name}-${tile.note}`}>
                <figure className={cn('flex aspect-[16/10] flex-col justify-between rounded-lg border border-line p-6 md:p-8', tile.className)}>
                  <div className="flex flex-1 items-center justify-center">{tile.mark}</div>
                  <figcaption className="flex items-center justify-between gap-4 text-xs opacity-70">
                    <span className="label">{tile.name}</span>
                    <span>{tile.note}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <PageCta title1={t('ctaTitle1')} title2={t('ctaTitle2')} />
    </>
  );
}
