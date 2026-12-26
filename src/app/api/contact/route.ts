import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { contactSchema, type ContactResponse } from '@/lib/contact';
import { isMailerConfigured, sendContactEmail } from '@/lib/mailer';

const MAX_BODY = 16_000;

function reply(body: ContactResponse, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * Receives the contact form. Validates everything again on the server, drops bots
 * that fill the honeypot, and sends the enquiry with Resend when it is configured.
 * Without configuration it answers `mode: "demo"`: the form then tells the visitor
 * that nothing was sent. Nothing is stored either way.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply({ ok: false, error: 'validation' }, 413);

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return reply({ ok: false, error: 'validation' }, 400);
  }

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) return reply({ ok: false, error: 'validation' }, 422);
  const data = parsed.data;

  // A filled honeypot means a bot: pretend everything went fine.
  if (data.website) return reply({ ok: true, mode: isMailerConfigured() ? 'sent' : 'demo' });

  if (!isMailerConfigured()) return reply({ ok: true, mode: 'demo' });

  const localeHeader = request.headers.get('x-locale');
  const locale = hasLocale(routing.locales, localeHeader) ? localeHeader : routing.defaultLocale;
  const t = await getTranslations({ locale: 'en', namespace: 'Contact.form' });
  try {
    await sendContactEmail(data, { projectType: t(`projectTypes.${data.projectType}`), budget: t(`budgets.${data.budget}`), locale });
    return reply({ ok: true, mode: 'sent' });
  } catch (error) {
    console.error('[contact] delivery failed', error);
    return reply({ ok: false, error: 'server' }, 502);
  }
}
