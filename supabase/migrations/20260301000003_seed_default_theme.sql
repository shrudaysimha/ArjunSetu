-- Ensure default demo theme and checklist options exist after migrations are pushed
with inserted_theme as (
  insert into public.themes (title, description)
  values (
    'Healthcare / Medicine Reminder',
    'Solutions that help patients adhere to medication schedules, especially elderly or rural users.'
  )
  on conflict (title) do update set description = excluded.description
  returning id
)
insert into public.theme_options (theme_id, option_name, description)
select
  inserted_theme.id,
  opt.option_name,
  opt.description
from inserted_theme
cross join (
  values
    ('Voice calls', 'Automated outbound voice calls or IVR reminders for medication'),
    ('Regional languages', 'Support for local or regional languages in UI or voice prompts'),
    ('Offline reminders', 'Works without active internet connectivity using SMS or local alarms'),
    ('Caregiver alerts', 'Notifies family members or caregivers if a dose is missed'),
    ('Prescription OCR', 'Extracts medication names and schedules from scanned prescriptions')
) as opt(option_name, description)
on conflict (theme_id, option_name) do nothing;
