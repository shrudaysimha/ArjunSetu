-- 1. Add 'mentor' to user_role enum
alter type public.user_role add value if not exists 'mentor';

-- 2. Create collaboration_requests table with strict RLS
create table if not exists public.collaboration_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  requester_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists idx_collaboration_requests_project
  on public.collaboration_requests (project_id, created_at desc);

alter table public.collaboration_requests enable row level security;

create policy "Authenticated users can create collaboration requests"
  on public.collaboration_requests for insert
  to authenticated
  with check (auth.uid() = requester_id);

create policy "Requesters and project owners can view collaboration requests"
  on public.collaboration_requests for select
  to authenticated
  using (
    auth.uid() = requester_id
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

create policy "Project owners can update collaboration request status"
  on public.collaboration_requests for update
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

-- 3. Create usage_logs table for AI token & latency cost tracking
create table if not exists public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  function_name text not null,
  model text,
  prompt_tokens int,
  completion_tokens int,
  latency_ms int,
  query text,
  created_at timestamptz not null default now()
);

alter table public.usage_logs enable row level security;

create policy "Service role can insert usage_logs"
  on public.usage_logs for insert
  to service_role
  with check (auth.role() = 'service_role');

create policy "Organizers and judges can read usage_logs"
  on public.usage_logs for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role in ('organizer', 'judge')
    )
  );
