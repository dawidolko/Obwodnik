/*
 * The list the search page looks through, one file for each language.
 */
import type { APIRoute } from 'astro';
import { entriesOf } from '../lib/search-index';
import { type Lang, LANGS } from '../lib/site';

export const getStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));
export const GET: APIRoute = ({ params }) => Response.json(entriesOf(params.lang as Lang));
