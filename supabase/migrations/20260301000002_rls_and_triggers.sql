-- 1. Auth Profile Sync Trigger
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
      split_part(new.email, '@', 1)
    ),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Enable Row-Level Security on ALL 9 tables
alter table public.profiles enable row level security;
alter table public.themes enable row level security;
alter table public.theme_options enable row level security;
alter table public.projects enable row level security;
alter table public.project_options enable row level security;
alter table public.project_embeddings enable row level security;
alter table public.organizers enable row level security;
alter table public.judges enable row level security;
alter table public.analytics_logs enable row level security;

-- 3. RLS Policies

-- themes: public read
create policy "Public read access on themes"
  on public.themes for select
  to anon, authenticated
  using (true);

-- theme_options: public read
create policy "Public read access on theme_options"
  on public.theme_options for select
  to anon, authenticated
  using (true);

-- projects: public read, owner-only write
create policy "Public read access on projects"
  on public.projects for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can insert own projects"
  on public.projects for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "Owners can update own projects"
  on public.projects for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can delete own projects"
  on public.projects for delete
  to authenticated
  using (auth.uid() = owner_id);

-- project_options: public read, parent project owner or service_role write
create policy "Public read access on project_options"
  on public.project_options for select
  to anon, authenticated
  using (true);

create policy "Project owners or service_role can insert project_options"
  on public.project_options for insert
  to authenticated, service_role
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

create policy "Project owners or service_role can update project_options"
  on public.project_options for update
  to authenticated, service_role
  using (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  )
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

-- project_embeddings: public read for search, parent project owner or service_role write
create policy "Public read access on project_embeddings"
  on public.project_embeddings for select
  to anon, authenticated
  using (true);

create policy "Project owners or service_role can insert project_embeddings"
  on public.project_embeddings for insert
  to authenticated, service_role
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

create policy "Project owners or service_role can update project_embeddings"
  on public.project_embeddings for update
  to authenticated, service_role
  using (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  )
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

-- profiles: users can read and update only their own row, without escalating role
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can update own profile without changing role"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- organizers: authenticated organizers/judges can read assigned records; writes restricted to organizer or service_role
create policy "Organizers and judges can read assigned organizer records"
  on public.organizers for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role in ('organizer', 'judge')
    )
    and (
      profile_id = auth.uid()
      or exists (
        select 1 from public.profiles pr2
        where pr2.id = auth.uid() and pr2.role = 'organizer'
      )
    )
  );

create policy "Organizers or service_role can insert organizers"
  on public.organizers for insert
  to authenticated, service_role
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  );

create policy "Organizers or service_role can update organizers"
  on public.organizers for update
  to authenticated, service_role
  using (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  )
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  );

create policy "Organizers or service_role can delete organizers"
  on public.organizers for delete
  to authenticated, service_role
  using (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  );

-- judges: authenticated organizers/judges can read assigned records; writes restricted to organizer or service_role
create policy "Organizers and judges can read assigned judge records"
  on public.judges for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role in ('organizer', 'judge')
    )
    and (
      profile_id = auth.uid()
      or exists (
        select 1 from public.profiles pr2
        where pr2.id = auth.uid() and pr2.role = 'organizer'
      )
    )
  );

create policy "Organizers or service_role can insert judges"
  on public.judges for insert
  to authenticated, service_role
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  );

create policy "Organizers or service_role can update judges"
  on public.judges for update
  to authenticated, service_role
  using (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  )
  with check (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  );

create policy "Organizers or service_role can delete judges"
  on public.judges for delete
  to authenticated, service_role
  using (
    auth.role() = 'service_role'
    or exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role = 'organizer'
    )
  );

-- analytics_logs: read only for organizer and judge roles; inserts via service_role
create policy "Organizers and judges can read analytics_logs"
  on public.analytics_logs for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles pr
      where pr.id = auth.uid() and pr.role in ('organizer', 'judge')
    )
  );

create policy "Service role can insert analytics_logs"
  on public.analytics_logs for insert
  to service_role
  with check (auth.role() = 'service_role');
