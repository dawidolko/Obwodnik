/*
 * robots.txt. Under a project path crawlers read the one at the domain root,
 * so this file starts to matter once the site has a domain of its own.
 */
import type { APIRoute } from 'astro';
import { at } from '../lib/site';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(at('/sitemap.xml'), site).href}\n`);
