/*
 * How many stars a solved task earns: one for solving, one for doing it without hints, and one for a tidy
 * job, which is time and number of wires on the board and no wrong answer
 * elsewhere.
 */
import type { Lesson } from './lessons.ts';

export interface Effort {
  hints: number;
  seconds: number;
  wires?: number;
  mistakes?: number;
}
export function starsFor(
  task: { minutes: number; lesson?: Pick<Lesson, 'solution'> },
  effort: Effort,
): 1 | 2 | 3 {
  const tidy =
    effort.wires === undefined
      ? (effort.mistakes ?? 0) === 0
      : effort.seconds <= task.minutes * 60 &&
        effort.wires <= (task.lesson?.solution.length ?? Infinity);
  return (1 + (effort.hints === 0 ? 1 : 0) + (tidy ? 1 : 0)) as 1 | 2 | 3;
}
