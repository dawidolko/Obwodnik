/*
 * The course holds together: every step has both languages, one right answer
 * that explains itself, a source that exists, a circuit that exists, and
 * texts short enough not to become a wall.
 * LONGEST: The most characters a step may have in one language.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { modulePath, MODULES, STAGES, stepKey } from '../../src/lib/content/course/index.ts';
import { SHOTS } from '../../src/lib/content/photos.ts';
import { SOURCES } from '../../src/lib/content/sources.ts';
import { lessonById } from '../../src/lib/lessons.ts';

const LONGEST = 330;
const plain = (text: string) => text.replace(/ ?\[\^\w+\]|\*\*/g, '');

test('modules and steps have addresses of their own and every stage is used', () => {
  const paths = MODULES.map(modulePath);
  assert.equal(new Set(paths).size, paths.length);
  const keys = MODULES.flatMap((module) => module.steps.map((step) => stepKey(module, step)));
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual([...new Set(MODULES.map((module) => module.stage))], STAGES);
});

for (const module of MODULES)
  test(`course/${module.id}: short steps, both languages, answers that explain`, () => {
    assert.ok(module.steps.length >= 5, 'too few steps');
    const text = JSON.stringify(module);
    assert.ok(!text.includes('—'), 'an em dash');
    for (const [, source] of text.matchAll(/\[\^(\w+)\]/g))
      assert.ok(source! in SOURCES, `unknown source ${source}`);
    for (const id of module.tasks) assert.ok(lessonById(id), id);
    assert.ok(module.cover in SHOTS);
    for (const step of module.steps) {
      for (const lang of [0, 1] as const) {
        assert.ok(step.title[lang] && step.text[lang], step.id);
        const size = plain(step.text[lang]).length;
        assert.ok(size <= LONGEST, `${step.id} has ${size} characters`);
        const options = step.ask.options.map((option) => option.text[lang]);
        assert.equal(new Set(options).size, 3, `${step.id} needs three different answers`);
        for (const option of step.ask.options) {
          assert.ok(option.say[lang].length > 12, `${step.id}: an answer without a reason`);
          assert.ok(!option.say[lang].includes('[^'), `${step.id}: a source in an answer`);
        }
      }
      const cites = (text: string) => [...text.matchAll(/\[\^(\w+)\]/g)].map((m) => m[1]);
      assert.deepEqual(cites(step.text[0]), cites(step.text[1]), step.id);
      if ('scene' in step.show) {
        const lesson = lessonById(step.show.scene);
        assert.ok(lesson, step.show.scene);
        for (const id of step.show.on ?? [])
          assert.ok(
            lesson.parts.some((part) => part.id === id),
            `${step.id}: no part ${id}`,
          );
      }
      if ('photo' in step.show) assert.ok(step.show.photo in SHOTS, step.show.photo);
    }
  });
