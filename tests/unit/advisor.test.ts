/*
 * The fault advisor: every question leads somewhere, every cause can be
 * reached, both languages are there. That a link names a real page is checked by the
 * build, which stops at an unknown one.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Ask, CAUSES, causesOf, SYMPTOMS, wayOf } from '../../src/lib/content/advisor.ts';

test('every way ends at a cause and every cause can be reached', () => {
  const reached = new Set(SYMPTOMS.flatMap(({ start }) => causesOf(start)));
  assert.deepEqual([...reached].sort(), Object.keys(CAUSES).sort());
});

test('a way takes at most three questions, each with two to five answers', () => {
  const walk = (ask: Ask, depth: number) => {
    assert.ok(depth <= 3, ask.ask[0]);
    assert.ok(ask.answers.length >= 2 && ask.answers.length <= 5, ask.ask[0]);
    for (const { to } of ask.answers) if (typeof to !== 'string') walk(to, depth + 1);
  };
  for (const { start } of SYMPTOMS) walk(start, 1);
});

test('causes are written in both languages and link to further reading', () => {
  for (const [id, cause] of Object.entries(CAUSES)) {
    for (const pair of [cause.name, cause.why, cause.you, cause.pro]) {
      assert.ok(pair[0] && pair[1] && pair[0] !== pair[1], id);
      assert.ok(!pair.some((text) => text.includes('—')), id);
    }
    assert.ok(cause.links.length > 0, id);
    for (const link of cause.links) assert.doesNotThrow(() => wayOf(link));
  }
});

test('an urgent cause tells to switch the supply off or not to touch it', () => {
  for (const [id, { urgency, you }] of Object.entries(CAUSES))
    if (urgency === 'now') assert.match(you[0], /[Ww]yłącz|rozłącznik|wyłączony/, id);
});
