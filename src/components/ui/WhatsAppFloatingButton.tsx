import { getTranslations } from 'next-intl/server';
import { KeepClear } from '@/components/layout/KeepClear';
import { whatsappHref } from '@/data/contact-details';

/** The WhatsApp glyph (Simple Icons, CC0), drawn in currentColor. */
const GLYPH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z';

/**
 * Floating WhatsApp button, bottom right on every page. Mounted once in the layout, outside
 * the page transition, so it never doubles up or replays between pages. It opens a chat with
 * the studio with a message already written (WhatsApp.message, or `message`).
 *
 * The motion is all CSS (.wa-float in globals.css): a soft entrance once the page, or the
 * first-visit intro, is in; a lift and a deeper shadow on hover; one ripple a few seconds
 * later and never again; nothing that moves with reduced motion. It steps aside while a form,
 * a closing call to action or the footer passes under it (KeepClear).
 */
export async function WhatsAppFloatingButton({ message, tooltip }: { message?: string; tooltip?: string }) {
  const t = await getTranslations('WhatsApp');
  const c = await getTranslations('Common');

  return (
    <KeepClear className="wa-float">
      <div className="wa-float__inner">
        <a
          href={whatsappHref(message ?? t('message'))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t('label')} (${c('newTab')})`}
          className="wa-float__button"
          // Its own lift and glow are the hover state: the cursor keeps only its dot here.
          data-cursor="dot"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="wa-float__icon">
            <path d={GLYPH} />
          </svg>
        </a>
        {/* Shown on hover and keyboard focus (desktop only). Hidden from screen readers: the link's label already says where it goes. */}
        <span aria-hidden="true" className="wa-float__tip">
          {tooltip ?? t('tooltip')}
        </span>
      </div>
    </KeepClear>
  );
}
