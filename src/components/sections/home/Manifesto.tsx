import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/animations/Reveal';
import { ScrubWords } from '@/components/animations/ScrubWords';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { pad } from '@/lib/utils';

const PILLARS = ['design', 'technology', 'strategy'] as const;

/** "More than websites." Sits on the right while the sculpture turns on the left. */
export async function Manifesto() {
  const t = await getTranslations('Manifesto');

  return (
    <section id="studio" aria-labelledby="manifesto-title" className="relative z-10">
      <div className="container-x grid min-h-[150svh] grid-cols-1 content-center py-[22svh] md:grid-cols-12">
        <div className="md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
          <SectionLabel>{t('label')}</SectionLabel>
          <SplitReveal as="h2" id="manifesto-title" className="display mt-6 text-display-md">
            <span className="block">{t('title1')}</span>{' '}
            <span className="serif-accent block">{t('title2')}</span>
          </SplitReveal>
          <ScrubWords className="mt-10 text-[clamp(1.45rem,2.35vw,2.45rem)] font-medium leading-[1.16] tracking-[-0.025em]">{t('body')}</ScrubWords>
          <Reveal as="ol" items=":scope > li" stagger={0.1} className="mt-16 border-t border-line">
            {PILLARS.map((key, i) => (
              <li key={key} className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-line py-6 sm:grid-cols-[3.25rem_8.5rem_1fr]">
                <span className="label pt-1.5 text-lime">{pad(i + 1)}</span>
                <h3 className="text-xl font-semibold tracking-tight">{t(`pillars.${key}.title`)}</h3>
                <p className="col-start-2 mt-2 text-sm leading-relaxed text-mute sm:col-start-3 sm:mt-0.5">{t(`pillars.${key}.text`)}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
