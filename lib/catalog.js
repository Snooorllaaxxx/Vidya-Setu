import { database } from './supabase.js';

async function allRows(path) {
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const response = await database(`${path}&limit=1000&offset=${offset}`);
    const page = await response.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

export function assembleCatalog({ topics, subjects, cards, glossary, questions }) {
  const subjectById = new Map(subjects.map(s => [s.id, s]));
  const cardByTopic = new Map(cards.map(c => [c.topic_id, c]));
  return [...topics].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id)).map(row => {
    const subject = subjectById.get(row.subject_id);
    const card = cardByTopic.get(row.id);
    if (!subject || !card) throw new Error('Incomplete curriculum');
    const topic = {
      ...row.content,
      id: row.id,
      subjectKey: subject.subject_key,
      subject: subject.title,
      keyRule: card.key_rule,
      summary: card.summary,
      svg: card.svg,
      boardActivity: card.board_activity,
      glossary: glossary.filter(g => g.topic_id === row.id)
        .sort((a, b) => a.position - b.position).map(g => g.content)
    };
    delete topic.questions;
    for (const q of questions.filter(q => q.topic_id === row.id).sort((a, b) => a.position - b.position)) {
      topic.questions ||= {};
      (topic.questions[q.difficulty] ||= []).push(q.content);
    }
    return topic;
  });
}

export async function readCatalog() {
  const [topics, subjects, cards, glossary, questions] = await Promise.all([
    allRows('vidya_set_catalog?select=id,position,content,subject_id&order=position.asc,id.asc'),
    allRows('vidya_set_subjects?select=id,subject_key,title&order=id.asc'),
    allRows('vidya_set_concept_cards?select=topic_id,key_rule,summary,svg,board_activity&order=id.asc'),
    allRows('vidya_set_glossary_terms?select=topic_id,position,content&order=id.asc'),
    allRows('vidya_set_questions?select=topic_id,difficulty,position,content&order=id.asc')
  ]);
  return assembleCatalog({ topics, subjects, cards, glossary, questions });
}
