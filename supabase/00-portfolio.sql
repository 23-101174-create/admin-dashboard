begin;

do $$
begin
  if to_regnamespace('backup_old') is not null then
    raise exception 'This migration has already been applied. Nothing was changed.';
  end if;
end $$;

create schema backup_old;

do $$
declare
  t record;
begin
  for t in
    select c.relname, c.relkind
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm')
  loop
    if t.relkind = 'v' then
      execute format('alter view public.%I set schema backup_old', t.relname);
    elsif t.relkind = 'm' then
      execute format('alter materialized view public.%I set schema backup_old', t.relname);
    else
      execute format('alter table public.%I set schema backup_old', t.relname);
    end if;
  end loop;
end $$;

revoke all on schema backup_old from public, anon, authenticated;

create table public.admins (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  description text,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;

create table public.projects (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id) on delete restrict,
  title text not null,
  slug text not null unique,
  short_description text,
  intro text,
  overview text,
  purpose text,
  target_audience text,
  role text,
  outcome text,
  goals text[] not null default '{}',
  case_study jsonb,
  series text,
  thumbnail_url text,
  image_url text,
  image_width int,
  image_height int,
  alt_text text,
  home_section text check (home_section in ('hero', 'work')),
  is_featured boolean not null default false,
  resume_order int,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.projects enable row level security;

create table public.project_images (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects (id) on delete cascade,
  image_url text not null,
  storage_path text,
  alt_text text,
  caption text,
  width int,
  height int,
  is_cover boolean not null default false,
  is_final boolean not null default false,
  gallery_order int,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (project_id, image_url)
);
alter table public.project_images enable row level security;

create table public.tools (
  id bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  category text not null check (category in ('Design', 'Build')),
  icon_url text,
  icon_name text,
  brand_color text,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.tools enable row level security;

create table public.project_tools (
  project_id bigint not null references public.projects (id) on delete cascade,
  tool_id bigint not null references public.tools (id) on delete cascade,
  primary key (project_id, tool_id)
);
alter table public.project_tools enable row level security;

create table public.profile (
  id int primary key default 1 check (id = 1),
  full_name text not null,
  title text,
  email text,
  phone text,
  location text,
  university text,
  intro text,
  bio text,
  goal text,
  resume_summary text,
  resume_intro text,
  focus_areas text[] not null default '{}',
  cv_url text,
  updated_at timestamptz not null default now()
);
alter table public.profile enable row level security;

create table public.social_links (
  id bigint generated always as identity primary key,
  platform text not null unique,
  url text not null,
  display_order int not null default 0
);
alter table public.social_links enable row level security;

create table public.case_studies (
  id bigint generated always as identity primary key,
  title text not null,
  slug text not null unique,
  page_path text,
  subtitle text,
  overview jsonb,
  problem jsonb,
  needs jsonb,
  empathy_map jsonb,
  user_flow jsonb,
  screen_layers jsonb,
  colors jsonb,
  chapters jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.case_studies enable row level security;

create table public.case_study_personas (
  id bigint generated always as identity primary key,
  case_study_id bigint not null references public.case_studies (id) on delete cascade,
  name text not null,
  persona_type text,
  photo_url text,
  quote text,
  about text,
  facts jsonb,
  goals text[] not null default '{}',
  pains text[] not null default '{}',
  needs text[] not null default '{}',
  display_order int not null default 0
);
alter table public.case_study_personas enable row level security;

create table public.case_study_images (
  id bigint generated always as identity primary key,
  case_study_id bigint not null references public.case_studies (id) on delete cascade,
  kind text not null check (kind in ('screen', 'sketch', 'wireframe', 'user_flow')),
  title text,
  image_url text not null,
  storage_path text,
  width int,
  height int,
  display_order int not null default 0
);
alter table public.case_study_images enable row level security;

create table public.experiences (
  id bigint generated always as identity primary key,
  organization text not null,
  role text not null,
  kind text,
  period text,
  start_date date,
  end_date date,
  location text,
  summary text,
  highlights text[] not null default '{}',
  skills text[] not null default '{}',
  case_study_id bigint references public.case_studies (id) on delete set null,
  display_order int not null default 0
);
alter table public.experiences enable row level security;

create table public.education (
  id bigint generated always as identity primary key,
  institution text not null,
  faculty text,
  major text,
  status text,
  expected_graduation int,
  summary text,
  course_projects text[] not null default '{}',
  skills text[] not null default '{}',
  display_order int not null default 0
);
alter table public.education enable row level security;

create table public.skills (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  page text not null check (page in ('about', 'resume')),
  display_order int not null default 0,
  unique (name, page)
);
alter table public.skills enable row level security;

create table public.languages (
  id bigint generated always as identity primary key,
  name text not null unique,
  level text,
  display_order int not null default 0
);
alter table public.languages enable row level security;

create table public.interests (
  id bigint generated always as identity primary key,
  name text not null unique,
  note text,
  project_id bigint references public.projects (id) on delete set null,
  display_order int not null default 0
);
alter table public.interests enable row level security;

create table public.services (
  id bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  title_lines text[] not null default '{}',
  description text,
  deliverables text[] not null default '{}',
  category_id bigint references public.categories (id) on delete set null,
  case_study_id bigint references public.case_studies (id) on delete set null,
  link_label text,
  link_url text,
  display_order int not null default 0
);
alter table public.services enable row level security;

create table public.service_projects (
  service_id bigint not null references public.services (id) on delete cascade,
  project_id bigint not null references public.projects (id) on delete cascade,
  display_order int not null default 0,
  primary key (service_id, project_id)
);
alter table public.service_projects enable row level security;

create table public.process_steps (
  id bigint generated always as identity primary key,
  name text not null unique,
  description text,
  display_order int not null default 0
);
alter table public.process_steps enable row level security;

create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  project_type text,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

create index on public.projects (category_id);
create index on public.project_images (project_id);
create index on public.project_tools (tool_id);
create index on public.case_study_personas (case_study_id);
create index on public.case_study_images (case_study_id);
create index on public.experiences (case_study_id);
create index on public.interests (project_id);
create index on public.services (category_id);
create index on public.services (case_study_id);
create index on public.service_projects (project_id);

create trigger projects_set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();
create trigger case_studies_set_updated_at before update on public.case_studies
  for each row execute function public.set_updated_at();
create trigger profile_set_updated_at before update on public.profile
  for each row execute function public.set_updated_at();

insert into public.categories (name, slug, description, display_order) values
  ('UI/UX Design', 'ui-ux-design', 'App screens, user flows and the small choices that make an interface feel easy to use.', 0),
  ('Web Design', 'web-design', 'Websites for restaurants, tours, a music legend and an ice cream shop, designed page by page.', 1),
  ('Branding', 'branding', 'Logos, packaging, posters and merch that give a name its own look and feel.', 2),
  ('3D Modeling & Art', '3d-modeling-and-art', 'Models, materials and lighting, built from scratch and rendered in 3D.', 3);

insert into public.projects (category_id, title, slug, short_description, intro, overview, purpose, target_audience, role, outcome, goals, case_study, series, thumbnail_url, image_url, image_width, image_height, alt_text, home_section, is_featured, resume_order, display_order) values
  ((select id from public.categories where name = 'Branding'), 'El Gouna cap', 'el-gouna-cap', 'Part of a visual identity for El Gouna, taking the arch logo off the screen and onto merchandise people can wear.', null, null, null, 'Visitors coming to El Gouna and the people who live and work there.', 'I designed the El Gouna pieces you see here and placed them on the cap, billboard and poster mockups.', null, array['Give El Gouna one mark people can spot from far away, built around the arch shape.', 'Keep the same arch and warm colours on everything, from a small cap to a big billboard.', 'Show how the identity looks in real places, not only on a blank page.'], '{"concept":[["The arch","The logo is an arch with a blue window in the middle, a simple shape that works big or small."],["Warm and calm","Sandy browns and soft orange sit next to the sea blue, so the brand feels like the town."],["Out in the world","Each piece shows the brand somewhere real: on a cap, on a street billboard and framed on a wall."]]}'::jsonb, 'El Gouna', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-01.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-01.png', 826, 549, 'El Gouna cap', 'hero', true, null, 0),
  ((select id from public.categories where name = 'Branding'), 'El Gouna billboard', 'el-gouna-billboard', 'An outdoor ad from the El Gouna identity, built to welcome visitors with the town''s colours and its marina.', null, null, null, 'Visitors coming to El Gouna and the people who live and work there.', 'I designed the El Gouna pieces you see here and placed them on the cap, billboard and poster mockups.', null, array['Give El Gouna one mark people can spot from far away, built around the arch shape.', 'Keep the same arch and warm colours on everything, from a small cap to a big billboard.', 'Show how the identity looks in real places, not only on a blank page.'], '{"concept":[["The arch","The logo is an arch with a blue window in the middle, a simple shape that works big or small."],["Warm and calm","Sandy browns and soft orange sit next to the sea blue, so the brand feels like the town."],["Out in the world","Each piece shows the brand somewhere real: on a cap, on a street billboard and framed on a wall."]]}'::jsonb, 'El Gouna', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-02.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-02.png', 958, 637, 'El Gouna billboard', 'work', true, 2, 1),
  ((select id from public.categories where name = 'UI/UX Design'), 'Little Geniuses World', 'little-geniuses-world', 'A world for kids designed to feel friendly and fun, with soft characters and one big, clear way to start.', null, null, null, 'Young children learning to spell and count, playing with a parent nearby.', 'I designed the screens and the flow, from the welcome screen to choosing a game and the games themselves.', null, array['Make learning letters and numbers feel like playing a game.', 'Give each screen one task, so a child always knows what to do.', 'Use a friendly guide character to talk kids through the games.'], '{"concept":[["A fluffy guide","A pink, fluffy character greets the player and explains what''s next in a speech bubble."],["Lockers for levels","Games sit in colourful lockers, and the locked ones show a padlock, so progress is easy to read."],["Big, tappable pieces","Letter tiles and number buttons are large and spaced out for small fingers."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-03.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-03.png', 571, 356, 'Little Geniuses World', null, false, null, 2),
  ((select id from public.categories where name = 'Branding'), 'Mimix', 'mimix', 'A candy brand identity with a bubbly logo and loud colours, carried from the poster onto the packaging.', 'Rebranding a local brand: a new identity for MIMIX toffee, from the logo to the packaging.', 'MIMIX is a toffee line by Edita Food Industries, one of the big snack names in the Middle East. Its best known product is Caramelo, a soft and chewy caramel toffee.', 'The project was about rebranding a local brand, so I picked a sweet people already know and gave it a bolder, more playful look.', 'Children and adults alike, anyone looking for a sweet treat on the go or something to share with family and friends.', 'Everything in the brand manual is my work: the research, the logo and its variations, the colours, the type and every mockup.', 'A complete identity that works everywhere the brand shows up: the logo and its variations, the products and packaging, a billboard, posters, a bus wrap and giveaways.', array['Give a sweet people already know a bolder, more playful look.', 'Build one logo that works on wrappers, packs, posters and a bus.', 'Tie everything together with a small set of colours and one display font.'], '{"concept":[["A bubbly logo","Round, puffy letters and a candy swirl make the name feel soft and chewy, like the toffee."],["Four pinks and reds","The palette goes from a pale blush to a strong red, so it stays sweet but still loud on a shelf."],["Colour versions","Blue, purple and green versions of the logo give each flavour or pack its own look."],["Everywhere at once","The same logo travels from the wrappers to a billboard, subway posters, a bus and giveaways."]],"facts":[["Project type","Academic project"],["Course","Game UI/UX, Level III"],["Year","2023 / 2024"],["University","Egypt University of Informatics"]],"research":{"src":"https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-research.jpg","width":1600,"height":899,"points":["MIMIX Toffee is a product line by Edita Food Industries, one of the leading snack makers in the Middle East.","Its standout product is Caramelo, a soft and chewy toffee with a smooth caramel flavour.","It''s made for children and adults alike, packed for snacking on the go and for sharing.","Edita mixes traditional confectionery craft with modern production, which keeps MIMIX strong in Egypt and the region."]},"palette":["#FDE2DE","#EF4D71","#EE304D","#F59DC0"],"font":"Super Basic Regular","typography":{"src":"https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-type.jpg","width":560,"height":322},"variations":"Besides the main pink logo, the identity has blue, purple and green versions of it."}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/mimix-board.webp', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-04.png', 304, 431, 'Mimix poster', null, false, 1, 3),
  ((select id from public.categories where name = 'UI/UX Design'), 'Leo game', 'leo-game', 'A game interface that introduces Leo, the hero, and keeps the screen simple so players know what to do next.', null, null, null, 'Players of a casual, cartoon-style game.', 'I designed the character screen: the layout, the name tag and the controls around Leo.', null, array['Introduce Leo, the hero, with as little text as possible.', 'Keep the controls to the minimum: settings and one arrow to move on.'], '{"concept":[["Hero in the spotlight","Leo stands on a glowing ring in the centre, so the eye goes straight to him."],["Night and magic","A starry purple sky and a castle in the distance set the fantasy mood."],["Only what''s needed","A name tag on top, settings in the corner and a next arrow on the side, nothing more."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-05.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-05.png', 933, 600, 'Leo game', 'hero', true, null, 4),
  ((select id from public.categories where name = 'Branding'), 'Beauty Salon business cards', 'beauty-salon-business-cards', 'Business cards for Rawda''s Beauty Salon, using a soft pink palette and an R monogram to feel calm and elegant.', null, null, null, 'Clients of the salon, the people who keep the card and call to book.', 'I designed the business cards, the R monogram and the soft pink look, then showed them on mockups.', null, array['Make a small print piece that still feels elegant and personal.', 'Use the front and back of the card as two halves of the same brand.', 'Keep the contact details easy to read at a glance.'], '{"concept":[["The R monogram","A flowing script R carries the name on its own, so the back of the card needs nothing else."],["Blush tones","Two pinks and white keep it soft, which suits a beauty salon."],["Clear details","Phone, email, website and address each get an icon and their own line."]]}'::jsonb, 'Beauty Salon', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-06.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-06.png', 394, 295, 'Rawda''s Beauty Salon cards', null, false, null, 5),
  ((select id from public.categories where name = 'Branding'), 'Beauty Salon card mockup', 'beauty-salon-card-mockup', 'The salon identity in use, showing how the front and back of the card work together as one brand.', null, null, null, 'Clients of the salon, the people who keep the card and call to book.', 'I designed the business cards, the R monogram and the soft pink look, then showed them on mockups.', null, array['Make a small print piece that still feels elegant and personal.', 'Use the front and back of the card as two halves of the same brand.', 'Keep the contact details easy to read at a glance.'], '{"concept":[["The R monogram","A flowing script R carries the name on its own, so the back of the card needs nothing else."],["Blush tones","Two pinks and white keep it soft, which suits a beauty salon."],["Clear details","Phone, email, website and address each get an icon and their own line."]]}'::jsonb, 'Beauty Salon', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-07.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-07.png', 390, 293, 'Rawda''s Beauty Salon card', 'work', true, null, 6),
  ((select id from public.categories where name = 'Web Design'), 'Fruzzy', 'fruzzy', 'A website for an ice cream shop where the main idea is building your own scoop, with bold colours to match the brand.', null, null, null, 'Ice cream lovers ordering online, from kids picking toppings to parents buying for the family.', 'I designed the website pages: the home page, the deals, the brand story and the community section.', null, array['Turn picking an ice cream into something you build yourself.', 'Lead visitors from the first screen straight to the flavours.', 'Give the shop a story and a community, not only a menu.'], '{"concept":[["Build your scoop","The headline ''Build Your Magical Scoop!'' and the Explore Flavors button make the main idea clear."],["Berry red and pink","A diagonal split of deep red and soft pink gives the page energy and matches the ice cream."],["Fruit in the air","Strawberries, blueberries and watermelon fly around the cone to show what goes into it."],["More than a shop","Pages like How Fruzzy Began and Be Part of the Fruzzy Family give the brand a voice."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-08.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-08.png', 688, 628, 'Fruzzy', null, false, null, 7),
  ((select id from public.categories where name = 'UI/UX Design'), 'TV home screen', 'tv-home-screen', 'A smart TV home screen that brings a featured movie, recent picks and streaming apps together in one place.', null, null, null, 'People watching movies and shows on a smart TV.', 'I designed the home screen layout and how the rows of content sit together.', null, array['Put what to watch next, what you watched and your apps on one screen.', 'Make it easy to move around with a remote.'], '{"concept":[["A featured hero","One big movie fills the top with a single Learn More button."],["Rows you can scan","Recent picks sit in one row and streaming apps in another, each easy to move along."],["Simple top bar","Home, Movies and TV Shows, plus search and settings, are all you need to get around."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-09.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-09.png', 683, 381, 'TV home screen', 'work', true, null, 8),
  ((select id from public.categories where name = 'UI/UX Design'), 'Netflix profiles', 'netflix-profiles', 'My take on the Netflix profile screen, putting the featured show right behind the profile picker.', null, null, null, 'Netflix viewers who share an account with family or friends.', 'This is my own redesign of the screen: the layout, the profile column and the featured show behind it.', null, array['Make the profile screen feel less empty by showing what''s on Netflix right now.', 'Keep choosing or adding a profile as the first and clearest action.'], '{"concept":[["Profiles on the side","Profiles stack in a column on the left, with a plus button to add a new one."],["A show behind it","A featured series fills the background with its genres and a Top 10 badge."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-10.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-10.png', 682, 384, 'Netflix profiles', null, false, null, 9),
  ((select id from public.categories where name = 'Web Design'), 'Grills and Casseroles', 'grills-and-casseroles', 'A restaurant website built around the food, leading visitors from the menu to booking a table.', null, null, null, 'Hungry guests looking at the menu online, ordering or booking a table.', 'I designed the website pages, including the menu and about us pages.', null, array['Let the food sell the restaurant from the first scroll.', 'Make the menu, reviews and reservations easy to reach.', 'Serve both English and Arabic speaking guests.'], '{"concept":[["Food photography","A close-up of grilled skewers fills the menu page and does most of the talking."],["Everything in the bar","Menu, reviews, gallery, reservations, kids menu, about and contact are all one click away."],["Two languages","An Arabic switch in the corner lets guests read the site in the language they prefer."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-12.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-12.png', 533, 362, 'Grills and Casseroles', 'work', true, null, 10),
  ((select id from public.categories where name = 'Web Design'), 'Beauty store', 'beauty-store', 'A skincare store landing page with a warm, rosy look and a single clear call to start shopping.', null, null, null, 'People shopping for skincare online.', 'I designed the landing page and the featured products section.', null, array['Make skincare feel warm and inviting, not clinical.', 'Lead visitors to one action: Shop Now.', 'Show offers and featured products without crowding the page.'], '{"concept":[["Rosy mood","Roses, soft light and warm pink tones set a gentle, feminine feel."],["One big promise","''Glow like never before!'' sits right in the middle with a single Shop Now button."],["Short menu","Products, Offers and Coupons are the only links, so shoppers don''t get lost."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-13.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-13.png', 573, 381, 'Beauty store', 'hero', true, null, 11),
  ((select id from public.categories where name = 'Web Design'), 'Egypt Wonders Tours', 'egypt-wonders-tours', 'A travel website for a tours company, designed to inspire visitors with Egypt and lead them to book a trip.', null, null, null, 'Tourists planning a trip to Egypt and looking for a tours company to book with.', 'I designed the website pages: the home page, about, destinations, the name game, booking and contact.', null, array['Make people want to visit Egypt before they read a single price.', 'Guide visitors from exploring places to booking a trip.', 'Add something playful that keeps people on the site a bit longer.'], '{"concept":[["Big places first","Each page opens on a full photo of Egypt, so the country sells itself."],["Destinations at a glance","Taba, Al-Alamein, Aswan, Alexandria, the Pyramids and Luxor sit together as photo tiles."],["A name in hieroglyphs","Visitors can type their name and see it written in hieroglyphs, a small game that fits the topic."],["One clear action","The booking page keeps the same look but focuses on one thing: Book your trip now."]]}'::jsonb, 'Egypt Wonders Tours', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-14.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-14.png', 592, 390, 'Egypt Wonders Tours', 'work', true, 3, 12),
  ((select id from public.categories where name = 'UI/UX Design'), 'Book your trip', 'book-your-trip', 'The booking page of the Egypt Wonders Tours website, keeping the same look while focusing on one action.', null, null, null, 'Tourists planning a trip to Egypt and looking for a tours company to book with.', 'I designed the website pages: the home page, about, destinations, the name game, booking and contact.', null, array['Make people want to visit Egypt before they read a single price.', 'Guide visitors from exploring places to booking a trip.', 'Add something playful that keeps people on the site a bit longer.'], '{"concept":[["Big places first","Each page opens on a full photo of Egypt, so the country sells itself."],["Destinations at a glance","Taba, Al-Alamein, Aswan, Alexandria, the Pyramids and Luxor sit together as photo tiles."],["A name in hieroglyphs","Visitors can type their name and see it written in hieroglyphs, a small game that fits the topic."],["One clear action","The booking page keeps the same look but focuses on one thing: Book your trip now."]]}'::jsonb, 'Egypt Wonders Tours', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-15.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-15.png', 526, 352, 'Book your trip', 'hero', true, null, 13),
  ((select id from public.categories where name = 'Web Design'), 'Umm Kulthum', 'umm-kulthum', 'A tribute website to Umm Kulthum, using a vintage paper style and records to bring her era to the screen.', null, null, null, 'Fans of Umm Kulthum and people curious about classic Egyptian music.', 'I designed the tribute website: the collage style, the layout and the music player.', null, array['Celebrate Umm Kulthum in a way that feels like her era.', 'Let visitors listen while they explore her story and songs.'], '{"concept":[["A vintage collage","Old paper, vinyl records, a cassette and torn lyric notes make the page feel like a scrapbook."],["Her words in Arabic","Lines from her songs appear in Arabic on paper scraps around her photo."],["Music on the page","A play and pause button sits in the top bar so her voice can play in the background."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-16.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-16.png', 501, 375, 'Umm Kulthum', null, false, null, 14),
  ((select id from public.categories where name = 'Web Design'), 'Macan restaurant', 'macan-restaurant', 'A warm, moody restaurant website for Macan that shows its menu and makes reservations easy to find.', null, null, null, 'Guests planning a dinner out and checking the menu before they book.', 'I designed the restaurant website and its home page.', null, array['Give the restaurant a warm, evening dining mood online.', 'Keep the menu and reservations easy to find.'], '{"concept":[["Dark and golden","A dim dining room photo with gold text feels cosy and a bit fancy."],["Logo in the middle","The Macan logo sits in the centre of the menu bar, between the links."],["A warm welcome","''From Our Kitchen to Your Heart'' and a short welcome note set the tone before you explore."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-17.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-17.png', 559, 362, 'Macan restaurant', 'work', true, null, 15),
  ((select id from public.categories where name = 'Web Design'), 'City Arcade', 'city-arcade', 'A real estate website where the property search by location, type and budget is the first thing you see.', null, null, null, 'People looking to buy or rent a property.', 'I designed the real estate website''s home page and its search.', null, array['Help people find a home by location, type and budget right away.', 'Show the kind of homes on offer with one strong photo.'], '{"concept":[["Search first","The search bar sits on top of the hero with three simple filters and one button."],["A dream home","A modern villa by the sea fills the screen to show the quality of the listings."],["Light and clean","Thin type and a sky blue background keep the page calm and open."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-18.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-18.png', 605, 374, 'City Arcade', null, false, null, 16),
  ((select id from public.categories where name = 'Branding'), 'El Gouna frame', 'el-gouna-frame', 'A framed poster from the El Gouna identity, showing the coastline from above in the brand''s blue tones.', null, null, null, 'Visitors coming to El Gouna and the people who live and work there.', 'I designed the El Gouna pieces you see here and placed them on the cap, billboard and poster mockups.', null, array['Give El Gouna one mark people can spot from far away, built around the arch shape.', 'Keep the same arch and warm colours on everything, from a small cap to a big billboard.', 'Show how the identity looks in real places, not only on a blank page.'], '{"concept":[["The arch","The logo is an arch with a blue window in the middle, a simple shape that works big or small."],["Warm and calm","Sandy browns and soft orange sit next to the sea blue, so the brand feels like the town."],["Out in the world","Each piece shows the brand somewhere real: on a cap, on a street billboard and framed on a wall."]]}'::jsonb, 'El Gouna', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-19.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-19.png', 382, 286, 'El Gouna frame', 'hero', true, null, 17),
  ((select id from public.categories where name = 'UI/UX Design'), 'Spotify', 'spotify', 'My take on the Spotify desktop app, organising playlists, top mixes and recently played artists.', null, null, null, 'Spotify listeners on desktop.', 'This is my own take on the Spotify desktop app: I designed the home and playlist screens.', null, array['Organise a busy music library so the right playlist is quick to find.', 'Put the listener''s own mixes and recent artists up front.'], '{"concept":[["A playlist hero","The top of the page gives one playlist a big photo, its title and song count."],["Mixes and recents","Your top mixes and recently played artists sit in two clear rows underneath."],["Familiar but mine","The green upgrade button and dark theme keep it Spotify, while the layout is my own."]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-11.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-11.png', 408, 335, 'Spotify', null, false, 4, 18),
  ((select id from public.categories where name = '3D Modeling & Art'), 'Glass Perfume', 'glass-perfume', 'A perfume bottle modelled in Blender, with a glass body, pink liquid and a silver cap, rendered as a product shot.', null, null, null, null, 'I modelled the bottle and cap, set up the glass and liquid materials and lit and rendered the scene in Blender.', null, array['Model a glass bottle and make the glass and liquid read as real.', 'Present it like a product shot you could use in an ad.'], '{"concept":[["Glass and liquid","A clear glass body, pink perfume inside and a silver cap, each with its own material."],["Product stage","The bottle stands on a white block, the way products are shown in ads."],["Outdoor setting","A soft, out-of-focus field and houses behind it keep the focus on the bottle."]],"facts":[["Software","Blender"],["Blender version","3.6"]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/perfume-card.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/perfume.jpg', 1600, 900, 'Glass Perfume', null, false, null, 19),
  ((select id from public.categories where name = '3D Modeling & Art'), 'Drone', 'drone', 'A quadcopter drone modelled in Blender, from the four rotors down to the camera hanging underneath.', null, null, null, null, 'I modelled the drone, set up its materials and lit and rendered it in Blender.', null, array['Model a drone with all its main parts: body, arms, rotors and camera.', 'Render it clearly so every part can be read.'], '{"concept":[["Four arms, four rotors","An X-shaped body with a rotor and blades at the end of each arm."],["Camera underneath","A square frame hangs below the body and holds the camera."],["Simple studio","A plain grey room puts all the attention on the black drone and its shape."]],"facts":[["Software","Blender"],["Blender version","3.6"]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/drone-card.jpg', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/drone.jpg', 1600, 900, 'Drone', null, false, null, 20),
  ((select id from public.categories where name = '3D Modeling & Art'), 'Robot', 'robot', 'A friendly little robot modelled in Blender from a 2D reference, then lit and rendered in a clean studio.', null, null, null, null, 'I modelled the robot from the reference image, then set up its materials, lights and render in Blender.', null, array['Turn a flat 2D robot reference into a 3D character.', 'Keep it cute and simple, with clean round shapes.'], '{"concept":[["From a reference","The model started from a 2D robot illustration and was built up in 3D."],["Round and friendly","A big visor with two eyes, ear pieces and a rounded body make it feel cute."],["Studio backdrop","A white curved backdrop and soft shadow keep the render clean."]],"facts":[["Software","Blender"]],"reference":{"src":"https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/robot-reference.jpg","width":740,"height":740}}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/robot-card.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/robot.jpg', 1600, 900, 'Robot', null, false, 5, 21),
  ((select id from public.categories where name = '3D Modeling & Art'), '3D Car Game', 'car-game', 'A red low-poly car modelled in Blender for a 3D car game, rendered from four angles with its headlights on.', null, null, null, null, 'I modelled the car, set up its materials and lights and rendered it in Blender for the 3D car game.', null, array['Model a car that can be used in a 3D car game.', 'Render it from different angles to show the whole model.'], '{"concept":[["Low-poly shape","A simple, blocky body keeps the car light enough to use in a game."],["Lights on","The headlights glow and light up the floor in front of the car."],["Four angles","Front, three-quarter and side views show the full model."]],"facts":[["Software","Blender"],["Blender version","3.6"]],"links":[{"label":"Play the game","href":"https://3d-car-game-rawda.netlify.app"}]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-card.jpg', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-2.jpg', 1600, 900, '3D Car Game', null, false, null, 22),
  ((select id from public.categories where name = '3D Modeling & Art'), 'Low-Poly Game House', 'game-house', 'A low-poly, game-ready house on a wooden deck, with a fence, stairs and warm lit windows, rendered from seven angles.', null, null, null, null, 'I modelled the house, set up its materials and lights and rendered it from seven angles in Blender.', null, array['Build a low-poly house that is ready to use in a game.', 'Show the model from every side.'], '{"concept":[["Low poly, game-ready","Simple shapes and few details keep the model light enough for a game."],["A house on a deck","The house sits on a raised wooden deck with a fence, stairs and a chimney."],["Lit windows","Warm light glows from the windows, so the house feels lived in."]],"facts":[["Software","Blender"]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-card.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-1.jpg', 1600, 900, 'Low-Poly Game House', null, false, null, 23),
  ((select id from public.categories where name = '3D Modeling & Art'), 'Exhibition Booth', 'exhibition-booth', 'An exhibition booth for a luxury brand, with curved arches, a lounge, a reception desk and a screen stand.', null, null, null, null, 'I designed and modelled the booth and its furniture, set up materials and lights and rendered it in Blender.', null, array['Design and model a full exhibition booth for a luxury brand.', 'Show the space from different angles and up close.'], '{"concept":[["Curved arches","Two wooden arches frame the booth and make it stand out on a show floor."],["A place to sit","Lounge chairs and a small table invite visitors in, next to a reception desk."],["The brand on show","The LUXURY logo sits on the back wall and on the desk."],["Depth of field","A close-up render uses depth of field to focus on the table and blur the chairs behind."]],"facts":[["Software","Blender"],["Blender version","3.6"]]}'::jsonb, null, 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-card.png', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-1.jpg', 1600, 900, 'Exhibition Booth', null, false, null, 24);

insert into public.project_images (project_id, image_url, storage_path, alt_text, caption, width, height, is_cover, is_final, gallery_order, display_order) values
  ((select id from public.projects where slug = 'el-gouna-cap'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-01.png', 'portfolio/projects/project-01.png', 'El Gouna cap', null, 826, 549, true, false, 0, 0),
  ((select id from public.projects where slug = 'el-gouna-cap'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/gouna-cap-grey.jpg', 'portfolio/details/gouna-cap-grey.jpg', 'El Gouna cap: Cap, grey version', 'Cap, grey version', 1600, 1066, false, false, null, 1),
  ((select id from public.projects where slug = 'el-gouna-cap'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-02.png', 'portfolio/projects/project-02.png', 'El Gouna cap: Billboard', 'Billboard', 958, 637, false, false, null, 2),
  ((select id from public.projects where slug = 'el-gouna-cap'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-19.png', 'portfolio/projects/project-19.png', 'El Gouna cap: Framed poster', 'Framed poster', 382, 286, false, false, null, 3),
  ((select id from public.projects where slug = 'el-gouna-cap'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/gouna-poster.jpg', 'portfolio/details/gouna-poster.jpg', 'El Gouna cap: Street poster', 'Street poster', 1400, 932, false, true, null, 4),
  ((select id from public.projects where slug = 'el-gouna-billboard'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-02.png', 'portfolio/projects/project-02.png', 'El Gouna billboard', null, 958, 637, true, false, 1, 0),
  ((select id from public.projects where slug = 'el-gouna-billboard'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/gouna-cap-grey.jpg', 'portfolio/details/gouna-cap-grey.jpg', 'El Gouna billboard: Cap, grey version', 'Cap, grey version', 1600, 1066, false, false, null, 1),
  ((select id from public.projects where slug = 'el-gouna-billboard'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-01.png', 'portfolio/projects/project-01.png', 'El Gouna billboard: Cap', 'Cap', 826, 549, false, false, null, 2),
  ((select id from public.projects where slug = 'el-gouna-billboard'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-19.png', 'portfolio/projects/project-19.png', 'El Gouna billboard: Framed poster', 'Framed poster', 382, 286, false, false, null, 3),
  ((select id from public.projects where slug = 'el-gouna-billboard'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/gouna-poster.jpg', 'portfolio/details/gouna-poster.jpg', 'El Gouna billboard: Street poster', 'Street poster', 1400, 932, false, true, null, 4),
  ((select id from public.projects where slug = 'little-geniuses-world'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-03.png', 'portfolio/projects/project-03.png', 'Little Geniuses World', null, 571, 356, true, false, 8, 0),
  ((select id from public.projects where slug = 'little-geniuses-world'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/geniuses-hello.png', 'portfolio/details/geniuses-hello.png', 'Little Geniuses World: Meet the guide', 'Meet the guide', 669, 417, false, false, null, 1),
  ((select id from public.projects where slug = 'little-geniuses-world'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/geniuses-pencils.png', 'portfolio/details/geniuses-pencils.png', 'Little Geniuses World: Choose a game', 'Choose a game', 660, 413, false, false, null, 2),
  ((select id from public.projects where slug = 'little-geniuses-world'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/geniuses-spell.png', 'portfolio/details/geniuses-spell.png', 'Little Geniuses World: Spelling game', 'Spelling game', 345, 215, false, false, null, 3),
  ((select id from public.projects where slug = 'little-geniuses-world'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/geniuses-count.png', 'portfolio/details/geniuses-count.png', 'Little Geniuses World: Counting game', 'Counting game', 402, 253, false, false, null, 4),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/mimix-board.webp', 'portfolio/projects/mimix-board.webp', 'Mimix poster', null, 2000, 1040, true, false, 2, 0),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-04.png', 'portfolio/projects/project-04.png', 'Mimix poster', null, 304, 431, false, false, null, 1),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-04.jpg', 'portfolio/details/mimix-04.jpg', 'Mimix: Logo and its variations', 'Logo and its variations', 1700, 1349, false, false, null, 2),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-05.jpg', 'portfolio/details/mimix-05.jpg', 'Mimix: Products', 'Products', 1595, 1161, false, false, null, 3),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-06.jpg', 'portfolio/details/mimix-06.jpg', 'Mimix: Packaging', 'Packaging', 980, 1143, false, false, null, 4),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-08.jpg', 'portfolio/details/mimix-08.jpg', 'Mimix: Subway posters', 'Subway posters', 1700, 1224, false, false, 3, 5),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-10.jpg', 'portfolio/details/mimix-10.jpg', 'Mimix: Bus ad', 'Bus ad', 1512, 850, false, true, 4, 6),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-11.jpg', 'portfolio/details/mimix-11.jpg', 'Mimix: Giveaways', 'Giveaways', 723, 1131, false, false, null, 7),
  ((select id from public.projects where slug = 'mimix'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/mimix-12.jpg', 'portfolio/details/mimix-12.jpg', 'Mimix: Giveaways', 'Giveaways', 1066, 1308, false, false, null, 8),
  ((select id from public.projects where slug = 'leo-game'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-05.png', 'portfolio/projects/project-05.png', 'Leo game', null, 933, 600, true, false, 9, 0),
  ((select id from public.projects where slug = 'beauty-salon-business-cards'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-06.png', 'portfolio/projects/project-06.png', 'Rawda''s Beauty Salon cards', null, 394, 295, true, false, 5, 0),
  ((select id from public.projects where slug = 'beauty-salon-business-cards'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-07.png', 'portfolio/projects/project-07.png', 'Beauty Salon business cards: Front and back', 'Front and back', 390, 293, false, false, null, 1),
  ((select id from public.projects where slug = 'beauty-salon-card-mockup'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-07.png', 'portfolio/projects/project-07.png', 'Rawda''s Beauty Salon card', null, 390, 293, true, false, 6, 0),
  ((select id from public.projects where slug = 'beauty-salon-card-mockup'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-06.png', 'portfolio/projects/project-06.png', 'Beauty Salon card mockup: Business cards', 'Business cards', 394, 295, false, false, null, 1),
  ((select id from public.projects where slug = 'fruzzy'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-08.png', 'portfolio/projects/project-08.png', 'Fruzzy', null, 688, 628, true, false, 14, 0),
  ((select id from public.projects where slug = 'fruzzy'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/fruzzy-deals.png', 'portfolio/details/fruzzy-deals.png', 'Fruzzy: Sweet deals', 'Sweet deals', 616, 280, false, false, null, 1),
  ((select id from public.projects where slug = 'fruzzy'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/fruzzy-story.png', 'portfolio/details/fruzzy-story.png', 'Fruzzy: How Fruzzy began', 'How Fruzzy began', 522, 344, false, false, null, 2),
  ((select id from public.projects where slug = 'fruzzy'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/fruzzy-family.png', 'portfolio/details/fruzzy-family.png', 'Fruzzy: Join the Fruzzy family', 'Join the Fruzzy family', 498, 309, false, false, null, 3),
  ((select id from public.projects where slug = 'fruzzy'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/fruzzy-laptop.png', 'portfolio/details/fruzzy-laptop.png', 'Fruzzy: On a laptop', 'On a laptop', 944, 641, false, true, null, 4),
  ((select id from public.projects where slug = 'tv-home-screen'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-09.png', 'portfolio/projects/project-09.png', 'TV home screen', null, 683, 381, true, false, 10, 0),
  ((select id from public.projects where slug = 'netflix-profiles'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-10.png', 'portfolio/projects/project-10.png', 'Netflix profiles', null, 682, 384, true, false, 11, 0),
  ((select id from public.projects where slug = 'grills-and-casseroles'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-12.png', 'portfolio/projects/project-12.png', 'Grills and Casseroles', null, 533, 362, true, false, 15, 0),
  ((select id from public.projects where slug = 'grills-and-casseroles'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/grills-about.png', 'portfolio/details/grills-about.png', 'Grills and Casseroles: About us', 'About us', 404, 274, false, false, null, 1),
  ((select id from public.projects where slug = 'beauty-store'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-13.png', 'portfolio/projects/project-13.png', 'Beauty store', null, 573, 381, true, false, 16, 0),
  ((select id from public.projects where slug = 'beauty-store'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/beauty-products.png', 'portfolio/details/beauty-products.png', 'Beauty store: Featured products', 'Featured products', 505, 555, false, false, null, 1),
  ((select id from public.projects where slug = 'beauty-store'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/beauty-laptop.png', 'portfolio/details/beauty-laptop.png', 'Beauty store: On a laptop', 'On a laptop', 881, 584, false, true, null, 2),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-14.png', 'portfolio/projects/project-14.png', 'Egypt Wonders Tours', null, 592, 390, true, false, 17, 0),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-about.png', 'portfolio/details/egypt-about.png', 'Egypt Wonders Tours: About Egypt', 'About Egypt', 683, 241, false, false, null, 1),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-places.png', 'portfolio/details/egypt-places.png', 'Egypt Wonders Tours: Destinations', 'Destinations', 336, 298, false, false, null, 2),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-game.png', 'portfolio/details/egypt-game.png', 'Egypt Wonders Tours: Hieroglyph name game', 'Hieroglyph name game', 693, 394, false, false, null, 3),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-15.png', 'portfolio/projects/project-15.png', 'Egypt Wonders Tours: Booking page', 'Booking page', 526, 352, false, false, null, 4),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-contact.png', 'portfolio/details/egypt-contact.png', 'Egypt Wonders Tours: Contact page', 'Contact page', 698, 510, false, false, null, 5),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-laptop.png', 'portfolio/details/egypt-laptop.png', 'Egypt Wonders Tours: On a laptop', 'On a laptop', 938, 636, false, true, null, 6),
  ((select id from public.projects where slug = 'book-your-trip'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-15.png', 'portfolio/projects/project-15.png', 'Book your trip', null, 526, 352, true, false, 12, 0),
  ((select id from public.projects where slug = 'book-your-trip'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-14.png', 'portfolio/projects/project-14.png', 'Book your trip: Home page', 'Home page', 592, 390, false, false, null, 1),
  ((select id from public.projects where slug = 'book-your-trip'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-about.png', 'portfolio/details/egypt-about.png', 'Book your trip: About Egypt', 'About Egypt', 683, 241, false, false, null, 2),
  ((select id from public.projects where slug = 'book-your-trip'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-places.png', 'portfolio/details/egypt-places.png', 'Book your trip: Destinations', 'Destinations', 336, 298, false, false, null, 3),
  ((select id from public.projects where slug = 'book-your-trip'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-game.png', 'portfolio/details/egypt-game.png', 'Book your trip: Hieroglyph name game', 'Hieroglyph name game', 693, 394, false, false, null, 4),
  ((select id from public.projects where slug = 'book-your-trip'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-contact.png', 'portfolio/details/egypt-contact.png', 'Book your trip: Contact page', 'Contact page', 698, 510, false, false, null, 5),
  ((select id from public.projects where slug = 'book-your-trip'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/egypt-laptop.png', 'portfolio/details/egypt-laptop.png', 'Book your trip: On a laptop', 'On a laptop', 938, 636, false, true, null, 6),
  ((select id from public.projects where slug = 'umm-kulthum'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-16.png', 'portfolio/projects/project-16.png', 'Umm Kulthum', null, 501, 375, true, false, 18, 0),
  ((select id from public.projects where slug = 'macan-restaurant'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-17.png', 'portfolio/projects/project-17.png', 'Macan restaurant', null, 559, 362, true, false, 19, 0),
  ((select id from public.projects where slug = 'city-arcade'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-18.png', 'portfolio/projects/project-18.png', 'City Arcade', null, 605, 374, true, false, 20, 0),
  ((select id from public.projects where slug = 'el-gouna-frame'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-19.png', 'portfolio/projects/project-19.png', 'El Gouna frame', null, 382, 286, true, false, 7, 0),
  ((select id from public.projects where slug = 'el-gouna-frame'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/gouna-cap-grey.jpg', 'portfolio/details/gouna-cap-grey.jpg', 'El Gouna frame: Cap, grey version', 'Cap, grey version', 1600, 1066, false, false, null, 1),
  ((select id from public.projects where slug = 'el-gouna-frame'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-01.png', 'portfolio/projects/project-01.png', 'El Gouna frame: Cap', 'Cap', 826, 549, false, false, null, 2),
  ((select id from public.projects where slug = 'el-gouna-frame'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-02.png', 'portfolio/projects/project-02.png', 'El Gouna frame: Billboard', 'Billboard', 958, 637, false, false, null, 3),
  ((select id from public.projects where slug = 'el-gouna-frame'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/gouna-poster.jpg', 'portfolio/details/gouna-poster.jpg', 'El Gouna frame: Street poster', 'Street poster', 1400, 932, false, true, null, 4),
  ((select id from public.projects where slug = 'spotify'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/projects/project-11.png', 'portfolio/projects/project-11.png', 'Spotify', null, 408, 335, true, false, 13, 0),
  ((select id from public.projects where slug = 'spotify'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/details/spotify-playlist.png', 'portfolio/details/spotify-playlist.png', 'Spotify: Playlist page', 'Playlist page', 643, 362, false, false, null, 1),
  ((select id from public.projects where slug = 'glass-perfume'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/perfume-card.png', 'portfolio/3d/perfume-card.png', 'Glass Perfume', null, 473, 351, true, false, 21, 0),
  ((select id from public.projects where slug = 'glass-perfume'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/perfume.jpg', 'portfolio/3d/perfume.jpg', 'Glass Perfume', null, 1600, 900, false, false, null, 1),
  ((select id from public.projects where slug = 'drone'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/drone-card.jpg', 'portfolio/3d/drone-card.jpg', 'Drone', null, 1600, 900, true, false, 22, 0),
  ((select id from public.projects where slug = 'drone'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/drone.jpg', 'portfolio/3d/drone.jpg', 'Drone', null, 1600, 900, false, false, null, 1),
  ((select id from public.projects where slug = 'robot'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/robot-card.png', 'portfolio/3d/robot-card.png', 'Robot', null, 479, 413, true, false, 23, 0),
  ((select id from public.projects where slug = 'robot'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/robot.jpg', 'portfolio/3d/robot.jpg', 'Robot', null, 1600, 900, false, false, null, 1),
  ((select id from public.projects where slug = 'car-game'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-card.jpg', 'portfolio/3d/car-card.jpg', '3D Car Game', null, 1600, 900, true, false, 24, 0),
  ((select id from public.projects where slug = 'car-game'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-2.jpg', 'portfolio/3d/car-2.jpg', '3D Car Game', null, 1600, 900, false, false, null, 1),
  ((select id from public.projects where slug = 'car-game'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-cover.jpg', 'portfolio/3d/car-cover.jpg', '3D Car Game: All the angles together', 'All the angles together', 2402, 900, false, false, null, 2),
  ((select id from public.projects where slug = 'car-game'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-1.jpg', 'portfolio/3d/car-1.jpg', '3D Car Game: Front', 'Front', 1600, 900, false, false, null, 3),
  ((select id from public.projects where slug = 'car-game'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-3.jpg', 'portfolio/3d/car-3.jpg', '3D Car Game: Three-quarter view', 'Three-quarter view', 1600, 900, false, false, null, 4),
  ((select id from public.projects where slug = 'car-game'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/car-4.jpg', 'portfolio/3d/car-4.jpg', '3D Car Game: Side view', 'Side view', 1600, 900, false, true, null, 5),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-card.png', 'portfolio/3d/house-card.png', 'Low-Poly Game House', null, 382, 279, true, false, 25, 0),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-1.jpg', 'portfolio/3d/house-1.jpg', 'Low-Poly Game House', null, 1600, 900, false, false, null, 1),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-cover.jpg', 'portfolio/3d/house-cover.jpg', 'Low-Poly Game House: All the angles together', 'All the angles together', 2402, 900, false, false, null, 2),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-7.jpg', 'portfolio/3d/house-7.jpg', 'Low-Poly Game House: Front', 'Front', 1600, 900, false, false, null, 3),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-6.jpg', 'portfolio/3d/house-6.jpg', 'Low-Poly Game House: Front left', 'Front left', 1600, 900, false, false, null, 4),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-2.jpg', 'portfolio/3d/house-2.jpg', 'Low-Poly Game House: Front right', 'Front right', 1600, 900, false, false, null, 5),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-3.jpg', 'portfolio/3d/house-3.jpg', 'Low-Poly Game House: Right side', 'Right side', 1600, 900, false, false, null, 6),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-4.jpg', 'portfolio/3d/house-4.jpg', 'Low-Poly Game House: Back corner', 'Back corner', 1600, 900, false, false, null, 7),
  ((select id from public.projects where slug = 'game-house'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/house-5.jpg', 'portfolio/3d/house-5.jpg', 'Low-Poly Game House: From above', 'From above', 1600, 900, false, true, null, 8),
  ((select id from public.projects where slug = 'exhibition-booth'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-card.png', 'portfolio/3d/booth-card.png', 'Exhibition Booth', null, 490, 354, true, false, 26, 0),
  ((select id from public.projects where slug = 'exhibition-booth'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-1.jpg', 'portfolio/3d/booth-1.jpg', 'Exhibition Booth', null, 1600, 900, false, false, null, 1),
  ((select id from public.projects where slug = 'exhibition-booth'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-cover.jpg', 'portfolio/3d/booth-cover.jpg', 'Exhibition Booth: All the angles together', 'All the angles together', 2402, 900, false, false, null, 2),
  ((select id from public.projects where slug = 'exhibition-booth'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-2.jpg', 'portfolio/3d/booth-2.jpg', 'Exhibition Booth: Front left', 'Front left', 1600, 900, false, false, null, 3),
  ((select id from public.projects where slug = 'exhibition-booth'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-3.jpg', 'portfolio/3d/booth-3.jpg', 'Exhibition Booth: Side view', 'Side view', 1600, 900, false, false, null, 4),
  ((select id from public.projects where slug = 'exhibition-booth'), 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/3d/booth-focus.jpg', 'portfolio/3d/booth-focus.jpg', 'Exhibition Booth: Close-up with depth of field', 'Close-up with depth of field', 1600, 900, false, true, null, 5);

insert into public.tools (name, slug, category, icon_url, icon_name, brand_color, display_order) values
  ('Blender', 'blender', 'Design', null, 'SiBlender', '#e87d0d', 0),
  ('Figma', 'figma', 'Design', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/figma.svg', 'SiFigma', null, 1),
  ('Illustrator', 'illustrator', 'Design', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/illustrator.svg', null, null, 2),
  ('Photoshop', 'photoshop', 'Design', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/photoshop.svg', null, null, 3),
  ('Netlify', 'netlify', 'Build', null, 'SiNetlify', '#32b5b0', 4),
  ('HTML', 'html', 'Build', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/html5.svg', null, null, 5),
  ('CSS', 'css', 'Build', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/css3.svg', null, null, 6),
  ('JavaScript', 'javascript', 'Build', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/javascript.svg', null, null, 7),
  ('React', 'react', 'Build', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/react.svg', 'SiReact', null, 8),
  ('WordPress', 'wordpress', 'Build', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/tools/wordpress.svg', 'SiWordpress', null, 9),
  ('VS Code', 'vs-code', 'Build', null, 'VscVscode', null, 10),
  ('GitHub', 'github', 'Build', null, 'SiGithub', null, 11),
  ('Elementor', 'elementor', 'Build', null, 'SiElementor', null, 12),
  ('Supabase', 'supabase', 'Build', null, 'SiSupabase', null, 13);

insert into public.project_tools (project_id, tool_id) values
  ((select id from public.projects where slug = 'el-gouna-cap'), (select id from public.tools where slug = 'illustrator')),
  ((select id from public.projects where slug = 'el-gouna-billboard'), (select id from public.tools where slug = 'illustrator')),
  ((select id from public.projects where slug = 'little-geniuses-world'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'mimix'), (select id from public.tools where slug = 'illustrator')),
  ((select id from public.projects where slug = 'leo-game'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'beauty-salon-business-cards'), (select id from public.tools where slug = 'illustrator')),
  ((select id from public.projects where slug = 'beauty-salon-card-mockup'), (select id from public.tools where slug = 'illustrator')),
  ((select id from public.projects where slug = 'fruzzy'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'tv-home-screen'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'netflix-profiles'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'grills-and-casseroles'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'beauty-store'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'egypt-wonders-tours'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'book-your-trip'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'umm-kulthum'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'macan-restaurant'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'city-arcade'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'el-gouna-frame'), (select id from public.tools where slug = 'illustrator')),
  ((select id from public.projects where slug = 'spotify'), (select id from public.tools where slug = 'figma')),
  ((select id from public.projects where slug = 'glass-perfume'), (select id from public.tools where slug = 'blender')),
  ((select id from public.projects where slug = 'drone'), (select id from public.tools where slug = 'blender')),
  ((select id from public.projects where slug = 'robot'), (select id from public.tools where slug = 'blender')),
  ((select id from public.projects where slug = 'car-game'), (select id from public.tools where slug = 'blender')),
  ((select id from public.projects where slug = 'car-game'), (select id from public.tools where slug = 'netlify')),
  ((select id from public.projects where slug = 'game-house'), (select id from public.tools where slug = 'blender')),
  ((select id from public.projects where slug = 'exhibition-booth'), (select id from public.tools where slug = 'blender'));

insert into public.profile (id, full_name, title, email, phone, location, university, intro, bio, goal, resume_summary, resume_intro, focus_areas, cv_url) values
  (1, 'Rawda Ehab', 'UI/UX Designer', 'rawdaehab60@gmail.com', '+20 112 227 0301', 'New Cairo, Egypt', 'Egypt University of Informatics', 'I''m Rawda Ehab, a creative designer and developer exploring the intersection of design, technology, and human experiences. I create thoughtful digital products, expressive visual identities, and interactive websites that combine creativity with purpose.', 'I''m Rawda Ehab, a creative designer and developer studying at Egypt University of Informatics. I love exploring where design, technology and people meet. I design digital products, shape visual identities and build interactive websites that feel expressive and purposeful. My work mixes creativity, problem-solving and attention to detail, from the first idea to the final experience.', 'My goal is to keep growing as a multidisciplinary designer, creating meaningful digital experiences that bring together thoughtful design, creativity and technology. I want to keep finding new ways to solve problems through design, and build things that make a real difference for the people who use them.', 'A UI/UX designer and Digital Arts and Design student with hands-on experience in user research, wireframing, prototyping and responsive web and mobile interface design. I combine visual design with front-end development, with more interests in branding and 3D design.', 'Experience, education and skills, set on one page you can read in a minute. The projects are one click away.', array['UI/UX Design', 'Graphic Design & Branding', 'Web Design', 'Front-End Development', '3D Modeling'], 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/cv/Rawda-Ehab-CV.pdf');

insert into public.social_links (platform, url, display_order) values
  ('GitHub', 'https://github.com/23-101174-create', 0),
  ('LinkedIn', 'https://www.linkedin.com/in/rawda-ehab-27b837285/', 1),
  ('Behance', 'https://www.behance.net/rawdamohamed47', 2),
  ('YouTube', 'https://www.youtube.com/@RawdaMohamed-20y', 3);

insert into public.case_studies (title, slug, page_path, subtitle, overview, problem, needs, empathy_map, user_flow, screen_layers, colors, chapters) values
  ('CampusConnect', 'campusconnect', '/ux-case-study', 'UX case study · Finding a study group', '{"text":"CampusConnect helps students find and join study groups by matching them with classmates based on shared courses, schedules, and learning preferences.","platform":["Events","Clubs","Resources","Calendar","Notifications"]}'::jsonb, '{"title":"Finding the right study group","text":"Students often struggle to find classmates with matching courses, schedules, and learning preferences, making collaboration more difficult.","pains":[["Hard to find the right people","Students don''t know who is taking the same courses."],["Schedule mismatches","Different timetables make it hard to study together."],["Different learning styles","It''s difficult to find peers with similar study habits."],["Lack of serious commitment","Students struggle to find motivated and reliable partners."]]}'::jsonb, '{"text":"Students want an easy way to find compatible classmates, match schedules, and build productive study groups that make learning more effective.","items":[["Find relevant peers","Connect with classmates taking the same courses."],["Match schedules","Find students who are available at similar times."],["Improve learning","Collaborate to stay motivated and achieve better results."]]}'::jsonb, '[{"name":"Says","notes":["“I don''t know where to start”","“How can I join this club?”","“I want to meet new people”","“I wish everything was in one place”"]},{"name":"Thinks","notes":["I want to make new friends","I don''t want to miss campus opportunities","I hope I can fit into university life","I wish finding activities was easier"]},{"name":"Does","notes":["Searches for clubs and events","Follows university social media pages","Talks to classmates about activities","Follows student group chats"]},{"name":"Feels","notes":["Excited about university life","Excited to explore new opportunities","Nervous about meeting new people","Confused by too much information"]}]'::jsonb, '{"start":["Open CampusConnect","Welcome / splash screen","Onboarding (discover features)","Login / sign up"],"question":"New user?","profile":"Complete profile (university, major, year, interests)","hub":"Home dashboard","branches":[{"name":"Events","steps":["Browse / search events","Event details","Register / save event","Confirmation"]},{"name":"Study groups","steps":["Browse / search study groups","Group details","Join group","Group chat / discussions"]},{"name":"Clubs","steps":["Browse clubs","Club details","Join club","Club updates"]},{"name":"Resources","steps":["Browse resources","Resource details","Download / save resource"]},{"name":"Calendar","steps":["View schedule","Add to calendar","Set reminders"]},{"name":"Notifications","steps":["View all notifications","Open notification","Take action"]}],"end":["Profile","Edit profile / settings","Help & support","Log out"]}'::jsonb, '[{"name":"Greeting","text":"Maya''s photo, a good morning and a notification bell.","sketch":[9,18],"wire":[7.9,14.1],"home":[8,18.2]},{"name":"Search","text":"One bar for events, groups and clubs.","sketch":[18.5,27.5],"wire":[14.1,20.4],"home":[18.4,25.6]},{"name":"Quick access","text":"Events, groups and resources, one tap away.","sketch":[29,50],"wire":[21.6,40.9],"home":[26,44.2]},{"name":"Upcoming events","text":"What is happening, when, where, and a button to save it.","sketch":[52.5,78],"wire":[42.9,64.2],"home":[44.8,68.9]},{"name":"My study groups","text":"The groups Maya is in and how many members each one has.","wire":[66.2,91.1],"home":[69.6,90]},{"name":"Navigation","text":"Home, groups, calendar, chat and profile.","sketch":[88.5,97.5],"wire":[93,99.9],"home":[90,98.4]}]'::jsonb, '[{"hex":"#E9E1D8","name":"Background"},{"hex":"#F3EBE2","name":"Cards"},{"hex":"#7E6958","name":"Icons"},{"hex":"#8E7965","name":"Active tab"}]'::jsonb, '[{"id":"overview","name":"Overview"},{"id":"problem","name":"Problem"},{"id":"personas","name":"Personas"},{"id":"journey","name":"User journey"},{"id":"process","name":"Design process"},{"id":"final","name":"Final experience"}]'::jsonb);

insert into public.case_study_personas (case_study_id, name, persona_type, photo_url, quote, about, facts, goals, pains, needs, display_order) values
  ((select id from public.case_studies where slug = 'campusconnect'), 'Maya Hassan', 'The new student', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/maya.jpg', 'I want to enjoy university life, but I don''t know where to begin.', 'Maya is a first-year student eager to experience campus life. She wants to make friends, join clubs, and attend events, but struggles to find information and often doesn''t know where to begin.', '{"Age":"18","Gender":"Female","Year":"First year","Major":"BIS"}'::jsonb, array['Make new friends', 'Discover campus clubs', 'Attend university events', 'Feel connected to campus life'], array['Doesn''t know what activities are available', 'Often hears about events after they happen', 'Finds it difficult to find students with similar interests'], array['Connect with students', 'Timely event reminders', 'Easy club discovery'], 0),
  ((select id from public.case_studies where slug = 'campusconnect'), 'Ahmed Khaled', 'The busy senior', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/ahmed.jpg', 'I need everything organized in one place so I can focus on my work.', 'Ahmed is preparing for graduation while balancing coursework, projects, and internships. He values efficiency and wants everything organized in one place.', '{"Age":"22","Gender":"Male","Year":"Senior","Major":"CS"}'::jsonb, array['Manage academic tasks', 'Improve time management', 'Balance study and internships', 'Complete projects successfully'], array['Difficult to coordinate with teammates', 'Overwhelmed by multiple responsibilities', 'Limited time to manage tasks'], array['Smart reminders', 'Shared study resources', 'Task organization'], 1),
  ((select id from public.case_studies where slug = 'campusconnect'), 'Sara Nabil', 'The creative student', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/sara.jpg', 'Great ideas become even better when you share them with the right people.', 'Sara is a creative student who enjoys organizing university initiatives, participating in competitions, and collaborating with other students on creative projects. She is always looking for opportunities to share ideas and connect with students who have similar interests.', '{"Age":"20","Gender":"Female","Year":"Third year","Major":"Graphic design"}'::jsonb, array['Join creative projects', 'Meet students with similar interests', 'Participate in competitions', 'Build a strong student network'], array['Hard to find students with similar interests', 'Doesn''t know about new competitions', 'Misses collaboration opportunities'], array['Project collaboration', 'Student networking', 'Competition updates'], 2);

insert into public.case_study_images (case_study_id, kind, title, image_url, storage_path, width, height, display_order) values
  ((select id from public.case_studies where slug = 'campusconnect'), 'screen', 'Home screen', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/home.jpg', 'portfolio/campus/home.jpg', 876, 1905, 0),
  ((select id from public.case_studies where slug = 'campusconnect'), 'screen', 'Welcome', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/welcome.jpg', 'portfolio/campus/welcome.jpg', 803, 1752, 1),
  ((select id from public.case_studies where slug = 'campusconnect'), 'screen', 'Pick your interests', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/interests.jpg', 'portfolio/campus/interests.jpg', 804, 1750, 2),
  ((select id from public.case_studies where slug = 'campusconnect'), 'sketch', 'Welcome and choose your university', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/sketch-onboarding.jpg', 'portfolio/campus/sketch-onboarding.jpg', 927, 783, 3),
  ((select id from public.case_studies where slug = 'campusconnect'), 'sketch', 'Two dashboard ideas', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/sketch-dashboards.jpg', 'portfolio/campus/sketch-dashboards.jpg', 1062, 783, 4),
  ((select id from public.case_studies where slug = 'campusconnect'), 'sketch', 'Interests and tell us about you', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/sketch-profile.jpg', 'portfolio/campus/sketch-profile.jpg', 927, 886, 5),
  ((select id from public.case_studies where slug = 'campusconnect'), 'sketch', 'The home screen that won', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/sketch-home.jpg', 'portfolio/campus/sketch-home.jpg', 534, 886, 6),
  ((select id from public.case_studies where slug = 'campusconnect'), 'wireframe', 'Dashboard', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/wire-home.jpg', 'portfolio/campus/wire-home.jpg', 774, 1692, 7),
  ((select id from public.case_studies where slug = 'campusconnect'), 'wireframe', 'Welcome', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/wire-welcome.jpg', 'portfolio/campus/wire-welcome.jpg', 774, 1692, 8),
  ((select id from public.case_studies where slug = 'campusconnect'), 'wireframe', 'Choose your university', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/wire-university.jpg', 'portfolio/campus/wire-university.jpg', 774, 1692, 9),
  ((select id from public.case_studies where slug = 'campusconnect'), 'user_flow', 'User flow', 'https://fbuyielnoznvuxuqbdvc.supabase.co/storage/v1/object/public/portfolio-images/portfolio/campus/user-flow.jpg', 'portfolio/campus/user-flow.jpg', null, null, 10);

insert into public.experiences (organization, role, kind, period, start_date, end_date, location, summary, highlights, skills, case_study_id, display_order) values
  ('CyShield', 'UX/UI Intern – Level 1', 'Internship', 'Jul – Aug 2026', '2026-07-01', '2026-08-31', 'Egypt', 'A month-long UX/UI internship where I went through the full design process week by week, from research to handoff.', array['Researched users and wrote a one-page research summary', 'Learned Figma and designed a low-fidelity set of 5+ screens', 'Built a mid-fidelity file with reusable components', 'Made a clickable prototype and ran usability tests', 'Prepared a developer handoff and a final presentation'], array['User research', 'Wireframing', 'Design systems', 'Prototyping', 'Usability testing', 'Developer handoff'], null, 0),
  ('CyShield', 'Final internship project: CampusConnect', 'UX case study', 'Final internship project', null, null, null, 'Explored how university students find compatible study partners based on courses, schedules and learning preferences.', array['Developed research goals and a competitor analysis', 'Created personas, an empathy map and a user flow', 'Sketched Crazy 8s and turned them into low-fidelity wireframes', 'Designed the high-fidelity onboarding and home screens'], array['Problem framing', 'Personas', 'User flows', 'Mobile-first design'], (select id from public.case_studies where slug = 'campusconnect'), 1),
  ('Egypt University of Informatics', 'Simulation Internship', 'Internship', '3 weeks', null, null, 'Egypt', 'Created a professional showreel and took part in university design projects and UI/UX practice activities.', '{}'::text[], '{}'::text[], null, 2);

insert into public.education (institution, faculty, major, status, expected_graduation, summary, course_projects, skills, display_order) values
  ('Egypt University of Informatics (EUI)', 'Faculty of Digital Arts and Design', 'UI/UX Design', 'University student', 2027, 'Where I keep learning by building real projects across design and development.', array['Brand guidelines, user flows and IA diagrams for PATRN', 'A dashboard and its database ERD', 'A CMS website for a graphic design agency', 'E-commerce SEO and blog integration', 'AI chatbots and communication tools in WordPress', 'Working with Supabase'], array['Branding', 'Information architecture', 'WordPress', 'Supabase'], 0);

insert into public.skills (name, category, page, display_order) values
  ('UI/UX Design', 'Design', 'about', 0),
  ('Wireframing', 'Design', 'about', 1),
  ('Prototyping', 'Design', 'about', 2),
  ('Visual Design', 'Design', 'about', 3),
  ('Design Systems', 'Design', 'about', 4),
  ('HTML', 'Development', 'about', 5),
  ('CSS', 'Development', 'about', 6),
  ('JavaScript', 'Development', 'about', 7),
  ('React', 'Development', 'about', 8),
  ('Responsive Web Design', 'Development', 'about', 9),
  ('User Research', 'Research', 'about', 10),
  ('User Flows', 'Research', 'about', 11),
  ('Information Architecture', 'Research', 'about', 12),
  ('Usability Testing', 'Research', 'about', 13),
  ('User research', 'UI/UX Design', 'resume', 0),
  ('Problem framing', 'UI/UX Design', 'resume', 1),
  ('Personas', 'UI/UX Design', 'resume', 2),
  ('Information architecture', 'UI/UX Design', 'resume', 3),
  ('User flows', 'UI/UX Design', 'resume', 4),
  ('Wireframing', 'UI/UX Design', 'resume', 5),
  ('Prototyping', 'UI/UX Design', 'resume', 6),
  ('Usability testing', 'UI/UX Design', 'resume', 7),
  ('Design systems', 'UI/UX Design', 'resume', 8),
  ('Responsive web and mobile design', 'UI/UX Design', 'resume', 9),
  ('Developer handoff', 'UI/UX Design', 'resume', 10),
  ('Visual identity', 'Graphic Design & Branding', 'resume', 11),
  ('Logo design', 'Graphic Design & Branding', 'resume', 12),
  ('Brand guidelines', 'Graphic Design & Branding', 'resume', 13),
  ('Packaging', 'Graphic Design & Branding', 'resume', 14),
  ('Posters and billboards', 'Graphic Design & Branding', 'resume', 15),
  ('Merchandise', 'Graphic Design & Branding', 'resume', 16),
  ('Business cards', 'Graphic Design & Branding', 'resume', 17),
  ('Web design', 'Web Design & Development', 'resume', 18),
  ('HTML', 'Web Design & Development', 'resume', 19),
  ('CSS', 'Web Design & Development', 'resume', 20),
  ('JavaScript', 'Web Design & Development', 'resume', 21),
  ('React', 'Web Design & Development', 'resume', 22),
  ('Framer Motion', 'Web Design & Development', 'resume', 23),
  ('WordPress', 'Web Design & Development', 'resume', 24),
  ('Elementor', 'Web Design & Development', 'resume', 25),
  ('Git', 'Web Design & Development', 'resume', 26),
  ('Supabase', 'Web Design & Development', 'resume', 27),
  ('Modeling', '3D Modeling', 'resume', 28),
  ('Materials', '3D Modeling', 'resume', 29),
  ('Lighting', '3D Modeling', 'resume', 30),
  ('Rendering', '3D Modeling', 'resume', 31);

insert into public.languages (name, level, display_order) values
  ('Arabic', 'Native', 0),
  ('English', 'Very good', 1);

insert into public.interests (name, note, project_id, display_order) values
  ('UI/UX Design', 'Screens that feel easy and look good', (select id from public.projects where slug = 'leo-game'), 0),
  ('Visual Identity', 'Logos, colours and the little details', (select id from public.projects where slug = 'el-gouna-cap'), 1),
  ('Creative Web Design', 'Websites with personality', (select id from public.projects where slug = 'egypt-wonders-tours'), 2),
  ('Front-End Development', 'Turning designs into real code', (select id from public.projects where slug = 'grills-and-casseroles'), 3),
  ('UX Research', 'Listening before designing', (select id from public.projects where slug = 'book-your-trip'), 4),
  ('Digital Experiences', 'Things people enjoy using', (select id from public.projects where slug = 'tv-home-screen'), 5);

insert into public.services (name, slug, title_lines, description, deliverables, category_id, case_study_id, link_label, link_url, display_order) values
  ('UI/UX Design', 'ui-ux', array['UI/UX', 'Design'], 'I design screens that are easy to understand, starting from what people need and ending with an interface that has its own look.', array['User research', 'User flows', 'Wireframes', 'Mobile app screens', 'High-fidelity UI', 'Clickable prototypes'], (select id from public.categories where name = 'UI/UX Design'), (select id from public.case_studies where slug = 'campusconnect'), 'View related work', '/projects?category=UI%2FUX%20Design', 0),
  ('Branding & Visual Identity', 'branding', array['Branding', '& Visual Identity'], 'I give a name its own personality, then carry it from the logo to everything people can see and hold.', array['Logo design', 'Visual identities', 'Type and colour', 'Brand guidelines', 'Packaging', 'Posters and merch'], (select id from public.categories where name = 'Branding'), null, 'View related work', '/projects?category=Branding', 1),
  ('Web Design', 'web', array['Web', 'Design'], 'I design websites with a strong first look and a clear way around, from one landing page to a full set of pages.', array['Website interfaces', 'Landing pages', 'Responsive layouts', 'Booking and menu pages', 'Website prototypes'], (select id from public.categories where name = 'Web Design'), null, 'View related work', '/projects?category=Web%20Design', 2),
  ('Front-End Development', 'front-end', array['Front-End', 'Development'], 'I turn designs into pages that work. The code here is HTML, CSS and JavaScript, and it makes a button like the one under it.', array['React interfaces', 'Responsive pages', 'HTML, CSS and JavaScript', 'Website animations', 'WordPress'], null, null, 'See my GitHub', 'https://github.com/23-101174-create', 3),
  ('3D Modeling & Art', '3d', array['3D Modeling', '& Art'], 'I model objects and small scenes in Blender. Move across the house to walk around it.', array['Object modeling', 'Low-poly game assets', 'Materials', 'Lighting and rendering', 'Product shots'], (select id from public.categories where name = '3D Modeling & Art'), null, 'View related work', '/projects?category=3D%20Modeling%20%26%20Art', 4);

insert into public.service_projects (service_id, project_id, display_order) values
  ((select id from public.services where slug = 'ui-ux'), (select id from public.projects where slug = 'leo-game'), 1),
  ((select id from public.services where slug = 'ui-ux'), (select id from public.projects where slug = 'spotify'), 2),
  ((select id from public.services where slug = 'branding'), (select id from public.projects where slug = 'mimix'), 0),
  ((select id from public.services where slug = 'branding'), (select id from public.projects where slug = 'el-gouna-cap'), 1),
  ((select id from public.services where slug = 'branding'), (select id from public.projects where slug = 'beauty-salon-business-cards'), 2),
  ((select id from public.services where slug = 'web'), (select id from public.projects where slug = 'egypt-wonders-tours'), 0),
  ((select id from public.services where slug = 'web'), (select id from public.projects where slug = 'fruzzy'), 1),
  ((select id from public.services where slug = 'web'), (select id from public.projects where slug = 'umm-kulthum'), 2),
  ((select id from public.services where slug = '3d'), (select id from public.projects where slug = 'game-house'), 0),
  ((select id from public.services where slug = '3d'), (select id from public.projects where slug = 'robot'), 1),
  ((select id from public.services where slug = '3d'), (select id from public.projects where slug = 'glass-perfume'), 2);

insert into public.process_steps (name, description, display_order) values
  ('Discover', 'Understand the problem, the people it''s for and what the project really needs.', 0),
  ('Explore', 'Research, sketch, try different directions and pick the one worth building.', 1),
  ('Create', 'Design it properly, test it, change it and test it again.', 2),
  ('Refine', 'Go back over the small things, then prepare the final files.', 3);

do $$
declare
  target text;
  expr text;
  exprs text[] := '{}';
  defaults jsonb := '{"name": "''Unknown''", "email": "''unknown''", "project_type": "null", "subject": "null", "message": "null", "is_read": "false", "created_at": "now()"}';
begin
  if to_regclass('backup_old.contact_messages') is null
    or not exists (
      select 1 from information_schema.columns
      where table_schema = 'backup_old' and table_name = 'contact_messages' and column_name = 'message'
    ) then
    return;
  end if;
  foreach target in array array['name', 'email', 'project_type', 'subject', 'message', 'is_read', 'created_at'] loop
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'backup_old' and table_name = 'contact_messages' and column_name = target
    ) then
      expr := format('coalesce(%I::text, %s)', target, defaults ->> target);
      if target = 'is_read' then expr := format('coalesce(%I, false)', target); end if;
      if target = 'created_at' then expr := format('coalesce(%I, now())', target); end if;
    else
      expr := defaults ->> target;
    end if;
    exprs := exprs || expr;
  end loop;
  execute format(
    'insert into public.contact_messages (name, email, project_type, subject, message, is_read, created_at) select %s from backup_old.contact_messages where message is not null',
    array_to_string(exprs, ', ')
  );
end $$;

do $$
declare
  t text;
begin
  foreach t in array array['categories', 'projects', 'project_images', 'tools', 'project_tools', 'profile', 'social_links', 'case_studies', 'case_study_personas', 'case_study_images', 'experiences', 'education', 'skills', 'languages', 'interests', 'services', 'service_projects', 'process_steps'] loop
    execute format('create policy "Public can read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "Admins can insert" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "Admins can update" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "Admins can delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

create policy "Admins can read admins" on public.admins
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
revoke all on public.admins from anon;

create policy "Anyone can send a message" on public.contact_messages
  for insert to anon, authenticated with check (is_read = false);
create policy "Admins can read messages" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can update messages" on public.contact_messages
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete messages" on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do update set public = true;

update storage.buckets
set allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf']
where id = 'portfolio-images';

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') like '%portfolio-images%' or coalesce(with_check, '') like '%portfolio-images%')
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;
end $$;

create policy "Public can read portfolio images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'portfolio-images');
create policy "Admins can upload portfolio images" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio-images' and (select public.is_admin()));
create policy "Admins can update portfolio images" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio-images' and (select public.is_admin()))
  with check (bucket_id = 'portfolio-images' and (select public.is_admin()));
create policy "Admins can delete portfolio images" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio-images' and (select public.is_admin()));

insert into public.admins (id, email, full_name)
select id, email, 'Rawda Ehab' from auth.users where lower(email) = lower('rawdaehab60@gmail.com')
on conflict (id) do nothing;

commit;
