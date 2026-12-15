/**
 * Server-side Actions. These run in the Cloudflare Worker; every page is still static HTML.
 *
 * `contact`: messages from the ContactForm component, emailed through Resend
 * (https://resend.com/docs/api-reference/emails/send-email). Configure with RESEND_API_KEY,
 * CONTACT_TO (where messages go) and CONTACT_FROM (a sender on a domain verified in Resend,
 * e.g. "PeakZebra website <website@peakzebra.com>").
 *
 * `booking`: Zoom call requests from the BookingForm component, emailed the same way to
 * BOOKING_TO (falls back to CONTACT_TO). The slot must be one of src/data/booking.json's and
 * still far enough ahead (src/lib/booking.ts).
 *
 * Both forms quietly discard (report success, send nothing) a submission from a bot that fills
 * the hidden honeypot field, or one containing Cyrillic (Russian) characters.
 */
import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro/zod';
import { getSecret } from 'astro:env/server';
import site from '../data/site.json';
import { bookableSlot } from '../lib/booking';

/** Email the site owner through Resend. Throws an ActionError the forms can show. */
async function notify({ to, replyTo, subject, text, what }: { to: string | undefined; replyTo: string; subject: string; text: string; what: string }) {
  const apiKey = getSecret('RESEND_API_KEY');
  const from = getSecret('CONTACT_FROM');
  if (!apiKey || !to || !from) {
    console.error(`${what}: RESEND_API_KEY, CONTACT_FROM and a recipient must all be set.`);
    throw new ActionError({ code: 'SERVICE_UNAVAILABLE', message: 'This form is not set up yet.' });
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: to.split(',').map((a) => a.trim()), reply_to: replyTo, subject, text }),
  });
  if (!res.ok) {
    console.error(`${what}: Resend returned ${res.status}: ${await res.text()}`);
    throw new ActionError({ code: 'BAD_GATEWAY', message: 'Your message could not be sent.' });
  }
}

/** Russian (any Cyrillic) text: such messages are spam here, so they are dropped unsent. */
const cyrillic = /\p{Script=Cyrillic}/u;
const hasCyrillic = (...fields: (string | undefined)[]) => fields.some((f) => f && cyrillic.test(f));

const nameField = z.string({ error: 'Please enter your name.' }).trim().min(1, 'Please enter your name.').max(200);
const emailField = z.string({ error: 'Please enter your email address.' }).trim().max(320).pipe(z.email('Please enter a valid email address.'));

export const server = {
  contact: defineAction({
    accept: 'form',
    input: z.object({
      name: nameField,
      email: emailField,
      message: z.string({ error: 'Please write a message.' }).trim().min(10, 'Please write a little more.').max(10_000),
      // Honeypot: hidden from people, filled in by bots.
      website: z.string().optional(),
    }),
    handler: async ({ name, email, message, website }) => {
      // Pretend a bot's submission worked so it doesn't retry.
      if (website || hasCyrillic(name, email, message)) return { sent: true };
      await notify({
        what: 'Contact form',
        to: getSecret('CONTACT_TO'),
        replyTo: email,
        subject: `${site.name} contact form: ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      });
      return { sent: true };
    },
  }),

  booking: defineAction({
    accept: 'form',
    input: z.object({
      slot: z.string({ error: 'Please choose a time.' }).min(1, 'Please choose a time.'),
      name: nameField,
      email: emailField,
      phone: z
        .string({ error: 'Please enter your phone number.' })
        .trim()
        .max(40)
        .regex(/^\+?[\d\s().-]{7,}$/, 'Please enter a valid phone number.'),
      comments: z.string().trim().max(5000, 'Please keep comments under 5,000 characters.').optional(),
      website: z.string().optional(), // honeypot
    }),
    handler: async ({ slot: slotId, name, email, phone, comments, website }) => {
      if (website || hasCyrillic(name, email, phone, comments)) return { sent: true, slot: '' };
      const slot = bookableSlot(slotId);
      if (!slot) {
        throw new ActionError({ code: 'BAD_REQUEST', message: 'That time is no longer available. Please choose another.' });
      }
      await notify({
        what: 'Booking form',
        to: getSecret('BOOKING_TO') ?? getSecret('CONTACT_TO'),
        replyTo: email,
        subject: `Zoom call request: ${name}, ${slot.label}`,
        text: [
          `${name} would like a Zoom call.`,
          '',
          `Time:  ${slot.label}`,
          `Name:  ${name}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          '',
          ...(comments ? ['Comments:', comments, ''] : []),
          'Reply to this email to confirm and send the Zoom link.',
        ].join('\n'),
      });
      return { sent: true, slot: slot.label };
    },
  }),
};
