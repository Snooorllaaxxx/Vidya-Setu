import test from 'node:test';
import assert from 'node:assert/strict';
import {
  courseProgress,
  rankCourse,
  topPerformers,
  NOMINATION_FLOW,
  HUB_FLOW,
  transition,
  selectAudience,
  buildTeacherRequestMessage,
  buildStudentInviteMessage,
  buildNominationLetter,
  snapshotSession,
  describeSession,
  restorableSession
} from '../public/programs.js';

const sampleCourse = {
  id: 'course-agri-science',
  title: { en: 'Water, Soil & Community Health Science' },
  topicIds: ['k12-water-cycle', 'k12-smart-farming', 'k12-health-hygiene']
};

test('courseProgress marks tracked properly only when every lesson is completed and quizzed', () => {
  const incomplete = {
    completedCards: ['k12-water-cycle', 'k12-smart-farming'],
    topicStats: {
      'k12-water-cycle': { right: 3, wrong: 0 },
      'k12-smart-farming': { right: 3, wrong: 0 },
      'k12-health-hygiene': { right: 3, wrong: 0 }
    }
  };
  assert.equal(courseProgress(incomplete, sampleCourse).tracked, false);

  const trackedProfile = {
    completedCards: ['k12-water-cycle', 'k12-smart-farming', 'k12-health-hygiene'],
    topicStats: {
      'k12-water-cycle': { right: 6, wrong: 0 },
      'k12-smart-farming': { right: 5, wrong: 1 },
      'k12-health-hygiene': { right: 6, wrong: 0 }
    }
  };
  const prog = courseProgress(trackedProfile, sampleCourse);
  assert.equal(prog.tracked, true);
  assert.ok(prog.score >= 90);
  assert.equal(prog.grade, 'A+');
});

test('rankCourse and topPerformers return top 3 eligible rural learners in descending score order', () => {
  const makeLearner = (id, name, rightEach, allCards = true) => ({
    account: { id, loginId: id, name },
    profile: {
      completedCards: allCards ? [...sampleCourse.topicIds] : ['k12-water-cycle'],
      topicStats: {
        'k12-water-cycle': { right: rightEach, wrong: 6 - rightEach },
        'k12-smart-farming': { right: rightEach, wrong: 6 - rightEach },
        'k12-health-hygiene': { right: rightEach, wrong: 6 - rightEach }
      }
    }
  });

  const learners = [
    makeLearner('VS-STU-104', 'Raju', 2, true),     // low score < 60 -> ineligible
    makeLearner('VS-STU-102', 'Meera', 5, true),    // #2
    makeLearner('VS-STU-101', 'Aarav', 6, true),    // #1
    makeLearner('VS-STU-103', 'Kavya', 4, true),    // #3
    makeLearner('VS-STU-105', 'Ananya', 6, false)   // missing cards -> not tracked properly
  ];

  const ranked = rankCourse(learners, sampleCourse);
  const top3 = topPerformers(ranked, 3);
  assert.equal(top3.length, 3);
  assert.deepEqual(top3.map(r => r.account.loginId), ['VS-STU-101', 'VS-STU-102', 'VS-STU-103']);

  const letter = buildNominationLetter({
    id: 'NOM-2027-101',
    authority: 'District Rural Education Directorate',
    studentName: 'Aarav N.',
    studentId: 'VS-STU-101',
    rank: 1,
    courseTitle: sampleCourse.title.en,
    grade: 'Grade 7',
    school: 'GHPS Kundgol',
    village: 'Kundgol',
    score: top3[0].score,
    grade_letter: top3[0].grade,
    accuracy: top3[0].accuracy,
    completion: 100,
    project: { title: 'Borewell Filter', amount: 24000, summary: 'Higher Secondary Science' },
    guardianConsent: true,
    submittedBy: 'VS-TCH-201',
    submittedAt: Date.UTC(2027, 0, 1)
  });
  assert.match(letter, /ranked #1/);
  assert.match(letter, /Borewell Filter/);
});

test('government sanction and hub status workflows enforce valid transitions', () => {
  let nom = { id: 'NOM-1', status: 'submitted', history: [] };
  nom = transition(nom, NOMINATION_FLOW, 'under_review', { by: 'VS-GOV-301' });
  nom = transition(nom, NOMINATION_FLOW, 'sanctioned', { by: 'VS-GOV-301', patch: { sanctionedAmount: 25000 } });
  nom = transition(nom, NOMINATION_FLOW, 'disbursed', { by: 'VS-GOV-301' });
  assert.equal(nom.status, 'disbursed');
  assert.equal(nom.sanctionedAmount, 25000);
  assert.equal(nom.history.length, 3);
  assert.throws(() => transition(nom, NOMINATION_FLOW, 'submitted'));

  let hub = { id: 'HUB-1', status: 'requested', studentIds: ['VS-STU-101'], date: '2027-01-05', time: '15:00', durationMins: 60, history: [] };
  hub = transition(hub, HUB_FLOW, 'accepted', { by: 'VS-TCH-201' });
  hub = transition(hub, HUB_FLOW, 'invites_sent', { by: 'VS-TCH-201' });
  hub = transition(hub, HUB_FLOW, 'completed', { by: 'VS-TCH-201', patch: { attendedCount: 1 } });
  assert.equal(hub.status, 'completed');
  assert.equal(hub.attendedCount, 1);

  const teacherMsg = buildTeacherRequestMessage(hub, { id: 'VS-TCH-201', name: 'Smt. Savitri Rao' }, { name: 'Taluk Government Hospital Annex', village: 'Dharwad' }, 'Clean Water & ORS');
  const studentMsg = buildStudentInviteMessage(hub, { id: 'VS-TCH-201', name: 'Smt. Savitri Rao' }, { name: 'Taluk Government Hospital Annex', village: 'Dharwad' }, 'Clean Water & ORS');
  assert.match(teacherMsg, /Taluk Government Hospital Annex/);
  assert.match(studentMsg, /Clean Water & ORS/);
});

test('selectAudience filters rural students by village, grade and weak topic', () => {
  const students = [
    { account: { village: 'Kundgol', grade: 'Grade 7' }, profile: { topicStats: { 'k12-fractions': { right: 1, wrong: 3 } } } },
    { account: { village: 'Kundgol', grade: 'Grade 7' }, profile: { topicStats: { 'k12-fractions': { right: 5, wrong: 0 } } } },
    { account: { village: 'Navalgund', grade: 'Grade 8' }, profile: { topicStats: {} } }
  ];
  assert.equal(selectAudience(students, { village: 'Kundgol', weakTopicId: 'k12-fractions' }).length, 1);
  assert.equal(selectAudience(students, { weakTopicId: 'k12-fractions' }).length, 2);
});

test('per-login session snapshot and restorableSession preserve active lesson or mid-quiz task', () => {
  const state = { view: 'student', tab: 'quiz', activeTopicId: 'k12-water-cycle', activeCourseId: 'course-agri-science' };
  const activeQuiz = { topicId: 'k12-water-cycle', step: 1, maxSteps: 3, done: false, currentQ: { q: 'Test?' } };
  const snap = snapshotSession(state, activeQuiz, 180, 1000);
  assert.match(describeSession(snap, id => id), /Question 2 of 3/);

  const valid = restorableSession(snap, ['home', 'courses', 'learn', 'quiz'], id => id === 'k12-water-cycle');
  assert.equal(valid.quiz.step, 1);
  assert.equal(valid.scrollY, 180);

  const sanitized = restorableSession({ ...snap, tab: 'unknown', activeTopicId: 'deleted-topic' }, ['home', 'courses'], () => false);
  assert.equal(sanitized.tab, 'home');
  assert.equal(sanitized.activeTopicId, null);
  assert.equal(sanitized.quiz, null);
});
