import { database, json } from '../lib/supabase.js';
import { weekKey } from '../public/learning.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const totals = {};
    const since = weekKey();
    for (let offset = 0; ; offset += 1000) {
      const response = await database(
        `vidya_set_practice_events?select=topic_id,correct,total&created_at=gte.${since}T00:00:00Z&order=id.asc&limit=1000&offset=${offset}`
      );
      const rows = await response.json();
      for (const row of rows) {
        const entry = totals[row.topic_id] ||= { right: 0, wrong: 0 };
        entry.right += row.correct;
        entry.wrong += row.total - row.correct;
      }
      if (rows.length < 1000) break;
    }
    return json(res, 200, { since, totals });
  } catch {
    return json(res, 503, { error: 'Summary unavailable' });
  }
}
