/*
 * A plain map of the site for language models: what it is and where each
 * subject lives, in Polish and English.
 */
import type { APIRoute } from 'astro';
import { modulePath, MODULES, side } from '../lib/content/course';
import { texts } from '../lib/i18n';
import { taskPath, TASKS } from '../lib/tasks';
import { llmsText } from '../lib/seo';
import { PART_TYPES } from '../lib/sim';
import { at, LANGS, PAGES, partPath, pathOf } from '../lib/site';

export const GET: APIRoute = ({ site }) => {
  const sections = LANGS.flatMap((lang) => {
    const t = texts(lang);
    const url = (page: string) => new URL(at(pathOf(lang, page)), site).href;
    const mark = lang.toUpperCase();
    return [
      {
        heading: `${t.site.name} (${mark})`,
        links: PAGES.map((id) => ({
          name: id === 'home' ? t.site.home : t.pages[id].name,
          url: url(id),
          note: t.pages[id].description,
        })),
      },
      {
        heading: `${t.pages.course.name} (${mark})`,
        links: MODULES.map((module) => ({
          name: module.title[side(lang)],
          url: url(modulePath(module)),
          note: module.lead[side(lang)],
        })),
      },
      {
        heading: `${t.lessonUi.heading} (${mark})`,
        links: TASKS.map((task) => ({
          name: task.title[lang],
          url: url(taskPath(task)),
          note: task.goal[lang],
        })),
      },
      {
        heading: `${t.pages.symbols.name} (${mark})`,
        links: PART_TYPES.map((type) => ({
          name: t.parts[type].name,
          url: url(partPath(type)),
          note: t.parts[type].does,
        })),
      },
    ];
  });
  return new Response(llmsText('Obwodnik', texts('en').site.tagline, sections), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
