// @ts-check
import { defineConfig, envField } from 'astro/config';
import mdx from '@astrojs/mdx';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';
import site from './src/data/site.json' with { type: 'json' };

// `npm run edit` starts a separate local preview with the Keystatic editor at /keystatic (see
// keystatic.config.ts). The editor writes files with Node, which the Cloudflare dev runtime can't
// do, so that preview runs without the adapter. `npm run dev`, the build and the deployed site
// are unchanged: no editor routes, no extra server code.
const editor = process.env.KEYSTATIC === '1';

// Pages left out of /sitemap-index.xml: the form confirmation pages, which only make sense after
// sending a form. Drafts are never built, so they never appear.
const notInSitemap = ['/contact-sent/', '/booking-sent/'];

export default defineConfig({
  site: site.url,
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !notInSitemap.some((path) => page.endsWith(path)) }),
    ...(editor ? [react(), keystatic()] : []),
  ],
  // Pages are still built to static HTML. The adapter only adds a Worker for server code:
  // the Actions in src/actions/ (the contact form). 'compile' optimises images at build time.
  adapter: editor ? undefined : cloudflare({ imageService: 'compile' }),
  env: {
    schema: {
      // Contact form delivery (src/actions/index.ts). Set in .dev.vars locally and as
      // Worker secrets/variables in Cloudflare. Optional so the site builds without them;
      // the form reports an error until they are set.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Where Zoom call requests from the booking form go; CONTACT_TO if not set.
      BOOKING_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
