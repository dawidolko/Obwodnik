/*
 * The question bank: every question of the course and of the tasks to choose,
 * by subject. A question from a task keeps the situation it was asked in.
 */
import type { Both, Choice } from '../drills/types.ts';
import { DRILLS, taskPath } from '../tasks.ts';
import { modulePath, MODULES, stepKey } from './course/index.ts';

export const SUBJECTS = ['basics', 'points', 'board', 'control', 'safety', 'measure'] as const;
export type Subject = (typeof SUBJECTS)[number];

export interface Question {
  id: string;
  subject: Subject;
  path: string;
  scene?: Both;
  ask: Choice;
}

const OF_MODULE: Record<string, Subject> = {
  current: 'basics',
  supply: 'basics',
  wires: 'basics',
  light: 'points',
  outlets: 'points',
  'home-rooms': 'points',
  'protective-devices': 'board',
  'board-build': 'board',
  control: 'control',
  'safe-work': 'safety',
  testing: 'measure',
  'fault-finding': 'measure',
};
const OF_PATH: Record<string, Subject> = {
  start: 'basics',
  light: 'points',
  sockets: 'points',
  home: 'points',
  board1: 'board',
  board3: 'board',
  safety: 'board',
  control: 'control',
  exam: 'measure',
};

export const QUESTIONS: Question[] = [
  ...MODULES.flatMap((module) =>
    module.steps.map((step) => ({
      id: stepKey(module, step),
      subject: OF_MODULE[module.id]!,
      path: `${modulePath(module)}#${step.id}`,
      ask: step.ask,
    })),
  ),
  ...DRILLS.filter(({ kind }) => kind === 'choose').flatMap((drill) =>
    (drill.choices ?? []).map((ask, i) => ({
      id: `${drill.id}#${i + 1}`,
      subject: OF_PATH[drill.path]!,
      path: taskPath({ slug: drill.id }),
      scene: drill.scene,
      ask,
    })),
  ),
];
