import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '~/config/site';
import { isPublishable } from './drafts';
import { localizePath } from '~/i18n/routing';

export type Project = CollectionEntry<'projects'>;

function langOf(id: string): Locale {
  return id.startsWith('en/') ? 'en' : 'de';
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

export function projectUrl(project: Project): string {
  return localizePath(`/success-stories/${project.data.slug}`, project.data.language);
}

/** Finds the translation of a project in the other language via translationKey. */
export async function findTranslation(translationKey: string | undefined, target: Locale): Promise<string | undefined> {
  if (!translationKey) return undefined;
  const match = (await getProjects(target)).find((p) => p.data.translationKey === translationKey);
  return match ? projectUrl(match) : undefined;
}
