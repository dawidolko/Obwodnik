/*
 * The web app manifest for one language, with paths that follow the base.
 */
import { texts } from './i18n';
import { at, type Lang, link } from './site';

export function manifest(lang: Lang): Response {
  const t = texts(lang);
  const icon = (file: string, sizes: string, purpose = 'any') => ({
    src: at(file),
    sizes,
    type: 'image/png',
    purpose,
  });
  const body = {
    id: link(lang, 'home'),
    name: `${t.site.name}: ${t.site.tagline}`,
    short_name: t.site.name,
    description: t.pages.home.description,
    lang,
    dir: 'ltr',
    start_url: link(lang, 'home'),
    scope: at('/'),
    display: 'standalone',
    background_color: '#e3e7e4',
    theme_color: '#f7f9f7',
    categories: ['education'],
    icons: [
      icon('/icon-192.png', '192x192'),
      icon('/icon-512.png', '512x512'),
      icon('/icon-maskable-512.png', '512x512', 'maskable'),
    ],
    shortcuts: (['bench', 'lessons'] as const).map((id) => ({
      name: t.pages[id].name,
      url: link(lang, id),
    })),
  };
  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
}
