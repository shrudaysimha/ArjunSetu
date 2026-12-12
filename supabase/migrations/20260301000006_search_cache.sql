create table if not exists public.search_cache (
  cache_key text primary key,
  payload jsonb not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_search_cache_expires_at
  on public.search_cache (expires_at);

alter table public.search_cache enable row level security;

create policy "Service role manages search_cache"
  on public.search_cache
  for all
  to service_role
  using (true)
  with check (true);
