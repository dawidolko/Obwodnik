/*
 * The name of any page of the site from its path, for lists of links that
 * are kept as data.
 */
import { texts } from '../i18n.ts';
import { type ArticleId, type GuideId, type Lang, partPath } from '../site.ts';
import { PART_TYPES } from '../sim/index.ts';
import { taskPath, TASKS } from '../tasks.ts';
import { modulePath, MODULES, side } from './course/index.ts';

export function nameOf(lang: Lang, path: string): string {
  const t = texts(lang);
  const task = TASKS.find((item) => taskPath(item) === path);
  if (task) return task.title[lang];
  const module = MODULES.find((item) => modulePath(item) === path);
  if (module) return module.title[side(lang)];
  const part = PART_TYPES.find((type) => partPath(type) === path);
  if (part) return t.parts[part].name;
  const name =
    t.articles[path as ArticleId] ??
    (t.pages as Record<string, { name: string }>)[path as GuideId]?.name;
  if (!name) throw new Error(`No page ${path}`);
  return name;
}
