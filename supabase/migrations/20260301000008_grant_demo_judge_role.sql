-- Grant judge role to the demo judge account in public.profiles
update public.profiles
set role = 'judge'
where email = 'demo.judge@arjunsetu.dev';
