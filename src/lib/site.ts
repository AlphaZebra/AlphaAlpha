// Site settings from src/data/site.json, checked at build time so a bad edit fails the build
// rather than producing a broken site.
import { z } from 'astro/zod';
import raw from '../data/site.json';

const link = z.object({ label: z.string().min(1), href: z.string().min(1) });
const image = z.object({ src: z.string().min(1), alt: z.string(), width: z.number(), height: z.number() });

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
      legal: z.array(z.object({ label: z.string(), href: z.string().optional() })).default([]), // beside the copyright line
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
    .default({}),
});

export type Site = z.infer<typeof SiteSchema>;
export const site: Site = SiteSchema.parse(raw);
