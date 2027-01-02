import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMission, dashboardCopy } from '../public/landing-design.js';

test('mission provides unique navigation actions in each language', () => {
  for (const lang of ['en', 'hi', 'kn']) {
    const html = renderMission(lang, { hasNewton: true });
    for (const id of ['cta-student', 'landing-student', 'landing-packs', 'landing-educator']) {
      assert.equal(html.split('id="' + id + '"').length - 1, 1);
    }
    assert.match(html, /data-open-topic="k12-newtons-laws"/);
    assert.equal(dashboardCopy(lang).length, 3);
  }
  assert.match(renderMission('en', { hasNewton: false }), /id="landing-learn"/);
});
