import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../api/catalog.js';
import attempts from '../api/attempts.js';
import summary from '../api/summary.js';
import { validAttempt } from '../lib/supabase.js';

function response() {
  return {
    status: 0,
    writeHead(status) { this.status = status; },
    end(body) { this.body = JSON.parse(body); }
  };
}

test('attempt validation accepts only complete practice summaries', () => {
  const value = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', topic_id: 'k12-fractions', correct: 2, total: 3 };
  assert.equal(validAttempt(value), true);
  assert.equal(validAttempt({ ...value, correct: 4 }), false);
  assert.equal(validAttempt({ ...value, total: 0 }), false);
  assert.equal(validAttempt(null), false);
});

test('API handlers return catalog, summaries and sync results', async () => {
  const original = globalThis.fetch;
  const oldUrl = process.env.SUPABASE_URL;
  const oldKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  process.env.SUPABASE_URL = 'https://example.invalid';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test';
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    if (url.includes('vidya_set_catalog?')) return Response.json([
      { id: 'k12-fractions', position: 0, subject_id: 1, content: { title: { en: 'Fractions' }, hasGenerator: true } }
    ]);
    if (url.includes('vidya_set_subjects?')) return Response.json([{ id: 1, subject_key: 'math', title: { en: 'Math' } }]);
    if (url.includes('vidya_set_concept_cards?')) return Response.json([
      { topic_id: 'k12-fractions', key_rule: { en: 'Rule' }, summary: { en: 'Summary' }, svg: '<svg/>', board_activity: 'Activity' }
    ]);
    if (url.includes('vidya_set_glossary_terms?')) return Response.json([
      { topic_id: 'k12-fractions', position: 1, content: { term: 'Numerator' } }
    ]);
    if (url.includes('vidya_set_questions?')) return Response.json([]);
    if (options.method === 'POST') return new Response(null, { status: 201 });
    return Response.json([{ topic_id: 'k12-fractions', correct: 2, total: 3 }]);
  };
  try {
    let res = response();
    await catalog({ method: 'GET' }, res);
    assert.equal(res.status, 200);
    assert.equal(res.body.topics[0].id, 'k12-fractions');
    assert.equal(res.body.topics[0].subjectKey, 'math');
    assert.equal(res.body.topics[0].glossary[0].term, 'Numerator');
    res = response();
    await attempts({ method: 'POST', body: { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', topic_id: 'k12-fractions', correct: 2, total: 3 } }, res);
    assert.equal(res.body.synced, true);
    assert.equal(calls.at(-1).options.method, 'POST');
    res = response();
    await summary({ method: 'GET' }, res);
    assert.deepEqual(res.body.totals['k12-fractions'], { right: 2, wrong: 1 });
    res = response();
    await attempts({ method: 'POST', body: {} }, res);
    assert.equal(res.status, 400);
  } finally {
    globalThis.fetch = original;
    if (oldUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = oldUrl;
    if (oldKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY; else process.env.SUPABASE_PUBLISHABLE_KEY = oldKey;
  }
});
