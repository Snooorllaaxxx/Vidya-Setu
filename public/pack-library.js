import { unpackLesson } from './pack-format.js';
import { recommendTopics } from './learning-design.js';

const sessions = new Map();

function newSession(packId, count) {
  const order = Array.from({ length: count }, (_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { packId, order, step: 0, score: 0 };
}

export function mixedQuestions(packs) {
  const groups = packs.map(({ pack }) => {
    const { order } = newSession(pack.manifest.id, pack.lesson.questions.length);
    return order.slice(0, 3).map(index => ({
      topicId: pack.manifest.topicId, question: pack.lesson.questions[index]
    }));
  });
  return Array.from({ length: 3 }, (_, i) => groups.map(group => group[i])).flat().filter(Boolean);
}

function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('vidya-setu-learning-packs', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('packs', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function store(operation, value) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('packs', operation === 'getAll' ? 'readonly' : 'readwrite');
      const request = tx.objectStore('packs')[operation](value);
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, disabled = false) {
  const node = element('button', label, 'btn btn-sm');
  node.type = 'button';
  node.disabled = disabled;
  node.addEventListener('click', action);
  return node;
}

export function mountPackLibrary(container, { profileId, profile = {}, online, onComplete }) {
  let activeId = sessions.get(profileId)?.packId;
  let message = '';
  const catalog = fetch('/packs/index.json').then(response => response.ok ? response.json() : []).catch(() => []);
  async function download(item, event) {
    event.currentTarget.disabled = true;
    try {
      const response = await fetch(item.url);
      if (!response.ok) throw new Error('Download failed');
      const pack = await unpackLesson(await response.arrayBuffer());
      if (pack.manifest.id !== item.id || pack.manifest.version !== item.version) throw new Error('Unexpected pack');
      await store('put', { id: item.id, pack });
      sessions.delete(profileId);
      message = 'Downloaded and ready for offline study.';
    } catch (error) { message = 'Download failed: ' + error.message; }
    void draw();
  }
  const draw = async () => {
    if (!container.isConnected) return;
    container.replaceChildren(element('h2', 'Downloadable learning library'),
      element('p', 'Download a compact ZIP once, then study its extracted lessons offline.', 'muted small'));
    if (message) {
      const notice = element('p', message, 'banner-box');
      notice.setAttribute('role', 'status');
      container.append(notice);
    }
    let saved;
    try { saved = await store('getAll'); }
    catch { container.append(element('p', 'Device storage is unavailable. Check browser storage settings.')); return; }
    if (!container.isConnected) return;
    const selected = saved.find(item => item.id === activeId);
    const mixed = sessions.get(profileId);
    if (activeId === '__mixed' && mixed?.questions) {
      const panel = element('article', '', 'card');
      panel.append(button('Back to library', () => { activeId = null; sessions.delete(profileId); void draw(); }),
        element('h3', 'Mixed review'));
      if (mixed.done) {
        panel.append(element('p', 'Review complete. Your topic scores have been saved.'));
      } else {
        const { topicId, question } = mixed.questions[mixed.step];
        panel.append(element('h4', 'Question ' + (mixed.step + 1) + ' of ' + mixed.questions.length),
          element('p', question.prompt), button('Show hint', () => { mixed.hint = true; void draw(); }));
        if (mixed.hint) panel.append(element('p', question.hint));
        question.options.forEach((option, index) => panel.append(button(option, () => {
          if (mixed.answer !== undefined) return;
          mixed.answer = index;
          if (index === question.answer) mixed.scores[topicId] = (mixed.scores[topicId] || 0) + 1;
          void draw();
        }, mixed.answer !== undefined)));
        if (mixed.answer !== undefined) {
          panel.append(element('p', (mixed.answer === question.answer ? 'Correct. ' : 'Not quite. ') + question.explanation),
            button('Continue', () => {
              mixed.step++;
              mixed.answer = undefined;
              mixed.hint = false;
              if (mixed.step === mixed.questions.length) {
                mixed.done = true;
                for (const id of new Set(mixed.questions.map(q => q.topicId))) onComplete(id, mixed.scores[id] || 0, 'mixed');
              }
              void draw();
            }));
        }
      }
      container.append(panel);
      return;
    }
    if (selected) {
      const { manifest, lesson } = selected.pack;
      const session = sessions.get(profileId);
      const panel = element('article', '', 'card');
      panel.append(button('Back to library', () => { activeId = null; sessions.delete(profileId); void draw(); }));
      panel.append(element('h3', lesson.title), element('p', 'Source: ' + manifest.source.title, 'muted small'));
      if (manifest.review.status === 'draft') panel.append(element('p', 'Prototype draft · teacher review pending', 'muted small'));
      for (const section of lesson.theory) {
        panel.append(element('h4', section.heading), element('p', section.text));
      }
      const cards = element('details');
      cards.append(element('summary', 'Revision cards'));
      for (const card of lesson.cards) {
        const item = element('details');
        item.append(element('summary', card.front), element('p', card.back));
        cards.append(item);
      }
      panel.append(cards);
      if (session?.done) {
        panel.append(element('p', 'Quiz complete · ' + session.score + '/3 correct'),
          button('Try again', () => { sessions.set(profileId, newSession(activeId, lesson.questions.length)); void draw(); }));
      } else if (session) {
        const question = lesson.questions[session.order[session.step]];
        panel.append(element('h4', 'Practice ' + (session.step + 1) + ' of 3'), element('p', question.prompt));
        panel.append(button('Show hint', () => { session.hint = true; void draw(); }));
        if (session.hint) panel.append(element('p', question.hint));
        question.options.forEach((option, index) => {
          panel.append(button(option, () => {
            if (session.answer !== undefined) return;
            session.answer = index;
            if (index === question.answer) session.score++;
            void draw();
          }, session.answer !== undefined));
        });
        if (session.answer !== undefined) {
          panel.append(element('p', (session.answer === question.answer ? 'Correct. ' : 'Not quite. ') + question.explanation));
          panel.append(button('Continue', () => {
            session.step++;
            session.answer = undefined;
            session.hint = false;
            if (session.step === 3) {
              session.done = true;
              onComplete(manifest.topicId, session.score);
            }
            void draw();
          }));
        }
      } else {
        panel.append(button('Start 3-question practice', () => {
          sessions.set(profileId, newSession(activeId, lesson.questions.length));
          void draw();
        }));
      }
      container.append(panel);
      return;
    }
    const available = await catalog;
    if (!container.isConnected) return;
    const items = [...available, ...saved.filter(p => !available.some(item => item.id === p.id)).map(p => ({
      id: p.id, title: p.pack.lesson.title, version: p.pack.manifest.version
    }))];
    const unique = [...new Map(saved.map(item => [item.pack.manifest.topicId, item])).values()];
    const ranked = recommendTopics(profile, unique.map(item => item.pack.manifest.topicId));
    const reviewPacks = ranked.slice(0, 3).map(entry => unique.find(item => item.pack.manifest.topicId === entry.id));
    if (reviewPacks.length >= 2) {
      const review = element('article', '', 'card');
      review.append(element('h3', 'Mixed review'),
        element('p', 'Practise three questions from each of up to three downloaded topics.', 'muted small'),
        button('Start mixed review', () => {
          activeId = '__mixed';
          sessions.set(profileId, { packId: '__mixed', questions: mixedQuestions(reviewPacks), step: 0, scores: {} });
          void draw();
        }));
      container.append(review);
    }
    if (!items.length) container.append(element('p', 'No downloaded packs are available on this device.'));
    for (const item of items) {
      const installed = saved.find(p => p.id === item.id);
      const card = element('article', '', 'card');
      card.append(element('h3', item.title));
      if (item.bytes) card.append(element('p', item.language.toUpperCase() + ' · ' + Math.ceil(item.bytes / 1024) + ' KB ZIP', 'muted small'));
      if (installed) {
        card.append(button('Study offline', () => { activeId = item.id; void draw(); }),
          button('Remove download', async () => {
            try { await store('delete', item.id); message = 'Pack removed.'; }
            catch { message = 'Could not remove pack.'; }
            sessions.delete(profileId);
            void draw();
          }));
        if (item.url && item.version > installed.pack.manifest.version) {
          card.append(button('Update ZIP', event => download(item, event), !online));
        }
      } else {
        card.append(button('Download ZIP', event => download(item, event), !online || !item.url));
      }
      container.append(card);
    }
  };
  void draw();
}
