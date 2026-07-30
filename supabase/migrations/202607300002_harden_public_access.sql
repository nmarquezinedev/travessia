-- Restringe o perfil público às colunas realmente usadas pela página.
-- Migration local: não aplicada ao projeto remoto nesta auditoria.
drop policy if exists "perfil público essencial" on public.profiles;
drop policy if exists "proprietário administra perfil" on public.profiles;

create policy "perfil público essencial"
on public.profiles
for select
to anon
using (true);

create policy "proprietário administra perfil"
on public.profiles
for all
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

revoke select on public.profiles from anon;
grant select (
  id, display_name, username, bio, avatar_url, banner_url, banner_link,
  footer_text, seo_title, seo_description, share_image_url,
  analytics_enabled, qr_code_enabled
) on public.profiles to anon;

-- Objetos de um bucket público continuam acessíveis por URL pública.
-- A remoção desta policy impede enumeração/listagem via Data API.
drop policy if exists "imagens públicas" on storage.objects;
