import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site, getEntries, urlOf } from '../site';

export async function GET(context: APIContext) {
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: (await getEntries()).map((entry) => ({
      title: entry.data.title,
      pubDate: entry.data.date,
      description: entry.data.description,
      link: urlOf(entry),
    })),
  });
}
