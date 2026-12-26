import 'server-only';
import type { ContactData } from '@/lib/contact';

/**
 * Email delivery through Resend's HTTP API (no SDK needed). It only switches on when
 * the three variables below are set; until then the contact form runs in demo mode
 * and says so. See .env.example.
 */
const config = {
  apiKey: process.env.RESEND_API_KEY,
  to: process.env.CONTACT_TO_EMAIL,
  from: process.env.CONTACT_FROM_EMAIL,
};

export function isMailerConfigured() {
  return Boolean(config.apiKey && config.to && config.from);
}

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendContactEmail(data: ContactData, labels: { projectType: string; budget: string; locale: string }) {
  if (!isMailerConfigured()) throw new Error('Mailer not configured');

  const rows: [string, string][] = [
    ['Name', data.name],
    ['Email', data.email],
    ['Company', data.company || '—'],
    ['Country', data.country || '—'],
    ['Project type', labels.projectType],
    ['Budget', labels.budget],
    ['Estimated date', data.date || '—'],
    ['Language', labels.locale],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${data.description}`;
  const html = `<table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td><strong>${escape(k)}</strong></td><td>${escape(v)}</td></tr>`)
    .join('')}</table><p style="white-space:pre-wrap">${escape(data.description)}</p>`;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.from,
      to: config.to!.split(',').map((address) => address.trim()),
      reply_to: data.email,
      subject: `New project enquiry — ${data.name}${data.company ? ` (${data.company})` : ''}`,
      text,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend responded ${response.status}`);
}
