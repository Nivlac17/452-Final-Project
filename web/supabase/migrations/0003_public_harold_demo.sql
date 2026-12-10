create table if not exists public.harold_demo_usage (
  usage_date date not null,
  bucket text not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (usage_date, bucket)
);

alter table public.harold_demo_usage enable row level security;
revoke all on table public.harold_demo_usage from public, anon, authenticated;
grant select, insert, update, delete on table public.harold_demo_usage to service_role;

create or replace function public.consume_harold_demo_request(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_day date := (timezone('utc', now()))::date;
  ip_bucket text := 'ip:' || p_ip_hash;
  daily_count integer;
  visitor_count integer;
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64 then
    return false;
  end if;

  delete from public.harold_demo_usage where usage_date < current_day - 7;
  insert into public.harold_demo_usage (usage_date, bucket)
  values (current_day, 'global'), (current_day, ip_bucket)
  on conflict (usage_date, bucket) do nothing;

  select request_count into daily_count
    from public.harold_demo_usage
    where usage_date = current_day and bucket = 'global'
    for update;
  select request_count into visitor_count
    from public.harold_demo_usage
    where usage_date = current_day and bucket = ip_bucket
    for update;

  if daily_count >= 100 or visitor_count >= 5 then
    return false;
  end if;

  update public.harold_demo_usage
    set request_count = request_count + 1
    where usage_date = current_day and bucket in ('global', ip_bucket);
  return true;
end;
$$;

revoke all on function public.consume_harold_demo_request(text) from public, anon, authenticated;
grant execute on function public.consume_harold_demo_request(text) to service_role;

create or replace function public.match_harold_demo_chunks(
  p_persona_id uuid,
  p_query_embedding extensions.vector(1536),
  p_match_count integer default 6
)
returns table (
  document_id uuid,
  file_name text,
  chunk_index integer,
  content text,
  similarity real
)
language sql
stable
set search_path = ''
as $$
  select c.document_id, d.file_name, c.chunk_index, c.content,
         (1 - (c.embedding OPERATOR(extensions.<=>) p_query_embedding))::real as similarity
  from public.chunks c
  join public.documents d on d.id = c.document_id
  where c.persona_id = p_persona_id
    and d.status = 'ready'
    and exists (
      select 1 from public.personas p
      where p.id = c.persona_id
        and p.id = p_persona_id
        and p.name = 'Harold Merrell'
        and p.relationship = 'Great Grandpa'
        and p.description = 'This is a great man who lived his whole life in North East Utah. He is one of the greatest men to walk this earth though he lived a simple life. Ask him a question!'
    )
  order by c.embedding OPERATOR(extensions.<=>) p_query_embedding
  limit least(greatest(p_match_count, 1), 6);
$$;

grant select on public.personas, public.documents, public.chunks to service_role;
revoke all on function public.match_harold_demo_chunks(uuid, extensions.vector, integer) from public, anon, authenticated;
grant execute on function public.match_harold_demo_chunks(uuid, extensions.vector, integer) to service_role;
