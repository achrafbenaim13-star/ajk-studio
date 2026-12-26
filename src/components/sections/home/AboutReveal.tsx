'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { revealLetter } from '@/components/3d/poses';
import type { PosterView } from '@/components/3d/posters';
import { SculptureStage } from '@/components/3d/SculptureStage';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ArrowLink } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { cn } from '@/lib/utils';

const LETTERS = ['a', 'j', 'k'] as const;
type Letter = (typeof LETTERS)[number];
const VIEW_OF: Record<Letter, PosterView> = { a: 'front', j: 'top', k: 'side' };

/**
 * The brand story told by the sculpture itself: pinned while it turns to show the A
 * from the front, the J from above and the K from the side.
 */
export function AboutReveal() {
  const t = useTranslations('AboutTeaser');
  const [letter, setLetter] = useState<Letter | null>(null);
  const onProgress = useCallback((progress: number) => setLetter(revealLetter(progress)), []);

  return (
    <section data-stage="reveal" aria-labelledby="name-title" data-defer-render="" className="relative h-[380svh] [--defer-h:380svh] border-t border-line bg-ink">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <SculptureStage
          track="reveal"
          scope='[data-stage="reveal"]'
          staticView={letter ? VIEW_OF[letter] : 'threeQuarter'}
          onProgress={onProgress}
          className="absolute inset-0"
        />

        <div className="container-x relative z-10 grid h-full grid-cols-1 content-end pb-8 pt-[var(--header-h)] md:grid-cols-12 md:content-center md:pb-0">
          <div className="md:col-span-6 lg:col-span-5">
            <SectionLabel>{t('label')}</SectionLabel>
            <SplitReveal as="h2" id="name-title" className="display mt-5 text-display-md">
              <span className="block">{t('title1')}</span>{' '}
              <span className="serif-accent block">{t('title2')}</span>
            </SplitReveal>
            <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-mute md:text-base">{t('body')}</p>

            <ol className="mt-7 border-t border-line md:mt-10">
              {LETTERS.map((key) => (
                <li
                  key={key}
                  className={cn(
                    'flex items-baseline gap-5 border-b border-line py-3 transition-colors duration-500 md:py-4',
                    letter === key ? 'text-paper' : 'text-mute',
                  )}
                >
                  <span className={cn('display w-7 text-2xl transition-colors duration-500 md:text-3xl', letter === key && 'text-lime')}>
                    {key.toUpperCase()}
                  </span>
                  <span className="text-base font-medium md:text-lg">{t(`views.${key}.name`)}</span>
                  <span className="label ml-auto">{t(`views.${key}.view`)}</span>
                </li>
              ))}
            </ol>

            <p className="mt-6 hidden max-w-md text-sm leading-relaxed text-mute md:block">{t('sculpture')}</p>
            <ArrowLink href="/about" className="mt-6 md:mt-8">
              {t('cta')}
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
