import { readFile, writeFile } from 'node:fs/promises';
import { validReview } from '../public/educator-tools.js';

const input = process.argv[2];
if (!input) throw new Error('Usage: node content-pipeline/record-reviews.mjs exported-reviews.json');
const incoming = JSON.parse(await readFile(input, 'utf8'));
const catalog = JSON.parse(await readFile('public/packs/index.json', 'utf8'));
if (!Array.isArray(incoming) || !incoming.every(row => validReview(row) &&
    catalog.some(pack => pack.id === row.id && pack.version === row.version))) {
  throw new Error('Every review must be valid and match a current pack version');
}
const path = 'content-pipeline/reviews.json';
let records = [];
try { records = JSON.parse(await readFile(path, 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
for (const row of incoming) {
  const index = records.findIndex(r => r.id === row.id && r.version === row.version);
  if (index < 0) records.push(row);
  else if (row.at > records[index].at) records[index] = row;
}
await writeFile(path, JSON.stringify(records, null, 2) + '\n');
console.log('Recorded review decisions for ' + records.length + ' pack versions. Publishing remains a separate editorial decision.');
