/*
 * The course in order, with the address of each module and the mark under
 * which the browser remembers an answered step.
 */
import type { Lang } from '../../site.ts';
import { BOARD } from './board.ts';
import { GROUND } from './ground.ts';
import { HOME } from './home.ts';
import { MORE } from './more.ts';
import { TRADE } from './trade.ts';
import type { Module, Step } from './types.ts';
import { WORK } from './work.ts';

export { STAGES, type Module, type Show, type Step } from './types.ts';

export const MODULES: Module[] = [...GROUND, ...HOME, ...BOARD, ...MORE, ...WORK, ...TRADE];
export const STEP_COUNT = MODULES.reduce((sum, module) => sum + module.steps.length, 0);

export const modulePath = (module: Pick<Module, 'id'>): string => `course/${module.id}`;
export const stepKey = (module: Pick<Module, 'id'>, step: Pick<Step, 'id'>): string =>
  `${module.id}/${step.id}`;
export const side = (lang: Lang): 0 | 1 => (lang === 'pl' ? 0 : 1);
