-- Live Judge Pitch Evaluations table
create table if not exists public.pitch_evaluations (
  id uuid primary key default gen_random_uuid(),
  judge_id uuid references public.profiles(id) on delete set null,
  team_name text not null,
  pitch_title text not null,
  pitch_summary text not null,
  theme_id uuid references public.themes(id) on delete set null,
  github_url text,
  overlap_score integer not null default 0,
  bridges_gap boolean not null default false,
  rubric_scores jsonb not null default '{}'::jsonb,
  judge_notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_pitch_evaluations_created_at
  on public.pitch_evaluations(created_at desc);

alter table public.pitch_evaluations enable row level security;

create policy "Judges and organizers can read pitch evaluations"
  on public.pitch_evaluations for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role in ('judge', 'organizer')
    )
  );

create policy "Judges and organizers can insert pitch evaluations"
  on public.pitch_evaluations for insert
  to authenticated
  with check (
    judge_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role in ('judge', 'organizer')
    )
  );
