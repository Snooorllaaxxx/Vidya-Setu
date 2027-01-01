// Pure, framework-free logic for courses, scholarship nominations, teaching hubs and
// per-login session resume. Kept separate from app.js so it can be unit-tested in Node.
import { accuracy } from './learning.js';

/* ---------------- COURSE SCORING & RANKING ---------------- */
export const SCORE_RULES = Object.freeze({
  minScore: 60,          // minimum course score to be nominated
  practiceTarget: 2,     // quizzes per lesson that count as "full practice"
  weights: { accuracy: 0.6, completion: 0.25, practice: 0.15 }
});

export function letterGrade(score) {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  return 'D';
}

export function courseProgress(profile, course) {
  const lessons = course.topicIds;
  let right = 0, wrong = 0, completed = 0, attempted = 0, attempts = 0;
  for (const id of lessons) {
    const s = profile?.topicStats?.[id];
    const answered = s ? s.right + s.wrong : 0;
    if (s) { right += s.right; wrong += s.wrong; }
    if (answered > 0) attempted += 1;
    attempts += profile?.quizAttempts?.[id] ?? Math.ceil(answered / 3);
    if (profile?.completedCards?.includes(id)) completed += 1;
  }
  const acc = accuracy(right, wrong);
  const completion = Math.round((100 * completed) / lessons.length);
  const coverage = Math.round((100 * attempted) / lessons.length);
  const practice = Math.min(1, attempts / (lessons.length * SCORE_RULES.practiceTarget));
  const w = SCORE_RULES.weights;
  const score = Math.round(w.accuracy * acc + w.completion * completion + w.practice * practice * 100);
  // "Tracked properly": every lesson card finished AND every lesson quizzed at least once.
  const tracked = completed === lessons.length && attempted === lessons.length;
  return { accuracy: acc, completion, coverage, attempts, score, tracked, grade: letterGrade(score) };
}

/** students: [{ account, profile }] → ranked rows, best first. */
export function rankCourse(students, course) {
  const rows = students.map(({ account, profile }) => {
    const p = courseProgress(profile, course);
    return { account, profile, ...p, eligible: p.tracked && p.score >= SCORE_RULES.minScore };
  });
  rows.sort((a, b) =>
    b.score - a.score || b.accuracy - a.accuracy || b.attempts - a.attempts ||
    String(a.account.name).localeCompare(String(b.account.name)));
  rows.forEach((row, i) => { row.rank = i + 1; });
  return rows;
}

export function topPerformers(rankedRows, n = 3) {
  return rankedRows.filter(row => row.eligible).slice(0, n);
}

/* ---------------- STATUS WORKFLOWS ---------------- */
export const NOMINATION_FLOW = Object.freeze({
  submitted: ['under_review', 'returned', 'rejected'],
  under_review: ['sanctioned', 'returned', 'rejected'],
  returned: ['submitted'],
  sanctioned: ['disbursed'],
  rejected: [],
  disbursed: []
});

export const HUB_FLOW = Object.freeze({
  requested: ['accepted', 'declined', 'cancelled'],
  accepted: ['invites_sent', 'cancelled'],
  declined: ['requested', 'cancelled'],
  invites_sent: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
});

export const STATUS_LABELS = Object.freeze({
  submitted: 'Submitted to Government',
  under_review: 'Under Review',
  returned: 'Returned for Info',
  sanctioned: 'Sanctioned',
  rejected: 'Not Approved',
  disbursed: 'Funds Disbursed',
  requested: 'Request Sent to Teacher',
  accepted: 'Teacher Accepted',
  declined: 'Teacher Declined',
  invites_sent: 'Students Invited',
  completed: 'Session Completed',
  cancelled: 'Cancelled'
});

export function canTransition(flow, from, to) {
  return Array.isArray(flow[from]) && flow[from].includes(to);
}

/** Returns a new record with the status changed and an audit entry appended. */
export function transition(record, flow, to, { by = 'system', note = '', at = Date.now(), patch = {} } = {}) {
  if (!canTransition(flow, record.status, to)) {
    throw new Error(`Invalid status change: ${record.status} → ${to}`);
  }
  return {
    ...record,
    ...patch,
    status: to,
    history: [...(record.history || []), { status: to, at, by, note }]
  };
}

/* ---------------- AUDIENCE SELECTION FOR HUBS ---------------- */
/** students: [{ account, profile }]; filters: { village, grade, weakTopicId } */
export function selectAudience(students, { village = 'all', grade = 'all', weakTopicId = '' } = {}) {
  return students.filter(({ account, profile }) => {
    if (village !== 'all' && account.village !== village) return false;
    if (grade !== 'all' && account.grade !== grade) return false;
    if (weakTopicId) {
      const s = profile?.topicStats?.[weakTopicId];
      // Students who have not practiced the topic, or score under 65%, benefit most.
      if (s && accuracy(s.right, s.wrong) >= 65) return false;
    }
    return true;
  });
}

/* ---------------- MESSAGE BUILDERS ---------------- */
export function formatDateTime(dateStr, timeStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T${timeStr || '10:00'}:00`);
  if (Number.isNaN(d.getTime())) return `${dateStr} ${timeStr || ''}`.trim();
  return d.toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function buildTeacherRequestMessage(request, teacher, venue, topicTitle) {
  return `Namaste ${teacher.name},
VidyaSetu requests you to teach a community class.
• Topic: ${topicTitle}
• Venue: ${venue.name}, ${venue.village}
• When: ${formatDateTime(request.date, request.time)} (${request.durationMins} min)
• Expected learners: ${request.studentIds.length}
Please accept or decline in your VidyaSetu teacher login (ID ${teacher.id}). Dhanyavaad!`;
}

export function buildStudentInviteMessage(request, teacher, venue, topicTitle) {
  return `VidyaSetu Class Invitation 📚
Free lesson on "${topicTitle}" with ${teacher.name}.
📍 ${venue.name}, ${venue.village}
🕙 ${formatDateTime(request.date, request.time)} (${request.durationMins} min)
Please bring a notebook. A parent/guardian may accompany younger children. RSVP in the VidyaSetu app.`;
}

export function buildNominationLetter(nomination) {
  const p = nomination.project || {};
  return `To: ${nomination.authority}
Subject: Merit nomination for higher-education support — ${nomination.studentName} (${nomination.studentId})

Respected Sir/Madam,
VidyaSetu recommends the following rural learner, ranked #${nomination.rank} in the course "${nomination.courseTitle}".

• Student: ${nomination.studentName}, ${nomination.grade}
• School / Village: ${nomination.school}, ${nomination.village}
• Course score: ${nomination.score}/100 (Grade ${nomination.grade_letter}) · Quiz accuracy ${nomination.accuracy}% · Lessons completed ${nomination.completion}%
• Project / study plan: ${p.title || 'Not provided'}${p.amount ? ` (support requested: ₹${Number(p.amount).toLocaleString('en-IN')})` : ''}
  ${p.summary || ''}
• Guardian consent recorded: ${nomination.guardianConsent ? 'Yes' : 'No'}

Submitted by: ${nomination.submittedBy} on ${new Date(nomination.submittedAt).toLocaleDateString('en-IN')}
Reference: ${nomination.id}`;
}

/* ---------------- PER-LOGIN SESSION RESUME ---------------- */
export function snapshotSession(state, quiz, scrollY = 0, now = Date.now()) {
  return {
    view: state.view,
    tab: state.tab,
    activeTopicId: state.activeTopicId,
    activeCourseId: state.activeCourseId || null,
    quiz: quiz ? JSON.parse(JSON.stringify(quiz)) : null,
    scrollY: Math.max(0, Math.round(scrollY)),
    updatedAt: now
  };
}

/** Human description of what will be resumed. titleFor(topicId) → string. */
export function describeSession(session, titleFor = id => id, courseTitleFor = id => id) {
  if (!session) return '';
  if (session.quiz && !session.quiz.done) {
    return `Quiz: ${titleFor(session.quiz.topicId)} (Question ${session.quiz.step + 1} of ${session.quiz.maxSteps})`;
  }
  if (session.tab === 'learn' && session.activeTopicId) return `Lesson: ${titleFor(session.activeTopicId)}`;
  if (session.tab === 'courses' && session.activeCourseId) return `Course: ${courseTitleFor(session.activeCourseId)}`;
  const names = { home: 'Home', courses: 'Courses', quiz: 'Quiz', invites: 'Hub Invitations', packs: 'Offline Packs', stats: 'Stats',
    overview: 'Overview', scholarships: 'Scholarships', hubs: 'Teaching Hubs', requests: 'Teaching Requests', desk: 'Sanction Desk', summary: 'Sanction Summary' };
  return names[session.tab] || 'Dashboard';
}

/** Validates a stored session before restoring it (defends against stale/corrupt storage). */
export function restorableSession(session, allowedTabs, topicExists) {
  if (!session || typeof session !== 'object') return null;
  const out = { ...session };
  if (!allowedTabs.includes(out.tab)) out.tab = allowedTabs[0];
  if (out.activeTopicId && !topicExists(out.activeTopicId)) out.activeTopicId = null;
  if (out.quiz && (!out.quiz.currentQ || !topicExists(out.quiz.topicId))) out.quiz = null;
  return out;
}
