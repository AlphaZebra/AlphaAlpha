import categories from '../data/categories.json';
import { getCollection, type CollectionEntry } from 'astro:content';

/** Published posts, newest first. Drafts show only in `astro dev`. */
export async function getPosts(): Promise<CollectionEntry<'posts'>[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getPages(): Promise<CollectionEntry<'pages'>[]> {
  return getCollection('pages', ({ data }) => import.meta.env.DEV || !data.draft);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** Published newsletter issues, newest first. */
export async function getNewsletters(): Promise<CollectionEntry<'newsletters'>[]> {
  const issues = await getCollection('newsletters', ({ data }) => import.meta.env.DEV || !data.draft);
  return issues.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/**
 * URL slug for a category name. Slugs come from src/data/categories.json (kept from WordPress, so
 * old /category/<slug>/ URLs still work); a new category not listed there gets one made from its name.
 */
export function categorySlug(name: string): string {
  const known = (categories as Record<string, string>)[name];
  if (known) return known;
  return name.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-');
}
