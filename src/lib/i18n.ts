/*
 * Interface texts from lang/pl.json and lang/en.json. Both files carry the
 * same keys; a unit test keeps it that way.
 * set: Titles and descriptions for search engines stay as they are written.
 */
import en from '../../lang/en.json' with { type: 'json' };
import pl from '../../lang/pl.json' with { type: 'json' };
import type { Lang } from './site.ts';
import { tieAll } from './tie.ts';

export type Texts = typeof pl;

const set = (file: Texts): Texts => ({ ...tieAll(file), pages: file.pages });
const FILES: Record<Lang, Texts> = { pl: set(pl), en: set(en as Texts) };

export const texts = (lang: Lang): Texts => FILES[lang];

export const fill = (text: string, values: Record<string, string | number> = {}): string =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));
