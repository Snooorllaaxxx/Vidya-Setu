import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { nextReview, isReviewDue, weekKey, refreshWeek, accuracy } from '../public/learning.js';

test('reviews use real due dates and advance after successful practice', () => {
  const now = Date.UTC(2027, 0, 1);
  assert.deepEqual(nextReview(1, 2, now), { days: 3, dueAt: now + 3 * 86400000 });
  assert.equal(nextReview(3, 3, now).days, 7);
  assert.equal(nextReview(7, 1, now).days, 1);
  const profile = { reviewDueAt: { topic: now + 1000 } };
  assert.equal(isReviewDue(profile, 'topic', now), false);
  assert.equal(isReviewDue(profile, 'topic', now + 1000), true);
  assert.equal(isReviewDue(profile, 'new', now), true);
});

test('weekly goals reset at the UTC Monday boundary', () => {
  const profile = { weeklyDone: 4 };
  refreshWeek(profile, Date.UTC(2027, 0, 3, 23));
  assert.equal(profile.weekKey, '2026-12-28');
  refreshWeek(profile, Date.UTC(2027, 0, 4));
  assert.equal(profile.weeklyDone, 0);
  assert.equal(weekKey(Date.UTC(2027, 0, 4)), '2027-01-04');
  assert.equal(accuracy(2, 1), 67);
  assert.equal(accuracy(), 0);
});

test('generated math questions have four distinct options and a valid answer', () => {
  const source = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  const generators = runInNewContext(
    source.slice(source.indexOf('function randInt'), source.indexOf('const TOPICS')) +
    '\n;({ genFractionQuestion, genShopMathQuestion })'
  );
  for (const generate of Object.values(generators)) {
    for (const level of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 300; i++) {
        const q = generate(level);
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options).size, 4);
        assert.ok(q.answer >= 0 && q.answer < 4);
        assert.ok(q.hint1 && q.hint2 && q.explain);
      }
    }
  }
});
