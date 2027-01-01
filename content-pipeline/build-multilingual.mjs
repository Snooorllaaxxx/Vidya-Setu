import { mkdtemp, writeFile, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { lessons } from './multilingual-content.js';

const dir = await mkdtemp(join(tmpdir(), 'vidyasetu-lessons-'));
const manifestPath = join(dir, 'manifest.json');
const lessonPath = join(dir, 'lesson.json');
try {
  for (const topic of lessons) for (const language of ['en', 'hi', 'kn']) {
    const id = 'grade-' + (topic.grade || 5) + '-' + topic.slug + '-' + language;
    const version = language === 'en' && !topic.grade ? 2 : 1;
    const localized = value => typeof value === 'string' ? value : value[language];
    const theory = topic.sections.map(s => ({ heading: localized(s.heading), text: localized(s.text) }));
    const lesson = { title: localized(topic.title), language, theory,
      cards: theory.map(s => ({ front: s.heading, back: s.text })),
      questions: topic.questions.map(q => ({ prompt: localized(q.prompt), options: q.options.map(localized),
        answer: q.answer, hint: localized(q.hint), explanation: localized(q.explanation) })) };
    const manifest = { id, version, topicId: topic.id,
      source: { title: 'Vidya Setu original multilingual lesson', license: 'Original project content' },
      review: { status: 'draft' } };
    await writeFile(manifestPath, JSON.stringify(manifest));
    await writeFile(lessonPath, JSON.stringify(lesson));
    const result = spawnSync(process.execPath, ['content-pipeline/build.mjs', manifestPath, lessonPath], { stdio: 'inherit' });
    if (result.error || result.status !== 0) throw new Error('Could not build ' + id);
  }
} finally {
  for (const file of [manifestPath, lessonPath]) {
    try { await unlink(file); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  await rmdir(dir);
}
