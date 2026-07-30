-- Opcional: substitua o UUID abaixo pelo ID do usuário criado em Authentication > Users.
-- URLs de demonstração usam example.com e devem ser substituídas antes da publicação.
do $$ begin
  if exists(select 1 from auth.users where id='00000000-0000-0000-0000-000000000000') then
    insert into public.profiles(owner_id,display_name,username,bio,contact_email)
    values('00000000-0000-0000-0000-000000000000','Nicole','nicole','Meus links e contatos oficiais','nicole@example.com')
    on conflict(owner_id) do nothing;
  end if;
end $$;
