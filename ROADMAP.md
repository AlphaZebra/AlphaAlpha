# Roadmap: WordPress → Astro migration service

**Goal:** hand the pipeline a WordPress site URL and get back a finished Astro site, with dynamic plugin features replaced. Host the site, and give the client an interface where they can edit text and images directly, or request bigger changes in plain language and have AI make them.

**Guiding principle:** every migrated site uses the same code layout: content as Markdown in fixed folders, the same starter set of components, and all settings and design values in a few known files. Sites can look completely different, but an edit of a given kind always goes in the same place. That predictability is what lets AI make client edits safely, and lets an editor show clients the text they can change, so the layout is defined first (item 1) and everything else produces sites in it.

PeakZebra.com is the first test case and the reference migration.

---

## Phase 0: Foundations

- [ ] **1. Define the conventions and a thin starter skeleton.** The full component set is not designed up front: it comes out of real migrations in Phase 1.
  - Folder layout: `content/`, `components/`, `layouts/`, `data/`, `styles/`
  - Content collections (posts, pages, authors) with schemas; content in Markdown/MDX, never raw HTML blobs
  - Only the obvious components to start (BaseLayout, Header, Footer, Prose, Button), with typed props
  - Design tokens: one fixed set of semantic CSS variable names (colours, fonts, spacing, radius) shared by every site, with per-site values in one file; components use only these variables, never literal values. Names align with the globals Elementor, Divi and `theme.json` already store (primary, secondary, text, accent), so migration can map them directly
  - Site settings (name, navigation, social links) in data files, not hard-coded
  - Editable text in fields: any text a client might change (headlines, intros, button labels, card text) lives in content fields or data files, and components only lay it out. Designed pages read their text from fields instead of having it written into component markup, so a direct editor can show it as a form field or edit it on the page
  - Per-site `AGENTS.md` describing the conventions
  - Banned: inline styles, generated class names
- [ ] **2. Repo layout:** each migrated site gets its own repo when it's migrated (growing-graham is PeakZebra's). Each site gets its own copy of the starter components and owns them; a client's request only ever changes that client's repo. Fixes worth spreading (bugs, accessibility, security) are rolled out site by site by script or AI, each checked with screenshot comparison before deploy.
- [ ] **3. Browser testing (Playwright + pixelmatch),** added when the first task needs it. Three jobs:
  - *Capture:* screenshot each WordPress page at phone, tablet and desktop widths, and record the rendered page including JavaScript-loaded content
  - *Migration check:* compare old and new pages, with a looser threshold for page-builder sites; old vs new Lighthouse scores go in the migration report
  - *Edit check:* before/after screenshots of every page for each AI edit or fix rollout; block the deploy if a page changes that shouldn't have; also check forms, mobile menu and links
  - Pause animations and mask changing areas (carousels, dates, maps) to avoid false alarms
- [ ] **4. Assemble a test set:** PeakZebra plus 8–12 public WordPress sites (block theme, classic theme, WooCommerce, large blog, brochure site)
  - Weight it toward page builders, which are about half the market (wp-survey: Elementor 24%, Divi 13%, WPBakery 6%, Beaver Builder 5%, Avada 4%): 2–3 Elementor sites from simple to complex (including one using an add-on widget pack), and 1–2 Divi sites
  - Draw them from real wp-survey prospects

*Done when:* the skeleton builds and its conventions are documented in its `AGENTS.md`.

## Phase 1: PeakZebra by hand

- [ ] **5. Migrate PeakZebra into the skeleton,** partly by hand, adding components as the site needs them, to get a known-good example of correct output
  - Move the text of its designed pages (home, about, how it works, start, contact, FAQs) out of component markup into editable fields, so they follow the editable-text convention
  - Trial direct editors on it (item 31): Keystatic, which runs locally now, against TinaCMS and CloudCannon. The test: a client changes the home page headline, sees it on the page straight away, and publishes it through a draft
  - Test-deploy PeakZebra to Cloudflare with Keystatic in GitHub mode, to check the whole loop works: sign in at `/keystatic` on the live site, edit, commit to the repo, rebuild, and see the change live. Confirm the admin screens run in the Worker alongside the Cloudflare adapter (they clashed in local dev), what client editors need (a GitHub account or Keystatic Cloud), and how long a change takes to appear
- [ ] **6. Grow the starter template from real sites:** migrate 2–3 test-set prospects by hand or half by hand (at least one Elementor site)
  - A component joins the starter set once it has turned up on about three sites (PeakZebra included); one-offs stay in their site
  - Revise the conventions wherever these migrations showed problems

*Done when:* PeakZebra looks right in Astro, and the starter template can take each of these sites without needing new components.

## Phase 2: Inventory

- [ ] **7. Site scanner:** URL in, manifest out
  - Post types, taxonomies, authors, media, menus
  - Every URL (sitemap plus crawl)
  - Theme type (block/classic) and `theme.json` if present
  - Detected plugins, sorted into content / design / dynamic feature
  - Estimated migration difficulty

*Done when:* the scanner gives accurate manifests across the whole test set.

## Phase 3: Verification first

- [ ] **8. Checking system,** built before the converter so every later step is tested as it's built
  - URL parity between the old sitemap and the new build
  - Post and page counts
  - Broken links
  - SEO metadata
  - Screenshot comparisons per page type, desktop and mobile

*Done when:* it catches the problems in a deliberately broken build.

## Phase 4: Content conversion

- [ ] **9. Extraction:** WordPress REST API by default, crawl as fallback, export file when admin access exists
- [ ] **10. Transformation:** HTML → Markdown/MDX; Gutenberg blocks → library components; shortcode mapping table; ACF/custom fields → collection fields
- [ ] **11. Media:** download images, use Astro image handling, rewrite internal links
- [ ] **12. Routing and SEO:** keep permalinks exactly (including archives and pagination), keep `/feed/`, carry over sitemap, canonical URLs and meta tags, generate redirects for anything that moves

*Done when:* the test set passes content and URL checks, with design still to come.

## Phase 5: Design conversion

- [ ] **13. Block themes:** map `theme.json` to design tokens
- [ ] **14. Template capture:** one representative page per template type, with screenshots and computed styles
- [ ] **15. Rebuild loop:** an AI agent rebuilds each template from library components; screenshot comparison scores it; repeat until close enough
- [ ] **16. Page builders:** treat Elementor/Divi layouts as design, rebuilt as component compositions

*Done when:* the test set passes visual checks at an agreed threshold.

## Phase 6: Hardening

- [ ] **17. Run the full test set and fix failures;** keep adding difficult sites until success rates hold steady
- [ ] **18. Define human checkpoints:** what a person reviews before go-live versus what is fully automated

## Phase 7: Dynamic features

- [ ] **19. Substitution catalog:** plugin categories → replacements (forms, booking, membership/payments, comments, search, analytics, newsletter, e-commerce)
- [ ] **20. Package each replacement** as a standard component plus integration code, so swapping one in is predictable and AI-editable
- [ ] **21. Hook the catalog into the scanner:** a detected plugin maps automatically to its replacement or is flagged for a decision

## Phase 8: AI-editability

- [ ] **22. Generate a per-site `AGENTS.md`:** structure, components, tokens, what not to touch
- [ ] **23. AI-edit tests:** a fixed set of typical client requests run against migrated sites, checking that the build passes, the change landed, and nothing else moved. For example:
  - "Change the headline"
  - "Add a blog post"
  - "New page with a contact form"
  - "Make the brand colour darker"
  - "Add a team member"
- [ ] **24. Fix the structure or the instructions** wherever those tests fail

## Phase 9: End-to-end workflow

- [ ] **25. Orchestrated workflow:** URL → scan → extract → content → design → dynamic features → verify → report
- [ ] **26. Migration report** per site: what migrated, what was substituted, what needs a human, before/after screenshots

*Done when:* a URL goes in and a finished site repo plus report comes out.

## Phase 10: Hosting

- [ ] **27. Hosting setup** (Cloudflare Pages, Netlify or similar): one repo and one deployment per site, with preview builds
- [ ] **28. Go-live script:** domains and DNS, redirects, checks that leave the client's email records untouched
- [ ] **29. Backend for dynamic features:** where form submissions, member data, etc. live on the platform

## Phase 11: Client editing

Two ways to change a site, sharing one publishing path: direct edits for small changes the client wants to try out themselves, and AI requests for anything else.

- [ ] **30. Request flow:** client types a request → agent makes the change in an isolated environment → preview link → client approves → deploy
  - A request can ask for options ("three versions of this headline") and get a preview of each to choose from
- [ ] **31. Direct editing:** clients change text and images themselves, without a GitHub account
  - The change shows on the page as they type, so trying several wordings takes seconds, not a rebuild each time
  - Covers the editable fields from item 1 on every page, designed pages included; layout, components and design tokens change only by request
  - Edits are saved as a draft (a branch), not straight to the live site; publishing goes through the same checks as an AI edit
  - Editor chosen from the trial in item 5. Keystatic serves the first clients; the WordPress portal below is the planned editor, and clients move over without their content changing, since both edit the same MDX files
  - **Planned editor: a tailored WordPress portal with the block editor.** One locked-down WordPress install that clients never see as WordPress: a page list, the block editor, and nothing else of the usual admin. Clients coming from WordPress already know the editor; what they lose is the admin complexity
    - *Loading:* WordPress fetches the page's MDX from the site's GitHub repo; JavaScript in the editor parses it (remark with MDX and frontmatter plugins) and turns each node into a custom block. Anything not recognised becomes a locked block that keeps its source unchanged
    - *Display:* each block's edit view reproduces the live site's markup, with the site's stylesheet loaded in the editor canvas, so the page looks like the real site while it's edited. Component styles are written as plain classes, not Astro-scoped, so the editor can reuse them. Optional later: have the site's Worker render components through Astro's Container API, so complex components aren't kept in two copies
    - *Saving:* each block's `save()` outputs its own MDX; the page is joined and committed to GitHub, which triggers the Cloudflare rebuild. GitHub's file-version check refuses a save if the file changed since it was opened
    - *Access:* a GitHub App installed on each client repo, with content permissions only, so clients need no GitHub account. Multisite gives each client their own site and login. Cloudflare Access and two-factor login in front, since the portal can write to every client's site
    - *Portal features:* publishing status ("Publishing… / Live"), and the request flow from item 30: queued AI requests, their status, and links to branch preview builds for approval
    - *Stages:* (1) spike: a standalone editor loads the FAQs page and saves it back byte-identical; (2) minimal plugin for one client: page list, edit, commit through the App; (3) high-fidelity edit views for the starter components; (4) portal features
    - Edits look final as they're made, but the live site still updates a minute or two after saving, so the portal shows the publishing status
- [ ] **32. Safety rails** for both kinds of change: drafts until published, screenshot checks before deploy, limits on what a request can change, cost and usage caps, git history with one-click rollback, escalation for out-of-scope requests
- [ ] **33. Accounts, billing, and change history** per client

## Phase 12: Commercial launch

- [ ] **34. Pricing:** one-time migration fee plus monthly hosting and editing
- [ ] **35. Onboarding:** client intake and permission to access their site
- [ ] **36. Legal:** terms of service, content ownership, licences (premium theme assets and commercial fonts don't always transfer)
- [ ] **37. Launch:** PeakZebra as showcase, then a few pilot clients

---

### Notes on order

- **Phases 0–1 matter most,** because everything later depends on the standard structure.
- **Phase 3 comes before conversion on purpose,** so each converter step is checked as it's built.
- **Phases 7–8 can run alongside 4–6** if dynamic features or AI editing need to be shown to prospects sooner.
- **Direct editing is built in Phase 11, but its groundwork comes early:** the editable-text convention (item 1) and the editor trial (item 5) shape how content is stored, so every site migrated before then would need converting.

### Existing tools to reuse or study

- [lonekorean/wordpress-export-to-markdown](https://www.npmjs.com/package/wordpress-export-to-markdown): export-file → Markdown content conversion
- [wp-astro-mcp](https://awesome.ecosyste.ms/projects/github.com%2Fvapvarun%2Fwp-astro-mcp): early MCP server for WordPress → Astro via the REST API; reference, not foundation
- [Astro: Migrating from WordPress](https://docs.astro.build/en/guides/migrate-to-astro/from-wordpress/) and [Headless WordPress & Astro](https://docs.astro.build/en/guides/cms/wordpress/)
- Libraries: turndown / rehype (HTML → Markdown), Playwright, pixelmatch
- Direct editors (item 31): [Keystatic](https://keystatic.com/) (form editor, git-based; local mode set up in growing-graham), [TinaCMS](https://tina.io/) (git-based, edits on the page with a live preview), [CloudCannon](https://cloudcannon.com/) (commercial visual editor with Astro support; a first look found only approximate fidelity, limited to the page body)
- Block editor outside WordPress (reference for the portal in item 31): `@wordpress/block-editor` and related packages on npm; Automattic's Isolated Block Editor, Laraberg and Drupal Gutenberg as prior art

### Competitors to watch

- [EmDash](https://github.com/emdash-cms/emdash): Cloudflare's open-source Astro CMS (launched April 2026, 1.0 in September 2026), positioned as a successor to WordPress, including WordPress import. Content lives in a database (D1 on Cloudflare; also SQLite, Postgres) as Portable Text, so edits publish instantly with no rebuild. Its admin editor is good and much simpler than the block editor.
  - *Where it competes:* a WordPress owner could move to it themselves instead of hiring a migration service.
  - *Our difference:* content stays as files in git, so an AI change, code and content together, is made on a branch, previewed, screenshot-checked, approved and rolled back as one unit. A database splits code and content across two systems and makes those safety rails harder. We also offer migration that matches the old site, page-accurate editing (item 31) and AI requests, with no CMS for the client to learn or run.
  - *Watch for:* an API or MCP server for agents, multi-entry changesets or previews, and how good its WordPress import gets.
