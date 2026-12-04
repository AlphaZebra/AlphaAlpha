# Starter findings from the PeakZebra migration

Things the PeakZebra migration needed that the starter (`~/Projects/site-starter`) doesn't have. Input
for ROADMAP item 6: anything that also turns up on the next two or three migrated sites moves
into the starter.

## Settings and components

1. **Logo image in the header** (`site.json` → `logo`). Nearly every business site has one.
2. **Footer link columns, footer logo and a custom copyright line** (`site.json` → `footer`).
3. **Blog listing title from settings.** PeakZebra calls its blog "Lab Notes"; currently hard-coded in `src/pages/blog/index.astro`.
4. **Favicon** is a PNG here; the starter assumes `favicon.svg`. Make the favicon a setting or fix one file name.

## Design tokens

5. **Header and footer colours** (`--color-header-background`, `--color-header-text`, `--color-footer-background`). The starter's header uses the brand colour; PeakZebra's is white with a border. Light versus dark headers will vary on every site.
6. **Button colours separate from the brand colour** (`--color-button`, `--color-on-button`). PeakZebra's buttons are near-black, not the brand blue; Elementor also stores button colours separately.
7. **`--font-weight-body` and `--letter-spacing-heading`.** Ollie uses a body weight of 430 and tight headings.

## Content

8. **`hideTitle` on pages.** Block themes' "no title" templates put the heading in the page content.
9. **Custom post types as extra collections.** Newsletters reuse the posts schema (`articleSchema`) with their own route (`/newsletters/<slug>/`). This pattern should be documented in the starter.
10. **Category archives with WordPress slugs kept** (`src/data/categories.json`, `/category/<slug>/`), for URL parity. Category names alone don't reproduce WordPress slugs (PeakZebra's "PZP" is `peakzebra-project`).
11. **One folder per entry** (`posts/<slug>/index.md` with images beside it). The importer needs this; the starter's samples are flat files. Pick one convention.

## Components built for PeakZebra (starter candidates)

Built as general building blocks; each joins the starter once it turns up on about three sites.

12. **`Section`** (full-width band with tone, rounded corners, alignment) and **`SectionHeader`** (small label + heading). Almost certainly universal: block themes and page builders both build pages from sections.
13. **`Hero`** (headline, text, button, secondary link, gradient over a background image; gradient from `--gradient-hero`).
14. **`FeatureCards`**, **`PullQuote`**, **`PostCard` / `LatestPosts`**, **`PhotoPanel`** (photo with a text card over it), **`Embed`** (third-party iframe).
15. **`Placeholder`** for dynamic features not yet rebuilt. Useful on every migration.
16. **Designed pages as MDX with components**, opted in with `fullWidth: true` so they render without the page container (home, Start). New tokens this needed: `--color-dark-background`, `--color-on-dark`, `--gradient-hero`, `--gradient-shade`, `--radius-section`.
17. **Icons as SVG files imported as components** (Start page). They inherit the brand colour through `currentColor`, so no colour is hard-coded. Page-builder and block-theme icon widgets map onto this.
18. **Ollie's block spacing.** Paragraphs and lists sit a full block gap apart; `Prose` spacing now uses `--space-lg`. Block themes all space blocks this way, so the starter's `Prose` probably should too.
19. **`Faq` / `FaqItem`** (questions that open to show Markdown answers, using `<details>`, no JavaScript, with schema.org FAQPage markup). Common on small-business sites; maps from the WordPress core Accordion block and page-builder accordion/toggle widgets.
20. **Centred reading column** on ordinary pages and posts, as block themes lay them out. The starter's text column is left-aligned.
21. **`Columns` and `Card`** (two-column layout; white box). Small, and common on contact and service pages.
22. **Shared text lives in one file and is shown by a component**: the bio is the author entry, shown by `AuthorBio` on two pages. Migrated sites repeat blocks across pages (WordPress synced patterns/reusable blocks, page-builder global widgets); the converter should map those to one file plus a component, so an edit happens once.
23. **`Hero` styles**: `dark` (photo darkened by `--color-overlay`), square corners, optional headline, extra content slot; `Button` gets a `brand` style.
24. **`NewsletterSignup` instead of provider embeds.** The Substack iframe on PeakZebra's home page loaded about 7 MB of scripts plus Google Tag Manager and Datadog; a plain email form that hands off to the provider's subscribe page weighs nothing. Same idea applies to Mailchimp/Brevo/ConvertKit embeds on client sites.

## Hosting

25. **Redirects for dropped URLs.** PeakZebra drops 19 WordPress URLs (membership pages, login, demo pages, `sample-page`) plus `/category/uncategorized/` and `/author/robert/`, and the content rewrite retired 8 more pages (`draft: true`: ownsite, studioqueue, peakzebra-compared, examples, changelog, thanks, confirmation, resources). Needs a convention for where redirects live (Astro `redirects` or the host's `_redirects` file).
