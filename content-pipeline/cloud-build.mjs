import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { objectives, focusObjectives } from '../public/learning-design.js';
import { fetchReference } from './cloud-corpus.mjs';

const registry = JSON.parse(await readFile('content-pipeline/cloud-jobs.json', 'utf8'));
const statuses = [];
for (const file of registry) {
  const job = JSON.parse(await readFile(file, 'utf8'));
  await runJob(job);
  let result;
  try { result = JSON.parse(await readFile('public/cloud-drafts/' + job.id + '.json', 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  statuses.push({ id: job.id, status: result?.status || (job.enabled ? 'queued' : 'paused'),
    topics: result?.topics?.length || 0, reviewStatus: result?.reviewStatus || 'pending' });
}
await mkdir('public/cloud-drafts', { recursive: true });
await writeFile('public/cloud-drafts/index.json', JSON.stringify(statuses, null, 2) + '\n');

async function runJob(job) {
if (!job.enabled) {
  console.log('Cloud content generation is idle.');
  return;
}
if (!/^[a-z0-9-]+$/.test(job.id)) throw new Error('Invalid batch ID');
const directory = 'public/cloud-drafts';
const output = directory + '/' + job.id + '.json';
try {
  await access(output);
  const previous = JSON.parse(await readFile(output, 'utf8'));
  if (previous.status === 'complete') {
    console.log('Completed cloud batch already saved. Use a new ID for a new batch.');
    return;
  }
} catch (error) { if (error.code !== 'ENOENT') throw error; }

if (job.artifactUrl) {
  try {
    const response = await fetch(job.artifactUrl, { signal: AbortSignal.timeout(10000) });
    if (response.ok) {
      const previous = await response.json();
      if (previous.id === job.id && previous.status === 'complete' && previous.model === job.model) {
        await mkdir(directory, { recursive: true });
        await writeFile(output, JSON.stringify(previous, null, 2) + '\n');
        console.log('Reused the published cloud artifact.');
        return;
      }
    }
  } catch { console.log('Published artifact unavailable; checking build environment.'); }
}
if (process.env.VERCEL !== '1') {
  console.log('New generation is queued for Vercel. No model will run on this device.');
  return;
}

await mkdir(directory, { recursive: true });
const batch = { id: job.id, status: 'failed', model: job.model, topics: [], excluded: [] };
try {
  const response = await fetch(job.catalogUrl);
  if (!response.ok) throw new Error('Catalog download failed: HTTP ' + response.status);
  const catalog = await response.json();
  if (!Array.isArray(catalog.topics)) throw new Error('Invalid catalog');
  const topics = catalog.topics.filter(topic => objectives[topic.id] &&
    (!job.topicIds || job.topicIds.includes(topic.id)));
  batch.excluded = catalog.topics.filter(topic => !topics.includes(topic)).map(topic => topic.id);
  if (!topics.length) throw new Error('No eligible topics');

  // The model and its cache live only on the build machine, outside the website output.
  const { pipeline, env } = await import('@huggingface/transformers');
  env.cacheDir = join(tmpdir(), 'vidyasetu-model-cache');
  env.allowLocalModels = false;
  const generate = await pipeline('text-generation', job.model, {
    dtype: 'q4', device: 'cpu', revision: job.revision
  });
  try {
    for (const topic of topics) {
      const source = {
        title: topic.title, summary: topic.summary, rule: topic.keyRule,
        glossary: topic.glossary, activity: topic.boardActivity, questions: topic.questions || {}
      };
      const focus = focusObjectives(topic.id);
      const extra = job.sources?.[topic.id];
      if (extra) source.originalLesson = await readFile(extra, 'utf8');
      const reference = job.references?.[topic.id];
      let referenceStatus;
      if (reference) {
        try {
          source.referenceExcerpt = await fetchReference(reference);
          referenceStatus = { ...reference, status: 'downloaded' };
        } catch (error) {
          referenceStatus = { ...reference, status: 'unavailable', error: String(error.message).slice(0, 120) };
        }
      }
      const prompt = [
        { role: 'system', content: 'Write one short, clear English explanation for a learner in ' + (topic.grade || 'Grade 5') + '. Use only the supplied curriculum. Focus on the listed objectives. Do not invent facts or advice.' },
        { role: 'user', content: JSON.stringify({ objectives: focus.map(item => item.label), curriculum: source }) }
      ];
      const result = await generate(prompt, { max_new_tokens: 80, do_sample: false });
      const generated = result[0]?.generated_text;
      const explanation = Array.isArray(generated) ? generated.at(-1)?.content : generated;
      if (typeof explanation !== 'string' || !explanation.trim()) throw new Error('Empty model output for ' + topic.id);
      // Keep reference attribution in the artifact without redistributing the source excerpt.
      delete source.referenceExcerpt;
      const draft = topic.id === 'k12-health-hygiene'
        ? { reviewNote: 'Health explanations require qualified review before sharing.' }
        : { explanation: explanation.trim() };
      batch.topics.push({ id: topic.id, status: 'draft', focus, source, reference: referenceStatus, ...draft });
      console.log('Generated draft for ' + topic.id);
    }
  } finally { await generate.dispose(); }
  batch.status = 'complete';
} catch (error) {
  batch.error = String(error.message || error).slice(0, 300);
  console.error('Cloud batch could not finish: ' + batch.error);
}
await writeFile(output, JSON.stringify(batch, null, 2) + '\n');
console.log('Cloud batch status: ' + batch.status + '. Existing student packs remain unchanged.');
}
