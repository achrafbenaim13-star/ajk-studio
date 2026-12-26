import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ProcessSteps } from '@/components/sections/home/ProcessSteps';

const STEPS = ['discovery', 'strategy', 'design', 'development', 'launch', 'support'] as const;

export async function Process() {
  const t = await getTranslations('Process');
  const steps = STEPS.map((key) => ({ key, title: t(`steps.${key}.title`), text: t(`steps.${key}.text`) }));

  return (
    <section aria-labelledby="process-title" data-defer-render="" className="relative border-t border-line bg-ink py-28 md:py-40">
      {/* Side by side from lg, where half the grid fits "trabajamos" with its indent; the
          heading stays in view while the steps scroll past. */}
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-6">
        <div className="lg:sticky lg:top-28 lg:col-span-6 lg:self-start">
          <SectionLabel>{t('label')}</SectionLabel>
          <SplitReveal as="h2" id="process-title" className="display mt-6 text-display-lg">
            <span className="block">{t('title1')}</span>{' '}
            <span className="serif-accent block pl-[1.1em]">{t('title2')}</span>
          </SplitReveal>
          <Reveal className="mt-8 max-w-sm">
            <p className="text-lead text-mute">{t('intro')}</p>
          </Reveal>
        </div>
        <div className="lg:col-span-6 lg:pt-4">
          <ProcessSteps steps={steps} />
        </div>
      </div>
    </section>
  );
}
