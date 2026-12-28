# Florescer 27: planner anual (produto digital)

App web (PWA) de planner anual para vender como produto digital. O público são mulheres brasileiras de 25 a 45 anos que querem organizar a vida toda num lugar só. Toda a interface está em pt-BR, com moeda R$ e a semana começando na segunda-feira.

O nome do produto fica em `src/config.ts`. Troque lá para renomear o app inteiro.

## Stack (não trocar sem perguntar)
- Vite + React 19 + TypeScript (strict, `verbatimModuleSyntax`: use `import type`)
- Tailwind CSS v4 (`@tailwindcss/vite`). Os tokens de cor são CSS variables definidas em `src/index.css` (`@theme`).
- React Router: uma rota por módulo
- Zustand + persist (localStorage) + immer. Um store único em `src/store/index.ts`, com o helper `update(draft => …)`.
- framer-motion (animações), @dnd-kit (arrastar), lucide-react (ícones), date-fns com ptBR
- vite-plugin-pwa (instalável/offline), Supabase opcional (login de quem comprou)
- Fontes: Fraunces (títulos, itálico) e Figtree (texto), via @fontsource-variable

## Estrutura
- `src/app`: layout, sidebar, bottom nav, rotas, adicionar rápido, onboarding, auth
- `src/modules/<modulo>`: uma pasta por tela
- `src/components/ui`: componentes base (Card, Title, Button, Chip, Toggle, Check, Progress, Ring, Stepper, Modal, Field, Empty, Toast, Photo)
- `src/store`: `types.ts`, `seed.ts` (dados de exemplo), `index.ts` (store + migrações)
- `src/theme`: presets de cor e gerador de tema (OKLCH) a partir de uma cor
- `src/lib`: datas, dinheiro, ids, imagem, parser do adicionar rápido, confete
- `src/landing`: landing page de vendas (/vendas)

## Regras de design
- Estética "soft luxury": fundo em gradiente suave da cor do tema e cards de vidro (classe `.glass`), com raio de 20 a 28px e muito respiro.
- Títulos em Fraunces, com UMA palavra em itálico na cor do tema (`<Title italic="dia">Bom</Title>`).
- Card: ícone num círculo, título com itálico e subtítulo gentil.
- Hover levanta 2px, transições de 200ms. Respeite `reduceMotion`.
- Botão primário escuro (`bg-ink`), secundários em pílula de vidro.
- Cores SEMPRE por token (`bg-accent`, `text-muted`, `var(--chart-3)`…), nunca hex fixo nas telas.

## Convenções
- Nada de dados hard-coded nas telas: tudo vem do store.
- Toda tela funciona de verdade: adicionar, editar, excluir e marcar, com estado vazio bonito.
- Mobile-first: testar em 375, 768 e 1440px, com alvos de toque de 44px ou mais.
- Acessível: labels, foco visível, contraste AA.
- Ao mudar o formato dos dados, suba `STORE_VERSION` e escreva a migração em `src/store/index.ts`.

## Módulos
- Planejar: Hoje, Semana, Projetos, Notas
- Vida em casa: Cardápio, Rotina das crianças, Casa, Finanças, Viagens, Minhas pessoas
- Sonhos: Metas, Vision board, Bucket list, Desafios, Biblioteca
- Perfil / Personalizar

## Comandos
- `npm run dev`: desenvolvimento
- `npm run build`: build de produção
- `npm test`: testes (vitest)
