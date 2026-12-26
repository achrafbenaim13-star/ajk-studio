import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ButtonLink } from '@/components/ui/Button';
import { Marquee } from '@/components/ui/Marquee';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { contactDetails, emailHref, whatsappHref } from '@/data/contact-details';

/** Closing call to action. Pages that have one hide the footer's own (see .footer-cta-block). */
export async function ContactCta() {
  const t = await getTranslations('ContactCta');
  const c = await getTranslations('Common');

  return (
    <section aria-labelledby="cta-title" data-page-cta="" data-defer-render="" data-keep-clear="" className="relative overflow-hidden border-t border-line bg-ink">
      <Marquee items={t.raw('marquee') as string[]} className="border-b border-line py-6 md:py-8" />
      <div className="container-x py-28 md:py-44">
        <SectionLabel>{t('label')}</SectionLabel>
        <SplitReveal as="h2" id="cta-title" className="display mt-8 text-display-xl">
          <span className="block">{t('title1')}</span>{' '}
          <span className="serif-accent block pl-[0.85em] text-lime">{t('title2')}</span>{' '}
          <span className="block">{t('title3')}</span>
        </SplitReveal>
        <div className="mt-12 grid gap-8 md:mt-16 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-5">
            <p className="text-lead text-mute">{t('body')}</p>
            <div className="mt-4 text-sm text-mute">
              <p>{t('emailLead')}</p>
              <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1.5">
                <li>
                  <a href={emailHref} className="link-underline text-paper">
                    {contactDetails.email}
                  </a>
                </li>
                <li>
                  <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="link-underline whitespace-nowrap text-paper">
                    WhatsApp {contactDetails.whatsapp.display}
                    <span className="sr-only"> ({c('newTab')})</span>
                  </a>
                </li>
              </ul>
            </div>
          </Reveal>
          <Reveal className="flex md:col-span-6 md:col-start-7 md:justify-end">
            <ButtonLink href="/contact" variant="lime" size="lg">
              {t('primary')}
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
