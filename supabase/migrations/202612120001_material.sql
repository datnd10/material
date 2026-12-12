begin;

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  description text not null default '',
  theme text not null default 'web' check (theme in ('web', 'python', 'creative'))
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id),
  title text not null check (length(trim(title)) between 1 and 120),
  position smallint not null check (position between 1 and 3),
  unique (subject_id, position)
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id),
  title text not null check (length(trim(title)) between 1 and 160),
  description text not null default '',
  position smallint not null check (position > 0),
  published boolean not null default false,
  unique (module_id, position)
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id),
  title text not null check (length(trim(title)) > 0),
  kind text not null check (kind in ('pdf', 'image', 'audio', 'code', 'link', 'file')),
  url text,
  storage_path text unique,
  filename text,
  created_at timestamptz not null default now(),
  check (
    (kind = 'link' and url is not null and url ~* '^https?://' and storage_path is null and filename is null)
    or (kind <> 'link' and url is null and storage_path is not null
        and split_part(storage_path, '/', 1) = lesson_id::text
        and filename is not null and length(filename) > 0)
  )
);

create index resources_lesson_id_idx on public.resources(lesson_id);

create function public.material_is_admin()
returns boolean language sql stable set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' -> 'material_admin' = 'true'::jsonb, false)
$$;

revoke execute on function public.material_is_admin() from public;
grant execute on function public.material_is_admin() to anon, authenticated;

alter table public.subjects enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.resources enable row level security;

revoke all on public.subjects, public.modules, public.lessons, public.resources from anon, authenticated;
grant select on public.subjects, public.modules, public.lessons, public.resources to anon, authenticated;
grant insert, update on public.subjects, public.modules, public.lessons, public.resources to authenticated;
grant delete on public.resources to authenticated;

create policy "Read subjects" on public.subjects for select to anon, authenticated using (true);
create policy "Read modules" on public.modules for select to anon, authenticated using (true);
create policy "Read published lessons" on public.lessons for select to anon, authenticated using (published);
create policy "Read published resources" on public.resources for select to anon, authenticated using (
  exists (select from public.lessons where lessons.id = lesson_id and lessons.published)
);

create policy "Admin subjects" on public.subjects for all to authenticated
using ((select public.material_is_admin())) with check ((select public.material_is_admin()));
create policy "Admin modules" on public.modules for all to authenticated
using ((select public.material_is_admin())) with check ((select public.material_is_admin()));
create policy "Admin lessons" on public.lessons for all to authenticated
using ((select public.material_is_admin())) with check ((select public.material_is_admin()));
create policy "Admin resources" on public.resources for all to authenticated
using ((select public.material_is_admin())) with check ((select public.material_is_admin()));

create function public.material_create_modules()
returns trigger language plpgsql set search_path = ''
as $$
begin
  insert into public.modules (subject_id, title, position)
  select new.id, 'Học phần ' || number, number from generate_series(1, 3) as number;
  return new;
end;
$$;

create trigger material_new_subject
after insert on public.subjects for each row execute function public.material_create_modules();

insert into storage.buckets (id, name, public)
values ('material-files', 'material-files', false);

create policy "Read published material files" on storage.objects for select to anon, authenticated
using (
  bucket_id = 'material-files'
  and exists (
    select from public.resources
    join public.lessons on lessons.id = resources.lesson_id
    where resources.storage_path = storage.objects.name and lessons.published
  )
);

create policy "Admin material files" on storage.objects for all to authenticated
using (bucket_id = 'material-files' and (select public.material_is_admin()))
with check (bucket_id = 'material-files' and (select public.material_is_admin()));

commit;
