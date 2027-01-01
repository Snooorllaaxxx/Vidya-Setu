import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { validatePack } from '../public/pack-format.js';

const [manifestPath, lessonPath] = process.argv.slice(2);
if (!manifestPath || !lessonPath) {
  console.error('Usage: node content-pipeline/build.mjs manifest.json lesson.json');
  process.exit(1);
}
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const lesson = JSON.parse(await readFile(lessonPath, 'utf8'));
validatePack({ manifest, lesson });
await mkdir('public/packs', { recursive: true });
const output = resolve('public/packs', manifest.id + '-v' + manifest.version + '.zip');
const result = spawnSync(process.env.PYTHON || 'python', [
  'content-pipeline/zip-pack.py', manifestPath, lessonPath, output
], { stdio: 'inherit' });
if (result.error || result.status !== 0) throw new Error('ZIP build failed; install Python 3 or set PYTHON');
let index = [];
try { index = JSON.parse(await readFile('public/packs/index.json', 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
index = index.filter(item => item.id !== manifest.id);
index.push({ id: manifest.id, version: manifest.version, title: lesson.title, language: lesson.language,
  url: '/packs/' + manifest.id + '-v' + manifest.version + '.zip', bytes: (await stat(output)).size });
await writeFile('public/packs/index.json', JSON.stringify(index, null, 2) + '\n');
console.log(output);
