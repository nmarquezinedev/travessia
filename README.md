# Hub de Links da Nicole

Aplicação completa de hub de links, pronta para Supabase e Vercel. Inclui página pública responsiva, painel protegido, gerenciamento e ordenação de links, aparência com pré-visualização, uploads, redes sociais, analytics, SEO e exportação/importação de configurações.

> Os dados exibidos sem Supabase são somente uma prévia local. As URLs `example.com` são placeholders explícitos e devem ser substituídas antes da publicação.

## Tecnologias

Next.js (App Router), TypeScript, Tailwind CSS, Supabase PostgreSQL/Auth/Storage, React Hook Form, Zod, dnd-kit, Recharts, Lucide, Vitest e Testing Library.

## Estrutura

```text
src/
  app/                  # rotas públicas, administrativas e APIs
  components/           # interface pública, painel e componentes reutilizáveis
  lib/                  # Supabase, validações, analytics e utilitários
  services/             # acesso aos dados
  types/                # contratos TypeScript
supabase/
  migrations/           # schema, índices, RLS, policies e bucket
  seed.sql              # dados iniciais opcionais
```

## Pré-requisitos e instalação

- Node.js 20 ou superior
- npm 10 ou superior
- Projeto no Supabase

```bash
npm install
cp .env.example .env.local
npm run dev
```

Acesse `http://localhost:3000`. Sem variáveis do Supabase, a página usa dados demonstrativos e o painel fica disponível apenas para avaliação local.

## Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

A service role não é necessária na implementação atual e deve permanecer vazia. Nunca use essa chave no navegador, nem envie `.env.local` ao Git.

## Configuração do Supabase

1. Crie um projeto no Supabase.
2. Abra **SQL Editor** e execute, por inteiro, `supabase/migrations/202607290001_initial_schema.sql`.
3. A migration cria tabelas, índices, triggers, RLS, policies e o bucket público `profile-images`, limitado a JPG/PNG/WEBP de até 5 MB.
4. Em **Authentication > Users**, crie o primeiro usuário com o e-mail da Nicole e uma senha temporária forte. Não habilite cadastro público.
5. Copie o UUID do usuário.
6. Edite uma cópia de `supabase/seed.sql`, substitua o UUID fictício e execute no SQL Editor. Depois insira os links desejados pelo painel.

O seed é opcional, idempotente e pode ser ignorado. Senhas ficam exclusivamente no Supabase Auth.

### Redirects de autenticação

Em **Authentication > URL Configuration**, defina a URL do site e inclua:

```text
http://localhost:3000/admin/redefinir-senha
https://seu-dominio.com/admin/redefinir-senha
https://seu-projeto.vercel.app/admin/redefinir-senha
```

A aplicação não oferece recuperação de senha pela tela de login. Convites e
redefinições devem ser iniciados pelo proprietário do projeto em
**Supabase > Authentication > Users**; o link seguro recebido utiliza
`/admin/redefinir-senha`.

## Banco e segurança

As tabelas usam UUIDs, chaves estrangeiras, índices e `updated_at` automático. A estrutura já admite vários proprietários. RLS limita escrita e analytics ao dono do perfil; visitantes veem apenas links ativos dentro da janela de publicação. Eventos não armazenam IP: somente horário, referrer truncado, dispositivo e navegador simplificados.

A anon key pode estar no frontend porque a autorização é garantida pelo RLS. Validação de URL ocorre em formulário, API e constraints. Uploads são revalidados no servidor, recebem UUID e ficam dentro da pasta do usuário.

## Scripts e verificação

```bash
npm run test
npm run lint
npm run typecheck
npm run build
npm run format
```

Os testes cobrem protocolos permitidos e perigosos, normalização, estados ativo/inativo/agendado/expirado, CTR sem divisão por zero e importação sem campos administrativos.

## Uso do painel

- **Links:** crie, edite, duplique, exclua, ative, destaque, programe e reordene por arrastar.
- **Perfil:** edite identidade e contato.
- **Aparência:** escolha entre cinco modelos, personalize o tema e veja a prévia móvel.
- **Redes sociais:** adicione, edite, ative ou exclua.
- **Imagens:** envie avatar, banner, fundo e compartilhamento.
- **Analytics:** veja visualizações, cliques, CTR, gráfico e ranking.
- **Configurações:** edite SEO, analytics/QR Code e importe ou exporte JSON.

A importação valida todo o documento antes de qualquer alteração e não aceita `owner_id`, credenciais ou outros campos administrativos.

## Deploy na Vercel

1. Crie um repositório privado no GitHub e envie o projeto.
2. Na Vercel, escolha **Add New > Project** e importe o repositório.
3. O framework será detectado como Next.js. Mantenha `npm run build`.
4. Cadastre `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `NEXT_PUBLIC_SITE_URL` em Production, Preview e Development. Projetos Supabase antigos também podem usar `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Faça o deploy e atualize `NEXT_PUBLIC_SITE_URL` com a URL final.
6. Adicione a URL final aos redirects do Supabase Auth.

### Domínio e subdomínio

Em **Vercel > Project > Settings > Domains**, adicione o domínio ou subdomínio. No provedor DNS, use exatamente o registro CNAME/A indicado pela Vercel. Depois que o SSL estiver ativo, atualize `NEXT_PUBLIC_SITE_URL`, faça novo deploy e ajuste Site URL/Redirect URLs no Supabase.

## SEO e compartilhamento

Metadata, Open Graph, Twitter Cards, canonical, `robots.txt` e sitemap são dinâmicos. Configure uma imagem de compartilhamento em proporção 1,91:1 (recomendado: 1200×630) para uma boa prévia no WhatsApp. Após mudanças, validadores externos podem manter cache por algumas horas.

## Backup, exportação e transferência

### Backup

- Supabase: use **Database > Backups** (conforme o plano) ou `supabase db dump`.
- Storage: baixe os objetos do bucket antes de alterações estruturais.
- Aplicação: mantenha o repositório privado e tags das versões publicadas.
- Configurações: use **Configurações > Exportar JSON**.

### Transferência para a Nicole

1. Transfira o repositório GitHub para a conta/organização dela.
2. Convide-a como Owner no projeto Supabase e transfira a organização/projeto quando disponível.
3. Transfira o projeto Vercel e confirme as variáveis.
4. Transfira o domínio no registrador e habilite autenticação em dois fatores.
5. Troque a senha temporária do administrador e revogue acessos da equipe anterior.
6. Entregue as credenciais por gerenciador de senhas, nunca por commit, README ou mensagem aberta.
7. Teste login, recuperação, upload, link público, analytics e domínio após a transferência.

## Solução de problemas

- **Página mostra dados de exemplo:** confira URL e anon key no ambiente e se há um perfil criado.
- **Login volta à tela inicial:** valide Site URL/Redirect URLs e cookies; confirme que o usuário existe.
- **Upload falha:** confira MIME, extensão, limite de 5 MB, bucket e policies.
- **Link não aparece:** confirme se está ativo, se `publish_at` já passou e se `expires_at` ainda não venceu.
- **Analytics vazio:** confirme que está ativado no perfil e que bloqueadores de conteúdo não cancelaram a requisição.
- **Imagem não carrega:** confirme que o host Supabase está permitido no `next.config.ts` e que o objeto existe.
- **Build da Vercel falha:** execute localmente `npm run typecheck`, `npm run lint` e `npm run build`.

## Decisões importantes

Não há cadastro público nem senha em tabela própria. Analytics falha silenciosamente para nunca bloquear a página. Dados públicos são buscados por Server Components; interatividade fica isolada em componentes cliente. Cascata foi usada apenas para dados pertencentes ao perfil e eventos derivados, evitando registros órfãos.
