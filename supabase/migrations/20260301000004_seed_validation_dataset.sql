-- Seed Member 4 validation theme, checklist options, and 12 curated projects
do $$
declare
  v_theme_id uuid;
  v_proj_id uuid;
  v_opt_id uuid;
begin
  insert into public.themes (title, description)
  values ('Student & Open-Source Projects', 'Measurable feature checklist for evaluating student and open-source projects in Arjun Setu. Handed over to Member 3 for AI labelling and gap detection.')
  on conflict (title) do update set description = excluded.description
  returning id into v_theme_id;

  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'User Authentication', 'Supports user sign-up, login, or session-based access control (e.g., JWT, Supabase Auth, OAuth).')
  on conflict (theme_id, option_name) do nothing;
  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'Database Persistence', 'Stores user or application data in a persistent database (e.g., PostgreSQL, Supabase, MongoDB, SQLite) rather than only in-memory or browser localStorage.')
  on conflict (theme_id, option_name) do nothing;
  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'Backend API / Endpoints', 'Exposes documented REST, GraphQL, or RPC endpoints for client-server communication.')
  on conflict (theme_id, option_name) do nothing;
  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'AI / NLP Integration', 'Uses LLMs, RAG, embeddings, or NLP models for analysis, recommendations, or automation.')
  on conflict (theme_id, option_name) do nothing;
  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'Setup & Installation Guide', 'Provides clear step-by-step instructions to install dependencies and run the project locally.')
  on conflict (theme_id, option_name) do nothing;
  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'Automated Testing', 'Documents unit, integration, or end-to-end tests in the README.')
  on conflict (theme_id, option_name) do nothing;
  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'Open-Source License', 'Explicitly specifies an open-source license (e.g., MIT, Apache-2.0).')
  on conflict (theme_id, option_name) do nothing;
  insert into public.theme_options (theme_id, option_name, description)
  values (v_theme_id, 'Deployment / Offline Support', 'Documents live deployment, Docker, desktop/mobile packaging, or PWA offline support.')
  on conflict (theme_id, option_name) do nothing;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/yashlanke44/Smart-Study-Planner' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Smart Study Planner', 'A minimal full-stack web application built with Flask and SQLite for organizing academic life, managing tasks, and tracking study streaks.', 'https://github.com/yashlanke44/Smart-Study-Planner', 2025, ARRAY['Python 3.10+', 'Flask', 'Flask-SQLAlchemy', 'SQLite', 'Jinja2', 'Vanilla JS', 'CSS3']::text[], 'Not stated in inspected README summary.', '["https://github.com/yashlanke44/Smart-Study-Planner"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'README documents JWT_SECRET_KEY environment variable configuration.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Tech Stack lists Flask-SQLAlchemy and SQLite.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'README includes environment variable configuration and quick-start pip install commands.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Explicitly licensed under the MIT License.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/Bheki0987/student-study-planner-web-app' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Student Study Planner Web App', 'A MERN-style web application with an interactive calendar, Pomodoro-style study timers, and visual progress charts.', 'https://github.com/Bheki0987/student-study-planner-web-app', 2025, ARRAY['Node.js', 'Express', 'MongoDB', 'Chart.js']::text[], 'Not stated in inspected README summary.', '["https://github.com/Bheki0987/student-study-planner-web-app"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Built with Node.js, Express, and MongoDB.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'README includes a dedicated API Documentation section.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'README has separate sections for Installation, Configuration, and Usage.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Distributed under the MIT License.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/Kartavya204/Smart-study-planner-with-reminder-system' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Smart Study Planner with Reminder System', 'A client-side study planning web app using Tailwind CSS and browser localStorage.', 'https://github.com/Kartavya204/Smart-study-planner-with-reminder-system', 2025, ARRAY['HTML', 'Tailwind CSS', 'Vanilla JS', 'localStorage']::text[], 'No backend persistence; relies on browser localStorage (documented as requiring no backend setup).', '["https://github.com/Kartavya204/Smart-study-planner-with-reminder-system"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'unchecked'::public.option_status, 'Client-side application requiring no backend setup.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'unchecked'::public.option_status, 'Explicitly requires no backend setup and leverages browser localStorage instead of a database.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'unchecked'::public.option_status, 'Explicitly client-side with no backend.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Quick Start instructions on how to run locally or via Live Server.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'MIT License.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/Hunterdii/Smart-AI-Resume-Analyzer' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Smart-AI-Resume-Analyzer', 'A Streamlit-based AI tool that analyzes resume structure for ATS friendliness, generates templates, and compares CVs against target roles.', 'https://github.com/Hunterdii/Smart-AI-Resume-Analyzer', 2025, ARRAY['Python', 'Streamlit', 'NLP', 'LLMs']::text[], 'Not stated in inspected README summary.', '["https://github.com/Hunterdii/Smart-AI-Resume-Analyzer"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses NLP / LLMs for AI-driven CV optimization.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'License: MIT.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/Hungreeee/Resume-Screening-RAG-Pipeline' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Resume-Screening-RAG-Pipeline', 'An LLM chatbot Proof of Concept using adaptive hybrid retrieval and vector search to match candidates with job descriptions.', 'https://github.com/Hungreeee/Resume-Screening-RAG-Pipeline', 2025, ARRAY['Python', 'LangChain', 'OpenAI/LLMs', 'Vector Stores']::text[], 'Documented as a Proof of Concept (PoC).', '["https://github.com/Hungreeee/Resume-Screening-RAG-Pipeline"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses Vector Stores for retrieval.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Implements an LLM chatbot with LangChain and vector search.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'License: Apache-2.0.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/Priyanshu-Patidar/AI-Resume-Analyzer-RAG' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'AI-Resume-Analyzer-RAG', 'A full-stack FastAPI and React application powered by LangChain, FAISS, and Google Gemini with an embedded RAG chatbot.', 'https://github.com/Priyanshu-Patidar/AI-Resume-Analyzer-RAG', 2025, ARRAY['FastAPI', 'React', 'LangChain', 'FAISS', 'Google Gemini', 'Tailwind CSS']::text[], 'Not stated in inspected README summary.', '["https://github.com/Priyanshu-Patidar/AI-Resume-Analyzer-RAG"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses FAISS vector store.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Built with FastAPI backend serving a React frontend.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses LangChain, FAISS, and Google Gemini for RAG and skill-gap evaluation.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'License not stated in inspected summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/cyberamxn/trackly-app' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Trackly App', 'An all-in-one offline-first Life Tracker PWA built with Next.js, Supabase, and Tailwind CSS.', 'https://github.com/cyberamxn/trackly-app', 2025, ARRAY['Next.js', 'React', 'Supabase', 'Tailwind CSS', 'PWA']::text[], 'Not stated in inspected README summary.', '["https://github.com/cyberamxn/trackly-app"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Includes Supabase Row-Level Security (RLS) setup guides in the README.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses Supabase for backend persistence.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Features a built-in AI assistant.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Includes Row-Level Security (RLS) setup guides in the README.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'License: MIT.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Offline-first PWA architecture.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/domhhv/habitrack' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Habitrack', 'A React + Vite habit tracker calendar app backed by Supabase Auth and Storage.', 'https://github.com/domhhv/habitrack', 2025, ARRAY['React', 'Vite', 'Tailwind CSS', 'Supabase', 'Zustand']::text[], 'Not stated in inspected README summary.', '["https://github.com/domhhv/habitrack"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Backed by Supabase Auth and user sessions.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses Supabase (Auth & Storage).')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'License: MIT.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/its-ammu/notemd' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'NoteMD', 'A React and Vite productivity notebook synced via Supabase with optional Tauri desktop/iOS shells.', 'https://github.com/its-ammu/notemd', 2025, ARRAY['React', 'Vite', 'Tauri', 'Supabase']::text[], 'Not stated in inspected README summary.', '["https://github.com/its-ammu/notemd"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Syncs across platforms via Supabase.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'License: MIT.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Includes optional Tauri desktop/iOS shells.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/Usmansagemode/daily-expenses-tracker' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Daily Expenses Tracker', 'A Next.js and Supabase financial tracker with spending charts and CSV/PDF statement imports.', 'https://github.com/Usmansagemode/daily-expenses-tracker', 2025, ARRAY['Next.js', 'React', 'Tailwind CSS', 'Supabase', 'shadcn/ui']::text[], 'Not stated in inspected README summary.', '["https://github.com/Usmansagemode/daily-expenses-tracker"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses Supabase.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'License: MIT.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/opensourcepod/habitSync' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'HabitSync', 'A gamified habit tracker with 32-bit pixel aesthetics, XP systems, and a companion pet that evolves as habits are completed.', 'https://github.com/opensourcepod/habitSync', 2025, ARRAY['React', 'Vite', 'TypeScript', 'Express', 'Supabase (PostgreSQL)']::text[], 'Not stated in inspected README summary.', '["https://github.com/opensourcepod/habitSync"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Uses Supabase (PostgreSQL).')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Includes an Express backend.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'License: MIT.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

  select id into v_proj_id from public.projects where github_url = 'https://github.com/sim-ps/Flashcard-App' limit 1;
  if v_proj_id is null then
    insert into public.projects (theme_id, owner_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, source_links)
    values (v_theme_id, null, 'Flashcard-App', 'A React and Vite flashcard application using Tailwind CSS and LocalStorage for interactive studying.', 'https://github.com/sim-ps/Flashcard-App', 2025, ARRAY['React', 'Vite', 'Tailwind CSS', 'LocalStorage']::text[], 'Uses browser LocalStorage rather than a backend database.', '["https://github.com/sim-ps/Flashcard-App"]'::jsonb)
    returning id into v_proj_id;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'User Authentication';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Database Persistence';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'unchecked'::public.option_status, 'Uses LocalStorage for persistence instead of a database.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Backend API / Endpoints';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'AI / NLP Integration';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Setup & Installation Guide';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'Standard React/Vite setup instructions.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Automated Testing';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Open-Source License';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'checked'::public.option_status, 'MIT License.')
    on conflict (project_id, option_id) do nothing;
  end if;
  select id into v_opt_id from public.theme_options where theme_id = v_theme_id and option_name = 'Deployment / Offline Support';
  if v_opt_id is not null then
    insert into public.project_options (project_id, option_id, status, evidence_quote)
    values (v_proj_id, v_opt_id, 'not_stated'::public.option_status, 'Not mentioned in inspected README summary.')
    on conflict (project_id, option_id) do nothing;
  end if;

end $$;
