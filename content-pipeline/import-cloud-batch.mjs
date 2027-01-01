import { mkdir, writeFile } from 'node:fs/promises';
const [url, id] = process.argv.slice(2);
if (!url || !/^[a-z0-9-]+$/.test(id || '')) {
  throw new Error('Usage: node content-pipeline/import-cloud-batch.mjs URL batch-id');
}
const response = await fetch(url);
if (!response.ok) throw new Error('Batch download failed: HTTP ' + response.status);
const batch = await response.json();
if (batch.id !== id || batch.status !== 'complete' || !Array.isArray(batch.topics)) {
  throw new Error('Expected a complete matching batch');
}
for (const topic of batch.topics) {
  if (topic.id === 'k12-health-hygiene') {
    delete topic.explanation;
    topic.reviewNote = 'Health explanations require qualified review before sharing.';
  }
}
batch.reviewStatus = 'pending';
await mkdir('public/cloud-drafts', { recursive: true });
await writeFile('public/cloud-drafts/' + id + '.json', JSON.stringify(batch, null, 2) + '\n');
console.log('Saved cloud batch for review.');
