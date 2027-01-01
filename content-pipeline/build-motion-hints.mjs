import { writeFile } from 'node:fs/promises';
import { secondHints } from './motion-lesson.js';
const target = process.argv[2];
if (!target) throw new Error('Pass the new migration path');
const literal = v => "'" + String(v).replaceAll("'", "''") + "'";
const levels = { easy: [0, 1, 8], medium: [2, 3, 5], hard: [4, 6, 7] };
const sql = ['-- Add a second, more specific hint to each motion question.'];
for (const [level, indexes] of Object.entries(levels)) for (const [i, index] of indexes.entries()) {
  const hint = literal(JSON.stringify(secondHints[index])) + '::jsonb';
  sql.push("update public.vidya_set_questions set content = jsonb_set(content, '{hint2}', " + hint +
    ") where topic_id = 'k12-newtons-laws' and difficulty = " + literal(level) + ' and position = ' + (i + 1) + ';');
}
await writeFile(target, sql.join('\n') + '\n');
