import { unpackLesson } from './pack-format.js';
import { schoolReports, reportCsv } from './reporting.js';

const REVIEW_KEY = 'vidyasetu_content_reviews_v1';
const PILOT_KEY = 'vidyasetu_pilot_checklist_v1';
const checks = ['Facts and answers checked', 'Language and age level checked',
  'Source attribution checked', 'Examples and hints checked'];
const pilot = ['Choose a participating class and obtain local permission',
  'Review the selected lessons with a teacher', 'Run a short baseline practice',
  'Try downloaded lessons on a shared device', 'Repeat practice after at least two days',
  'Discuss results and feedback with the teacher'];

function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function action(label, fn) {
  const b = el('button', label, 'btn btn-sm');
  b.type = 'button';
  b.onclick = fn;
  return b;
}
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = el('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function validReview(row) {
  return row && typeof row.id === 'string' && /^[a-z0-9-]+$/.test(row.id) &&
    Number.isInteger(row.version) && row.version > 0 && ['approved', 'revise'].includes(row.decision) &&
    Array.isArray(row.checks) && row.checks.every(x => checks.includes(x)) &&
    (row.decision !== 'approved' || checks.every(x => row.checks.includes(x))) &&
    typeof row.notes === 'string' && row.notes.length <= 2000 &&
    (row.decision !== 'revise' || row.notes.trim().length > 0) && Number.isFinite(row.at);
}

export function mountEducatorTools(root, profiles) {
  if (!root) return;
  const reviews = read(REVIEW_KEY, []);
  const records = Array.isArray(reviews) ? reviews.filter(validReview) : [];
  const review = el('section', '', 'card-static mb-2');
  review.append(el('h2', 'Content review desk'),
    el('p', 'Review records are saved on this device. Approval here does not publish a pack or verify a teacher identity.', 'muted small'));
  const status = el('p', '', 'small muted');
  status.setAttribute('role', 'status');
  const select = el('select');
  select.setAttribute('aria-label', 'Learning pack to review');
  const detail = el('div');
  const controls = el('div', '', 'flex-row');
  controls.append(select, action('Open pack', async () => {
    detail.replaceChildren();
    const item = catalog.find(p => p.id === select.value);
    if (!item) return;
    try {
      const response = await fetch(item.url);
      if (!response.ok) throw new Error('Download failed');
      const pack = await unpackLesson(await response.arrayBuffer());
      showPack(item, pack);
    } catch (error) { status.textContent = 'Could not open pack: ' + error.message; }
  }));
  let catalog = [];
  function showPack(item, pack) {
    const previous = records.find(r => r.id === item.id && r.version === item.version);
    detail.append(el('h3', pack.lesson.title), el('p', 'Source: ' + pack.manifest.source.title, 'muted small'));
    for (const section of pack.lesson.theory) detail.append(el('h4', section.heading), el('p', section.text));
    for (const card of pack.lesson.cards) detail.append(el('p', card.front + ' — ' + card.back));
    for (const q of pack.lesson.questions) {
      detail.append(el('p', q.prompt + ' · ' + q.options.join(' / ')),
        el('p', 'Answer · ' + q.options[q.answer] + ' · ' + q.explanation, 'muted small'));
    }
    const boxes = checks.map(label => {
      const wrapper = el('label');
      const box = el('input');
      box.type = 'checkbox';
      box.checked = previous?.checks.includes(label) || false;
      wrapper.append(box, document.createTextNode(' ' + label));
      detail.append(wrapper);
      return box;
    });
    const notes = el('textarea');
    notes.rows = 3;
    notes.placeholder = 'Review notes or requested changes';
    notes.setAttribute('aria-label', 'Review notes');
    notes.value = previous?.notes || '';
    detail.append(notes);
    function save(decision) {
      const checked = checks.filter((_, i) => boxes[i].checked);
      if (decision === 'approved' && checked.length !== checks.length) {
        status.textContent = 'Complete every check before recording approval.'; return;
      }
      if (decision === 'revise' && !notes.value.trim()) {
        status.textContent = 'Add a note describing the requested change.'; return;
      }
      const row = { id: item.id, version: item.version, decision, checks: checked,
        notes: notes.value.trim().slice(0, 2000), at: Date.now() };
      const idx = records.findIndex(r => r.id === row.id && r.version === row.version);
      if (idx < 0) records.push(row); else records[idx] = row;
      try { localStorage.setItem(REVIEW_KEY, JSON.stringify(records)); status.textContent = 'Review saved on this device.'; }
      catch { status.textContent = 'Storage unavailable. Export the review before leaving.'; }
    }
    detail.append(action('Record approval', () => save('approved')), action('Request revision', () => save('revise')));
  }
  const importFile = el('input');
  importFile.type = 'file';
  importFile.accept = '.json,application/json';
  importFile.setAttribute('aria-label', 'Import review records');
  importFile.onchange = async () => {
    try {
      const incoming = JSON.parse(await importFile.files[0].text());
      if (!Array.isArray(incoming) || !incoming.every(validReview)) throw new Error('Invalid review file');
      for (const row of incoming) {
        const idx = records.findIndex(r => r.id === row.id && r.version === row.version);
        if (idx < 0) records.push(row); else if (row.at > records[idx].at) records[idx] = row;
      }
      localStorage.setItem(REVIEW_KEY, JSON.stringify(records));
      status.textContent = 'Review records imported.';
    } catch { status.textContent = 'Could not import that review file.'; }
  };
  review.append(controls, status, detail, action('Export review records', () =>
    download('vidyasetu-reviews.json', JSON.stringify(records, null, 2), 'application/json')), importFile);
  root.append(review);
  fetch('/packs/index.json').then(r => r.json()).then(items => {
    catalog = items;
    for (const item of items) {
      const option = el('option', item.title + ' · ' + item.language + ' · v' + item.version);
      option.value = item.id;
      select.append(option);
    }
  }).catch(() => { status.textContent = 'Pack catalog unavailable. Reconnect to review a pack.'; });

  const reports = schoolReports(profiles);
  const panel = el('section', '', 'card-static mb-2');
  panel.append(el('h2', 'School and retention reports'),
    el('p', 'This device only. Delayed pairs compare the first attempt with the first attempt at least 48 hours later.', 'muted small'));
  for (const r of reports) {
    panel.append(el('p', r.school + ' · ' + r.learners + ' local profiles · ' + r.attempts + ' recorded attempts · ' +
      (r.accuracy === null ? 'No scores yet' : r.accuracy + '% correct') + ' · ' + r.delayedPairs +
      ' delayed pairs' + (r.delayedPairs ? ' (' + r.baselinePct + '% → ' + r.delayedPct + '%)' : '')));
  }
  panel.append(action('Export aggregate CSV', () => download('vidyasetu-school-report.csv', reportCsv(reports), 'text/csv')));
  root.append(panel);

  const jobs = el('section', '', 'card-static mb-2');
  jobs.append(el('h2', 'Cloud draft jobs'),
    el('p', 'Jobs are managed in the versioned content registry and run during Vercel builds.', 'muted small'));
  fetch('/cloud-drafts/index.json').then(r => {
    if (!r.ok) throw new Error('Unavailable');
    return r.json();
  }).then(items => {
    for (const item of items) {
      const row = el('p', item.id + ' · ' + item.status + ' · ' + item.topics + ' topics ');
      if (item.status === 'complete') {
        const link = el('a', 'View draft');
        link.href = '/cloud-drafts/' + item.id + '.json';
        row.append(link);
      }
      jobs.append(row);
    }
  }).catch(() => jobs.append(el('p', 'Job status is unavailable offline.')));
  root.append(jobs);

  const pilotPanel = el('section', '', 'card-static mb-2');
  pilotPanel.append(el('h2', 'Pilot checklist'),
    el('p', 'Record preparation on this device. No pilot results are assumed.', 'muted small'));
  const done = read(PILOT_KEY, []);
  pilot.forEach((label, i) => {
    const row = el('label');
    const box = el('input');
    box.type = 'checkbox';
    box.checked = Array.isArray(done) && done.includes(i);
    box.onchange = () => {
      const values = read(PILOT_KEY, []);
      const next = new Set(Array.isArray(values) ? values : []);
      if (box.checked) next.add(i); else next.delete(i);
      localStorage.setItem(PILOT_KEY, JSON.stringify([...next]));
    };
    row.append(box, document.createTextNode(' ' + label));
    pilotPanel.append(row);
  });
  root.append(pilotPanel);
}
