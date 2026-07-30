-- As policies publicas nao devem consultar profiles.owner_id.
-- O acesso administrativo ja e tratado pelas policies autenticadas.

drop policy if exists "links públicos válidos"
on public.links;

create policy "links públicos válidos"
on public.links
for select
to anon, authenticated
using (
  is_active
  and (publish_at is null or publish_at <= now())
  and (expires_at is null or expires_at > now())
);

drop policy if exists "redes públicas ativas"
on public.social_links;

create policy "redes públicas ativas"
on public.social_links
for select
to anon, authenticated
using (is_active);
