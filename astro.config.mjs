// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import site from './src/data/site.json' with { type: 'json' };

export default defineConfig({
  site: site.url,
  integrations: [mdx()],
});
