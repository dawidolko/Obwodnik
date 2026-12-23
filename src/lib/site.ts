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

export type PageId = 'home' | (typeof NAV)[number] | ArticleId | (typeof EXTRA)[number];

export const PAGES: PageId[] = ['home', ...NAV, ...ARTICLES, ...EXTRA];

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

/* The sharing picture: a part and a chapter have one of their own, drawn by `npm run share:cards`. */
export const cardOf = (lang: Lang, page: string): string =>
  page.startsWith('symbols/')
    ? `/og/${lang}-part-${page.slice('symbols/'.length)}.jpg`
    : (ARTICLES as readonly string[]).includes(page)
      ? `/og/${lang}-${page}.jpg`
      : `/og-${lang}.png`;

/* The path of a page without the base, as the sitemap and the tests need it. */
export const pathOf = (lang: Lang, page: string): string =>
  `${lang === 'en' ? '/en' : ''}/${page === 'home' ? '' : `${page}/`}`;

export const link = (lang: Lang, page: string): string => at(pathOf(lang, page));

/* The two languages of a [...lang] route: the root for Polish, en for English. */
export const langPaths = () =>
  LANGS.map((lang) => ({ params: { lang: lang === 'pl' ? undefined : lang }, props: { lang } }));

/* Pages made of typed text blocks: the chapters and two pages about the site. */
export const TEXT_PAGES = [...ARTICLES, 'about', 'accessibility'] as const;
