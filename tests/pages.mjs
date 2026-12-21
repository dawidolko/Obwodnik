/*
 * Shared by the browser tests: the address of the served build, the list of
 * pages from the sitemap, a browser that is Playwright's own unless CHROME
 * names another one, and a page that records every error it sees.
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

export const ORIGIN = process.env.TEST_ORIGIN ?? 'http://localhost:4321';
export const BASE_PATH = (process.env.BASE_PATH ?? '/Obwodnik').replace(/\/$/, '');
export const HOME = `${ORIGIN}${BASE_PATH}`;

export const pagePaths = () =>
  [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
    new URL(match[1]).pathname.slice(BASE_PATH.length),
  );

export const launch = () => chromium.launch({ executablePath: process.env.CHROME || undefined });

export async function open(browser, path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (error) => page.errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') page.errors.push(message.text());
  });
  await page.goto(`${HOME}${path}`, { waitUntil: 'networkidle' });
  return page;
}

export function reporter() {
  let failures = 0;
  return {
    check(ok, name, detail = '') {
      if (!ok) failures += 1;
      console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : `: ${detail}`}`);
    },
    finish() {
      if (failures > 0) console.log(`${failures} failure(s)`);
      process.exitCode = failures > 0 ? 1 : 0;
    },
  };
}
