-- Restringe as policies administrativas aos usuarios autenticados.
-- Isso evita que o papel anon tente consultar profiles.owner_id.

drop policy if exists "proprietário administra aparência"
on public.appearance_settings;

create policy "proprietário administra aparência"
on public.appearance_settings
for all
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = appearance_settings.profile_id
      and p.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = appearance_settings.profile_id
      and p.owner_id = (select auth.uid())
  )
);

drop policy if exists "proprietário administra links"
on public.links;

create policy "proprietário administra links"
on public.links
for all
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = links.profile_id
      and p.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = links.profile_id
      and p.owner_id = (select auth.uid())
  )
);

drop policy if exists "proprietário administra redes"
on public.social_links;

create policy "proprietário administra redes"
on public.social_links
for all
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = social_links.profile_id
      and p.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = social_links.profile_id
      and p.owner_id = (select auth.uid())
  )
);

drop policy if exists "proprietário consulta visualizações"
on public.page_views;

create policy "proprietário consulta visualizações"
on public.page_views
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = page_views.profile_id
      and p.owner_id = (select auth.uid())
  )
);

drop policy if exists "proprietário consulta cliques"
on public.link_clicks;

create policy "proprietário consulta cliques"
on public.link_clicks
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = link_clicks.profile_id
      and p.owner_id = (select auth.uid())
  )
);
