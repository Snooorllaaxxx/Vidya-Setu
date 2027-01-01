import { writeFile } from 'node:fs/promises';
import { lessons } from './multilingual-content.js';

const target = process.argv[2];
if (!target) throw new Error('Pass the path of the new migration file');
const literal = value => "'" + String(value).replaceAll("'", "''") + "'";
const json = value => literal(JSON.stringify(value)) + '::jsonb';
const diagrams = {
  'k12-plant-parts': '<g stroke="#286348" stroke-width="4" fill="none"><path d="M210 92 V35 M210 92 L182 118 M210 92 L237 118 M210 100 L210 125"/><path d="M210 70 Q160 25 150 55 Q170 80 210 70 M210 55 Q255 15 269 43 Q248 63 210 55" fill="#75a96b"/></g><circle cx="210" cy="27" r="12" fill="#e5a94c"/><path d="M85 92 H335" stroke="#956e48" stroke-width="3"/>',
  'k12-ratios': '<g fill="#b65342"><circle cx="90" cy="65" r="19"/><circle cx="140" cy="65" r="19"/></g><g fill="#3978aa"><circle cx="255" cy="65" r="19"/><circle cx="305" cy="65" r="19"/><circle cx="355" cy="65" r="19"/></g><text x="115" y="112" text-anchor="middle">2</text><text x="305" y="112" text-anchor="middle">3</text>',
  'k12-percentages': Array.from({length: 100}, (_, i) => '<rect x="' + (145 + i % 10 * 12) + '" y="' + (5 + Math.floor(i / 10) * 12) + '" width="11" height="11" fill="' + (i < 25 ? '#286348' : '#d9e4d8') + '"/>').join('')
};
const sql = ['-- Original draft curriculum. Existing rows are preserved.'];
for (const [index, lesson] of lessons.filter(l => l.grade).entries()) {
  const { id, subjectKey, grade, title, sections, questions } = lesson;
  const svg = '<svg viewBox="0 0 420 135" width="420" height="135" role="img" aria-label="Curriculum illustration" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="135" fill="#faf9f5"/>' + diagrams[id] + '</svg>';
  const content = { id, subjectKey, title, grade: 'Grade ' + grade, minutes: 4, sizeKb: 5,
    defaultDownloaded: false, hasGenerator: false };
  sql.push('insert into public.vidya_set_catalog (id, position, content, subject_id) values (' +
    literal(id) + ', ' + (20 + index) + ', ' + json(content) +
    ', (select id from public.vidya_set_subjects where subject_key = ' + literal(subjectKey) + ')) on conflict (id) do nothing;');
  sql.push('insert into public.vidya_set_concept_cards (topic_id, key_rule, summary, svg, board_activity) values (' +
    [literal(id), json(sections[0].text), json({
      en: sections.map(s => s.text.en).join(' '), hi: sections.map(s => s.text.hi).join(' '), kn: sections.map(s => s.text.kn).join(' ')
    }), literal(svg), literal('Draw the illustration and ask learners to explain each part in their own words.')].join(', ') +
    ') on conflict (topic_id) do nothing;');
  for (const [i, s] of sections.entries()) {
    sql.push('insert into public.vidya_set_glossary_terms (topic_id, position, content) values (' +
      [literal(id), i + 1, json({ term: s.heading.en, hi: s.heading.hi, kn: s.heading.kn, def: s.text.en })].join(', ') +
      ') on conflict (topic_id, position) do nothing;');
  }
  for (const [i, question] of questions.entries()) {
    const difficulty = ['easy', 'medium', 'hard'][Math.floor(i / 2)];
    const options = question.options.map(o => typeof o === 'string' ? o : o.en);
    const content = { q: question.prompt.en, options, answer: question.answer,
      hint1: question.hint.en, hint2: question.hint.en,
      explain: typeof question.explanation === 'string' ? question.explanation : question.explanation.en };
    sql.push('insert into public.vidya_set_questions (topic_id, difficulty, position, content) values (' +
      [literal(id), literal(difficulty), i % 2 + 1, json(content)].join(', ') +
      ') on conflict (topic_id, difficulty, position) do nothing;');
  }
}
await writeFile(target, sql.join('\n') + '\n');
