# Florescer 27: planner anual 2027

Este é um planner digital completo, feito para vender como produto: 15 módulos, 12 temas de cor, uma cor livre gerada a partir de qualquer tom, modo escuro, instalação no celular (PWA), funcionamento offline, login de quem comprou (Supabase + Kiwify) e uma landing page de vendas em `/vendas`.

## Rodar no seu computador

```bash
npm install
npm run dev
```

Abra http://localhost:5173. Sem o `.env`, o app roda **aberto** (sem login), o que é ótimo para testar e gravar vídeos.

- Planner: `/`
- Landing de vendas: `/vendas`

## Personalizar a marca

- **Nome, preço e link do checkout**: `src/config.ts`
- **Ícone do app**: `public/favicon.svg` e `public/icons/icon-192.png` / `icon-512.png`
- **Nome no "instalar app"**: `vite.config.ts` (manifest) e `index.html` (title)
- **Temas**: `src/theme/themes.ts` (lista `PRESETS`; cada tema nasce de uma única cor)
- **Dados de exemplo**: `src/store/seed.ts`

## O que tem dentro

| Grupo | Módulos |
|---|---|
| Planejar | Hoje (check-in de energia, humor e ciclo, prioridades, dia X de 365), Semana (arrastar tarefas, foco, hábitos, revisão), Projetos (kanban), Notas |
| Vida em casa | Cardápio (arrastar receitas + lista de compras automática), Rotina das crianças, Casa (limpeza por frequência, manutenções, contas), Finanças (orçamento, donut, gastos por voz e foto, dívidas, caixinhas, dias sem gastar), Viagens (cartão de embarque, mala, orçamento, roteiro), Minhas pessoas (aniversários, presentes, "esperando um oi") |
| Sonhos | Metas (roda da vida + passos), Vision board, Bucket list, Desafios, Biblioteca (estante, páginas, ano de leitura) |
| Perfil | Temas em bolinhas, cor livre, claro/escuro, ligar e desligar módulos, dial de sono, backup (exportar e importar), instalar no celular |

Além disso, o **Adicionar rápido** (botão + ou ⌘K) entende frases como "gastei 30 no ifood", "dentista sexta 14h" e "aniversário da Bia 12/03", e também busca em tudo.

## Colocar à venda (passo a passo)

### 1. Supabase (login de quem comprou)
O projeto **planner-27** já está criado e configurado: SQL rodado, `.env` local preenchido, Site URL `http://localhost:5173`.

**Como funciona a trava:** o login é só por magic link (sem senha). Um gatilho no banco (`only_customers_can_sign_up`, em `supabase/schema.sql`) recusa criar login para qualquer e-mail que não esteja na tabela `customers` com status `active`, então quem não comprou nem recebe o e-mail. E se a compra for reembolsada (status `refunded`), o app bloqueia a entrada mesmo para quem já tinha login.

**Liberar alguém manualmente:** no Supabase, abra Table Editor → `customers` → Insert row, com o e-mail e o status `active`.

**Antes de vender (obrigatório):** o envio de e-mail padrão do Supabase só entrega para os e-mails da sua equipe no Supabase e tem limite baixo por hora. Configure um SMTP próprio em Authentication → Emails → SMTP Settings. O Resend é grátis até 3 mil e-mails por mês. Depois disso:
- cole `supabase/templates/magic-link.html` no template "Magic link", com o assunto "Seu link para entrar no Florescer 27";
- em Authentication → URL Configuration, troque a Site URL pela URL da Vercel e adicione `https://SEU-SITE.vercel.app/**` em Redirect URLs.

### 2. Webhook da Kiwify, para liberar o acesso automaticamente
1. Instale a CLI do Supabase e rode:
   ```bash
   supabase functions deploy kiwify-webhook --no-verify-jwt
   supabase secrets set KIWIFY_TOKEN=o_token_do_webhook_da_kiwify
   ```
2. Na Kiwify, vá em **Apps → Webhooks** e crie um webhook com a URL
   `https://SEU-PROJETO.supabase.co/functions/v1/kiwify-webhook`
   para os eventos **Compra aprovada**, **Reembolso** e **Chargeback**.
3. Faça uma compra de teste e confira se o e-mail apareceu na tabela `customers`.
   > Confira na documentação da Kiwify o formato atual do payload e da assinatura. A função valida `?signature=` como HMAC-SHA1. Se mudar, ajuste em `supabase/functions/kiwify-webhook/index.ts`.
   > Usa a Hotmart? Basta adaptar a mesma função ao payload dela.

Para liberar alguém manualmente, insira a linha direto na tabela `customers` (email + status `active`).

### 3. Deploy na Vercel, grátis
1. Suba esta pasta para um repositório no GitHub.
2. Em vercel.com, use **Add New → Project** e escolha o repositório. O framework é detectado como Vite.
3. Em **Environment Variables**, coloque `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Clique em Deploy. O `vercel.json` já cuida das rotas.

### 4. Antes de anunciar
- Troque o `checkoutUrl`, o preço e os depoimentos (em `src/landing/Landing.tsx` só há espaços reservados).
- Grave o vídeo trocando as cores no Perfil: é a melhor demonstração do produto.

## Comandos

| | |
|---|---|
| `npm run dev` | desenvolvimento |
| `npm run build` | build de produção (`dist/`) |
| `npm test` | testes (datas, dinheiro, migração, adicionar rápido) |
| `npm run lint` | lint |

## Atualizar sem apagar os dados das clientes
Os dados ficam no `localStorage` de cada aparelho. Se mudar o formato dos dados, suba `STORE_VERSION` em `src/store/index.ts` e escreva a migração na função `migrate`.

Os prompts usados para construir este projeto estão em `docs/PROMPTS.md`.
