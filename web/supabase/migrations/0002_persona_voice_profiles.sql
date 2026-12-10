create table public.persona_voice_quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  persona_id uuid not null references public.personas(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  quote_index integer not null check (quote_index >= 0),
  quote_text text not null check (char_length(quote_text) between 8 and 1200),
  quote_start integer not null check (quote_start >= 0),
  quote_end integer not null check (quote_end > quote_start),
  attribution_confidence real not null check (attribution_confidence between 0.85 and 1),
  created_at timestamptz not null default now(),
  unique (document_id, quote_index)
);

create index persona_voice_quotes_owner_idx on public.persona_voice_quotes(user_id, persona_id, created_at desc);

create table public.persona_voice_profiles (
  persona_id uuid primary key references public.personas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'insufficient_evidence' check (status in ('ready', 'insufficient_evidence')),
  profile jsonb,
  source_scan_complete boolean not null default false,
  quote_count integer not null default 0 check (quote_count >= 0),
  word_count integer not null default 0 check (word_count >= 0),
  evidence_quote_ids uuid[] not null default '{}',
  updated_at timestamptz not null default now(),
  check ((status = 'ready' and profile is not null) or (status = 'insufficient_evidence' and profile is null))
);

alter table public.persona_voice_quotes enable row level security;
alter table public.persona_voice_profiles enable row level security;

grant select on table public.persona_voice_quotes, public.persona_voice_profiles to authenticated;
grant all on table public.persona_voice_quotes, public.persona_voice_profiles to service_role;

create policy "Owners read persona voice quotes" on public.persona_voice_quotes
  for select to authenticated using (
    (select auth.uid()) = user_id and exists (
      select 1 from public.personas p where p.id = persona_id and p.user_id = (select auth.uid())
    )
  );

create policy "Owners read persona voice profiles" on public.persona_voice_profiles
  for select to authenticated using (
    (select auth.uid()) = user_id and exists (
      select 1 from public.personas p where p.id = persona_id and p.user_id = (select auth.uid())
    )
  );
