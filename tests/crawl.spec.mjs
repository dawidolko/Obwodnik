/*
 * Crawl of the built site in dist/, without a server: every internal link and
 * anchor leads to something, the sitemap and the pages agree, the languages
 * point at each other, titles and descriptions are unique and short enough for
 * a result page, every page is linked from the body of another one, each page has one h1, structured data parses, no page carries an
 * inline style or a comment, and no visible text contains an em dash.
 *
 *   npm run build && npm run test:crawl
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = (process.env.BASE_PATH ?? '/').replace(/\/$/, '');
const ORIGIN = process.env.SITE_URL ?? 'https://obwodnik.dawidolko.pl';
let failures = 0;
const fail = (message) => {
  failures += 1;
  console.log(`FAIL  ${message}`);
};

const fileOf = (pathname) => {
  const path = decodeURIComponent(pathname).slice(BASE.length);
  return join('dist', path.endsWith('/') ? `${path}index.html` : path);
};
const decode = (text) =>
  text
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const meta = (html, key) =>
  decode(html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1] ?? '');

const urls = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => new URL(match[1]).pathname,
);
const pages = new Map();
for (const path of urls) {
  if (existsSync(fileOf(path))) pages.set(path, readFileSync(fileOf(path), 'utf8'));
  else fail(`${path} is in the sitemap but was not built`);
}
const built = readdirSync('dist', { recursive: true }).filter((file) => file.endsWith('.html'));
const extra = built.filter(
  (file) => !pages.has(`${BASE}/${file.replace(/index\.html$/, '')}`) && file !== '404.html',
);
/* A page that only leads on to a new address stays out of the sitemap, but has to lead somewhere. */
const leadsOn = (file) => {
  const to = readFileSync(join('dist', file), 'utf8').match(
    /http-equiv="refresh" content="0;url=([^"]+)"/,
  );
  if (to && !pages.has(to[1])) fail(`${file} leads to ${to[1]}, which is missing`);
  return Boolean(to);
};
for (const file of extra.filter((name) => !name.startsWith('google') && !leadsOn(name)))
  fail(`${file} is missing from the sitemap`);

const anchors = new Map();
const idsOf = (path) => {
  if (!anchors.has(path)) {
    const html = pages.get(path) ?? '';
    anchors.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
  }
  return anchors.get(path);
};

let links = 0;
/* Pages that the body of another page leads to, menus and the footer aside. */
const reached = new Set();
const seen = { title: new Map(), description: new Map() };
for (const [path, html] of [...pages, ['/404', readFileSync('dist/404.html', 'utf8')]]) {
  const body = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  for (const match of body.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const url = new URL(decode(match[1]), `${ORIGIN}${path}`);
    if (url.origin === ORIGIN && url.pathname !== path) reached.add(url.pathname);
  }
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(decode(match[1]), `${ORIGIN}${path === '/404' ? `${BASE}/` : path}`);
    if (url.origin !== ORIGIN || url.protocol === 'data:') continue;
    links += 1;
    if (!url.pathname.startsWith(`${BASE}/`)) fail(`${path} links outside the base: ${match[1]}`);
    else if (!existsSync(fileOf(url.pathname))) fail(`${path} links to missing ${match[1]}`);
    else if (/^#[cz]=/.test(url.hash)) continue;
    else if (url.hash && pages.has(url.pathname) && !idsOf(url.pathname).has(url.hash.slice(1)))
      fail(`${path} links to a missing anchor ${match[1]}`);
  }
  if (/<[^>]+\sstyle="/.test(html)) fail(`${path} has an inline style the policy would block`);
  const comments = (html.match(/<!--(?!\[|\]|astro:end)[\s\S]*?-->/g) ?? []).filter(
    (text) => text !== '<!---->',
  );
  if (comments.length > 0) fail(`${path} ships a comment: ${comments[0].slice(0, 60)}`);
  const visible = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  if (visible.includes('—')) fail(`${path} shows an em dash`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${path} does not have exactly one h1`);
  if (path === '/404') continue;

  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = meta(html, 'description');
  if (title.length < 25 || title.length > 60) fail(`${path} title has ${title.length} characters`);
  if (description.length < 100 || description.length > 155)
    fail(`${path} description has ${description.length} characters`);
  for (const [key, value] of Object.entries({ title, description })) {
    if (seen[key].has(value)) fail(`${path} shares its ${key} with ${seen[key].get(value)}`);
    seen[key].set(value, path);
  }
  if (!html.includes(`<link rel="canonical" href="${ORIGIN}${path}"`))
    fail(`${path} canonical is not its own address`);
  const card = meta(html, 'og:image');
  if (!card.startsWith(`${ORIGIN}${BASE}/`)) fail(`${path} has no og:image`);
  else if (!existsSync(fileOf(new URL(card).pathname))) fail(`${path} has no file for ${card}`);
  const pair = path.startsWith(`${BASE}/en/`)
    ? path.replace(`${BASE}/en/`, `${BASE}/`)
    : path.replace(`${BASE}/`, `${BASE}/en/`);
  for (const other of [path, pair])
    if (!html.includes(`href="${ORIGIN}${other}"`)) fail(`${path} has no hreflang to ${other}`);
  if (!pages.has(pair)) fail(`${path} has no translation`);
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(match[1]);
      const trail = data['@graph'].find((item) => item['@type'] === 'BreadcrumbList');
      if (trail && trail.itemListElement.at(-1).item !== `${ORIGIN}${path}`)
        fail(`${path} breadcrumbs end elsewhere`);
    } catch (error) {
      fail(`${path} structured data: ${error.message}`);
    }
  }
}

/* Support and accessibility belong to the footer of every page. */
for (const path of pages.keys())
  if (!reached.has(path) && !/\/(support|accessibility)\/$/.test(path))
    fail(`${path} is linked from no page, only from the menus or not at all`);

if (failures > 0) {
  console.log(`${failures} crawl failure(s)`);
  process.exit(1);
}
console.log(`PASS  crawl: ${pages.size} pages, ${links} links`);
