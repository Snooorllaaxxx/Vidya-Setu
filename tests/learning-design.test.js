import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { objectives, focusObjectives, recommendTopics } from '../public/learning-design.js';
import { mixedQuestions } from '../public/pack-library.js';
import { extractReference, fetchReference } from '../content-pipeline/cloud-corpus.mjs';

test('focus selection covers the target and includes prerequisites first', () => {
  for (const [id, all] of Object.entries(objectives)) {
    const selected = focusObjectives(id);
    const total = all.reduce((sum, item) => sum + item.weight, 0);
    assert.ok(selected.reduce((sum, item) => sum + item.weight, 0) >= total * 0.8);
    for (const item of selected) {
      for (const required of item.requires) {
        assert.ok(selected.findIndex(x => x.id === required) < selected.findIndex(x => x.id === item.id));
      }
    }
  }
  assert.deepEqual(focusObjectives('unknown'), []);
});

test('recommendations favour due reviews, then weak practice, then new topics', () => {
  const profile = { topicStats: {
    'k12-fractions': { right: 3, wrong: 0 },
    'k12-water-cycle': { right: 0, wrong: 2 },
    'k12-shop-math': { right: 3, wrong: 0 }
  }, reviewDueAt: { 'k12-fractions': 10, 'k12-shop-math': 1000 } };
  const ranked = recommendTopics(profile, ['k12-shop-math', 'k12-english-daily', 'k12-water-cycle', 'k12-fractions'], 20);
  assert.deepEqual(ranked.map(x => x.id), ['k12-fractions', 'k12-water-cycle', 'k12-english-daily', 'k12-shop-math']);
});

test('mixed practice alternates topics and keeps three questions per topic', () => {
  const packs = ['a', 'b'].map(id => ({ pack: { manifest: { id, topicId: id },
    lesson: { questions: Array.from({ length: 4 }, (_, i) => ({ prompt: String(i) })) } } }));
  assert.deepEqual(mixedQuestions(packs).map(q => q.topicId), ['a', 'b', 'a', 'b', 'a', 'b']);
});

test('reference extraction removes page furniture and handles failed downloads', async () => {
  const html = '<main><nav>Menu</nav><h2>Learning Objectives</h2><p>Equal parts.</p><script>unused</script></main>';
  assert.match(extractReference(html), /Equal parts/);
  assert.doesNotMatch(extractReference(html), /Menu|unused/);
  await assert.rejects(fetchReference({ url: 'https://example.invalid' }, async () => ({ ok: false, status: 404 })));
});

test('saved cloud batch is complete and remains pending review', async () => {
  const batch = JSON.parse(await readFile(new URL('../public/cloud-drafts/catalog-batch-v1.json', import.meta.url), 'utf8'));
  assert.equal(batch.status, 'complete');
  assert.equal(batch.reviewStatus, 'pending');
  assert.equal(batch.topics.length, 7);
  assert.ok(batch.topics.every(topic => topic.status === 'draft' && topic.focus.length > 0));
  assert.equal(batch.topics.find(topic => topic.id === 'k12-health-hygiene').explanation, undefined);
  assert.equal(batch.topics.filter(topic => topic.reference?.status === 'downloaded').length, 3);
});
