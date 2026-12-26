/**
 * The studio's public contact details, and the only place to change them: the contact
 * page, the footer, the home call to action, the legal texts, the structured data and the
 * floating WhatsApp button all read them from here. Plain data, so client components can
 * import it too.
 */
export const contactDetails = {
  email: 'abhcontacto@gmail.com',
  whatsapp: {
    /** International format, digits only, as wa.me expects it. */
    number: '34644603753',
    /** As it is written on the page. */
    display: '+34 644 603 753',
  },
} as const;

export const emailHref = `mailto:${contactDetails.email}`;

/** Opens a WhatsApp chat with the studio, optionally with a message already written. */
export function whatsappHref(message?: string) {
  const chat = `https://wa.me/${contactDetails.whatsapp.number}`;
  return message ? `${chat}?text=${encodeURIComponent(message)}` : chat;
}
