/*
 * robots.txt. Crawlers read it at the domain root, so it counts only while the
 * site has a domain of its own.
 */
import type { APIRoute } from 'astro';
import { at } from '../lib/site';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(at('/sitemap.xml'), site).href}\n`);
