export function nextReview(previousInterval, score, now = Date.now()) {
  const days = score < 2 ? 1 : previousInterval === 1 ? 3 : 7;
  return { days, dueAt: now + days * 86400000 };
}

export function isReviewDue(profile, topicId, now = Date.now()) {
  const due = profile.reviewDueAt?.[topicId];
  return typeof due !== 'number' || due <= now;
}

export function weekKey(now = Date.now()) {
  const date = new Date(now);
  const day = (date.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - day))
    .toISOString().slice(0, 10);
}

export function refreshWeek(profile, now = Date.now()) {
  const key = weekKey(now);
  if (profile.weekKey && profile.weekKey !== key) profile.weeklyDone = 0;
  profile.weekKey = key;
}

export function accuracy(right = 0, wrong = 0) {
  return right + wrong ? Math.round(100 * right / (right + wrong)) : 0;
}

export function migrateLegacyProfiles(legacy) {
  if (!Array.isArray(legacy?.profiles) || !legacy.profiles.length) return null;
  const profiles = legacy.profiles.map((profile, index) => ({
    ...profile,
    loginId: `VS-LOCAL-${index + 1}`,
    village: profile.village || 'Local device',
    school: profile.school || 'Local school',
    projects: profile.projects || {},
    quizAttempts: profile.quizAttempts || {},
    reviewDueAt: profile.reviewDueAt || {}
  }));
  const accounts = profiles.map(p => ({
    loginId: p.loginId, role: 'student', profileId: p.id, name: p.name, label: p.grade
  }));
  const active = profiles.find(p => p.id === legacy.activeProfileId) || profiles[0];
  return { profiles, accounts, activeProfileId: active.id, activeLoginId: active.loginId };
}
