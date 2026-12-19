begin;

create schema if not exists backup_dashboard;
revoke all on schema backup_dashboard from public, anon, authenticated;
create table if not exists backup_dashboard.projects as select * from public.projects;
create table if not exists backup_dashboard.categories as select * from public.categories;
create table if not exists backup_dashboard.project_images as select * from public.project_images;
create table if not exists backup_dashboard.project_tools as select * from public.project_tools;
create table if not exists backup_dashboard.services as select * from public.services;
create table if not exists backup_dashboard.contact_messages as select * from public.contact_messages;
alter table backup_dashboard.projects enable row level security;
alter table backup_dashboard.categories enable row level security;
alter table backup_dashboard.project_images enable row level security;
alter table backup_dashboard.project_tools enable row level security;
alter table backup_dashboard.services enable row level security;
alter table backup_dashboard.contact_messages enable row level security;

alter table public.projects
  add column if not exists status text not null default 'published' check (status in ('draft', 'published')),
  add column if not exists live_url text check (live_url ~* '^https?://'),
  add column if not exists github_url text check (github_url ~* '^https?://'),
  add column if not exists external_url text check (external_url ~* '^https?://');

alter table public.services
  add column if not exists status text not null default 'published' check (status in ('draft', 'published'));

update public.categories set display_order = case slug
  when 'branding' then 0 when 'ui-ux-design' then 1 when 'web-design' then 2 else 3 end
where slug in ('branding', 'ui-ux-design', 'web-design', '3d-modeling-and-art')
  and exists (select 1 from public.categories where slug = 'ui-ux-design' and display_order = 0)
  and not exists (select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'contact_messages' and column_name = 'is_resolved');

update public.project_images i set
  caption = case p.slug when 'mimix' then 'Poster' when 'glass-perfume' then 'Product shot' else 'Studio render' end,
  is_final = i.is_final or p.slug in ('glass-perfume', 'drone', 'robot')
from public.projects p
where p.id = i.project_id and not i.is_cover and i.caption is null and i.image_url = p.image_url;

update public.project_images i set
  display_order = case when i.caption = 'Poster' then 4 else i.display_order - 1 end
from public.projects p
where p.id = i.project_id and p.slug = 'mimix' and i.display_order between 1 and 4
  and exists (select 1 from public.project_images x where x.project_id = p.id and x.caption = 'Poster' and x.display_order = 1);

alter table public.contact_messages
  add column if not exists is_resolved boolean not null default false;

drop policy if exists "Public can read" on public.projects;
create policy "Public can read" on public.projects
  for select to anon, authenticated using (status = 'published' or (select public.is_admin()));

drop policy if exists "Public can read" on public.services;
create policy "Public can read" on public.services
  for select to anon, authenticated using (status = 'published' or (select public.is_admin()));

drop policy if exists "Public can read" on public.project_images;
create policy "Public can read" on public.project_images
  for select to anon, authenticated using (exists (select 1 from public.projects p where p.id = project_id));

drop policy if exists "Public can read" on public.project_tools;
create policy "Public can read" on public.project_tools
  for select to anon, authenticated using (exists (select 1 from public.projects p where p.id = project_id));

drop policy if exists "Public can read" on public.service_projects;
create policy "Public can read" on public.service_projects
  for select to anon, authenticated using (
    exists (select 1 from public.projects p where p.id = project_id)
    and exists (select 1 from public.services s where s.id = service_id)
  );

create or replace function public.set_project_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if to_jsonb(new) - 'display_order' - 'updated_at' is distinct from to_jsonb(old) - 'display_order' - 'updated_at' then
    new.updated_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
  for each row execute function public.set_project_updated_at();

create or replace function public.save_project(project jsonb, images jsonb, tools bigint[])
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  project_id_saved bigint := (project ->> 'id')::bigint;
  cover jsonb;
  cover_url text;
  old_cover text;
  old_image text;
  featured boolean := coalesce((project ->> 'is_featured')::boolean, false);
begin
  if not public.is_admin() then
    raise exception 'Only the admin can save projects' using errcode = '42501';
  end if;

  select value into cover from jsonb_array_elements(images) where (value ->> 'is_cover')::boolean limit 1;
  cover_url := cover ->> 'image_url';

  if project_id_saved is null then
    insert into public.projects (
      category_id, title, slug, short_description, role, target_audience, status, live_url, github_url, external_url,
      is_featured, home_section, thumbnail_url, image_url, image_width, image_height, alt_text, display_order
    ) values (
      (project ->> 'category_id')::bigint, project ->> 'title', project ->> 'slug', project ->> 'short_description',
      project ->> 'role', project ->> 'target_audience', project ->> 'status', project ->> 'live_url',
      project ->> 'github_url', project ->> 'external_url', featured, case when featured then 'work' end,
      cover_url, cover_url, (cover ->> 'width')::int, (cover ->> 'height')::int, project ->> 'title',
      (select coalesce(max(display_order), -1) + 1 from public.projects)
    ) returning id into project_id_saved;
  else
    select thumbnail_url, image_url into old_cover, old_image from public.projects where id = project_id_saved;
    update public.projects set
      category_id = (project ->> 'category_id')::bigint,
      title = project ->> 'title',
      alt_text = case when title = project ->> 'title' then alt_text else project ->> 'title' end,
      slug = project ->> 'slug',
      short_description = project ->> 'short_description',
      role = project ->> 'role',
      target_audience = project ->> 'target_audience',
      status = project ->> 'status',
      live_url = project ->> 'live_url',
      github_url = project ->> 'github_url',
      external_url = project ->> 'external_url',
      is_featured = featured,
      home_section = case when featured then coalesce(home_section, 'work') end,
      updated_at = now()
    where id = project_id_saved;
    if not found then
      raise exception 'This project does not exist' using errcode = 'P0002';
    end if;
    if cover_url is distinct from old_cover
      or not exists (select 1 from jsonb_array_elements(images) where value ->> 'image_url' = old_image) then
      update public.projects set
        thumbnail_url = cover_url,
        image_url = cover_url,
        image_width = (cover ->> 'width')::int,
        image_height = (cover ->> 'height')::int,
        alt_text = project ->> 'title'
      where id = project_id_saved;
    end if;
  end if;

  delete from public.project_images i
  where i.project_id = project_id_saved
    and not exists (select 1 from jsonb_array_elements(images) where (value ->> 'id')::bigint = i.id);

  update public.project_images i set
    image_url = n.value ->> 'image_url',
    storage_path = n.value ->> 'storage_path',
    caption = n.value ->> 'caption',
    alt_text = n.value ->> 'alt_text',
    width = (n.value ->> 'width')::int,
    height = (n.value ->> 'height')::int,
    is_cover = (n.value ->> 'is_cover')::boolean,
    display_order = n.ordinality - 1
  from jsonb_array_elements(images) with ordinality n
  where i.id = (n.value ->> 'id')::bigint and i.project_id = project_id_saved;

  insert into public.project_images (project_id, image_url, storage_path, caption, alt_text, width, height, is_cover, display_order)
  select project_id_saved, n.value ->> 'image_url', n.value ->> 'storage_path', n.value ->> 'caption', n.value ->> 'alt_text',
    (n.value ->> 'width')::int, (n.value ->> 'height')::int, (n.value ->> 'is_cover')::boolean, n.ordinality - 1
  from jsonb_array_elements(images) with ordinality n
  where n.value ->> 'id' is null;

  if not exists (select 1 from public.project_images where project_id = project_id_saved and gallery_order is not null) then
    update public.project_images set
      gallery_order = (select coalesce(max(gallery_order), -1) + 1 from public.project_images)
    where project_id = project_id_saved and is_cover;
  end if;

  delete from public.project_tools where project_id = project_id_saved and tool_id <> all (tools);
  insert into public.project_tools (project_id, tool_id)
  select project_id_saved, unnest(tools) on conflict do nothing;

  return project_id_saved;
end;
$$;

revoke all on function public.save_project(jsonb, jsonb, bigint[]) from public, anon;
grant execute on function public.save_project(jsonb, jsonb, bigint[]) to authenticated;

drop policy if exists "Anyone can send a message" on public.contact_messages;
create policy "Anyone can send a message" on public.contact_messages
  for insert to anon, authenticated with check (
    is_read = false
    and is_resolved = false
    and char_length(trim(name)) between 2 and 80
    and char_length(email) <= 120
    and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
    and char_length(coalesce(project_type, '')) <= 80
    and char_length(coalesce(subject, '')) <= 120
    and char_length(trim(message)) between 10 and 3000
  );

create or replace function public.slow_down_messages()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  new.created_at = now();
  if (select count(*) from public.contact_messages
      where lower(email) = lower(new.email) and created_at > now() - interval '10 minutes') >= 3
    or (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'Too many messages. Try again later.' using errcode = 'P0001', hint = 'slow_down';
  end if;
  return new;
end;
$$;

revoke all on function public.slow_down_messages() from public, anon, authenticated;
drop trigger if exists contact_messages_slow_down on public.contact_messages;
create trigger contact_messages_slow_down before insert on public.contact_messages
  for each row execute function public.slow_down_messages();

create index if not exists contact_messages_created_at on public.contact_messages (created_at desc);
create index if not exists projects_status_order on public.projects (status, display_order);

commit;

notify pgrst, 'reload schema';
