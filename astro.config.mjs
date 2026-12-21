/*
 * Astro configuration: a fully static build for GitHub Pages under the
 * project path, Svelte for the bench and the calculators, directory-style
 * URLs with a trailing slash. SITE_URL and BASE_PATH move the whole site to
 * another address (a custom domain uses BASE_PATH=/).
 */
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://dawidolko.github.io',
  base: process.env.BASE_PATH ?? '/Obwodnik',
  output: 'static',
  trailingSlash: 'always',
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
