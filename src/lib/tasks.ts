/*
 * All tasks in one list, wired ones and the others, in the order of the
 * paths, with what a list, a page or the sitemap needs to know about each.
 */
import { BUILD_DRILLS } from './drills/build.ts';
import { FIND_DRILLS } from './drills/find.ts';
import { KNOW_DRILLS } from './drills/know.ts';
import { type Drill, type DrillKind, type PathId, PATHS } from './drills/types.ts';
import { lessonWords } from './lesson-texts.ts';
import { type Lesson, LESSONS } from './lessons.ts';
import type { Lang } from './site.ts';

export interface Task {
  id: string;
  slug: string;
  path: PathId;
  kind: DrillKind | 'wire';
  level: 1 | 2 | 3;
  minutes: number;
  title: Record<Lang, string>;
  goal: Record<Lang, string>;
  lesson?: Lesson;
  drill?: Drill;
}

export const DRILLS: Drill[] = [...BUILD_DRILLS, ...FIND_DRILLS, ...KNOW_DRILLS];

const wired: Task[] = LESSONS.map((lesson) => {
  const { id, slug, group, level, minutes } = lesson;
  const [pl, en] = [lessonWords('pl', id), lessonWords('en', id)];
  return {
    id,
    slug,
    path: group,
    kind: 'wire',
    level,
    minutes,
    title: { pl: pl.title, en: en.title },
    goal: { pl: pl.goal, en: en.goal },
    lesson,
  };
});
const drilled: Task[] = DRILLS.map((drill) => ({
  id: drill.id,
  slug: drill.id,
  path: drill.path,
  kind: drill.kind,
  level: drill.level,
  minutes: drill.minutes,
  title: { pl: drill.title[0], en: drill.title[1] },
  goal: { pl: drill.goal[0], en: drill.goal[1] },
  drill,
}));

export const TASKS: Task[] = PATHS.flatMap((path) =>
  [...wired, ...drilled].filter((task) => task.path === path).sort((a, b) => a.level - b.level),
);

export const taskPath = (task: Pick<Task, 'slug'>) => `lessons/${task.slug}`;
