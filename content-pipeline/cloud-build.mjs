import { access, mkdir, readFile, writeFile, mkdtemp, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { validateLesson } from '../public/pack-format.js';

const job = JSON.parse(await readFile('content-pipeline/cloud-job.json', 'utf8'));
if (!job.enabled) {
  console.log('Cloud content generation is idle.');
  process.exit(0);
}
if (!/^[a-z0-9-]+$/.test(job.id) || !/^content-pipeline\/sources\/[a-z0-9-]+\.txt$/.test(job.source)) {
  throw new Error('Invalid cloud content job');
}
const artifact = 'public/cloud-drafts/' + job.id + '.json';
try {
  await access(artifact);
  console.log('Cloud draft already exists. Use a new job ID to generate another.');
  process.exit(0);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const token = process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
if (!token) throw new Error('Cloud generation requires a Vercel Gateway token in the build environment.');

// Keep the default workflow within the gateway's currently free model catalog.
const response = await fetch('https://ai-gateway.vercel.sh/v1/models');
if (!response.ok) throw new Error('Unable to read gateway model catalog');
const model = (await response.json()).data.find(item => item.id === job.model);
if (!model || model.type !== 'language' || model.pricing?.input !== '0' || model.pricing?.output !== '0') {
  throw new Error('Selected model is unavailable or is not listed as free.');
}
const temp = await mkdtemp(join(tmpdir(), 'vidyasetu-draft-'));
try {
  const output = join(temp, 'lesson.json');
  const result = spawnSync(process.execPath, ['content-pipeline/generate.mjs', job.source, output], {
    stdio: 'inherit',
    env: { ...process.env, LLM_BASE_URL: 'https://ai-gateway.vercel.sh/v1',
      LLM_API_KEY: token, LLM_MODEL: job.model, LLM_JSON_SCHEMA: '1', LLM_REASONING_EFFORT: 'none' }
  });
  if (result.error || result.status !== 0) throw new Error('Cloud draft generation failed');
  const lesson = validateLesson(JSON.parse(await readFile(output, 'utf8')));
  await mkdir('public/cloud-drafts', { recursive: true });
  await writeFile(artifact, JSON.stringify({
    status: 'draft', model: job.model, source: job.source, lesson
  }, null, 2) + '\n');
  console.log('Cloud draft generated for review. It was not added to the student pack catalog.');
} finally {
  for (const file of ['lesson.json', 'lesson.json.raw.txt']) {
    try { await unlink(join(temp, file)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  await rmdir(temp);
}
