export function validateLesson(lesson) {
  const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 4000;
  const list = (value, min, max) => Array.isArray(value) && value.length >= min && value.length <= max;
  if (!lesson || !text(lesson.title) || !['en', 'hi', 'kn'].includes(lesson.language) ||
      !list(lesson.theory, 1, 12) || !lesson.theory.every(x => x && text(x.heading) && text(x.text)) ||
      !list(lesson.cards, 1, 20) || !lesson.cards.every(x => x && text(x.front) && text(x.back)) ||
      !list(lesson.questions, 3, 30) || !lesson.questions.every(q => q && text(q.prompt) &&
        list(q.options, 2, 5) && q.options.every(text) && new Set(q.options).size === q.options.length &&
        Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length && text(q.hint) && text(q.explanation))) {
    throw new Error('Invalid lesson structure');
  }
  return lesson;
}

export function validatePack(pack) {
  const m = pack?.manifest;
  if (!m || !/^[a-z0-9-]+$/.test(m.id) || !Number.isInteger(m.version) || m.version < 1 ||
      !/^k12-[a-z-]+$/.test(m.topicId) || !m.source?.title || !m.source?.license ||
      !['draft', 'reviewed'].includes(m.review?.status) ||
      (m.review.status === 'reviewed' && !m.review.reviewer)) throw new Error('Invalid pack manifest');
  validateLesson(pack.lesson);
  return pack;
}

// Packs contain two ordinary ZIP entries written by the project build tool.
export async function unpackLesson(bytes) {
  const view = new DataView(bytes);
  const decoder = new TextDecoder();
  const entries = {};
  let offset = 0;
  while (offset + 30 <= view.byteLength && view.getUint32(offset, true) === 0x04034b50) {
    const flags = view.getUint16(offset + 6, true);
    const method = view.getUint16(offset + 8, true);
    const size = view.getUint32(offset + 18, true);
    const nameSize = view.getUint16(offset + 26, true);
    const extraSize = view.getUint16(offset + 28, true);
    const start = offset + 30 + nameSize + extraSize;
    if ((flags & 8) || start + size > view.byteLength) throw new Error('Unsupported ZIP');
    const name = decoder.decode(new Uint8Array(bytes, offset + 30, nameSize));
    if (!['manifest.json', 'lesson.json'].includes(name) || entries[name]) throw new Error('Unexpected pack entry');
    let data = new Uint8Array(bytes, start, size);
    if (method === 8) {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      data = new Uint8Array(await new Response(stream).arrayBuffer());
    } else if (method !== 0) throw new Error('Unsupported ZIP compression');
    entries[name] = JSON.parse(decoder.decode(data));
    offset = start + size;
  }
  return validatePack({ manifest: entries['manifest.json'], lesson: entries['lesson.json'] });
}
