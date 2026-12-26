/*
 * Astro configuration: a fully static build for GitHub Pages at the root of
 * obwodnik.dawidolko.pl, Svelte for the bench and the calculators,
 * directory-style URLs with a trailing slash. SITE_URL and BASE_PATH move the
 * whole site to another address.
 * redirects: The two connectors became one part; links to their old pages still lead there.
 */
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://obwodnik.dawidolko.pl',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  trailingSlash: 'always',
  redirects: Object.fromEntries(
    ['', '/en'].flatMap((lang) =>
      ['joint3', 'joint5'].map((old) => [
        `${lang}/symbols/${old}`,
        `${(process.env.BASE_PATH ?? '').replace(/\/$/, '')}${lang}/symbols/joint/`,
      ]),
    ),
  ),
  build: { format: 'directory', inlineStylesheets: 'never' },
  security: {
    csp: {
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: ["'self'"] },
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        "connect-src 'self'",
        "worker-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
  integrations: [svelte()],
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
