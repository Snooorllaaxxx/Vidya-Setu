import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateLesson, validatePack, unpackLesson } from '../public/pack-format.js';

const question = { prompt: 'What is half?', options: ['1/2', '1/3', '1/4'], answer: 0,
  hint: 'Two equal parts', explanation: 'One of two equal parts is 1/2.' };
const lesson = { title: 'Fractions', language: 'en', theory: [{ heading: 'Parts', text: 'Equal parts.' }],
  cards: [{ front: 'Half?', back: 'One of two equal parts.' }], questions: Array(3).fill(question) };

test('lesson validation rejects invalid answers and repeated options', () => {
  assert.equal(validateLesson(lesson), lesson);
  assert.throws(() => validateLesson({ ...lesson, questions: [{ ...question, answer: 4 }, question, question] }));
  assert.throws(() => validateLesson({ ...lesson, questions: [{ ...question, options: ['A', 'A'] }, question, question] }));
  assert.throws(() => validatePack({ lesson, manifest: {} }));
});

test('published ZIP extracts to a valid offline lesson', async () => {
  const file = await readFile(new URL('../public/packs/grade-5-fractions-en-v1.zip', import.meta.url));
  const bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  const pack = await unpackLesson(bytes);
  assert.equal(pack.manifest.topicId, 'k12-fractions');
  assert.equal(pack.lesson.questions.length, 3);
  assert.ok(file.byteLength < 20000);
});

test('every catalog ZIP matches its metadata and contains three answer explanations', async () => {
  const index = JSON.parse(await readFile(new URL('../public/packs/index.json', import.meta.url), 'utf8'));
  assert.ok(index.length >= 5);
  for (const item of index) {
    const file = await readFile(new URL('../public' + item.url, import.meta.url));
    const bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
    const pack = await unpackLesson(bytes);
    assert.equal(pack.manifest.id, item.id);
    assert.equal(pack.manifest.version, item.version);
    assert.equal(pack.lesson.language, item.language);
    assert.equal(file.byteLength, item.bytes);
    assert.equal(pack.manifest.review.status, 'draft');
    assert.ok(pack.lesson.questions.every(q => q.explanation.length > 0));
  }
});
