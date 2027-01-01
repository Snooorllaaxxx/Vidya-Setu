export function recordAttempt(profile, topicId, score, now = Date.now(), mode = 'practice') {
  if (!Number.isInteger(score) || score < 0 || score > 3) return;
  profile.learningHistory ||= [];
  profile.learningHistory.push({ topicId, score, total: 3, at: now, mode });
  if (profile.learningHistory.length > 500) profile.learningHistory.splice(0, profile.learningHistory.length - 500);
}

export function schoolReports(profiles, delay = 2 * 86400000) {
  const groups = new Map();
  for (const profile of profiles) {
    const school = profile.school || 'Unassigned';
    const group = groups.get(school) || { school, learners: 0, attempts: 0, correct: 0, questions: 0,
      delayedPairs: 0, baseline: 0, delayed: 0 };
    group.learners++;
    const history = [...(profile.learningHistory || [])].filter(e => Number.isFinite(e.at) &&
      Number.isInteger(e.score) && e.score >= 0 && e.score <= 3).sort((a, b) => a.at - b.at);
    const first = new Map();
    const paired = new Set();
    for (const event of history) {
      group.attempts++;
      group.correct += event.score;
      group.questions += 3;
      if (!first.has(event.topicId)) first.set(event.topicId, event);
      else if (!paired.has(event.topicId) && event.at - first.get(event.topicId).at >= delay) {
        paired.add(event.topicId);
        group.delayedPairs++;
        group.baseline += first.get(event.topicId).score;
        group.delayed += event.score;
      }
    }
    groups.set(school, group);
  }
  return [...groups.values()].map(g => ({ ...g,
    accuracy: g.questions ? Math.round(100 * g.correct / g.questions) : null,
    baselinePct: g.delayedPairs ? Math.round(100 * g.baseline / (3 * g.delayedPairs)) : null,
    delayedPct: g.delayedPairs ? Math.round(100 * g.delayed / (3 * g.delayedPairs)) : null
  })).sort((a, b) => a.school.localeCompare(b.school));
}

export function reportCsv(reports) {
  const rows = [['School', 'Local profiles', 'Attempts', 'Accuracy %', 'Delayed pairs', 'Baseline %', 'Delayed %'],
    ...reports.map(r => [r.school, r.learners, r.attempts, r.accuracy, r.delayedPairs, r.baselinePct, r.delayedPct])];
  return rows.map(row => row.map(value => '"' + String(value ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
}
