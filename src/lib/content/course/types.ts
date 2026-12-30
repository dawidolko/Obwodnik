/*
 * The course: modules made of short steps. A step is one picture, two or
 * three sentences and one question, so nobody has to read a wall of text.
 * Every text is a pair, Polish first and English second.
 * Show: What stands beside the words: a photograph, a drawing, a working circuit or a 3D part.
 * facts: Up to three numbers worth remembering, each with what it is.
 * watch: The mistake people make at this step.
 */
import type { Both, Choice, Option } from '../../drills/types.ts';
import type { PartType } from '../../sim/types.ts';
import type { ArticleId, PageId } from '../../site.ts';
import type { SHOTS } from '../photos.ts';
import type { FigureId } from '../types.ts';

export type Show =
  | { photo: keyof typeof SHOTS }
  | { figure: FigureId }
  | { scene: string; on?: string[] }
  | { part: PartType };

export interface Step {
  id: string;
  title: Both;
  text: Both;
  show: Show;
  facts?: [value: Both, what: Both][];
  watch?: Both;
  ask: Choice;
}

export type Stage = 'ground' | 'home' | 'board' | 'more' | 'work';
export const STAGES: Stage[] = ['ground', 'home', 'board', 'more', 'work'];

export interface Module {
  id: string;
  stage: Stage;
  title: Both;
  lead: Both;
  cover: keyof typeof SHOTS;
  steps: Step[];
  tasks: string[];
  tools: PageId[];
  read: ArticleId[];
}

export type Answer = [pl: string, en: string, sayPl: string, sayEn: string];
const option = ([pl, en, sayPl, sayEn]: Answer): Option => ({
  text: [pl, en],
  say: [sayPl, sayEn],
});
export const q = (ask: Both, right: Answer, ...wrong: Answer[]): Choice => ({
  ask,
  options: [option(right), ...wrong.map(option)],
});
export const both = (text: string): Both => [text, text];
