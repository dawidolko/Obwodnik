/*
 * The map of the site: pages, their order in the navigation and the two
 * languages. Polish lives at the root, English under /en/, with the same
 * English slugs in both, so a language switch only changes the prefix.
 */
export type Lang = 'pl' | 'en';
export const LANGS: Lang[] = ['pl', 'en'];

export const REPO = 'https://github.com/dawidolko/Obwodnik';
export const AUTHOR = 'https://dawidolko.pl';

export const NAV = ['project', 'bench', 'lessons', 'knowledge', 'symbols', 'calculators'] as const;

/* Two practice pages of their own, reached from the tasks. */
export const TOOLS = ['meter', 'exam'] as const;

/* Guides: one question each, with a diagram that opens on the bench. */
export const GUIDES = [
  'socket-wiring',
  'two-way-switch-diagram',
  'rcd-wiring',
  'consumer-unit-diagram',
  'sockets-per-circuit',
  'cable-size-calculator',
] as const;
export type GuideId = (typeof GUIDES)[number];
export type GuideTextId = GuideId | (typeof TOOLS)[number];

export const ARTICLES = [
  'basics',
  'conductors',
  'protection',
  'surge-protection',
  'energy-meter',
  'consumer-unit',
  'phase-lamps',
  'rooms',
  'accessories',
  'underground-cables',
  'measurements',
  'faults',
  'tools',
] as const;
export type ArticleId = (typeof ARTICLES)[number];

export const EXTRA = ['glossary', 'about', 'sources', 'support', 'accessibility'] as const;

export type PageId =
  'home' | (typeof NAV)[number] | GuideTextId | ArticleId | (typeof EXTRA)[number];

export const PAGES: PageId[] = ['home', ...NAV, ...TOOLS, ...GUIDES, ...ARTICLES, ...EXTRA];

/* Every part of the bench has a page of its own under the atlas. */
export const partPath = (type: string): string =>
  `symbols/${type.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/* Any file or path of the site with the deployment's base path in front. */
export const at = (path: string): string => `${base}${path}`;

/* The pictures of the devices: stills of the models and scaled photographs. */
export const posterUrl = (type: string, side: 'front' | 'ends' = 'front'): string =>
  at(`/models/${type}-${side}.webp`);
export const photoUrl = (id: string, small = false): string =>
  at(`/photos/${id}${small ? '-s' : ''}.webp`);

/* Pages with a sharing picture of their own, drawn by standard/share in github.com/dawidolko/dawidolko. */
export const CARDS: readonly string[] = [...ARTICLES, ...GUIDES, ...TOOLS, 'project'];
export const cardOf = (lang: Lang, page: string): string =>
  page.startsWith('symbols/')
    ? `/og/${lang}-part-${page.slice('symbols/'.length)}.jpg`
    : CARDS.includes(page)
      ? `/og/${lang}-${page}.jpg`
      : `/og-${lang}.jpg`;

/* The path of a page without the base, as the sitemap and the tests need it. */
export const pathOf = (lang: Lang, page: string): string =>
  `${lang === 'en' ? '/en' : ''}/${page === 'home' ? '' : `${page}/`}`;

export const link = (lang: Lang, page: string): string => at(pathOf(lang, page));

/* The two languages of a [...lang] route: the root for Polish, en for English. */
export const langPaths = () =>
  LANGS.map((lang) => ({ params: { lang: lang === 'pl' ? undefined : lang }, props: { lang } }));

/* Pages made of typed text blocks: chapters, guides and two pages about the site. */
export const TEXT_PAGES = [...ARTICLES, ...GUIDES, 'about', 'accessibility'] as const;
