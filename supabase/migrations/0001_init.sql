-- =============================================================================
-- AI Birthday Website — initial schema, RLS, storage
-- Tables: wishes, images, settings
-- =============================================================================

-- Helpers -------------------------------------------------------------------
create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- WISHES --------------------------------------------------------------------
create table if not exists public.wishes (
  id            uuid primary key default gen_random_uuid(),
  visitor_name  text not null check (char_length(visitor_name) between 1 and 80),
  wish          text not null check (char_length(wish) between 1 and 500),
  ai_reply      text,
  status        text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected')),
  is_pinned     boolean not null default false,
  is_featured   boolean not null default false,
  created_at    timestamptz not null default now(),
  approved_at   timestamptz
);

create index if not exists wishes_status_idx on public.wishes (status);
create index if not exists wishes_created_idx on public.wishes (created_at desc);
-- Composite index supporting the public wall ordering (pinned first, newest).
create index if not exists wishes_public_idx
  on public.wishes (status, is_pinned desc, created_at desc);

-- IMAGES --------------------------------------------------------------------
create table if not exists public.images (
  id                 uuid primary key default gen_random_uuid(),
  image_url          text not null,
  storage_path       text not null,
  title              text,
  description        text,
  quote              text,
  category           text not null default 'gallery'
                       check (category in ('hero','journey','gallery','featured','background')),
  animation_type     text not null default 'fade',
  animation_duration numeric not null default 0.7,
  animation_delay    numeric not null default 0,
  animation_trigger  text not null default 'scroll'
                       check (animation_trigger in ('load','scroll','hover')),
  parallax_speed     numeric not null default 0.3,
  hover_scale        numeric not null default 1.05,
  display_order      integer not null default 0,
  is_featured        boolean not null default false,
  is_visible         boolean not null default true,
  is_active          boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists images_category_order_idx
  on public.images (category, display_order);

drop trigger if exists images_set_updated_at on public.images;
create trigger images_set_updated_at
  before update on public.images
  for each row execute function public.set_updated_at();

-- SETTINGS (singleton) ------------------------------------------------------
create table if not exists public.settings (
  id                    uuid primary key default gen_random_uuid(),
  site_title            text not null default 'Happy Birthday, Aniket',
  hero_title            text not null default 'Happy Birthday, Aniket 🎉',
  hero_subtitle         text not null default 'Thank you for being a part of my journey. Your wishes truly mean a lot to me. ❤️',
  hero_cta_primary      text not null default 'Leave a Birthday Wish',
  hero_cta_secondary    text not null default 'Explore My Journey',
  journey_title         text not null default 'My Journey',
  journey_subtitle      text not null default 'A few moments that shaped the story so far.',
  gallery_title         text not null default 'Gallery',
  gallery_subtitle      text not null default 'Memories worth holding onto.',
  wish_title            text not null default 'Leave a Birthday Wish',
  wish_subtitle         text not null default 'Your words mean the world. Send one and get an instant reply.',
  wish_placeholder      text not null default 'Write your birthday wish here…',
  wish_button_text      text not null default 'Send Wish',
  footer_text           text not null default 'Thank you for making this birthday unforgettable ❤️',
  footer_signature      text not null default 'Made with ❤️ by Aniket',
  meta_description      text not null default 'Send Aniket a birthday wish and get an instant, heartfelt reply.',
  enable_particles      boolean not null default true,
  enable_confetti       boolean not null default true,
  enable_background_glow boolean not null default true,
  ai_tone               text not null default 'warm, sincere, and genuinely grateful',
  ai_max_words          integer not null default 50,
  ai_custom_instruction text not null default '',
  social_links          jsonb not null default '{}'::jsonb,
  updated_at            timestamptz not null default now()
);

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- Seed the singleton settings row if absent.
insert into public.settings (id)
select gen_random_uuid()
where not exists (select 1 from public.settings);

-- =============================================================================
-- Row Level Security
-- Public (anon) access is read-only and filtered. All privileged writes happen
-- server-side via the service-role key (which bypasses RLS) after the admin
-- session is verified in Server Actions.
-- =============================================================================
alter table public.wishes   enable row level security;
alter table public.images   enable row level security;
alter table public.settings enable row level security;

-- WISHES: anon may read only approved wishes.
drop policy if exists "wishes_public_read_approved" on public.wishes;
create policy "wishes_public_read_approved"
  on public.wishes for select
  to anon
  using (status = 'approved');

-- WISHES: authenticated admin has full read/write.
drop policy if exists "wishes_admin_all" on public.wishes;
create policy "wishes_admin_all"
  on public.wishes for all
  to authenticated
  using (true) with check (true);

-- IMAGES: anon may read only visible images.
drop policy if exists "images_public_read_visible" on public.images;
create policy "images_public_read_visible"
  on public.images for select
  to anon
  using (is_visible = true);

drop policy if exists "images_admin_all" on public.images;
create policy "images_admin_all"
  on public.images for all
  to authenticated
  using (true) with check (true);

-- SETTINGS: anon may read the singleton; admin may write.
drop policy if exists "settings_public_read" on public.settings;
create policy "settings_public_read"
  on public.settings for select
  to anon
  using (true);

drop policy if exists "settings_admin_all" on public.settings;
create policy "settings_admin_all"
  on public.settings for all
  to authenticated
  using (true) with check (true);

-- =============================================================================
-- Storage bucket: public-read media bucket (uploads go through service role).
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

-- Public read access to objects in the media bucket.
drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

-- Authenticated admin may manage objects (service role bypasses RLS anyway).
drop policy if exists "media_admin_write" on storage.objects;
create policy "media_admin_write"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'media') with check (bucket_id = 'media');
