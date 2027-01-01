import { json } from '../lib/supabase.js';
import { readCatalog } from '../lib/catalog.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    return json(res, 200, { topics: await readCatalog() });
  } catch {
    return json(res, 503, { error: 'Catalog unavailable' });
  }
}
