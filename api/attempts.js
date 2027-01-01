import { database, json, readBody, validAttempt } from '../lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let value;
  try { value = await readBody(req); } catch { return json(res, 400, { error: 'Invalid request' }); }
  if (!validAttempt(value)) return json(res, 400, { error: 'Invalid attempt' });
  const { id, topic_id, correct, total } = value;
  try {
    await database('vidya_set_practice_events?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({ id, topic_id, correct, total })
    });
    return json(res, 200, { synced: true });
  } catch {
    return json(res, 503, { error: 'Sync unavailable' });
  }
}
