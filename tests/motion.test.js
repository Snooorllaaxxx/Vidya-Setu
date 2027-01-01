import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { motionLesson, secondHints } from '../content-pipeline/motion-lesson.js';
import { motionDiagram } from '../public/motion-diagrams.js';
import { unpackLesson } from '../public/pack-format.js';

test('motion diagrams cover all three laws', () => {
  for (const law of [1, 2, 3]) {
    const svg = motionDiagram(law);
    assert.match(svg, /<svg/);
    assert.match(svg, /role="img"/);
  }
});
test('motion numerical questions use net force divided by mass', () => {
  for (const q of motionLesson.questions) {
    const match = q.prompt.en.match(/A (\d+) kg object has a net force of (\d+) N/);
    if (match) assert.equal(parseFloat(q.options[q.answer]), Number(match[2]) / Number(match[1]));
  }
  assert.equal(secondHints.length, motionLesson.questions.length);
});
test('all motion language packs unpack with nine valid questions', async () => {
  for (const language of ['en', 'hi', 'kn']) {
    const bytes = await readFile('public/packs/grade-9-newtons-laws-' + language + '-v1.zip');
    const pack = await unpackLesson(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    assert.equal(pack.manifest.topicId, motionLesson.id);
    assert.equal(pack.manifest.review.status, 'draft');
    assert.equal(pack.lesson.language, language);
    assert.equal(pack.lesson.questions.length, 9);
  }
});
