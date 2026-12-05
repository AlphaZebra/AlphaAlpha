// Keystatic: a local, git-based editor for the site's Markdown content.
// Open it at http://localhost:4321/keystatic while `npm run dev` is running. Saving writes the
// Markdown file in src/content/ directly; nothing is committed or published until you commit.
//
// The editor is only added in `astro dev` (see astro.config.mjs), so the built site is unchanged.
//
// Every front-matter field from src/content.config.ts is declared here, because Keystatic drops
// fields it doesn't know about when it saves. Designed .mdx pages (home, about, contact, FAQs,
// how it works, start) are left out on purpose: their layout lives in components, so they are
// changed by request rather than in a form editor.
import { config, collection, fields } from '@keystatic/core';

// Markdown body. Images are stored next to the entry and referenced by relative path,
// the same convention the rest of the site uses.
const body = (label = 'Content') =>
  fields.markdoc({
    label,
    extension: 'md',
    options: {
      image: { publicPath: './' },
    },
  });

const title = (folderLabel: string) =>
  fields.slug({
    name: { label: 'Title' },
    slug: {
      label: folderLabel,
      description: 'Only used when creating an entry. Changing it renames the folder.',
    },
  });

// The page's web address (front-matter `slug`). Migrated content keeps its WordPress URL here.
// Kept exactly as it is and not shown in the editor, so a client can't break inbound links.
const urlSlug = fields.ignored();

const description = fields.text({ label: 'Description', description: 'Shown in search results and link previews.', multiline: true });
const image = fields.image({ label: 'Image', description: 'Social/preview image.', publicPath: './' });
const imageAlt = fields.text({ label: 'Image alt text' });
const draft = fields.checkbox({ label: 'Draft', description: 'Hidden from the published site.', defaultValue: false });

const articleSchema = {
  title: title('Folder name'),
  slug: urlSlug,
  description,
  date: fields.date({ label: 'Date', validation: { isRequired: true } }),
  updated: fields.date({ label: 'Updated' }),
  author: fields.relationship({ label: 'Author', collection: 'authors' }),
  tags: fields.array(fields.text({ label: 'Tag' }), {
    label: 'Categories',
    itemLabel: (props) => props.value,
  }),
  image,
  imageAlt,
  draft,
  content: body(),
};

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'PeakZebra' },
    navigation: {
      Site: ['pages'],
      Writing: ['posts', 'newsletters'],
      People: ['authors'],
    },
  },
  collections: {
    pages: collection({
      label: 'Pages',
      slugField: 'title',
      path: 'src/content/pages/*/index',
      format: { contentField: 'content' },
      entryLayout: 'content',
      schema: {
        title: title('Folder name'),
        slug: urlSlug,
        description,
        image,
        imageAlt,
        hideTitle: fields.checkbox({ label: 'Hide title', description: 'The content supplies its own heading.', defaultValue: false }),
        fullWidth: fields.checkbox({ label: 'Full width', defaultValue: false }),
        draft,
        content: body(),
      },
    }),
    posts: collection({
      label: 'Lab Notes',
      slugField: 'title',
      path: 'src/content/posts/*/index',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'date'],
      schema: articleSchema,
    }),
    newsletters: collection({
      label: 'Newsletter issues',
      slugField: 'title',
      path: 'src/content/newsletters/*/index',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'date'],
      schema: articleSchema,
    }),
    authors: collection({
      label: 'Authors',
      slugField: 'name',
      path: 'src/content/authors/*',
      format: { contentField: 'content' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        role: fields.text({ label: 'Role' }),
        avatar: fields.image({ label: 'Avatar', directory: 'src/content/authors', publicPath: './' }),
        content: body('Bio'),
      },
    }),
  },
});
