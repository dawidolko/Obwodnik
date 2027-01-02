/*
 * The public face of the simulation. Everything here is pure: no DOM, no
 * clock, no storage, so the same code runs in the page and in the tests.
 */
export * from './types.ts';
export {
  CATALOG,
  defaultParams,
  GROUPS,
  numberParam,
  param,
  PART_TYPES,
  specOf,
  splitRef,
  terminalOf,
  WIRE_LENGTHS,
  WIRE_SIZES,
} from './catalog.ts';
export type { Group, PartSpec, Side, Terminal, TerminalRole } from './catalog.ts';
export {
  act,
  advance,
  dcLeaks,
  initialState,
  isProtective,
  isWaiting,
  metresOf,
  MODEL,
  network,
  overloads,
  phaseLosses,
  ratingOf,
  simulate,
  soundCircuit,
} from './engine.ts';
export type { Action } from './engine.ts';
export { diagnose } from './diagnose.ts';
