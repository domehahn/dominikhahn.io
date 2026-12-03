import type { UiKey } from '~/i18n/ui';
import type { Locale } from '~/config/site';
import { site } from '~/config/site';
import { localizePath } from '~/i18n/routing';

export interface NavItem {
  key: UiKey;
  /** Site-relative path (localized per language) or, for external items, an absolute URL. */
  path: string;
  external?: boolean;
}

export const mainNav: NavItem[] = [
  { key: 'nav.home', path: '/' },
  { key: 'nav.about', path: '/about' },
  { key: 'nav.services', path: '/services' },
  { key: 'nav.projects', path: '/success-stories' },
  // The blog lives on AgenticStack (external).
  { key: 'nav.blog', path: site.blog.url, external: true },
  { key: 'nav.contact', path: '/contact' },
];

export function navHref(item: NavItem, lang: Locale): string {
  return item.external ? item.path : localizePath(item.path, lang);
}

export function isActive(current: string, target: string): boolean {
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}
