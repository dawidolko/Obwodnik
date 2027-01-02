/*
 * The shape of the description of a part and the two languages of it. Every
 * text says one concrete thing: where the part is met, which wire goes where,
 * how to check it, the usual mistake and how to recognise the real device.
 * `sources` are keys of SOURCES, `PART_CHAPTER` is the chapter to read next.
 */
import type { PartType } from '../sim/types.ts';
import type { ArticleId, Lang } from '../site.ts';
import { tieAll } from '../tie.ts';
import { PARTS_EN } from './parts.en.ts';
import { PARTS_PL } from './parts.pl.ts';
import type { SourceId } from './sources.ts';
import type { FigureId } from './types.ts';

export interface PartGuide {
  uses: string;
  wiring: string;
  check: string;
  mistake: string;
  look: string;
  more?: { title: string; text: string }[];
  figures?: { id: FigureId; caption: string }[];
  sources?: SourceId[];
}

export const PART_GUIDES: Record<Lang, Record<PartType, PartGuide>> = tieAll({
  pl: PARTS_PL,
  en: PARTS_EN,
});

export const PART_CHAPTER: Partial<Record<PartType, ArticleId>> = {
  supply1: 'energy-meter',
  supply3: 'energy-meter',
  meter: 'energy-meter',
  isolator: 'consumer-unit',
  mcb: 'protection',
  mcb3: 'protection',
  motorSwitch: 'protection',
  fuse: 'protection',
  rcd2: 'protection',
  rcd4: 'protection',
  spd: 'surge-protection',
  phaseLamps: 'phase-lamps',
  busN: 'consumer-unit',
  busPE: 'protection',
  rail: 'consumer-unit',
  joint: 'conductors',
  switch1: 'accessories',
  switch2: 'accessories',
  switchTwoWay: 'accessories',
  switchInter: 'accessories',
  push: 'rooms',
  dimmer: 'accessories',
  motion: 'rooms',
  socket: 'accessories',
  lamp: 'rooms',
  battery: 'basics',
  resistor: 'basics',
  led: 'basics',
};
