/**
 * Server-side Actions. These run in the Cloudflare Worker; every page is still static HTML.
 *
 * `contact`: messages from the ContactForm component, emailed through Resend
 * (https://resend.com/docs/api-reference/emails/send-email). Configure with RESEND_API_KEY,
 * CONTACT_TO (where messages go) and CONTACT_FROM (a sender on a domain verified in Resend,
 * e.g. "PeakZebra website <website@peakzebra.com>").
 */
import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro/zod';
import { getSecret } from 'astro:env/server';
import site from '../data/site.json';

export const server = {
  contact: defineAction({
    accept: 'form',
    input: z.object({
      name: z.string({ error: 'Please enter your name.' }).trim().min(1, 'Please enter your name.').max(200),
      email: z.string({ error: 'Please enter your email address.' }).trim().max(320).pipe(z.email('Please enter a valid email address.')),
      message: z.string({ error: 'Please write a message.' }).trim().min(10, 'Please write a little more.').max(10_000),
      // Honeypot: hidden from people, filled in by bots.
      website: z.string().optional(),
    }),
    handler: async ({ name, email, message, website }) => {
      // Pretend a bot's submission worked so it doesn't retry.
      if (website) return { sent: true };

      const apiKey = getSecret('RESEND_API_KEY');
      const to = getSecret('CONTACT_TO');
      const from = getSecret('CONTACT_FROM');
      if (!apiKey || !to || !from) {
        console.error('Contact form: RESEND_API_KEY, CONTACT_TO and CONTACT_FROM must all be set.');
        throw new ActionError({ code: 'SERVICE_UNAVAILABLE', message: 'The contact form is not set up yet.' });
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: to.split(',').map((a) => a.trim()),
          reply_to: email,
          subject: `${site.name} contact form: ${name}`,
          text: `From: ${name} <${email}>\n\n${message}`,
        }),
      });
      if (!res.ok) {
        console.error(`Contact form: Resend returned ${res.status}: ${await res.text()}`);
        throw new ActionError({ code: 'BAD_GATEWAY', message: 'Your message could not be sent.' });
      }
      return { sent: true };
    },
  }),
};
