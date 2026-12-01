// Content collections. Every page and post is a Markdown/MDX file with front matter checked
// against these schemas; a missing or misspelled field fails the build.
//
// URLs: an entry's URL is its id, which is its file path (pages/about.md -> /about/) unless the
// front matter sets `slug`. Migrated sites set `slug` to keep their WordPress URLs, e.g.
// slug: "2021/06/spring-cleanup-tips".
import { defineCollection, reference, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      hideTitle: z.boolean().default(false), // the page's own content supplies its heading
      fullWidth: z.boolean().default(false), // a designed .mdx page that lays out its own Sections
      draft: z.boolean().default(false),
    }),
});

// Posts and newsletters share one shape.
const articleSchema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: reference('authors').optional(),
    tags: z.array(z.string()).default([]),
    image: image().optional(),
    imageAlt: z.string().optional(),
    draft: z.boolean().default(false),
  });

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
  schema: articleSchema,
});

// Newsletter issues (a custom post type on the WordPress site), served at /newsletters/<slug>/.
const newsletters = defineCollection({
  loader: glob({ base: './src/content/newsletters', pattern: '**/*.{md,mdx}' }),
  schema: articleSchema,
});

const authors = defineCollection({
  loader: glob({ base: './src/content/authors', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: z.string().optional(),
      avatar: image().optional(),
    }),
});

export const collections = { pages, posts, newsletters, authors };
