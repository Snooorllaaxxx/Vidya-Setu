import { database, json } from '../lib/supabase.js';

export function assemblePrograms(courses, links, venues) {
  return {
    courses: courses.map(({ id, content }) => ({
      ...content,
      id,
      topicIds: links.filter(link => link.course_id === id)
        .sort((a, b) => a.position - b.position).map(link => link.topic_id)
    })),
    venues: venues.map(({ id, content }) => ({ ...content, id }))
  };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const paths = [
      'vidya_set_courses?select=id,content&order=id.asc',
      'vidya_set_course_topics?select=course_id,topic_id,position&order=course_id.asc,position.asc',
      'vidya_set_hub_venues?select=id,content&order=id.asc'
    ];
    const [courses, links, venues] = await Promise.all(paths.map(async path => (await database(path)).json()));
    return json(res, 200, assemblePrograms(courses, links, venues));
  } catch {
    return json(res, 503, { error: 'Program directory unavailable' });
  }
}
