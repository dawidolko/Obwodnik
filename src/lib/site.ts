/*
 * The map of the site: pages, their order in the navigation and the two
 * languages. Polish lives at the root, English under /en/, with the same
 * English slugs in both, so a language switch only changes the prefix.
 * partPath: Every part of the bench has a page of its own under the atlas.
 * pathOf: The path of a page without the base, as the sitemap and the tests need it.
 */
export type Lang = 'pl' | 'en';
export const LANGS: Lang[] = ['pl', 'en'];

export const REPO = 'https://github.com/dawidolko/Obwodnik';
export const AUTHOR = 'https://dawidolko.pl';

export const NAV = [
  'course',
  'project',
  'bench',
  'lessons',
  'knowledge',
  'symbols',
  'calculators',
] as const;

export const HELP = [
  'fault-finder',
  'questions',
  'safety',
  'documents',
  'cheat-sheets',
  'search',
] as const;

export const TOOLS = ['meter', 'exam'] as const;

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
  | 'home'
  | (typeof NAV)[number]
  | (typeof HELP)[number]
  | GuideTextId
  | ArticleId
  | (typeof EXTRA)[number];

export const PAGES: PageId[] = [
  'home',
  ...NAV,
  ...HELP,
  ...TOOLS,
  ...GUIDES,
  ...ARTICLES,
  ...EXTRA,
];

export const partPath = (type: string): string =>
  `symbols/${type.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const at = (path: string): string => `${base}${path}`;

export const posterUrl = (type: string, side: 'front' | 'ends' = 'front'): string =>
  at(`/models/${type}-${side}.webp`);
export const photoUrl = (id: string, small = false): string =>
  at(`/photos/${id}${small ? '-s' : ''}.webp`);
export const houseUrl = (name: string): string => at(`/house/${name}.webp`);

export const CARDS: readonly string[] = [...ARTICLES, ...GUIDES, ...TOOLS, 'project'];
export const cardOf = (lang: Lang, page: string): string =>
  page.startsWith('symbols/')
    ? `/og/${lang}-part-${page.slice('symbols/'.length)}.jpg`
    : CARDS.includes(page)
      ? `/og/${lang}-${page}.jpg`
      : `/og-${lang}.jpg`;

export const pathOf = (lang: Lang, page: string): string =>
  `${lang === 'en' ? '/en' : ''}/${page === 'home' ? '' : `${page}/`}`;

export const link = (lang: Lang, page: string): string => at(pathOf(lang, page));

export const langPaths = () =>
  LANGS.map((lang) => ({ params: { lang: lang === 'pl' ? undefined : lang }, props: { lang } }));

export const TEXT_PAGES = [...ARTICLES, ...GUIDES, 'about', 'accessibility'] as const;
