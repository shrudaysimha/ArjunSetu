create or replace function public.match_projects(
  query_embedding extensions.vector(768),
  match_threshold float,
  match_count int,
  filter_theme_id uuid default null,
  filter_year int default null,
  filter_tech text default null
)
returns table (
  project_id uuid,
  title text,
  summary text,
  github_url text,
  submission_year int,
  tech_stack text[],
  challenges_reported text,
  similarity float
)
language sql
stable
set search_path = public, extensions
as $$
  with ranked_matches as (
    select distinct on (p.id)
      p.id as project_id,
      p.title,
      p.summary,
      p.github_url,
      p.submission_year,
      p.tech_stack,
      p.challenges_reported,
      (1 - (pe.embedding <=> query_embedding))::float as similarity
    from public.project_embeddings pe
    join public.projects p on p.id = pe.project_id
    where (1 - (pe.embedding <=> query_embedding)) >= match_threshold
      and (filter_theme_id is null or p.theme_id = filter_theme_id)
      and (filter_year is null or p.submission_year = filter_year)
      and (filter_tech is null or filter_tech = any(p.tech_stack))
    order by p.id, (1 - (pe.embedding <=> query_embedding)) desc
  )
  select
    rm.project_id,
    rm.title,
    rm.summary,
    rm.github_url,
    rm.submission_year,
    rm.tech_stack,
    rm.challenges_reported,
    rm.similarity
  from ranked_matches rm
  order by rm.similarity desc
  limit least(match_count, 100);
$$;
