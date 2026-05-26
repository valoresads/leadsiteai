# LeadSite AI

SaaS para pesquisar empresas locais via Google Places API, analisar presença digital e gerar previews públicos de landing pages comerciais focadas em WhatsApp.

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- Componentes estilo Shadcn UI
- Framer Motion preparado como dependência
- Supabase Auth, Database, RLS e Edge Functions
- Google Places API via backend
- IA via backend, preparada para OpenAI ou Gemini

## Instalação

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Variáveis de ambiente

Copie `env.example.txt` para `.env.local` e preencha:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_PLACES_API_KEY=
OPENAI_API_KEY=
GEMINI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000
```

As chaves de Google Places e IA não são usadas no frontend.

## Banco de dados

Execute a migration em `supabase/migrations/001_initial_schema.sql` no Supabase.

Ela cria:

- `search_campaigns`
- `leads`
- `lead_enrichments`
- `generated_sites`
- `agency_settings`
- `execution_logs`

Todas as tabelas principais usam RLS para isolar dados por `user_id`.

## Edge Functions

Funções criadas em `supabase/functions`:

- `search-places`
- `enrich-lead`
- `generate-site`

Deploy sugerido:

```bash
supabase functions deploy search-places
supabase functions deploy enrich-lead
supabase functions deploy generate-site
```

Configure secrets no Supabase:

```bash
supabase secrets set GOOGLE_PLACES_API_KEY=...
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...
supabase secrets set PUBLIC_APP_URL=https://seu-dominio.com
```

## Rotas principais

- `/` landing inicial
- `/auth/login` login/cadastro
- `/dashboard` painel
- `/campaigns` campanhas
- `/campaigns/new` nova campanha
- `/leads` leads encontrados
- `/leads/[id]` detalhe do lead
- `/sites` sites gerados
- `/messages` módulo WhatsApp manual
- `/settings` configurações
- `/preview/[slug]` preview público
- `/preview/demo-leadsite` exemplo público sem banco

## Deploy na Vercel (Produção)

### 1. Preparação
- Crie conta em [vercel.com](https://vercel.com) (use GitHub para login)
- Instale Vercel CLI: `npm i -g vercel`
- Login: `vercel login`

### 2. Deploy
```bash
# Na pasta do projeto
vercel --prod
```

### 3. Variáveis de Ambiente na Vercel
No dashboard da Vercel, vá em **Settings > Environment Variables** e adicione:

```
NEXT_PUBLIC_SUPABASE_URL=https://sua-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
NEXT_PUBLIC_APP_URL=https://seu-dominio.vercel.app
```

**Importante:** As Edge Functions continuam no Supabase. O frontend na Vercel chama:
- Supabase Auth/Database via `@supabase/ssr`
- Edge Functions via `supabase.functions.invoke()`

### 4. Configurar Domínio (Opcional)
- No Vercel dashboard: **Domains**
- Adicione seu domínio personalizado ou use `*.vercel.app`

### 5. Redeploy Automático
A cada push no GitHub conectado, a Vercel faz deploy automático.

## Observações

- A primeira versão usa `wa.me`, sem envio automático.
- A busca usa Google Places API oficialmente via Edge Function.
- O preview é dinâmico por slug, sem criar um projeto separado por empresa.
- As Edge Functions são Deno; por isso o ESLint do app ignora `supabase/functions`.
