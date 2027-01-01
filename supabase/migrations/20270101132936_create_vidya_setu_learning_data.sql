-- Curriculum is versioned as complete topic documents for offline delivery.
create table public.vidya_set_catalog (
  id text primary key,
  position integer not null,
  content jsonb not null
);

-- Anonymous practice summaries contain no learner names or profile identifiers.
create table public.vidya_set_practice_events (
  id uuid primary key,
  topic_id text not null references public.vidya_set_catalog(id),
  correct integer not null check (correct between 0 and 3),
  total integer not null check (total = 3),
  created_at timestamptz not null default now()
);
