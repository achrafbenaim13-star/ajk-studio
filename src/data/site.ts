/**
 * Studio-wide settings. The email and WhatsApp number live in `contact-details.ts`; social
 * profiles stay empty until they exist: nothing here is invented.
 */
export type Social = { label: string; href: string };

// On Vercel, a preview points at its own address (the project's production domain may not
// exist yet); production points at the project's main domain, custom or vercel.app.
const vercelHost = process.env.VERCEL_ENV === 'preview' ? process.env.VERCEL_URL : process.env.VERCEL_PROJECT_PRODUCTION_URL;
const vercelUrl = vercelHost ? `https://${vercelHost}` : undefined;

export const siteConfig = {
  name: 'AJK Studio',
  founders: [
    { key: 'achraf', name: 'Achraf Benaim Hammad' },
    { key: 'kepa', name: 'Juan Kepa Pérez Sánchez' },
  ],
  /** Absolute origin used for canonicals, sitemap and Open Graph. Server-side only. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || vercelUrl || 'http://localhost:3000').replace(/\/$/, ''),
  timeZone: 'Europe/Madrid',
  /**
   * Social profiles. Add them when they exist, e.g.
   * { label: 'Instagram', href: 'https://www.instagram.com/…' }
   */
  socials: [] as Social[],
} as const;
