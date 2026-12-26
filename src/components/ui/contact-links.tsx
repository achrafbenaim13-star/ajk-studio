import type { ReactNode } from 'react';
import { contactDetails, emailHref, whatsappHref } from '@/data/contact-details';

/**
 * t.rich() values for messages that point to the studio's email and WhatsApp:
 * "… <mail>{address}</mail> … <wa>WhatsApp</wa>". Works in server and client components.
 */
export function contactLinkValues(newTab: string, className = 'link-underline text-paper') {
  return {
    address: contactDetails.email,
    mail: (chunks: ReactNode) => (
      <a href={emailHref} className={className}>
        {chunks}
      </a>
    ),
    wa: (chunks: ReactNode) => (
      <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className={className}>
        {chunks}
        <span className="sr-only"> ({newTab})</span>
      </a>
    ),
  };
}
