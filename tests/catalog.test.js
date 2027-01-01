import test from 'node:test';
import assert from 'node:assert/strict';
import { assembleCatalog } from '../lib/catalog.js';

test('relational records supply ordered curriculum and override legacy content', () => {
  const data = {
    topics: [{ id: 'k12-test', position: 1, subject_id: 4, content: { title: { en: 'Test' }, questions: { old: [] } } }],
    subjects: [{ id: 4, subject_key: 'math', title: { en: 'Mathematics' } }],
    cards: [{ topic_id: 'k12-test', key_rule: { en: 'Rule' }, summary: { en: 'New' }, svg: '<svg/>', board_activity: 'Board' }],
    glossary: [
      { topic_id: 'k12-test', position: 2, content: { term: 'Second' } },
      { topic_id: 'k12-test', position: 1, content: { term: 'First' } }
    ],
    questions: [
      { topic_id: 'k12-test', difficulty: 'easy', position: 1, content: { q: 'Question' } }
    ]
  };
  const [topic] = assembleCatalog(data);
  assert.equal(topic.summary.en, 'New');
  assert.deepEqual(topic.glossary.map(g => g.term), ['First', 'Second']);
  assert.deepEqual(topic.questions, { easy: [{ q: 'Question' }] });
  assert.throws(() => assembleCatalog({ ...data, cards: [] }), /Incomplete curriculum/);
});
