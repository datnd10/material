begin;

alter table public.subjects
  drop constraint subjects_theme_check,
  add constraint subjects_theme_check
    check (theme in ('scratch', 'game-maker', 'python', 'web', 'creative'));

-- Assign the matching icon to subjects that still use the default Web theme.
update public.subjects as subjects
set theme = choices.theme
from (values
  ('scratch', 'scratch'),
  ('game maker', 'game-maker'),
  ('gamemaker', 'game-maker'),
  ('python', 'python'),
  ('lập trình python', 'python')
) as choices(title, theme)
where lower(btrim(subjects.title)) = choices.title
  and subjects.theme = 'web';

commit;
