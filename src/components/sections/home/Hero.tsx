import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ButtonLink } from '@/components/ui/Button';

function LiveDot() {
  return (
    <span aria-hidden="true" className="relative flex size-2 shrink-0">
      <span className="absolute inset-0 rounded-full bg-lime/40 [animation:pulse-dot_2.4s_ease-in-out_infinite] [scale:2.2]" />
      <span className="relative size-2 rounded-full bg-lime" />
    </span>
  );
}

/**
 * Opening screen. The sculpture lives in the sticky stage behind it (HeroStage); the
 * text arrives in sequence after the stage: eyebrow, headline, subtitle, buttons, hint.
 */
export async function Hero() {
  const t = await getTranslations('Hero');
  const c = await getTranslations('Common');

  return (
    <section aria-labelledby="hero-title" className="relative z-10">
      <div className="container-x flex min-h-[100svh] flex-col pb-7 pt-[calc(var(--header-h)+1.5rem)] md:pb-10">
        <Reveal play="load" afterIntro delay={0.1} y={14} items=":scope > *" className="hidden items-start justify-between gap-8 md:flex">
          <p className="label flex items-center gap-3 text-paper/85">
            <LiveDot />
            {t('eyebrow')}
          </p>
          <p className="label text-right text-mute">
            {t('location')}
            <span aria-hidden="true" className="mx-2.5 text-line-strong">
              /
            </span>
            {t('languages')}
          </p>
        </Reveal>

        <div className="mt-auto">
          <Reveal play="load" afterIntro delay={0.1} y={14} className="mb-5 md:hidden">
            <p className="label flex items-center gap-3 text-paper/85">
              <LiveDot />
              {t('eyebrow')}
            </p>
          </Reveal>

          <SplitReveal
            as="h1"
            id="hero-title"
            play="load"
            afterIntro
            delay={0.2}
            stagger={0.1}
            className="display text-[clamp(2.75rem,13vw,4.75rem)] leading-[0.86] md:text-display-xl"
          >
            <span className="block">{t('line1')}</span>{' '}
            <span className="serif-accent block pl-[0.85em] md:pl-[1.55em]">{t('line2')}</span>{' '}
            <span className="block">{t('line3')}</span>
          </SplitReveal>

          {/* data-keep-clear: the floating WhatsApp button waits until these buttons leave its corner. */}
          <div data-keep-clear="" className="mt-7 grid gap-7 md:mt-10 md:grid-cols-12 md:items-end md:gap-6">
            <Reveal play="load" afterIntro delay={0.6} className="md:col-span-5 lg:col-span-4">
              <p className="max-w-md text-lead text-mute">{t('subtitle')}</p>
            </Reveal>
            <Reveal play="load" afterIntro delay={0.75} items=":scope > *" className="flex flex-wrap gap-3 md:col-span-7 lg:col-span-5">
              <ButtonLink href="/work" size="lg">
                {c('exploreWork')}
              </ButtonLink>
              <ButtonLink href="/contact" size="lg" variant="ghost">
                {c('letsTalk')}
              </ButtonLink>
            </Reveal>
            <Reveal play="load" afterIntro delay={1} className="hidden justify-end lg:col-span-3 lg:flex">
              <div aria-hidden="true" className="label flex items-center gap-4 text-mute">
                <span>{t('scroll')}</span>
                <span className="relative h-12 w-px overflow-hidden bg-line-strong">
                  <span className="absolute inset-0 bg-paper [animation:scroll-hint_2.4s_var(--ease-quart)_infinite]" />
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
