# Starter findings from the PeakZebra migration

Things the PeakZebra migration needed that the starter (`~/site-starter`) doesn't have. Input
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

## Hosting

12. **Redirects for dropped URLs.** PeakZebra drops 19 WordPress URLs (membership pages, login, demo pages, `sample-page`) plus `/category/uncategorized/` and `/author/robert/`. Needs a convention for where redirects live (Astro `redirects` or the host's `_redirects` file).
