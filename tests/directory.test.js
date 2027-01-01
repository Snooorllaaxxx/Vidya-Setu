import test from 'node:test';
import assert from 'node:assert/strict';
import { assemblePrograms } from '../api/programs.js';
import { migrateLegacyProfiles } from '../public/learning.js';

test('course directory uses ordered database topic links', () => {
  const result = assemblePrograms(
    [{ id: 'course-test', content: { title: 'Test', topicIds: ['old'] } }],
    [
      { course_id: 'course-test', topic_id: 'k12-b', position: 2 },
      { course_id: 'course-test', topic_id: 'k12-a', position: 1 }
    ],
    [{ id: 'venue-test', content: { name: 'Community Hall' } }]
  );
  assert.deepEqual(result.courses[0].topicIds, ['k12-a', 'k12-b']);
  assert.equal(result.venues[0].id, 'venue-test');
});

test('legacy profiles retain progress and receive local login IDs', () => {
  const legacy = {
    activeProfileId: 'child-2',
    profiles: [{ id: 'child-1', name: 'A', xp: 10 }, { id: 'child-2', name: 'B', xp: 20 }]
  };
  const result = migrateLegacyProfiles(legacy);
  assert.equal(result.activeLoginId, 'VS-LOCAL-2');
  assert.equal(result.profiles[1].xp, 20);
  assert.equal(result.accounts[1].profileId, 'child-2');
  assert.equal(migrateLegacyProfiles(null), null);
});
