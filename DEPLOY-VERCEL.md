# Deploy na Vercel - Guia Completo

## Opção 1: Deploy via Dashboard (Mais Fácil)

### Passo 1: Prepare o Projeto
1. Acesse [github.com](https://github.com) e crie um novo repositório
2. Faça upload do projeto (ou use Git para push)

### Passo 2: Conecte na Vercel
1. Acesse [vercel.com](https://vercel.com) e faça login com sua conta GitHub
2. Clique em **"Add New Project"**
3. Selecione o repositório `leadsite-ai`
4. A Vercel detecta automaticamente que é Next.js

### Passo 3: Configure as Variáveis de Ambiente
No painel de deploy da Vercel, expanda **"Environment Variables"** e adicione:

```
NEXT_PUBLIC_SUPABASE_URL=https://ptmtzucuupkmcbzzigmk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-aqui
NEXT_PUBLIC_APP_URL=https://leadsite-ai.vercel.app
```

Para pegar as chaves do Supabase:
1. Acesse [supabase.com/dashboard](https://supabase.com/dashboard)
2. Seu projeto → Settings → API
3. Copie **Project URL** e **Project API keys** → `anon public`

### Passo 4: Deploy
Clique em **"Deploy"** e aguarde (cerca de 2-3 minutos).

---

## Opção 2: Deploy via CLI

### Instalação
```bash
npm i -g vercel
```

### Login
```bash
vercel login
```
Escolha **Continue with GitHub** e autorize.

### Deploy
```bash
cd "C:\Users\Lucas Rêgo\CascadeProjects\leadsite-ai"
vercel
```

Responda às perguntas:
- Set up "leadsite-ai"? **Yes**
- Which scope? Selecione sua conta
- Link to existing project? **No** (cria novo)
- Want to override settings? **No** (usa padrões Next.js)

### Deploy em Produção
```bash
vercel --prod
```

### Configurar Variáveis (via CLI)
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add NEXT_PUBLIC_APP_URL
```

---

## Pós-Deploy: Configurações Importantes

### 1. Domínio
No Vercel Dashboard → seu projeto → **Domains**
- O padrão é `seu-projeto.vercel.app`
- Opcional: configure domínio próprio

### 2. Atualizar Edge Functions (Supabase)
As Edge Functions continuam no Supabase, não na Vercel.

Atualize `PUBLIC_APP_URL` no Supabase:
```bash
supabase secrets set PUBLIC_APP_URL=https://seu-dominio.vercel.app
```

### 3. Autenticação Supabase (URLs de Callback)
No Supabase Dashboard → Authentication → URL Configuration:
- **Site URL**: `https://seu-dominio.vercel.app`
- **Redirect URLs**: Adicione `https://seu-dominio.vercel.app/auth/callback`

---

## Arquivos de Configuração Criados

- `vercel.json` - Configuração do framework
- `.vercelignore` - Arquivos ignorados no deploy
- `netlify.toml` - Backup para Netlify (ignorado na Vercel)

---

## Teste Após Deploy

Acesse:
- `https://seu-dominio.vercel.app` → Landing page
- `https://seu-dominio.vercel.app/auth/login` → Login
- `https://seu-dominio.vercel.app/dashboard` → Dashboard (requer login)

---

## Troubleshooting

**Erro: "Cannot find module"**
- Delete `node_modules` e `package-lock.json`
- Execute `npm install` novamente

**Erro de autenticação Supabase**
- Verifique se as variáveis `NEXT_PUBLIC_SUPABASE_*` estão configuradas
- Confirme as URLs de callback no Supabase Dashboard

**Edge Functions não funcionam**
- Verifique se `PUBLIC_APP_URL` está atualizado no Supabase
- Confirme se as funções estão deployadas: `supabase functions list`

---

## Suporte

Documentação Vercel: [vercel.com/docs](https://vercel.com/docs)
Documentação Supabase: [supabase.com/docs](https://supabase.com/docs)
