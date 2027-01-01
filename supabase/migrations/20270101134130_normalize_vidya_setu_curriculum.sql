-- Relational curriculum records use PostgreSQL identity sequences for stable IDs.
create table public.vidya_set_subjects (
  id bigint generated always as identity primary key,
  subject_key text not null unique,
  title jsonb not null
);

insert into public.vidya_set_subjects (subject_key, title)
select distinct on (content->>'subjectKey') content->>'subjectKey', content->'subject'
from public.vidya_set_catalog
order by content->>'subjectKey', position;

alter table public.vidya_set_catalog
  add column subject_id bigint references public.vidya_set_subjects(id);

update public.vidya_set_catalog c
set subject_id = s.id
from public.vidya_set_subjects s
where s.subject_key = c.content->>'subjectKey';

alter table public.vidya_set_catalog alter column subject_id set not null;

create table public.vidya_set_concept_cards (
  id bigint generated always as identity primary key,
  topic_id text not null unique references public.vidya_set_catalog(id),
  key_rule jsonb not null,
  summary jsonb not null,
  svg text not null,
  board_activity text not null
);

insert into public.vidya_set_concept_cards (topic_id, key_rule, summary, svg, board_activity)
select id, content->'keyRule', content->'summary', content->>'svg', content->>'boardActivity'
from public.vidya_set_catalog;

create table public.vidya_set_glossary_terms (
  id bigint generated always as identity primary key,
  topic_id text not null references public.vidya_set_catalog(id),
  position integer not null check (position > 0),
  content jsonb not null,
  unique (topic_id, position)
);

insert into public.vidya_set_glossary_terms (topic_id, position, content)
select c.id, g.ordinality::integer, g.value
from public.vidya_set_catalog c
cross join lateral jsonb_array_elements(coalesce(c.content->'glossary', '[]'::jsonb))
  with ordinality as g(value, ordinality);

create table public.vidya_set_questions (
  id bigint generated always as identity primary key,
  topic_id text not null references public.vidya_set_catalog(id),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  position integer not null check (position > 0),
  content jsonb not null,
  unique (topic_id, difficulty, position)
);

insert into public.vidya_set_questions (topic_id, difficulty, position, content)
select c.id, q.key, item.ordinality::integer, item.value
from public.vidya_set_catalog c
cross join lateral jsonb_each(coalesce(c.content->'questions', '{}'::jsonb)) as q(key, value)
cross join lateral jsonb_array_elements(q.value) with ordinality as item(value, ordinality);
