import { getTranslations } from 'next-intl/server';
import { Fragment } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { LEGAL_UPDATED, type LegalBlock } from '@/data/legal';
import type { Locale } from '@/i18n/routing';

/** [[Placeholder]] -> highlighted mark, so missing details are impossible to overlook. */
function withPlaceholders(text: string) {
  return text.split(/(\[\[.+?\]\])/g).map((part, i) =>
    part.startsWith('[[') ? (
      <mark key={i} className="rounded-sm bg-lime/15 px-1 text-lime">
        {part.slice(2, -2)}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export async function LegalDocument({ title, blocks, locale }: { title: string; blocks: LegalBlock[]; locale: Locale }) {
  const t = await getTranslations('Legal');
  const updated = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(LEGAL_UPDATED));

  return (
    <article aria-labelledby="legal-title" className="container-x pb-28 pt-[calc(var(--header-h)+4.5rem)] md:pb-40 md:pt-[calc(var(--header-h)+7rem)]">
      <SectionLabel>{t('template')}</SectionLabel>
      <SplitReveal as="h1" id="legal-title" play="load" afterIntro delay={0.15} className="display mt-7 text-display-lg">
        {title}
      </SplitReveal>
      <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-12 md:gap-6">
        <aside className="md:col-span-4">
          <div role="note" className="rounded-lg border border-lime/35 bg-lime/[0.05] p-5 text-sm leading-relaxed text-paper/85 md:sticky md:top-[calc(var(--header-h)+2rem)]">
            {t('templateNote')}
            <p className="mt-4 text-xs text-mute">
              {t('updated')}: <time dateTime={LEGAL_UPDATED}>{updated}</time>
            </p>
          </div>
        </aside>
        <div className="md:col-span-7 md:col-start-6">
          {blocks.map((block) => (
            <Reveal as="section" key={block.heading.en} className="border-t border-line py-10 first:pt-0 first:border-t-0 md:py-12">
              <h2 className="text-xl font-semibold tracking-tight md:text-2xl">{block.heading[locale]}</h2>
              {block.body[locale].map((paragraph) => (
                <p key={paragraph} className="mt-5 leading-relaxed text-mute">
                  {withPlaceholders(paragraph)}
                </p>
              ))}
            </Reveal>
          ))}
        </div>
      </div>
    </article>
  );
}
