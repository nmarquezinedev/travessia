-- Corrige o vínculo entre link e perfil no WITH CHECK.
-- A versão original resolve `profile_id` como a coluna de `links`, tornando a
-- comparação tautológica. Esta migration é local e não foi aplicada remotamente.
drop policy if exists "visitante registra clique" on public.link_clicks;

create policy "visitante registra clique"
on public.link_clicks
for insert
with check (
  exists (
    select 1
    from public.links as l
    join public.profiles as p on p.id = l.profile_id
    where l.id = link_clicks.link_id
      and l.profile_id = link_clicks.profile_id
      and p.analytics_enabled
      and l.is_active
      and (l.publish_at is null or l.publish_at <= now())
      and (l.expires_at is null or l.expires_at > now())
  )
);
