/*
 * What can be found on the site, gathered while it is built: pages, the
 * headings of chapters, steps of the course, tasks, parts, terms, causes of
 * faults, cheat sheets and original documents.
 */
import { CAUSES } from './content/advisor';
import { ARTICLES_EN } from './content/articles.en';
import { ARTICLES_PL } from './content/articles.pl';
import { SHEETS } from './content/cheat-sheets';
import { modulePath, MODULES, side } from './content/course';
import { DOCS, STANDARDS } from './content/documents';
import { TERMS } from './content/glossary';
import { GUIDES_EN } from './content/guides.en';
import { GUIDES_PL } from './content/guides.pl';
import { nameOf } from './content/names';
import type { Article } from './content/types';
import { texts } from './i18n';
import type { Entry } from './search';
import { type Lang, link, PAGES, partPath } from './site';
import { PART_TYPES } from './sim/catalog';
import { taskPath, TASKS } from './tasks';

const bare = (text: string) =>
  text
    .replace(/\[\^\w+\]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replaceAll('**', '')
    .replace(/\s+/g, ' ')
    .trim();

function headings(article: Article, path: string, lang: Lang): Entry[] {
  const found: Entry[] = [];
  let open: Entry | undefined;
  for (const block of article.blocks) {
    if ('h' in block) {
      open = { n: block.h, u: `${link(lang, path)}#${block.id}`, k: 'chapter', x: '' };
      found.push(open);
      continue;
    }
    if (!open) continue;
    if ('p' in block) open.x += ` ${bare(block.p)}`;
    if ('list' in block) open.x += ` ${bare(block.list.join(' '))}`;
  }
  return found.map((entry) => ({ ...entry, x: entry.x.trim().slice(0, 400) }));
}

export function entriesOf(lang: Lang): Entry[] {
  const n = side(lang);
  const t = texts(lang);
  const long: Record<string, Article> =
    lang === 'pl' ? { ...ARTICLES_PL, ...GUIDES_PL } : { ...ARTICLES_EN, ...GUIDES_EN };
  return [
    ...PAGES.map((id): Entry => ({
      n: id === 'home' ? t.site.home : nameOf(lang, id),
      u: link(lang, id),
      k: 'page',
      x: t.pages[id].description,
    })),
    ...Object.entries(long).flatMap(([id, article]) => headings(article, id, lang)),
    ...MODULES.flatMap((module) =>
      module.steps.map((step): Entry => ({
        n: step.title[n],
        u: `${link(lang, modulePath(module))}#${step.id}`,
        k: 'step',
        x: `${module.title[n]}. ${bare(step.text[n])}`,
      })),
    ),
    ...TASKS.map((task): Entry => ({
      n: task.title[lang],
      u: link(lang, taskPath(task)),
      k: 'task',
      x: task.goal[lang],
    })),
    ...PART_TYPES.map((type): Entry => ({
      n: t.parts[type].name,
      u: link(lang, partPath(type)),
      k: 'part',
      x: '',
    })),
    ...TERMS.map((term): Entry => ({
      n: term.term[lang],
      u: `${link(lang, 'glossary')}#${term.id}`,
      k: 'term',
      x: term.text[lang],
    })),
    ...Object.entries(CAUSES).map(([id, cause]): Entry => ({
      n: cause.name[n],
      u: `${link(lang, 'fault-finder')}#${id}`,
      k: 'fault',
      x: cause.why[n],
    })),
    ...SHEETS.map((sheet): Entry => ({
      n: sheet.title[n],
      u: `${link(lang, 'cheat-sheets')}#${sheet.id}`,
      k: 'sheet',
      x: sheet.rows.map((row) => row.map((cell) => cell[n]).join(' ')).join('. '),
    })),
    ...DOCS.map((doc): Entry => ({
      n: doc.title[n],
      u: `${link(lang, 'documents')}#${doc.id}`,
      k: 'document',
      x: `${doc.publisher}. ${doc.look.map((item) => item[n]).join('. ')}`,
    })),
    ...STANDARDS.map((standard): Entry => ({
      n: standard.number,
      u: `${link(lang, 'documents')}#standards`,
      k: 'document',
      x: standard.about[n],
    })),
  ];
}
