create extension if not exists pgcrypto;

create type public.layout_type as enum ('classic','cards','grid','featured','minimal');

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  username text not null unique check (username ~ '^[a-z0-9_-]{3,40}$'),
  bio text check (char_length(bio) <= 300),
  avatar_url text, banner_url text, banner_link text, footer_text text,
  contact_email text, phone text, whatsapp text, instagram text, youtube text,
  tiktok text, linkedin text, website text, seo_title text, seo_description text,
  share_image_url text, analytics_enabled boolean not null default true,
  qr_code_enabled boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.appearance_settings (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  layout_type public.layout_type not null default 'classic',
  background_type text not null default 'gradient' check (background_type in ('solid','gradient','image')),
  background_color text not null default '#faf8f7', background_gradient text,
  background_image_url text, background_position text not null default 'center',
  background_size text not null default 'cover', background_repeat text not null default 'no-repeat',
  background_fixed boolean not null default true, overlay_color text not null default '#ffffff',
  overlay_opacity numeric(3,2) not null default 0 check (overlay_opacity between 0 and 1),
  title_color text not null default '#28232b', bio_color text not null default '#665f69',
  text_color text not null default '#28232b', font_family text not null default 'Inter',
  title_size int not null default 30 check (title_size between 16 and 72),
  title_weight int not null default 700 check (title_weight between 300 and 900),
  text_alignment text not null default 'center' check (text_alignment in ('left','center','right')),
  button_color text not null default '#ffffff', button_gradient text,
  button_text_color text not null default '#342e37', button_border_color text not null default '#ffffff',
  button_border_width int not null default 1 check (button_border_width between 0 and 10),
  button_radius int not null default 18 check (button_radius between 0 and 80),
  button_shadow text not null default '0 8px 30px rgba(54,43,61,.09)',
  button_opacity numeric(3,2) not null default .94 check (button_opacity between 0 and 1),
  button_height int not null default 66 check (button_height between 40 and 160),
  button_spacing int not null default 14 check (button_spacing between 0 and 60),
  button_hover_effect text not null default 'lift',
  avatar_shape text not null default 'circle' check (avatar_shape in ('circle','square','rounded')),
  avatar_size int not null default 104 check (avatar_size between 48 and 240),
  avatar_border_color text not null default '#ffffff', avatar_border_width int not null default 4,
  banner_enabled boolean not null default true, banner_height int not null default 170,
  banner_radius int not null default 24, banner_object_fit text not null default 'cover' check (banner_object_fit in ('cover','contain')),
  banner_position text not null default 'center',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.links (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80), description text check (char_length(description)<=160),
  url text not null check (url ~* '^(https?://|mailto:|tel:)'), icon text, image_url text,
  button_color text, text_color text, border_color text, border_width int check (border_width between 0 and 10),
  border_radius int check (border_radius between 0 and 80), is_featured boolean not null default false,
  is_active boolean not null default true, open_new_tab boolean not null default true,
  position int not null default 0 check (position >= 0), publish_at timestamptz, expires_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (expires_at is null or publish_at is null or expires_at > publish_at),
  unique(profile_id, position)
);

create table public.social_links (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null check (char_length(platform) between 1 and 40),
  url text not null check (url ~* '^(https?://|mailto:|tel:)'), icon text,
  is_active boolean not null default true, position int not null default 0 check (position >= 0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(profile_id, position)
);

create table public.page_views (
  id bigint generated always as identity primary key, profile_id uuid not null references public.profiles(id) on delete cascade,
  referrer text, device_type text check (device_type in ('celular','tablet','computador')),
  browser text, created_at timestamptz not null default now()
);
create table public.link_clicks (
  id bigint generated always as identity primary key, profile_id uuid not null references public.profiles(id) on delete cascade,
  link_id uuid not null references public.links(id) on delete cascade, referrer text,
  device_type text check (device_type in ('celular','tablet','computador')), browser text,
  created_at timestamptz not null default now()
);

create index links_public_idx on public.links(profile_id,is_active,position,publish_at,expires_at);
create index social_public_idx on public.social_links(profile_id,is_active,position);
create index page_views_profile_date_idx on public.page_views(profile_id,created_at desc);
create index link_clicks_profile_date_idx on public.link_clicks(profile_id,created_at desc);
create index link_clicks_link_idx on public.link_clicks(link_id);

create function public.set_updated_at() returns trigger language plpgsql security invoker set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger appearance_updated before update on public.appearance_settings for each row execute function public.set_updated_at();
create trigger links_updated before update on public.links for each row execute function public.set_updated_at();
create trigger social_updated before update on public.social_links for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.appearance_settings enable row level security;
alter table public.links enable row level security;
alter table public.social_links enable row level security;
alter table public.page_views enable row level security;
alter table public.link_clicks enable row level security;

create policy "perfil público essencial" on public.profiles for select using (true);
create policy "proprietário administra perfil" on public.profiles for all using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
create policy "aparência pública" on public.appearance_settings for select using (true);
create policy "proprietário administra aparência" on public.appearance_settings for all using (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid())) with check (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid()));
create policy "links públicos válidos" on public.links for select using (is_active and (publish_at is null or publish_at<=now()) and (expires_at is null or expires_at>now()) or exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid()));
create policy "proprietário administra links" on public.links for all using (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid())) with check (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid()));
create policy "redes públicas ativas" on public.social_links for select using (is_active or exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid()));
create policy "proprietário administra redes" on public.social_links for all using (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid())) with check (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid()));
create policy "visitante registra visualização" on public.page_views for insert with check (exists(select 1 from public.profiles p where p.id=profile_id and p.analytics_enabled));
create policy "proprietário consulta visualizações" on public.page_views for select using (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid()));
create policy "visitante registra clique" on public.link_clicks for insert with check (exists(select 1 from public.links l join public.profiles p on p.id=l.profile_id where l.id=link_id and l.profile_id=profile_id and p.analytics_enabled and l.is_active));
create policy "proprietário consulta cliques" on public.link_clicks for select using (exists(select 1 from public.profiles p where p.id=profile_id and p.owner_id=auth.uid()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('profile-images','profile-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
create policy "imagens públicas" on storage.objects for select using (bucket_id='profile-images');
create policy "proprietário envia imagens" on storage.objects for insert to authenticated with check (bucket_id='profile-images' and (storage.foldername(name))[1]=auth.uid()::text);
-- storage.objects.owner_id é text nas versões atuais do Supabase Storage,
-- enquanto auth.uid() retorna uuid. A conversão explícita evita text = uuid.
create policy "proprietário altera imagens" on storage.objects for update to authenticated
using (bucket_id='profile-images' and owner_id=auth.uid()::text);
create policy "proprietário exclui imagens" on storage.objects for delete to authenticated
using (bucket_id='profile-images' and owner_id=auth.uid()::text);
