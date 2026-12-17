# How this site is built

This is PeakZebra.com, an Astro site built from the standard starter (`~/Projects/site-starter`) and migrated from WordPress. Every site from the starter follows the same
layout, so a change of a given kind always goes in the same place. Keep it that way: follow the
conventions below, and if a request doesn't fit them, say so rather than working around them.

## Where things go

| To change… | Edit |
|---|---|
| Business name, tagline, phone, email, address | `src/data/site.json` |
| Main menu items, the header button | `src/data/site.json` (`nav`, `cta`) |
| Social media links | `src/data/site.json` (`social`; `null` hides one) |
| Colours, fonts, text sizes, spacing, corner rounding | `src/styles/tokens.css` (values only) |
| Web fonts | `src/styles/fonts.css`, then the font names in `tokens.css` |
| Home page text | `src/content/pages/home/index.md` |
| Any other page | `src/content/pages/<slug>/index.md` (or `.mdx`) |
| Blog posts ("Lab Notes") | `src/content/posts/<slug>/index.md`, images beside it |
| Newsletter issues | `src/content/newsletters/<slug>/index.md` (served at `/newsletters/<slug>/`) |
| Category names and URLs | the post's `tags`; WordPress category slugs are kept in `src/data/categories.json` |
| Logo, footer links, copyright line | `src/data/site.json` (`logo`, `footer`) |
| Post authors; Robert's bio (shown on the home and About pages) | `src/content/authors/<name>.md` |
| Images used by pages and posts | next to the content, referenced by relative path |
| How a kind of element looks or works | its component in `src/components/` |
| What wraps every page (head, header, footer) | `src/layouts/BaseLayout.astro` |
| What the contact form does with a message | `src/actions/index.ts` (`contact`); recipient and sender are env vars, see below |

## Content

- Pages and posts are Markdown (MDX when they need a component). Never paste raw HTML blobs.
- Front matter is checked against the schemas in `src/content.config.ts`. A missing or misspelled
  field fails the build, which is intended.
  - Pages: `title`, optional `description`, `image`, `imageAlt`, `hideTitle` (the page's content has its own heading), `fullWidth` (a designed `.mdx` page that lays out its own `Section`s), `draft`
  - Posts and newsletter issues: `title`, `date`, optional `description`, `updated`, `author` (an author file name),
    `tags`, `image`, `imageAlt`, `draft`
- URLs: a page or post is served at its file path (`pages/about.md` → `/about/`) unless its front
  matter sets `slug`. Migrated content sets `slug` to keep its WordPress URL. Don't change an
  existing page's URL unless asked: other sites and search engines link to it.
- `draft: true` hides an entry from the built site; it still shows in `astro dev`.

## Styling rules

- Every colour, font, size and spacing value comes from a token in `src/styles/tokens.css`, used
  as `var(--…)`. No literal colours, font names or one-off sizes in components or layouts.
- The token names are the same on every site. Change values freely; add a new token only when no
  existing one fits, with a name describing its role (`--color-highlight`, not `--orange`).
- No inline `style="…"` attributes. Style a component in its own `<style>` block.
- `src/styles/global.css` holds base element styles only (body, headings, links).
- `npm run check:conventions` enforces these rules.

## Components

- Start from the components that exist:
  - Site frame: `Header`, `Footer`, `Prose`, `Button`, `ContactDetails`
  - Page sections (for `.mdx` pages): `Section` (full-width band: `tone` plain/surface/brand/dark,
    `rounded`, `align`), `SectionHeader` (small label + heading), `Hero`, `FeatureCards`,
    `PullQuote`, `LatestPosts` / `PostCard`, `PhotoPanel`, `Embed`
  - `Faq` with `FaqItem question="…"` blocks; the answer is the Markdown inside each (see `src/content/pages/faqs/index.mdx`)
  - Layout helpers: `Columns` (two columns, `slot="left"` / `slot="right"`), `Card` (white box)
  - `AuthorBio author="robert"` shows the bio from `src/content/authors/robert.md`
  - `NewsletterSignup action="…/subscribe"`: light email signup that hands off to the newsletter provider (no iframe embed)
  - `ContactForm` (optional `button`, `success` text): name/email/message form, sent by the `contact` Action. Use it wherever a WordPress form plugin's contact form was
  - `Placeholder` marks a WordPress feature not yet rebuilt (forms, booking); keep it visible
- A page with a designed layout is an `.mdx` file that imports these components and puts its
  text between them as Markdown (see `src/content/pages/home/index.mdx`).
- Phone, email and address are always read from `site.json`, never typed into a page.
- A new kind of section (testimonials, service grid, gallery…) becomes a new component in
  `src/components/` with typed `Props`, not markup repeated across pages.
- Components belong to this site. Changing one never affects another client's site.
- `editor/` tells the page editor about the components: `components.js` describes each one (its
  props, as in `keystatic.config.ts`) and `views.jsx` draws it with the same elements and classes
  as its template. When a component's props or markup change, or a component is added, change
  `editor/` to match, then run `npm run test:pack` in the editor's repo (wp-portal).

## Migration status

Content was imported from the WordPress site with the general importer in `~/Projects/wp-migrate`
(`node ~/Projects/wp-migrate/src/import.mjs --out .`, settings in `migrate.json`). Re-running it replaces
`src/content/{pages,posts,newsletters,authors}`, so don't re-run it after hand edits.
`node ~/Projects/wp-migrate/src/compare.mjs --old https://peakzebra.com --new http://localhost:4321 <paths>`
scores how closely pages match the WordPress originals.
`Placeholder` components and blockquotes starting **…placeholder:** mark forms, booking widgets, embeds and post lists that
still need building. Page layouts (covers, columns, buttons) were flattened to plain Markdown and
are being rebuilt by hand with components; see ROADMAP.md Phase 1.

## Server code and hosting

The site deploys to Cloudflare Workers (`@astrojs/cloudflare`, settings in `wrangler.jsonc`). Pages
are still prebuilt static HTML; only Astro Actions (`src/actions/`) and pages with
`export const prerender = false` (just `src/pages/contact-sent.astro`, the no-JavaScript fallback
for `ContactForm`) run on the server. Keep it that way: don't make a content page on-demand.

Server settings are declared in `astro.config.mjs` (`env.schema`) and read with `astro:env/server`,
never `process.env`. The contact form needs `RESEND_API_KEY`, `CONTACT_TO` and `CONTACT_FROM`: in
`.dev.vars` locally (see `.dev.vars.example`; never commit it) and as Worker secrets in Cloudflare
(`npx wrangler secret put <NAME>`).

## Rules for edits

- Change only what the request is about. A request about one page should not change others.
- Run `npm run check` and `npm run build` before finishing; both must pass.

## Commands

| Command | Does |
|---|---|
| `npm run dev` | local preview at http://localhost:4321 |
| `npm run build` | build the site into `dist/` |
| `npm run check` | type check plus the styling-rules check |
| `npx wrangler deploy` | after `npm run build`, deploy to Cloudflare |

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Astro documentation: https://docs.astro.build (routing, components, content collections, styling).
