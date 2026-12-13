// Keystatic: a local, git-based editor for the site's Markdown content.
// Open it at http://localhost:4322/keystatic while `npm run edit` is running. Saving writes the
// Markdown file in src/content/ directly; nothing is committed or published until you commit.
//
// The editor is only added under `npm run edit` (see astro.config.mjs), so `npm run dev`, the
// build and the deployed site are unchanged.
//
// Every front-matter field from src/content.config.ts is declared here, because Keystatic drops
// fields it doesn't know about when it saves. Designed .mdx pages are handled one by one: the
// home page's text is in fields (homePage), the FAQs, How it works and Pricing pages are edited
// as documents with their components registered (faqsPage, howItWorksPage, pricingPage), and the rest (about,
// contact, start, booking) are not in the editor yet.
import { createElement } from 'react';
import { config, collection, singleton, fields } from '@keystatic/core';
import { block, repeating, wrapper } from '@keystatic/core/content-components';

// Keystatic shows the brand name as plain text and has no link option, but it renders `mark`
// beside it. So the name goes in the mark as a link to the site preview (opened in a new tab,
// showing saved edits). `name` is a single space: an empty name makes Keystatic show its own.
const SiteLink = () =>
  createElement(
    'a',
    {
      href: '/',
      target: '_blank',
      rel: 'noopener',
      title: 'Open the site preview in a new tab',
      // Keystatic's own header text style; the mark doesn't inherit it.
      style: {
        color: 'inherit',
        textDecoration: 'none',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '14px',
        fontWeight: 500,
      },
    },
    'PeakZebra ↗',
  );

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

// ---- Site settings: src/data/site.json --------------------------------------------------
// Every key in site.json is declared, because Keystatic drops keys it doesn't know about when
// it saves. Empty fields are saved as "" and read as "not set" by src/lib/site.ts.

const link = (label: string) =>
  fields.object(
    {
      label: fields.text({ label: 'Label', validation: { length: { min: 1 } } }),
      href: fields.text({ label: 'Link to', description: 'A page on this site such as /pricing/, or a full web address.', validation: { length: { min: 1 } } }),
    },
    { label },
  );

const logo = (label: string, description: string) =>
  fields.object(
    {
      src: fields.text({ label: 'File', description: 'The logo file in public/images, e.g. /images/logo.png.' }),
      alt: fields.text({ label: 'Alt text', description: 'Leave empty to use the site name.' }),
      width: fields.integer({ label: 'Width (pixels)' }),
      height: fields.integer({ label: 'Height (pixels)' }),
    },
    { label, description, layout: [4, 4, 2, 2] },
  );

const optionalUrl = (label: string) => fields.url({ label });

const siteSettings = singleton({
  label: 'Site settings',
  path: 'src/data/site',
  format: { data: 'json' },
  schema: {
    name: fields.text({ label: 'Site name', validation: { length: { min: 1 } } }),
    tagline: fields.text({ label: 'Tagline', description: 'Optional. Added to the home page title in browser tabs and search results.' }),
    description: fields.text({ label: 'Description', description: 'Used in search results and link previews for any page without its own description, including the home page.', multiline: true, validation: { length: { min: 1 } } }),
    url: fields.url({ label: 'Site address', description: 'Change only if the domain changes.', validation: { isRequired: true } }),
    logo: logo('Header logo', 'Shown in the header instead of the site name.'),
    phone: fields.text({ label: 'Phone' }),
    email: fields.text({ label: 'Email' }),
    address: fields.object(
      {
        street: fields.text({ label: 'Street' }),
        town: fields.text({ label: 'Town' }),
        region: fields.text({ label: 'State' }),
        postcode: fields.text({ label: 'ZIP code' }),
      },
      { label: 'Address', description: 'Leave empty to keep the address off the site.', layout: [5, 3, 2, 2] },
    ),
    nav: fields.array(link('Menu item'), {
      label: 'Main menu',
      itemLabel: (props) => props.fields.label.value || 'New item',
      validation: { length: { min: 1 } },
    }),
    cta: link('Header button'),
    footer: fields.object(
      {
        logo: logo('Footer logo', 'Shown at the left of the footer.'),
        columns: fields.array(
          fields.object({
            heading: fields.text({ label: 'Heading' }),
            links: fields.array(link('Link'), { label: 'Links', itemLabel: (props) => props.fields.label.value || 'New link' }),
          }),
          { label: 'Link columns', itemLabel: (props) => props.fields.heading.value || 'New column' },
        ),
        copyright: fields.text({ label: 'Copyright line', description: 'Leave empty for "© <year> <site name>".' }),
        legal: fields.array(link('Link'), { label: 'Links beside the copyright line', itemLabel: (props) => props.fields.label.value || 'New link' }),
      },
      { label: 'Footer' },
    ),
    social: fields.object(
      {
        facebook: optionalUrl('Facebook'),
        linkedin: optionalUrl('LinkedIn'),
        instagram: optionalUrl('Instagram'),
        x: optionalUrl('X'),
        youtube: optionalUrl('YouTube'),
      },
      { label: 'Social links', description: 'Full profile addresses. Empty ones are left off the footer.' },
    ),
  },
});

// ---- Home page text: src/content/pages/home/fields.json ---------------------------------
// The layout stays in home/index.mdx; this screen edits the words it shows.

const homePage = singleton({
  label: 'Home page',
  path: 'src/content/pages/home/fields',
  format: { data: 'json' },
  schema: {
    hero: fields.object(
      {
        title: fields.text({ label: 'Headline', description: 'Start a new line where the headline should break.', multiline: true, validation: { length: { min: 1 } } }),
        text: fields.text({ label: 'Text', multiline: true }),
        primary: link('Main button'),
        secondary: link('Second link'),
      },
      { label: 'Hero' },
    ),
    howItWorks: fields.object(
      {
        kicker: fields.text({ label: 'Small label' }),
        title: fields.text({ label: 'Heading' }),
        steps: fields.array(
          fields.object({
            title: fields.text({ label: 'Step', validation: { length: { min: 1 } } }),
            text: fields.text({ label: 'Text', multiline: true }),
          }),
          { label: 'Steps', description: 'Numbered in this order.', itemLabel: (props) => props.fields.title.value || 'New step' },
        ),
      },
      { label: 'How it works' },
    ),
    whyMove: fields.object(
      {
        kicker: fields.text({ label: 'Small label' }),
        title: fields.text({ label: 'Heading' }),
        intro: fields.text({ label: 'Introduction', multiline: true }),
        stats: fields.array(
          fields.object({
            figure: fields.text({ label: 'Figure', validation: { length: { min: 1 } } }),
            text: fields.text({ label: 'Text', multiline: true }),
          }),
          { label: 'Statistics', itemLabel: (props) => props.fields.figure.value || 'New statistic' },
        ),
        note: fields.text({ label: 'Closing paragraph', multiline: true }),
      },
      { label: 'Why move' },
    ),
    examples: fields.object(
      {
        kicker: fields.text({ label: 'Small label' }),
        title: fields.text({ label: 'Heading' }),
        intro: fields.text({ label: 'Introduction', multiline: true }),
        requests: fields.array(fields.text({ label: 'Example request' }), {
          label: 'Example requests',
          itemLabel: (props) => props.value || 'New example',
        }),
      },
      { label: 'Editing by asking' },
    ),
    whoFor: fields.object(
      {
        kicker: fields.text({ label: 'Small label' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        paragraphs: fields.array(fields.text({ label: 'Paragraph', multiline: true }), {
          label: 'Paragraphs',
          itemLabel: (props) => (props.value.length > 70 ? `${props.value.slice(0, 70)}…` : props.value) || 'New paragraph',
        }),
        highlight: fields.text({ label: 'Highlighted line', description: 'Shown in bold above the button. Leave empty to leave it out.' }),
        button: link('Button'),
      },
      { label: 'Who it’s for' },
    ),
    stats: fields.object(
      {
        label: fields.text({ label: 'Name for screen readers', description: 'Not shown on the page: read out to blind visitors before the slides.' }),
        slides: fields.array(
          fields.object({
            title: fields.text({ label: 'Heading', validation: { isRequired: true } }),
            stat: fields.text({ label: 'Big figure', description: 'Short ones (like 3x or +27%) are shown very large; longer ones smaller.', validation: { isRequired: true } }),
            text: fields.text({ label: 'Sentence', multiline: true }),
            note: fields.text({ label: 'Note', multiline: true }),
            tone: fields.select({ label: 'Background', options: [{ label: 'Dark', value: 'dark' }, { label: 'Light', value: 'light' }], defaultValue: 'dark' }),
            source: link('Source'),
            visual: fields.conditional(
              fields.select({
                label: 'Picture',
                options: [
                  { label: 'Donut chart', value: 'donut' },
                  { label: 'Stopwatch', value: 'stopwatch' },
                  { label: 'Bar chart', value: 'bars' },
                ],
                defaultValue: 'donut',
              }),
              {
                donut: fields.object({
                  percent: fields.integer({ label: 'Percent', defaultValue: 50, validation: { isRequired: true, min: 0, max: 100 } }),
                  label: fields.text({ label: 'What the percent counts', description: 'For screen readers, e.g. “skipped a purchase”.' }),
                  restLabel: fields.text({ label: 'What the rest counts', description: 'For screen readers, e.g. “did not”.' }),
                }),
                stopwatch: fields.empty(),
                bars: fields.object({
                  title: fields.text({ label: 'Chart title' }),
                  unit: fields.text({ label: 'Unit after each number', description: 'e.g. %' }),
                  max: fields.integer({ label: 'Top of the scale', description: 'Leave empty to use the biggest bar.' }),
                  bars: fields.array(
                    fields.object({
                      label: fields.text({ label: 'Label', validation: { isRequired: true } }),
                      value: fields.integer({ label: 'Value', validation: { isRequired: true } }),
                    }, { layout: [8, 4] }),
                    { label: 'Bars', itemLabel: (props) => `${props.fields.label.value}: ${props.fields.value.value ?? ''}` },
                  ),
                }),
              },
            ),
          }),
          { label: 'Slides', itemLabel: (props) => props.fields.title.value || 'New slide' },
        ),
      },
      { label: 'Statistics slides' },
    ),
  },
});

// ---- FAQs page: src/content/pages/faqs/index.mdx -----------------------------------------
// Edited as a document. The question list (Faq) and each question (FaqItem) are registered
// here, so the editor shows them as blocks: edit, add, reorder or remove questions, with the
// answer written as normal text inside each one. The page has no import lines: the route
// ([...slug].astro) supplies Faq and FaqItem, since Keystatic doesn't keep imports.

const faqsPage = singleton({
  label: 'FAQs page',
  path: 'src/content/pages/faqs/index',
  format: { contentField: 'content' },
  entryLayout: 'content',
  schema: {
    title: fields.text({ label: 'Title', validation: { isRequired: true } }),
    slug: urlSlug,
    description,
    content: fields.mdx({
      label: 'Questions and answers',
      extension: 'mdx',
      options: { image: false },
      components: {
        Faq: repeating({
          label: 'Question list',
          description: 'A list of questions that open to show their answers.',
          children: ['FaqItem'],
          schema: {},
        }),
        FaqItem: wrapper({
          label: 'Question',
          forSpecificLocations: true,
          schema: {
            question: fields.text({ label: 'Question', validation: { isRequired: true } }),
            open: fields.checkbox({ label: 'Start opened', defaultValue: false }),
          },
          // Shows the question above its answer in the editor; change it with the block's Edit button.
          ContentView: ({ value, children }) =>
            createElement('div', null,
              createElement('p', { style: { fontWeight: 600, fontSize: '1.05rem', margin: '0 0 0.5rem' } }, value.question || 'New question'),
              children),
        }),
      },
    }),
  },
});

// ---- How it works page: src/content/pages/how-it-works/index.mdx ------------------------
// Edited as a document, like the FAQs page. Its layout components are registered as blocks:
// a section band, a section heading, a text column and a button. Text inside them is edited
// as normal; each block's settings change with its Edit button. The route supplies the
// components, since the page can't have import lines.

const layoutComponents = {
  Section: wrapper({
    label: 'Section',
    description: 'A full-width band of the page.',
    schema: {
      tone: fields.select({
        label: 'Background',
        options: [
          { label: 'Page colour', value: 'plain' },
          { label: 'Light grey', value: 'surface' },
          { label: 'Brand colour', value: 'brand' },
          { label: 'Dark', value: 'dark' },
        ],
        defaultValue: 'plain',
      }),
      rounded: fields.checkbox({ label: 'Rounded corners', defaultValue: false }),
      align: fields.select({
        label: 'Alignment',
        options: [
          { label: 'Left', value: 'left' },
          { label: 'Centred', value: 'center' },
        ],
        defaultValue: 'left',
      }),
    },
  }),
  SectionHeader: wrapper({
    label: 'Section heading',
    description: 'A heading with an optional small label above it. Text inside is the intro.',
    schema: {
      kicker: fields.text({ label: 'Small label above' }),
      title: fields.text({ label: 'Heading' }),
      level: fields.integer({
        label: 'Heading level',
        description: '1 for the page’s main heading, 2 otherwise.',
        defaultValue: 2,
        validation: { min: 1, max: 2 },
      }),
    },
    ContentView: ({ value, children }) =>
      createElement('div', null,
        value.kicker && createElement('p', { style: { fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', margin: '0 0 0.25rem' } }, value.kicker),
        value.title && createElement('p', { style: { fontWeight: 700, fontSize: '1.3rem', margin: '0 0 0.5rem' } }, value.title),
        children),
  }),
  Prose: wrapper({
    label: 'Text column',
    description: 'A readable column of text.',
    schema: {
      center: fields.checkbox({ label: 'Centre the column', defaultValue: false }),
    },
  }),
  PriceCards: wrapper({
    label: 'Price cards',
    description: 'A row of price cards, side by side on wide screens. Put Price card blocks inside.',
    schema: {},
  }),
  PriceCard: wrapper({
    label: 'Price card',
    description: 'One price, set large, with what it covers underneath (a line and a list).',
    schema: {
      kicker: fields.text({ label: 'Small label above', description: 'For example “One time” or “Every month”.' }),
      title: fields.text({ label: 'Title', validation: { isRequired: true } }),
      prefix: fields.text({ label: 'Before the price', description: 'A small word such as “from”. Optional.' }),
      price: fields.text({ label: 'Price', description: 'As it should appear, for example $2,500.', validation: { isRequired: true } }),
      unit: fields.text({ label: 'After the price', description: 'For example /month. Optional.' }),
      featured: fields.checkbox({ label: 'Highlight this card', description: 'Gives it a brand-coloured border.', defaultValue: false }),
    },
    ContentView: ({ value, children }) =>
      createElement('div', null,
        value.kicker && createElement('p', { style: { fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', margin: '0 0 0.25rem' } }, value.kicker),
        createElement('p', { style: { fontWeight: 700, margin: '0 0 0.25rem' } }, value.title),
        createElement('p', { style: { fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.5rem' } },
          [value.prefix, value.price, value.unit].filter(Boolean).join(' ')),
        children),
  }),
  Button: block({
    label: 'Button',
    description: 'A link styled as a button.',
    schema: {
      label: fields.text({ label: 'Text', validation: { isRequired: true } }),
      href: fields.text({ label: 'Link to', description: 'A page on this site such as /booking/, or a full web address.', validation: { isRequired: true } }),
    },
    ContentView: ({ value }) =>
      createElement('span', { style: { display: 'inline-block', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '2px solid currentColor', fontWeight: 500 } },
        `${value.label || 'Button'} → ${value.href || ''}`),
  }),
};

const howItWorksPage = singleton({
  label: 'How it works page',
  path: 'src/content/pages/how-it-works/index',
  format: { contentField: 'content' },
  entryLayout: 'content',
  schema: {
    title: fields.text({ label: 'Title', validation: { isRequired: true } }),
    slug: urlSlug,
    description,
    // Layout settings for the page as a whole: kept as they are, not shown in the editor.
    hideTitle: fields.ignored(),
    fullWidth: fields.ignored(),
    content: fields.mdx({
      label: 'Page',
      extension: 'mdx',
      options: { image: false },
      components: layoutComponents,
    }),
  },
});

const pricingPage = singleton({
  label: 'Pricing page',
  path: 'src/content/pages/pricing/index',
  format: { contentField: 'content' },
  entryLayout: 'content',
  schema: {
    title: fields.text({ label: 'Title', validation: { isRequired: true } }),
    slug: urlSlug,
    description,
    hideTitle: fields.ignored(),
    fullWidth: fields.ignored(),
    draft,
    content: fields.mdx({
      label: 'Page',
      extension: 'mdx',
      options: { image: false },
      components: layoutComponents,
    }),
  },
});

// ---- Call booking times: src/data/booking.json ------------------------------------------
// The BookingForm offers every listed day at every listed time (src/lib/booking.ts).

const timeOptions = Array.from({ length: 25 }, (_, i) => {
  const minutes = 7 * 60 + i * 30; // 7:00 AM to 7:00 PM, every half hour
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const label = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  return { label, value };
});

const booking = singleton({
  label: 'Booking times',
  path: 'src/data/booking',
  format: { data: 'json' },
  schema: {
    timeZone: fields.select({
      label: 'Time zone',
      description: 'The times below are in this zone, and the form shows them in it.',
      options: [
        { label: 'Eastern (New York)', value: 'America/New_York' },
        { label: 'Central (Chicago)', value: 'America/Chicago' },
        { label: 'Mountain (Denver)', value: 'America/Denver' },
        { label: 'Arizona (Phoenix)', value: 'America/Phoenix' },
        { label: 'Pacific (Los Angeles)', value: 'America/Los_Angeles' },
      ],
      defaultValue: 'America/New_York',
    }),
    days: fields.array(fields.date({ label: 'Day', validation: { isRequired: true } }), {
      label: 'Days',
      description: 'Each day you can take calls. Past days are hidden automatically, so old ones can stay.',
      itemLabel: (props) =>
        props.value ? new Date(`${props.value}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : 'New day',
      validation: { length: { min: 1 } },
    }),
    times: fields.array(fields.select({ label: 'Time', options: timeOptions, defaultValue: '09:00' }), {
      label: 'Times',
      description: 'Offered on every day above.',
      itemLabel: (props) => timeOptions.find((o) => o.value === props.value)?.label ?? props.value,
      validation: { length: { min: 1 } },
    }),
    noticeHours: fields.integer({
      label: 'Notice (hours)',
      description: 'Times closer than this are greyed out.',
      defaultValue: 1,
      validation: { isRequired: true, min: 0 },
    }),
  },
});

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: ' ', mark: SiteLink },
    navigation: {
      Site: ['siteSettings', 'homePage', 'faqsPage', 'howItWorksPage', 'pricingPage', 'pages', 'booking'],
      Writing: ['posts', 'newsletters'],
      People: ['authors'],
    },
  },
  singletons: {
    siteSettings,
    homePage,
    faqsPage,
    howItWorksPage,
    pricingPage,
    booking,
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
