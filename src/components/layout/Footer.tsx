import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { TransitionLink } from '@/components/animations/PageTransition';
import { BackToTop, LocalTime } from '@/components/layout/FooterClient';
import { NAV_ITEMS } from '@/components/layout/nav-items';
import { Wordmark } from '@/components/ui/Logo';
import { contactDetails, emailHref, whatsappHref } from '@/data/contact-details';
import { siteConfig } from '@/data/site';

export async function Footer() {
  const t = await getTranslations('Footer');
  const nav = await getTranslations('Nav');
  const c = await getTranslations('Common');
  const year = new Date().getFullYear();

  return (
    <footer data-defer-render="" data-keep-clear="" className="relative overflow-hidden border-t border-line bg-ink [--defer-h:900px]">
      {/* Big call to action */}
      <div className="footer-cta-block container-x pb-16 pt-24 md:pb-24 md:pt-36">
        <p className="label mb-6 flex items-center gap-3 text-mute">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />
          {t('ctaLabel')}
        </p>
        <TransitionLink href="/contact" className="footer-cta display text-display-xl inline-flex items-center gap-[0.14em]" data-cursor="view" data-cursor-label={c('letsTalk')}>
          <span>{t('ctaTitle')}</span>
          <span aria-hidden="true" className="footer-cta__arrow">
            <ArrowUpRight strokeWidth={1.1} className="size-full" />
          </span>
        </TransitionLink>
      </div>

      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-12 border-t border-line py-14 md:grid-cols-12 md:py-16">
        <div className="col-span-2 flex flex-col gap-5 md:col-span-5">
          <p className="max-w-sm text-sm leading-relaxed text-mute">{t('studio')}</p>
          <p className="serif-accent max-w-md text-[1.75rem] leading-tight text-paper">{t('tagline')}</p>
        </div>

        <nav aria-label={t('navigation')} className="md:col-span-2">
          <h2 className="label mb-5 text-mute">{t('navigation')}</h2>
          <ul className="flex flex-col gap-3 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <TransitionLink href={item.href} className="link-underline">
                  {nav(item.key)}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="label mb-5 text-mute">{t('contact')}</h2>
          <ul className="flex flex-col gap-3 text-sm">
            <li>
              <a href={emailHref} className="link-underline break-all">
                {contactDetails.email}
              </a>
            </li>
            <li>
              <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="link-underline">
                WhatsApp <span className="whitespace-nowrap">{contactDetails.whatsapp.display}</span>
                <span className="sr-only"> ({c('newTab')})</span>
              </a>
            </li>
            <li className="text-mute">
              <span className="block">{t('localTime')}</span>
              <span className="text-paper">
                <LocalTime timeZone={siteConfig.timeZone} />
              </span>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          {siteConfig.socials.length > 0 && (
            <div className="mb-10">
              <h2 className="label mb-5 text-mute">{t('social')}</h2>
              <ul className="flex flex-col gap-3 text-sm">
                {siteConfig.socials.map((social) => (
                  <li key={social.href}>
                    <a href={social.href} target="_blank" rel="noopener noreferrer" className="link-underline">
                      {social.label}
                      <span className="sr-only"> ({c('newTab')})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <h2 className="label mb-5 text-mute">{t('legal')}</h2>
          <ul className="flex flex-col gap-3 text-sm">
            <li>
              <TransitionLink href="/legal" className="link-underline">
                {t('legalNotice')}
              </TransitionLink>
            </li>
            <li>
              <TransitionLink href="/privacy" className="link-underline">
                {t('privacy')}
              </TransitionLink>
            </li>
          </ul>
        </div>
      </div>

      {/* Signature */}
      <div className="container-x" aria-hidden="true">
        <Wordmark className="footer-mark w-full text-ink-3" lineColor="var(--color-lime)" />
      </div>

      <div className="container-x flex flex-col gap-3 border-t border-line py-6 text-xs text-mute sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {siteConfig.name}. {t('rights')}
        </p>
        <BackToTop label={c('backToTop')} />
      </div>
    </footer>
  );
}
