// @ts-check
import { defineConfig, envField } from 'astro/config';
import mdx from '@astrojs/mdx';
import cloudflare from '@astrojs/cloudflare';
import site from './src/data/site.json' with { type: 'json' };

export default defineConfig({
  site: site.url,
  integrations: [mdx()],
  // Pages are still built to static HTML. The adapter only adds a Worker for server code:
  // the Actions in src/actions/ (the contact form). 'compile' optimises images at build time.
  adapter: cloudflare({ imageService: 'compile' }),
  env: {
    schema: {
      // Contact form delivery (src/actions/index.ts). Set in .dev.vars locally and as
      // Worker secrets/variables in Cloudflare. Optional so the site builds without them;
      // the form reports an error until they are set.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
