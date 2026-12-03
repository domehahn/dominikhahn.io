import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { blogCategories } from '~/config/taxonomy';
import { site, type Locale } from '~/config/site';
import { getPosts, postUrl } from './content';
import { localizePath } from '~/i18n/routing';

export async function blogFeed(context: APIContext, lang: Locale): Promise<Response> {
  const posts = await getPosts(lang);
  return rss({
    title: `${site.owner} — Blog${lang === 'en' ? ' (English)' : ''}`,
    description:
      lang === 'de'
        ? 'Technische Artikel zu Agentic AI, Softwarearchitektur, DevSecOps und Cloud Native.'
        : 'Technical articles on agentic AI, software architecture, DevSecOps and cloud native.',
    site: new URL(localizePath('/blog', lang), context.site ?? site.origin).href,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      link: postUrl(post),
      categories: [blogCategories[post.data.category][lang], ...post.data.tags],
      author: post.data.author,
    })),
    customData: `<language>${lang === 'de' ? 'de-DE' : 'en-US'}</language>`,
    trailingSlash: false,
  });
}
