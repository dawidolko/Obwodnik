/*
 * The sitemap: every page in both languages with its translation beside it.
 * BUILT: The day of this build: every page is written anew with it.
 */
import type { APIRoute } from 'astro';
import { modulePath, MODULES } from '../lib/content/course';
import { CHECKED } from '../lib/content/sources';
import { taskPath, TASKS } from '../lib/tasks';
import { PART_TYPES } from '../lib/sim';
import { at, LANGS, type Lang, PAGES, partPath, pathOf } from '../lib/site';

const BUILT = new Date().toISOString().slice(0, 10);

export const GET: APIRoute = ({ site }) => {
  const url = (lang: Lang, page: string) => new URL(at(pathOf(lang, page)), site).href;
  const pages = [
    ...PAGES,
    ...MODULES.map(modulePath),
    ...TASKS.map(taskPath),
    ...PART_TYPES.map(partPath),
  ];
  const rows = pages.flatMap((page) =>
    LANGS.map(
      (lang) =>
        `  <url>\n    <loc>${url(lang, page)}</loc>\n${LANGS.map(
          (item) =>
            `    <xhtml:link rel="alternate" hreflang="${item}" href="${url(item, page)}"/>\n`,
        ).join(
          '',
        )}    <xhtml:link rel="alternate" hreflang="x-default" href="${url('pl', page)}"/>\n    <lastmod>${CHECKED > BUILT ? CHECKED : BUILT}</lastmod>\n  </url>\n`,
    ),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('')}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
