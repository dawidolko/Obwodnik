/*
 * Everything the 3D stage says about one part, put together at build time so
 * the island receives only the words of its own language.
 */
import { terminalWords } from './content/terminals.ts';
import { texts } from './i18n.ts';
import { CATALOG, type PartType } from './sim/index.ts';
import { type Lang, posterUrl } from './site.ts';

export interface Ending {
  id: string;
  mark: string;
  name: string;
  connects: string;
}
export interface Device {
  type: PartType;
  name: string;
  poster: string;
  endings: Ending[];
}

export const deviceOf = (lang: Lang, type: PartType): Device => ({
  type,
  name: texts(lang).parts[type].name,
  poster: posterUrl(type),
  endings: CATALOG[type].terminals.map(({ id, mark }) => {
    const [name, connects] = terminalWords(lang, type, id);
    return { id, mark, name, connects };
  }),
});
