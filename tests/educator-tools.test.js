import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { recordAttempt, schoolReports, reportCsv } from '../public/reporting.js';
import { validReview } from '../public/educator-tools.js';
import { lessons } from '../content-pipeline/multilingual-content.js';
import { validateLesson, unpackLesson } from '../public/pack-format.js';

test('reports pair the first attempt with the first delayed attempt per learner and topic', () => {
  const a = { school: 'School A' }, b = { school: 'School A' };
  recordAttempt(a, 'k12-fractions', 1, 0);
  recordAttempt(a, 'k12-fractions', 2, 100);
  recordAttempt(a, 'k12-fractions', 3, 172800000);
  recordAttempt(a, 'k12-fractions', 0, 200000000);
  recordAttempt(b, 'k12-ratios', 2, 0);
  recordAttempt(b, 'k12-ratios', 4, 100);
  const [report] = schoolReports([a, b]);
  assert.equal(report.learners, 2);
  assert.equal(report.attempts, 5);
  assert.equal(report.delayedPairs, 1);
  assert.equal(report.baselinePct, 33);
  assert.equal(report.delayedPct, 100);
  assert.match(reportCsv([report]), /School A/);
});

test('approval requires every review check and revision notes are bounded', () => {
  const checks = ['Facts and answers checked', 'Language and age level checked',
    'Source attribution checked', 'Examples and hints checked'];
  const row = { id: 'grade-4-plant-parts-en', version: 1, decision: 'approved', checks, notes: '', at: 1 };
  assert.equal(validReview(row), true);
  assert.equal(validReview({ ...row, checks: checks.slice(1) }), false);
  assert.equal(validReview({ ...row, notes: 'x'.repeat(2001) }), false);
});

test('expanded lessons provide valid trilingual material and matching ZIP versions', async () => {
  const expanded = lessons.filter(t => t.grade);
  assert.equal(expanded.length, 3);
  for (const topic of expanded) {
    for (const language of ['en', 'hi', 'kn']) {
      const path = 'public/packs/grade-' + topic.grade + '-' + topic.slug + '-' + language + '-v1.zip';
      const bytes = await readFile(path);
      const pack = await unpackLesson(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      assert.equal(pack.manifest.topicId, topic.id);
      assert.equal(pack.lesson.language, language);
      assert.equal(pack.lesson.questions.length, 6);
      assert.equal(validateLesson(pack.lesson), pack.lesson);
    }
  }
});

test('ratio and percentage answer keys match their prompts', () => {
  for (const q of lessons.find(t => t.id === 'k12-ratios').questions) {
    const [, a, b] = q.prompt.en.match(/(\d+):(\d+)/);
    const [x, y] = q.options[q.answer].split(':').map(Number);
    assert.equal(Number(a) * y, Number(b) * x);
  }
  for (const q of lessons.find(t => t.id === 'k12-percentages').questions) {
    const [, p, n] = q.prompt.en.match(/(\d+)% of (\d+)/);
    assert.equal(Number(q.options[q.answer]), Number(p) * Number(n) / 100);
  }
});
