-- Enable pgvector extension in the extensions schema
create extension if not exists vector with schema extensions;

-- Enums
create type public.user_role as enum ('student', 'organizer', 'judge');
create type public.option_status as enum ('checked', 'unchecked', 'not_stated');

-- 1. public.profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role public.user_role not null default 'student',
  github_username text,
  created_at timestamptz not null default now()
);

-- 2. public.themes
create table public.themes (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  description text,
  created_at timestamptz not null default now()
);

-- 3. public.theme_options
create table public.theme_options (
  id uuid primary key default gen_random_uuid(),
  theme_id uuid not null references public.themes(id) on delete cascade,
  option_name text not null,
  description text,
  created_at timestamptz not null default now(),
  unique (theme_id, option_name)
);

-- 4. public.projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  theme_id uuid not null references public.themes(id) on delete cascade,
  owner_id uuid references public.profiles(id) on delete set null,
  title text not null,
  summary text,
  github_url text,
  submission_year int,
  tech_stack text[] not null default '{}',
  challenges_reported text,
  is_verified_ownership boolean not null default false,
  source_links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. public.project_options
create table public.project_options (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  option_id uuid not null references public.theme_options(id) on delete cascade,
  status public.option_status not null default 'not_stated',
  evidence_quote text,
  created_at timestamptz not null default now(),
  unique (project_id, option_id)
);

-- 6. public.project_embeddings
create table public.project_embeddings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  content_chunk text not null,
  embedding extensions.vector(768) not null,
  created_at timestamptz not null default now()
);

-- 7. public.organizers
create table public.organizers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  organization_name text not null,
  theme_id uuid references public.themes(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 8. public.judges
create table public.judges (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  theme_id uuid references public.themes(id) on delete set null,
  assigned_year int not null,
  created_at timestamptz not null default now()
);

-- 9. public.analytics_logs
create table public.analytics_logs (
  id uuid primary key default gen_random_uuid(),
  theme_id uuid references public.themes(id) on delete set null,
  search_query text not null,
  detected_gaps text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Indexes
create index idx_projects_theme_year on public.projects (theme_id, submission_year);
create index idx_project_options_composite on public.project_options (project_id, option_id, status);
create index idx_project_embeddings_hnsw on public.project_embeddings using hnsw (embedding extensions.vector_cosine_ops);
