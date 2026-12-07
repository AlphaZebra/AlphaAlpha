// Site settings from src/data/site.json, checked at build time so a bad edit fails the build
// rather than producing a broken site.
//
// site.json is edited by hand and in Keystatic's Site settings screen (keystatic.config.ts).
// Keystatic saves an empty field as "" and an empty group (an address with no parts) as an object
// of blanks, so blanks are read as "not set" before checking: an empty email or address is
// simply left off the site.
import { z } from 'astro/zod';
import raw from '../data/site.json';

function blanksToNull(value: unknown): unknown {
  if (typeof value === 'string') return value.trim() === '' ? null : value;
  if (Array.isArray(value)) return value.map(blanksToNull);
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).map(([k, v]) => [k, blanksToNull(v)] as const);
    if (entries.every(([, v]) => v === null || v === undefined)) return null;
    return Object.fromEntries(entries);
  }
  return value;
}

const link = z.object({ label: z.string().min(1), href: z.string().min(1) });
const image = z.object({ src: z.string().min(1), alt: z.string().nullish(), width: z.number(), height: z.number() });

const SiteSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().nullable().optional(),
  description: z.string().min(1),
  url: z.url(),
  logo: image.nullable().optional(),        // shown in the header instead of the name
  phone: z.string().nullable().optional(),
  email: z.email().nullable().optional(),
  address: z
    .object({ street: z.string(), town: z.string(), region: z.string(), postcode: z.string() })
    .nullable()
    .optional(),
  nav: z.array(link).min(1),
  cta: link.nullable().optional(),
  footer: z
    .object({
      logo: image.nullable().optional(),
      columns: z.array(z.object({ heading: z.string(), links: z.array(link) })).default([]),
      copyright: z.string().nullable().optional(),  // defaults to "© <year> <name>"
      legal: z.array(z.object({ label: z.string(), href: z.string().nullish() })).default([]), // beside the copyright line
    })
    .default({ columns: [], legal: [] }),
  social: z
    .object({
      facebook: z.url().nullable().optional(),
      linkedin: z.url().nullable().optional(),
      instagram: z.url().nullable().optional(),
      x: z.url().nullable().optional(),
      youtube: z.url().nullable().optional(),
    })
    .nullish()
    .transform((s) => s ?? {}),
});

export type Site = z.infer<typeof SiteSchema>;
export const site: Site = SiteSchema.parse(blanksToNull(raw));
