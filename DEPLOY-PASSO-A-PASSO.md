# Deploy LeadSite AI na Vercel - Passo a Passo

## ⚡ Método Mais Rápido: Dashboard Web

### Passo 1: Criar conta na Vercel (2 min)
1. Acesse https://vercel.com
2. Clique em **"Sign Up"**
3. Escolha **"Continue with GitHub"**
4. Autorize o acesso

### Passo 2: Conectar ao GitHub (3 min)
1. No dashboard da Vercel, clique em **"Add New..."** → **"Project"**
2. Clique em **"Import Git Repository"**
3. Selecione **"leadsite-ai"** na lista (ou importe manualmente)
4. Se não estiver na lista, clique **"Adjust GitHub App Permissions"** e permita acesso

### Passo 3: Configurar Deploy (2 min)
1. **Framework Preset**: Selecione **Next.js** (já detecta automaticamente)
2. **Root Directory**: Deixe `./` (padrão)
3. **Build Command**: `npm run build` (padrão)
4. **Output Directory**: `.next` (padrão)

### Passo 4: Adicionar Variáveis de Ambiente (2 min)
Clique em **"Environment Variables"** e adicione 3 variáveis:

**Variável 1:**
- Nome: `NEXT_PUBLIC_SUPABASE_URL`
- Valor: `https://ptmtzucuupkmcbzzigmk.supabase.co`

**Variável 2:**
- Nome: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Valor: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0bXR6dWN1dXBrbWNienppZ21rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MzI3MjEsImV4cCI6MjA5NTMwODcyMX0.ARXWafMCQ7QgBkiv8oKPRqvoMzoNSl46uZagErnlZ8g`

**Variável 3:**
- Nome: `NEXT_PUBLIC_APP_URL`
- Valor: `https://leadsite-ai.vercel.app` (ou use o domínio gerado)

### Passo 5: Deploy (3-5 min)
1. Clique em **"Deploy"**
2. Aguarde o build (aproximadamente 3-5 minutos)
3. Quando terminar, aparecerá: **"Congratulations! Your project is now live."**
4. Clique no link para acessar (ex: `https://leadsite-ai.vercel.app`)

---

## 🔧 Configuração Pós-Deploy no Supabase

Agora você precisa configurar o Supabase para aceitar o novo domínio:

### 1. URL de Autenticação
Acesse: https://supabase.com/dashboard/project/ptmtzucuupkmcbzzigmk/auth/url-configuration

- **Site URL**: Cole seu domínio Vercel (ex: `https://leadsite-ai.vercel.app`)
- **Redirect URLs**: Adicione:
  - `https://leadsite-ai.vercel.app/auth/callback`
  - `https://leadsite-ai.vercel.app`

Clique **Save**.

### 2. Atualizar Secret da Edge Function
No terminal (na pasta do projeto), execute:

```bash
npx supabase login
npx supabase secrets set --project-ref ptmtzucuupkmcbzzigmk PUBLIC_APP_URL=https://leadsite-ai.vercel.app
```

Substitua `https://leadsite-ai.vercel.app` pelo seu domínio real gerado.

---

## ✅ Teste Final

Abra seu site no navegador:
- **Landing**: `https://seu-dominio.vercel.app`
- **Login**: `https://seu-dominio.vercel.app/auth/login`

**Login de teste:**
- Email: `teste@leadsite.ai`
- Senha: `Leadsite123!`

---

## 📋 Checklist

- [ ] Conta Vercel criada
- [ ] Projeto importado do GitHub
- [ ] 3 variáveis de ambiente adicionadas
- [ ] Deploy concluído com sucesso
- [ ] URL de callback configurada no Supabase
- [ ] Secret `PUBLIC_APP_URL` atualizada no Supabase
- [ ] Teste de login realizado

---

## 🆘 Problemas Comuns

### "Build Failed"
Verifique se todas as 3 variáveis de ambiente foram adicionadas corretamente.

### "Authentication Error"
Verifique se as URLs de callback estão configuradas no Supabase Dashboard.

### "Edge Functions not working"
Execute: `npx supabase secrets list --project-ref ptmtzucuupkmcbzzigmk` para verificar se `PUBLIC_APP_URL` está definida.

---

## 📱 Links Importantes

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Supabase Dashboard**: https://supabase.com/dashboard/project/ptmtzucuupkmcbzzigmk
- **GitHub**: https://github.com

---

**Tempo estimado total: 15-20 minutos**
