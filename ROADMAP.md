# Roadmap: WordPress → Astro migration service

**Goal:** hand the pipeline a WordPress site URL and get back a finished Astro site, with dynamic plugin features replaced. Host the site, and give the client an interface where they request changes in plain language and AI makes them.

**Guiding principle:** every migrated site uses the same code layout: content as Markdown in fixed folders, the same starter set of components, and all settings and design values in a few known files. Sites can look completely different, but an edit of a given kind always goes in the same place. That predictability is what lets AI make client edits safely, so the layout is defined first (item 1) and everything else produces sites in it.

PeakZebra.com is the first test case and the reference migration.

---

## Phase 0: Foundations

- [ ] **1. Define the conventions and a thin starter skeleton.** The full component set is not designed up front: it comes out of real migrations in Phase 1.
  - Folder layout: `content/`, `components/`, `layouts/`, `data/`, `styles/`
  - Content collections (posts, pages, authors) with schemas; content in Markdown/MDX, never raw HTML blobs
  - Only the obvious components to start (BaseLayout, Header, Footer, Prose, Button), with typed props
  - Design tokens: one fixed set of semantic CSS variable names (colours, fonts, spacing, radius) shared by every site, with per-site values in one file; components use only these variables, never literal values. Names align with the globals Elementor, Divi and `theme.json` already store (primary, secondary, text, accent), so migration can map them directly
  - Site settings (name, navigation, social links) in data files, not hard-coded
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

## Phase 11: Client change-request interface

- [ ] **30. Request flow:** client types a request → agent makes the change in an isolated environment → preview link → client approves → deploy
- [ ] **31. Safety rails:** limits on what a request can change, cost and usage caps, git history with one-click rollback, escalation for out-of-scope requests
- [ ] **32. Accounts, billing, and change history** per client

## Phase 12: Commercial launch

- [ ] **33. Pricing:** one-time migration fee plus monthly hosting and editing
- [ ] **34. Onboarding:** client intake and permission to access their site
- [ ] **35. Legal:** terms of service, content ownership, licences (premium theme assets and commercial fonts don't always transfer)
- [ ] **36. Launch:** PeakZebra as showcase, then a few pilot clients

---

### Notes on order

- **Phases 0–1 matter most,** because everything later depends on the standard structure.
- **Phase 3 comes before conversion on purpose,** so each converter step is checked as it's built.
- **Phases 7–8 can run alongside 4–6** if dynamic features or AI editing need to be shown to prospects sooner.

### Existing tools to reuse or study

- [lonekorean/wordpress-export-to-markdown](https://www.npmjs.com/package/wordpress-export-to-markdown): export-file → Markdown content conversion
- [wp-astro-mcp](https://awesome.ecosyste.ms/projects/github.com%2Fvapvarun%2Fwp-astro-mcp): early MCP server for WordPress → Astro via the REST API; reference, not foundation
- [Astro: Migrating from WordPress](https://docs.astro.build/en/guides/migrate-to-astro/from-wordpress/) and [Headless WordPress & Astro](https://docs.astro.build/en/guides/cms/wordpress/)
- Libraries: turndown / rehype (HTML → Markdown), Playwright, pixelmatch
