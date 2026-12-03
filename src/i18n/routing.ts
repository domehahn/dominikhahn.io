import { defaultLocale, locales, type Locale } from '~/config/site';

/** Prefixes a locale-neutral path ("/about") for the given locale ("/en/about"). */
export function localizePath(path: string, lang: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === defaultLocale) return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

/** Detects the locale of a pathname. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split('/')[1] ?? '';
  return (locales as readonly string[]).includes(first) && first !== defaultLocale ? (first as Locale) : defaultLocale;
}

/** Removes the locale prefix: "/en/about" -> "/about". */
export function stripLocale(pathname: string): string {
  const lang = localeFromPath(pathname);
  if (lang === defaultLocale) return pathname || '/';
  const rest = pathname.slice(lang.length + 1);
  return rest === '' ? '/' : rest;
}

export function dateLocale(lang: Locale): string {
  return lang === 'de' ? 'de-DE' : 'en-US';
}

export function formatDate(date: Date, lang: Locale): string {
  return new Intl.DateTimeFormat(dateLocale(lang), { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(date);
}

export function otherLocale(lang: Locale): Locale {
  return lang === 'de' ? 'en' : 'de';
}

/** Normalised route of a request URL: strips ".html" and "/index" produced by build.format 'file'. */
export function routeFromUrl(url: URL): string {
  const p = url.pathname.replace(/\.html$/, '').replace(/\/index$/, '');
  return p === '' ? '/' : p;
}
