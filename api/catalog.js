import { database, json } from '../lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const response = await database('vidya_set_catalog?select=content&order=position.asc');
    const rows = await response.json();
    return json(res, 200, { topics: rows.map(row => row.content) });
  } catch {
    return json(res, 503, { error: 'Catalog unavailable' });
  }
}
