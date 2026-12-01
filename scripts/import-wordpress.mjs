// One-off import of peakzebra.com's content from the WordPress REST API into src/content.
// An early prototype of the converter (ROADMAP Phase 4); expect hand-editing afterwards.
//
//   node scripts/import-wordpress.mjs            (writes src/content/{pages,posts,newsletters,authors})
//
// What it does:
//   - posts, pages and newsletter issues become Markdown files with front matter, each in its own
//     folder with its images (src/content/<collection>/<slug>/index.md)
//   - every entry keeps its WordPress URL via `slug`
//   - forms, booking widgets and other dynamic pieces are replaced by visible placeholders
//   - prints a report of what needs a human
import { mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const SITE = 'https://peakzebra.com';
const OUT = 'src/content';
const SKIP_PAGES = /^(startup-(?!01-homepage)|membership-|sample-page$|login$|your-profile$|blog$|newsletters$)/;
const HOME_PAGE_SLUG = 'startup-01-homepage';

const report = { placeholders: [], embeds: [], failedImages: [], uploadLinks: new Set() };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path) {
  const res = await fetch(`${SITE}/wp-json/wp/v2/${path}`);
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return { data: await res.json(), pages: Number(res.headers.get('x-wp-totalpages') ?? 1) };
}
async function all(type, fields) {
  const out = [];
  for (let page = 1; ; page++) {
    const { data, pages } = await api(`${type}?per_page=100&page=${page}&status=publish&_fields=${fields}`);
    out.push(...data);
    if (page >= pages) return out;
  }
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** Short description from the excerpt: WordPress auto-excerpts end in "[…]"; trim to ~160 chars. */
function description(excerptHtml) {
  let d = text(excerptHtml).replace(/\s*\[…\]\s*$/, '').replace(/\s*…\s*$/, '');
  if (!d) return undefined;
  if (d.length > 160) d = d.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  return d;
}

// ---- images ---------------------------------------------------------------------------------
async function download(url, dir) {
  const candidates = [];
  const original = url.replace(/-\d+x\d+(\.[a-z]+)$/i, '$1'); // WordPress resized copy -> original
  if (original !== url) candidates.push(original);
  candidates.push(url);
  for (const u of candidates) {
    try {
      const res = await fetch(u);
      if (!res.ok || !(res.headers.get('content-type') ?? '').startsWith('image/')) continue;
      const name = decodeURIComponent(basename(new URL(u).pathname)).replace(/[^\w.-]+/g, '-');
      writeFileSync(join(dir, name), Buffer.from(await res.arrayBuffer()));
      return `./${name}`;
    } catch { /* try next */ }
  }
  report.failedImages.push(url);
  return null;
}

// ---- HTML -> Markdown -----------------------------------------------------------------------
function makeTurndown(images, where) {
  const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*' });
  td.use(gfm);
  td.remove(['script', 'style', 'noscript', 'form']);
  td.addRule('image', {
    filter: 'img',
    replacement: (_, node) => {
      const src = node.getAttribute('src');
      if (!src) return '';
      const local = images.get(new URL(src, SITE).href);
      const alt = (node.getAttribute('alt') ?? '').replace(/[\[\]]/g, '');
      return `![${alt}](${local ?? new URL(src, SITE).href})`;
    },
  });
  td.addRule('figcaption', { filter: 'figcaption', replacement: (c) => (c.trim() ? `\n\n*${c.trim()}*\n\n` : '') });
  td.addRule('iframe', {
    filter: 'iframe',
    replacement: (_, node) => {
      const src = node.getAttribute('src') ?? '';
      report.embeds.push(`${where}: ${src}`);
      return `\n\n> **Embed placeholder:** [${node.getAttribute('title') || 'embedded content'}](${src})\n\n`;
    },
  });
  td.addRule('placeholder', {
    filter: (node) => node.nodeName === 'P' && /^PLACEHOLDER:/.test(node.textContent ?? ''),
    replacement: (c) => `\n\n> **${c.replace(/^PLACEHOLDER:\s*/, '').trim()}**\n\n`,
  });
  td.addRule('details', {
    filter: 'summary',
    replacement: (c) => `\n\n**${c.trim()}**\n\n`,
  });
  td.addRule('links', {
    filter: (node) => node.nodeName === 'A' && node.getAttribute('href'),
    replacement: (content, node) => {
      let href = node.getAttribute('href');
      if (href.startsWith(SITE)) href = href.slice(SITE.length) || '/';
      if (href.startsWith('/wp-content/uploads/')) report.uploadLinks.add(`${where}: ${href}`);
      if (!content.trim()) return '';
      return `[${content}](${href})`;
    },
  });
  return td;
}

/** Swap dynamic plugin output for placeholder paragraphs before conversion. */
function stripDynamic(html, where) {
  const swap = (re, label) => {
    html = html.replace(re, () => {
      report.placeholders.push(`${where}: ${label}`);
      return `<p>PLACEHOLDER: ${label} from the WordPress site goes here.</p>`;
    });
  };
  swap(/<div[^>]*class="[^"]*fluentform[^"]*"[\s\S]*?<\/form>\s*<\/div>(\s*<\/div>)?/g, 'Contact form (Fluent Forms)');
  swap(/<iframe[^>]*(ssa_|simply-schedule|appointments)[^>]*>[\s\S]*?<\/iframe>/gi, 'Booking widget (Simply Schedule Appointments)');
  swap(/<div[^>]*class="[^"]*wp-block-cloudcatch-light-modal[^"]*"[\s\S]*?<\/dialog>\s*<\/div>/g, 'Pop-up (Light Modal block)');
  swap(/<div[^>]*class="[^"]*wp-block-query[^"]*"[\s\S]*?<\/ul>\s*(<nav[\s\S]*?<\/nav>\s*)?<\/div>/g, 'List of recent posts (query loop)');
  return html;
}

async function convert(item, collection, slug, extra) {
  const dir = join(OUT, collection, slug.replaceAll('/', '--'));
  mkdirSync(dir, { recursive: true });
  const where = `${collection}/${slug}`;
  let html = stripDynamic(item.content.rendered, where);

  const images = new Map();
  for (const m of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
    const url = new URL(decode(m[1]), SITE).href;
    if (!images.has(url) && /^https?:/.test(url)) images.set(url, await download(url, dir));
  }
  html = html.replace(/src="([^"]+)"/g, (_, s) => `src="${new URL(decode(s), SITE).href}"`);

  let md = makeTurndown(images, where).turndown(html).replace(/\n{3,}/g, '\n\n').trim();

  const fm = { title: text(item.title.rendered) || slug, slug, ...extra };
  if (item.featured_media) {
    try {
      const { data } = await api(`media/${item.featured_media}?_fields=source_url,alt_text`);
      const local = await download(data.source_url, dir);
      if (local) { fm.image = local; if (data.alt_text) fm.imageAlt = data.alt_text; }
    } catch { report.failedImages.push(`${where}: featured image ${item.featured_media}`); }
  }
  const yaml = Object.entries(fm)
    .filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join('\n');
  writeFileSync(join(dir, 'index.md'), `---\n${yaml}\n---\n\n${md}\n`);
  await sleep(100);
}

// ---- main -----------------------------------------------------------------------------------
for (const c of ['pages', 'posts', 'newsletters', 'authors']) {
  if (existsSync(join(OUT, c))) rmSync(join(OUT, c), { recursive: true });
  mkdirSync(join(OUT, c), { recursive: true });
}

const catList = await all('categories', 'id,name,slug');
const cats = new Map(catList.map((c) => [c.id, decode(c.name)]));
writeFileSync('src/data/categories.json', JSON.stringify(Object.fromEntries(
  catList.filter((c) => c.slug !== 'uncategorized').map((c) => [decode(c.name), c.slug])), null, 2) + '\n');
const users = await all('users', 'id,name,slug,description');
for (const u of users) {
  writeFileSync(join(OUT, 'authors', `${u.slug}.md`), `---\nname: ${JSON.stringify(u.name)}\n---\n\n${text(u.description)}\n`);
}
const authorOf = (id) => users.find((u) => u.id === id)?.slug;
const FIELDS = 'id,slug,link,title,content,excerpt,date,modified,author,featured_media,categories,template,parent';
const pathOf = (link) => new URL(link).pathname.replace(/^\/|\/$/g, '');

const pages = (await all('pages', FIELDS)).filter((p) => !SKIP_PAGES.test(p.slug));
for (const p of pages) {
  const home = p.slug === HOME_PAGE_SLUG;
  const slug = home ? 'home' : pathOf(p.link);
  await convert(p, 'pages', slug, {
    // no description: WordPress page excerpts are just the opening words, and the live pages have none
    hideTitle: p.template === 'page-no-title' ? true : undefined,
  });
  console.log(`page        /${home ? '' : slug + '/'}`);
}

for (const [type, collection] of [['posts', 'posts'], ['newsletter', 'newsletters']]) {
  const items = await all(type, FIELDS);
  for (const p of items) {
    const slug = collection === 'posts' ? pathOf(p.link) : p.slug;
    const tags = (p.categories ?? []).map((id) => cats.get(id)).filter((n) => n && n !== 'Uncategorized');
    await convert(p, collection, slug, {
      description: description(p.excerpt.rendered),
      // calendar day only: WordPress times carry no time zone, and a full timestamp shifts the day
      date: p.date.slice(0, 10),
      updated: p.modified.slice(0, 10) !== p.date.slice(0, 10) ? p.modified.slice(0, 10) : undefined,
      author: authorOf(p.author),
      tags,
    });
  }
  console.log(`${collection.padEnd(11)} ${items.length} imported`);
}

console.log(`\n== Needs a human ==`);
console.log(`Placeholders (${report.placeholders.length}):\n  ${report.placeholders.join('\n  ') || 'none'}`);
console.log(`Embeds (${report.embeds.length}):\n  ${report.embeds.join('\n  ') || 'none'}`);
console.log(`Images that failed to download (${report.failedImages.length}):\n  ${report.failedImages.join('\n  ') || 'none'}`);
console.log(`Links to WordPress uploads (${report.uploadLinks.size}):\n  ${[...report.uploadLinks].join('\n  ') || 'none'}`);
