import { readFile, writeFile } from 'node:fs/promises';
import { validateLesson } from '../public/pack-format.js';
import { lessonSchema } from './lesson-schema.js';

const [sourcePath, outputPath] = process.argv.slice(2);
if (!sourcePath || !outputPath || !process.env.LLM_BASE_URL || !process.env.LLM_MODEL) {
  console.error('Usage: set LLM_BASE_URL and LLM_MODEL, then node content-pipeline/generate.mjs source.txt draft.json');
  process.exit(1);
}
const source = await readFile(sourcePath, 'utf8');
const system = 'Create a short Grade 5 lesson using only the supplied source. Return one JSON object, no markdown. ' +
  'Required fields: title (string), language ("en"), theory (array of {heading,text}), cards (array of {front,back}), ' +
  'questions (exactly 3 objects {prompt,options: array of 3 strings,answer: zero-based integer,hint,explanation}). ' +
  'Use simple language. Each question must have one correct answer. Include worked solutions in explanation.';
const headers = { 'Content-Type': 'application/json' };
if (process.env.LLM_API_KEY) headers.Authorization = 'Bearer ' + process.env.LLM_API_KEY;
const response = await fetch(process.env.LLM_BASE_URL.replace(/\/$/, '') + '/chat/completions', {
  method: 'POST', headers,
  body: JSON.stringify({ model: process.env.LLM_MODEL, temperature: 0.2, max_tokens: 2200,
    ...(process.env.LLM_REASONING_EFFORT ? { reasoning_effort: process.env.LLM_REASONING_EFFORT } : {}),
    ...(process.env.LLM_JSON_SCHEMA === '1' ? { response_format: {
      type: 'json_schema', json_schema: { name: 'lesson', schema: lessonSchema }
    } } : {}),
    messages: [{ role: 'system', content: system }, { role: 'user', content: source }] })
});
if (!response.ok) throw new Error('Model request failed: HTTP ' + response.status);
const result = await response.json();
const raw = result.choices?.[0]?.message?.content;
if (typeof raw !== 'string') throw new Error('Model returned no text');
await writeFile(outputPath + '.raw.txt', raw);
const lesson = JSON.parse(raw.replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, ''));
validateLesson(lesson);
await writeFile(outputPath, JSON.stringify(lesson, null, 2) + '\n');
console.log('Draft written. Review accuracy and language before publishing.');
