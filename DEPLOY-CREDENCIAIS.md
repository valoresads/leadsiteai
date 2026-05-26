# Credenciais para Deploy na Vercel

## Configuração de Variáveis de Ambiente

No Vercel Dashboard → Seu Projeto → Settings → Environment Variables, adicione:

### Obrigatórias

```
NEXT_PUBLIC_SUPABASE_URL=https://ptmtzucuupkmcbzzigmk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0bXR6dWN1dXBrbWNienppZ21rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MzI3MjEsImV4cCI6MjA5NTMwODcyMX0.ARXWafMCQ7QgBkiv8oKPRqvoMzoNSl46uZagErnlZ8g
NEXT_PUBLIC_APP_URL=https://leadsite-ai.vercel.app
```

### Configurações do Supabase (Pós-Deploy)

Após o deploy, atualize estas configurações no Supabase Dashboard:

#### 1. URL de Callback de Autenticação
Acesse: https://supabase.com/dashboard/project/ptmtzucuupkmcbzzigmk/auth/url-configuration

**Site URL:** `https://leadsite-ai.vercel.app`

**Redirect URLs:**
- `https://leadsite-ai.vercel.app/auth/callback`
- `https://leadsite-ai.vercel.app`

#### 2. Secrets das Edge Functions
Execute no terminal:
```bash
npx supabase secrets set --project-ref ptmtzucuupkmcbzzigmk PUBLIC_APP_URL=https://leadsite-ai.vercel.app
```

Verifique secrets existentes:
```bash
npx supabase secrets list --project-ref ptmtzucuupkmcbzzigmk
```

### URLs Importantes

- **Supabase Dashboard:** https://supabase.com/dashboard/project/ptmtzucuupkmcbzzigmk
- **Vercel Dashboard:** https://vercel.com/dashboard (após criar conta)
- **Deploy Preview:** https://leadsite-ai.vercel.app (após deploy)

### Edge Functions Deployadas

Verifique se estão ativas:
- `search-places`
- `enrich-lead`  
- `generate-site`

Comando para verificar:
```bash
npx supabase functions list --project-ref ptmtzucuupkmcbzzigmk
```

### Banco de Dados

Tabelas principais configuradas:
- `search_campaigns`
- `leads`
- `lead_enrichments`
- `generated_sites`
- `agency_settings`
- `execution_logs`

Todas com RLS ativo para isolamento por `user_id`.

---

## Resumo para Copiar no Vercel

| Nome | Valor |
|------|-------|
| NEXT_PUBLIC_SUPABASE_URL | https://ptmtzucuupkmcbzzigmk.supabase.co |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0bXR6dWN1dXBrbWNienppZ21rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MzI3MjEsImV4cCI6MjA5NTMwODcyMX0.ARXWafMCQ7QgBkiv8oKPRqvoMzoNSl46uZagErnlZ8g |
| NEXT_PUBLIC_APP_URL | https://leadsite-ai.vercel.app |

⚠️ **Importante:** Mantenha estas credenciais seguras. Não compartilhe publicamente.
