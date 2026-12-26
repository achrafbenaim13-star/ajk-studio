import { z } from 'zod';

/**
 * Contact form contract, shared by the form (client) and the API route (server).
 * Error messages are translation keys (Contact.form.errors.*), resolved in the form.
 */
export const PROJECT_TYPES = ['website', 'ecommerce', 'interactive', 'booking', 'automation', 'loyalty', 'other'] as const;
export const BUDGETS = ['lt500', '500to1000', '1000to2500', '2500to5000', 'gt5000', 'unsure'] as const;

export const LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 160 },
  company: { max: 120 },
  country: { max: 80 },
  description: { min: 20, max: 4000 },
} as const;

/** Today as YYYY-MM-DD in the visitor's (or server's) local time. */
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

const optionalText = (max: number) => z.string().trim().max(max, { error: 'max' }).optional().default('');

export const contactSchema = z.object({
  name: z.string().trim().min(1, { error: 'required' }).min(LIMITS.name.min, { error: 'min' }).max(LIMITS.name.max, { error: 'max' }),
  email: z.string().trim().min(1, { error: 'required' }).max(LIMITS.email.max, { error: 'max' }).pipe(z.email({ error: 'email' })),
  company: optionalText(LIMITS.company.max),
  country: optionalText(LIMITS.country.max),
  projectType: z.enum(PROJECT_TYPES, { error: 'required' }),
  budget: z.enum(BUDGETS, { error: 'required' }),
  description: z
    .string()
    .trim()
    .min(1, { error: 'required' })
    .min(LIMITS.description.min, { error: 'min' })
    .max(LIMITS.description.max, { error: 'max' }),
  // Optional; when given it can't be in the past (one day of slack for time zones).
  date: z
    .string()
    .optional()
    .default('')
    .refine((value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && value >= shiftDays(today(), -1)), { error: 'date' }),
  consent: z.literal(true, { error: 'consent' }),
  // Honeypot: real visitors never see or fill it. Accepted here so the API can answer
  // bots with a fake success instead of revealing the trap.
  website: z.string().max(500).optional().default(''),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;

function shiftDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export type ContactResponse = { ok: true; mode: 'demo' | 'sent' } | { ok: false; error: 'validation' | 'server' };
