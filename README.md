# Agência BF — landing page da Prévia gratuita + painel de leads

Front estático (sem build), funções na Vercel (`api/`) e Supabase para banco e login.

## Passo a passo para publicar

> **Estado atual (dez/2026):** o banco `agencia-bf-leads` (Supabase Free, São Paulo) foi criado pela Vercel (*Storage*), as variáveis `SUPABASE_*` são preenchidas pela integração, o `schema.sql` já foi rodado e o cadastro público está desligado. Falta criar o primeiro Admin (passo 3) e configurar login/e-mail (passo 2, itens 2 e 3). Os passos abaixo servem para recriar do zero.

### 1. Criar o projeto no Supabase
1. Entre em https://supabase.com, crie uma conta e clique em **New project** (região *South America (São Paulo)*). Guarde a senha do banco.
2. Abra **SQL Editor > New query**, cole todo o arquivo `supabase/schema.sql` e clique em **Run**.

### 2. Configurar o login
1. **Authentication > Sign In / Providers:** desligue **Allow new users to sign up** (não há cadastro público).
2. **Authentication > URL Configuration:** em *Site URL* coloque `https://agenciabfsites.vercel.app` e em *Redirect URLs* adicione `https://agenciabfsites.vercel.app/admin`.
3. **Authentication > Emails > SMTP Settings:** configure um SMTP próprio (Resend, Brevo, ou o e-mail da agência). **Sem isso os convites não chegam:** o e-mail padrão do Supabase só envia para membros do próprio projeto e tem limite muito baixo.

### 3. Criar o primeiro Admin
1. **Authentication > Users > Add user > Create new user:** e-mail, senha e marque *Auto Confirm User*.
2. No SQL Editor, rode (trocando nome e e-mail):

```sql
insert into public.profiles (id, nome, email, papel)
select id, 'Seu Nome', email, 'admin' from auth.users
where email = 'seu-email@exemplo.com';
```

Os próximos usuários você convida pelo próprio painel, em **/admin > Usuários**.

### 4. Variáveis na Vercel
No projeto da Vercel: **Settings > Environment Variables** (marque *Production*).

| Variável | Onde encontrar |
|---|---|
| `SUPABASE_URL` | Supabase > Project Settings > Data API |
| `SUPABASE_ANON_KEY` | Supabase > Project Settings > API Keys (`anon` ou *publishable*) |
| `SUPABASE_SERVICE_ROLE_KEY` | mesma tela (`service_role` ou *secret*). **Secreta:** não coloque em nenhum arquivo do site |
| `SITE_URL` | `https://agenciabfsites.vercel.app` |
| `GREENAPI_URL` | console da Green API, campo *apiUrl* da instância |
| `GREENAPI_ID_INSTANCE` | mesmo lugar, *idInstance* |
| `GREENAPI_TOKEN` | mesmo lugar, *apiTokenInstance*. **Secreto** |
| `AVISO_WHATSAPP` | opcional: quem recebe o aviso de lead (padrão `5551999871257`) |
| `GA4_ID` | Google Analytics > Fluxo de dados (`G-...`) |
| `GOOGLE_ADS_ID` | Google Ads > Metas > conversão > tag (`AW-...`) |
| `GOOGLE_ADS_LEAD_LABEL` | rótulo da conversão de lead (o texto depois da `/`) |

### 5. Publicar
O código está na branch `landing-leads`. **Só junte na `main` depois dos passos 1 a 4**, senão o formulário entra no ar sem gravar. Envie a branch para o GitHub, confira o endereço de teste que a Vercel gerar e então faça o merge. Mudou uma variável? Faça um **Redeploy**.

### 6. Testar
1. Pelo celular, abra o link pelo Instagram com `?utm_source=teste&utm_campaign=teste` e envie um lead.
2. Em `/admin`, confira o lead, a origem, mude o status, escreva uma anotação e exporte o CSV.
3. Convide um usuário de teste com papel *Equipe* e confirme que ele não vê a aba Usuários.
4. Confira `Lead` e `Contact` no Gerenciador de Eventos (Meta) e no Tag Assistant (Google).

## Rodar localmente
Copie `.env.example` para `.env`, preencha e rode `npm run dev` (http://localhost:8000).

## Página
Hero em letterbox com vídeo e foto da equipe, a autoridade, números e depoimentos, três formatos com mockups, roteiro, formulário, perguntas e cena final.

| O quê | Arquivo |
|---|---|
| Contadores, depoimentos, perguntas e **exemplos dos formatos** | `js/conteudo.js` |
| Textos das seções e formulário | `index.html` |
| Opções do formulário | `index.html`, `api/lead.js` e `admin/admin.js` |
| Status dos leads | `admin/admin.js` e o `check` em `supabase/schema.sql` |

Imagens: foto em `img/`, telas dos sites em `assets/mockup/`, vídeo do topo em `assets/hero-*.mp4`.

## Antes de anunciar
- [ ] Exemplos reais de clínica e de imobiliária
- [ ] Conferir as autorizações de uso de imagem (foto e vídeos)
- [ ] Completar e revisar `privacidade.html`

## Segurança e rastreamento
- O visitante anônimo não lê nem grava direto no banco: o formulário passa por `/api/lead` (honeypot + 5 envios por hora por IP).
- Painel: RLS exige perfil em `profiles`; gerenciar usuários só por `/api/users`, que exige Admin.
- Pixel da Meta (ID fixo no `<head>` de `index.html` e `privacidade.html`): `PageView`, `ViewContent` ao chegar no formulário, `Lead` e `Contact`.
- `Lead` no envio do formulário (no Google: `generate_lead` e a conversão do Ads) e `Contact` no clique em WhatsApp.
