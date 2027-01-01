import { mkdtemp, writeFile, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { motionLesson as lesson } from './motion-lesson.js';
import { motionDiagram } from '../public/motion-diagrams.js';

const literal = v => "'" + String(v).replaceAll("'", "''") + "'";
const json = v => literal(JSON.stringify(v)) + '::jsonb';
const L = (en, hi, kn) => ({ en, hi, kn });
const summary = Object.fromEntries(['en', 'hi', 'kn'].map(lang =>
  [lang, lesson.sections.map(s => s.text[lang]).join(' ')]));
const content = { id: lesson.id, subjectKey: 'science', title: lesson.title, grade: 'Grade 9',
  minutes: 8, sizeKb: 5, defaultDownloaded: false, hasGenerator: false, reviewStatus: 'draft', source: lesson.source };
const sql = ['-- Original Class 9 lesson. Preserve existing curriculum.'];
sql.push('insert into public.vidya_set_catalog (id, position, content, subject_id) values (' +
  literal(lesson.id) + ', 23, ' + json(content) +
  ", (select id from public.vidya_set_subjects where subject_key = 'science')) on conflict (id) do nothing;");
sql.push('insert into public.vidya_set_concept_cards (topic_id, key_rule, summary, svg, board_activity) values (' +
  [literal(lesson.id), json(L('Fnet = m × a · Force pairs act on different objects',
    'Fnet = m × a · बल युग्म अलग-अलग वस्तुओं पर लगते हैं', 'Fnet = m × a · ಬಲ ಜೋಡಿಗಳು ಬೇರೆ ವಸ್ತುಗಳ ಮೇಲೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ')),
    json(summary), literal(motionDiagram(2)), literal('Compare a light and heavy trolley under the same net force. Ask learners to predict acceleration.')].join(', ') +
  ') on conflict (topic_id) do nothing;');
for (const [i, s] of lesson.sections.entries()) {
  sql.push('insert into public.vidya_set_glossary_terms (topic_id, position, content) values (' +
    [literal(lesson.id), i + 1, json({ term: s.heading.en, hi: s.heading.hi, kn: s.heading.kn, def: s.text.en })].join(', ') +
    ') on conflict (topic_id, position) do nothing;');
}
const levels = { easy: [0, 1, 8], medium: [2, 3, 5], hard: [4, 6, 7] };
for (const [level, indexes] of Object.entries(levels)) for (const [i, index] of indexes.entries()) {
  const q = lesson.questions[index];
  const content = { q: q.prompt, options: q.options, answer: q.answer, hint1: q.hint,
    hint2: q.hint, explain: q.explanation };
  sql.push('insert into public.vidya_set_questions (topic_id, difficulty, position, content) values (' +
    [literal(lesson.id), literal(level), i + 1, json(content)].join(', ') +
    ') on conflict (topic_id, difficulty, position) do nothing;');
}
if (process.argv[2]) {
  await writeFile(process.argv[2], sql.join('\n') + '\n');
} else {
  const dir = await mkdtemp(join(tmpdir(), 'vidyasetu-motion-'));
  const manifestPath = join(dir, 'manifest.json'), lessonPath = join(dir, 'lesson.json');
  try {
    for (const language of ['en', 'hi', 'kn']) {
      const local = value => typeof value === 'string' ? value : value[language];
      const pack = { title: local(lesson.title), language,
        theory: lesson.sections.map(s => ({ heading: local(s.heading), text: local(s.text) })),
        cards: lesson.sections.map(s => ({ front: local(s.heading), back: local(s.text) })),
        questions: lesson.questions.map(q => ({ prompt: local(q.prompt), options: q.options.map(local),
          answer: q.answer, hint: local(q.hint), explanation: local(q.explanation) })) };
      const manifest = { id: 'grade-9-newtons-laws-' + language, version: 1, topicId: lesson.id,
        source: lesson.source, review: { status: 'draft' } };
      await writeFile(manifestPath, JSON.stringify(manifest));
      await writeFile(lessonPath, JSON.stringify(pack));
      const result = spawnSync(process.execPath, ['content-pipeline/build.mjs', manifestPath, lessonPath], { stdio: 'inherit' });
      if (result.error || result.status !== 0) throw new Error('Pack build failed');
    }
  } finally {
    for (const file of [manifestPath, lessonPath]) {
      try { await unlink(file); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    await rmdir(dir);
  }
}
