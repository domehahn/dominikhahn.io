import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '~/config/site';
import { slugify } from '~/config/taxonomy';
import { isPublishable } from './drafts';
import { localizePath } from '~/i18n/routing';
import { readingTime } from './reading-time';

export type Post = CollectionEntry<'blog'>;
export type Project = CollectionEntry<'projects'>;

function langOf(id: string): Locale {
  return id.startsWith('en/') ? 'en' : 'de';
}

/** Published posts of one language, newest first. */
export async function getPosts(lang: Locale): Promise<Post[]> {
  const posts = await getCollection('blog', (entry) => langOf(entry.id) === lang && isPublishable(entry));
  return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

/** Public, published projects of one language, ordered by featured, order, title. */
export async function getProjects(lang: Locale): Promise<Project[]> {
  const projects = await getCollection(
    'projects',
    (entry) => langOf(entry.id) === lang && entry.data.visibility === 'public' && isPublishable(entry),
  );
  return projects.sort(
    (a, b) => Number(b.data.featured) - Number(a.data.featured) || a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

export function postUrl(post: Post): string {
  return localizePath(`/blog/${post.data.slug}`, post.data.language);
}

export function projectUrl(project: Project): string {
  return localizePath(`/projects/${project.data.slug}`, project.data.language);
}

export function tagUrl(tag: string, lang: Locale): string {
  return localizePath(`/blog/tag/${slugify(tag)}`, lang);
}

export function categoryUrl(category: string, lang: Locale): string {
  return localizePath(`/blog/category/${category}`, lang);
}

export function postReadingTime(post: Post): number {
  return readingTime(post.body ?? '');
}

/** Articles sharing category/tags/projects, scored and capped. */
export function relatedPosts(post: Post, all: Post[], limit = 3): Post[] {
  const tags = new Set(post.data.tags.map(slugify));
  const projects = new Set(post.data.relatedProjects);
  return all
    .filter((p) => p.id !== post.id)
    .map((p) => {
      let score = 0;
      if (p.data.category === post.data.category) score += 2;
      for (const t of p.data.tags) if (tags.has(slugify(t))) score += 1;
      for (const pr of p.data.relatedProjects) if (projects.has(pr)) score += 2;
      if (post.data.series && p.data.series === post.data.series) score += 3;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.data.publishedAt.getTime() - a.p.data.publishedAt.getTime())
    .slice(0, limit)
    .map((x) => x.p);
}

export function seriesPosts(post: Post, all: Post[]): Post[] {
  if (!post.data.series) return [];
  return all.filter((p) => p.data.series === post.data.series).sort((a, b) => (a.data.seriesOrder ?? 0) - (b.data.seriesOrder ?? 0));
}

/** Posts that reference a project (relatedProjects) or that the project lists in relatedArticles. */
export function postsForProject(project: Project, all: Post[]): Post[] {
  const listed = new Set(project.data.relatedArticles);
  return all.filter((p) => p.data.relatedProjects.includes(project.data.slug) || listed.has(p.data.slug));
}

/** Map of tag slug -> display label + posts. */
export function tagIndex(posts: Post[]): Map<string, { label: string; posts: Post[] }> {
  const map = new Map<string, { label: string; posts: Post[] }>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const key = slugify(tag);
      const entry = map.get(key) ?? { label: tag, posts: [] };
      entry.posts.push(post);
      map.set(key, entry);
    }
  }
  return map;
}

/** Finds the translation of an entry in the other language via translationKey. */
export async function findTranslation(
  collection: 'blog' | 'projects',
  translationKey: string | undefined,
  target: Locale,
): Promise<string | undefined> {
  if (!translationKey) return undefined;
  if (collection === 'blog') {
    const match = (await getPosts(target)).find((p) => p.data.translationKey === translationKey);
    return match ? postUrl(match) : undefined;
  }
  const match = (await getProjects(target)).find((p) => p.data.translationKey === translationKey);
  return match ? projectUrl(match) : undefined;
}
