/*
 * Long texts are lists of typed blocks, the same ids in both languages. The
 * inline marks are few: **bold**, [words](page) for a link inside the site or
 * an https address, and [^id] for a source from sources.ts.
 */
import type { PartType } from '../sim/types.ts';

export type FigureId =
  | 'waves'
  | 'cable'
  | 'earthing'
  | 'curves'
  | 'bathroom'
  | 'protection'
  | 'plan'
  | 'socketFront'
  | 'socketTnc'
  | 'meterChain'
  | 'spdPlaces'
  | 'spdLeads'
  | 'mounting'
  | 'trench'
  | 'phaseLamps';

export type Block =
  | { p: string }
  | { h: string; id: string }
  | { list: string[] }
  | { steps: string[] }
  | { table: { caption: string; head: string[]; rows: string[][] } }
  | { note: 'safety' | 'limit'; text: string }
  | { figure: FigureId; caption: string }
  | { scene: string; caption: string }
  | { formula: string; where: string }
  | { symbols: PartType[] }
  | { lesson: string }
  /* A finished task circuit twice, as a picture and as a diagram. */
  | { views: string; caption: string }
  /* The button that opens that circuit on the bench, ready to use. */
  | { open: string }
  | { calc: 'section' | 'drop' }
  | { faq: { q: string; a: string }[] };

export interface Article {
  lead: string;
  blocks: Block[];
}
