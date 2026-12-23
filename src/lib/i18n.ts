/*
 * Interface texts from lang/pl.json and lang/en.json. Both files carry the
 * same keys; a unit test keeps it that way.
 */
import en from '../../lang/en.json';
import pl from '../../lang/pl.json';
import type { Lang } from './site.ts';
import { tieAll } from './tie.ts';

export type Texts = typeof pl;

/* Titles and descriptions for search engines stay as they are written. */
const set = (file: Texts): Texts => ({ ...tieAll(file), pages: file.pages });
const FILES: Record<Lang, Texts> = { pl: set(pl), en: set(en as Texts) };

export const texts = (lang: Lang): Texts => FILES[lang];

/* Puts values into the {places} of a text. */
export const fill = (text: string, values: Record<string, string | number> = {}): string =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));
