/*
 * The words of the tasks, joined with their data for one language.
 */
import en from '../../lang/lessons.en.json' with { type: 'json' };
import pl from '../../lang/lessons.pl.json' with { type: 'json' };
import { type Lesson, LESSONS } from './lessons.ts';
import type { Lang } from './site.ts';
import { tieAll } from './tie.ts';

const FILES = { pl: tieAll(pl), en: tieAll(en) };
type LessonKey = keyof typeof pl.lessons;
type CheckKey = keyof typeof pl.checks;

export type LessonWords = (typeof pl.lessons)[LessonKey];

export const lessonWords = (lang: Lang, id: string): LessonWords =>
  FILES[lang].lessons[id as LessonKey];

export const checkWords = (lang: Lang, lesson: Lesson): string[] =>
  lesson.checks.map((check) => FILES[lang].checks[check.id as CheckKey]);

export const lessonPath = (id: string): string => {
  const lesson = LESSONS.find((item) => item.id === id);
  if (!lesson) throw new Error(`No such lesson: ${id}`);
  return `lessons/${lesson.slug}`;
};
