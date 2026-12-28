# Planner 2027: prompts passo a passo para o Claude Code

## O que tem no app do vídeo (mapeado frame a frame)

**Menu lateral** (com o nome do planner no topo e um botão **"+ Adicionar rápido"**):

| Grupo | Telas |
|---|---|
| **Planejar** | Hoje · Semana · Projetos · Notas |
| **Vida em casa** | Cardápio · Rotina das crianças · Casa · Finanças · Viagens · Minhas pessoas |
| **Sonhos** | Metas · Vision board · Bucket list · Desafios · Biblioteca |
| **Perfil** | "Make it yours" (personalizar) |

**Detalhes de cada tela que aparecem no vídeo:**
- **Hoje**: faixa de 6 fotos de moodboard no topo, "Bom dia, *Nome*" (com o período do dia em itálico colorido), data e hora ao vivo, um card "Dia 7 de 365" com anel de progresso, uma faixa da semana com bolinhas coloridas por dia (eventos) e o check-in "Como você está nesta manhã?" com Energia (Baixa/Ok/Ótima), Humor (5 carinhas) e Ciclo, opcional (Menstrual/Folicular/Ovulação/Lútea, com o aviso "não é conselho médico, fica só no aparelho").
- **Cardápio**: "Suas receitas" em cards redondos com foto e tempo de preparo, que você **arrasta** para uma grade da semana (Café, Almoço e Jantar × Seg a Dom). Tem botão "Limpar" e também dá para tocar para adicionar.
- **Metas 2027**: "Roda da vida" em gráfico polar com 6 áreas (Saúde, Casa, Dinheiro, Crescimento, Amor, Trabalho). Você toca numa área e dá nota de 0 a 10 com − e +. Ao lado, as metas da área com sub-passos marcáveis e uma barra de %.
- **Finanças ("Money, softly")**: 4 KPIs (quanto sobra no mês, dias sem gastar, % do fundo da viagem, dias até o pagamento), um donut "Para onde vai" com categorias e barras de gasto/orçamento, um slider do orçamento total, "Pequenos recibos" (adicionar gasto, "fotografar recibo", "falar em voz alta"), filtros por categoria e um card "Cartão quitado".
- **Vision board**: grade de fotos com legenda e uma contagem regressiva ("98 dias até Lisboa"), com uma meta de poupança e o botão "Adicionar 50 ao fundo".
- **Viagens ("Lisboa, em breve")**: card estilo cartão de embarque (CASA ✈ LIS, data, horário, noites, "em 115 dias"), um checklist "Para levar" e "Orçamento da viagem" com barras (voos, hospedagem, comida).
- **Biblioteca ("Na minha estante")**: estante com lombadas coloridas, livro atual com contador de páginas (− e +) e "Ano de leitura" (páginas e livros).
- **Personalizar**: **9 temas em bolinhas 3D** (Rosa, Cereja, Pêssego, Manteiga, Latte, Sálvia, Céu, Lilás, Pérola), e **o app inteiro troca de cor na hora**. Também tem um toggle "Rotina das crianças" (desligado esconde o módulo), um **dial de sono** arrastável (meta de 4 a 10h, "7h30"), "Na cama até as 23h" com gráfico de barras da semana e um toggle "Modo mesa" (para celular dobrável).

**Visual:** gradiente suave da cor do tema, cards de vidro (glassmorphism leve), títulos em serifa com **uma palavra em itálico na cor do tema**, sombras macias e bem arredondadas.

---

## Como usar estes prompts

1. Crie uma pasta vazia, abra no VS Code e abra o Claude Code.
2. Cole **um prompt por vez**, na ordem. Depois que cada um terminar, teste no navegador (`npm run dev`).
3. Ao terminar um prompt e conferir que está tudo ok, rode `/clear` para limpar o contexto. O **CLAUDE.md** (criado no Prompt 0) guarda as regras do projeto, então cada prompt novo começa sabendo de tudo.
4. Faça um commit no git depois de cada prompt (`git add . && git commit -m "prompt X"`). Se algo quebrar, você volta.
5. Troque `[NOME]` pelo nome do seu planner (ex.: "Capítulo 27", "Meu Ano", "Vida Leve"). **Não use o nome nem as fotos dela.** Use um nome seu e fotos de banco livre (Unsplash/Pexels) ou geradas por IA.

**Estratégia MVP:** o app roda 100% no navegador e salva os dados no próprio aparelho (localStorage). É um PWA, então pode ser "instalado" no celular. Não tem servidor nem custo mensal. Você vende pela Kiwify/Hotmart, e o acesso é protegido por login (Prompt 17). Isso coloca o produto à venda em dias, não em meses.

---

## PROMPT 0: Fundação do projeto + CLAUDE.md

```
Vamos construir um app web de planner anual chamado "[NOME]" para vender como produto digital (público: mulheres brasileiras, 25-45 anos, que querem organizar a vida toda num lugar só). Todo o texto da interface em português do Brasil, moeda R$, datas em pt-BR, semana começando na segunda.

Stack (não troque sem me perguntar):
- Vite + React 18 + TypeScript (strict)
- Tailwind CSS v4 com tokens via CSS variables
- React Router (rotas por módulo)
- Zustand com middleware persist (localStorage) para todo o estado
- Framer Motion para animações
- @dnd-kit para arrastar e soltar
- lucide-react para ícones
- date-fns com locale ptBR
- vite-plugin-pwa (instalável e offline)
- Fontes: "Fraunces" (títulos, com itálico) e "Inter" ou "Figtree" (texto), via @fontsource

Faça agora:
1. Inicialize o projeto com essa stack, scripts de dev/build/lint e estrutura de pastas:
   src/app (rotas, layout), src/modules/<modulo> (uma pasta por tela), src/components/ui (componentes base), src/store (zustand slices), src/theme, src/lib (utils, datas), src/data/seed (dados de exemplo), public/images.
2. Crie um CLAUDE.md na raiz com: a visão do produto, a stack, a estrutura de pastas, as regras de design (abaixo), a lista de módulos (abaixo) e as convenções: componentes pequenos, nada de dados hard-coded nas telas (sempre do store), toda tela funcional de verdade (adicionar/editar/excluir/marcar), mobile-first, acessível (labels, foco visível, contraste AA).
3. Rode o build e confirme que está tudo funcionando.

Regras de design para o CLAUDE.md:
- Estética "soft luxury": fundo com gradiente suave da cor do tema, cards de vidro (bg branco ~60% + backdrop-blur + borda branca sutil + sombra macia), raio grande (20-28px), muito respiro.
- Títulos em Fraunces, com UMA palavra em itálico na cor de destaque do tema (ex.: "Bom dia, <i>Ana</i>", "Finanças, <i>leves</i>", "Metas para <i>2027</i>").
- Cada card tem: ícone num círculo à esquerda, título (com palavra em itálico) e um subtítulo curto e gentil.
- Microinterações: hover levanta 2px, transições de 200ms, checkbox com animação, números contando.
- Botão primário escuro (cor "ink" do tema), botões secundários em pílula de vidro.

Módulos (menu lateral, em 3 grupos):
- Planejar: Hoje, Semana, Projetos, Notas
- Vida em casa: Cardápio, Rotina das crianças, Casa, Finanças, Viagens, Minhas pessoas
- Sonhos: Metas, Vision board, Bucket list, Desafios, Biblioteca
- Rodapé: Perfil / Personalizar

Ainda não crie as telas, só a fundação.
```

---

## PROMPT 1: Sistema de temas (a troca de cores)

```
Leia o CLAUDE.md. Agora crie o sistema de temas, que é um dos diferenciais do produto.

1. Em src/theme, defina temas como objetos de tokens: --bg-from, --bg-to (gradiente do fundo), --surface (vidro), --surface-strong, --border, --ink (texto/botão escuro), --muted (texto secundário), --accent (cor do itálico e das barras), --accent-soft, --accent-contrast, --chart-1..6 (paleta das categorias e gráficos, harmonizada com o tema).
2. Crie 12 temas prontos com nomes em português: Rosa, Cereja, Pêssego, Manteiga, Latte, Sálvia, Céu, Lilás, Pérola, Lavanda Noturna (escuro), Oliva, Terracota. Teste o contraste de todos (texto AA).
3. Modo claro/escuro/automático, independente da cor (cada tema tem variante escura gerada a partir dos tokens).
4. "Cor personalizada": um seletor de cor (input color + roda de matiz bonita) que gera um tema inteiro a partir de UMA cor escolhida pela usuária (use conversão para OKLCH para gerar bg, accent, soft e chart-1..6 harmônicos).
5. Aplique o tema setando as CSS variables no <html> e anime a troca (transition de 400ms em background e cores), para a tela inteira "derreter" de rosa para verde, como mágica.
6. Salve a escolha no store (persistido) e aplique antes do primeiro paint (script inline no index.html lendo o localStorage) para não piscar.
7. Crie o componente <ThemeOrb>: uma esfera 3D com radial-gradient (brilho no canto superior esquerdo e sombra embaixo), o nome do tema embaixo e um anel animado quando estiver selecionada. Ele vai ser usado na tela de Perfil.
8. Crie uma página temporária /dev/theme que mostra todos os orbs e alguns cards de exemplo, para eu testar a troca.
```

---

## PROMPT 2: Layout, navegação e componentes base

```
Leia o CLAUDE.md. Crie o "esqueleto" do app.

1. Componentes base em src/components/ui: Card (vidro, com slots ícone/título/subtítulo/ação), Title (Fraunces com prop "italic" para a palavra destacada), Button (primary/secondary/ghost/icon), Pill/Chip (selecionável), Toggle (switch animado), Checkbox (redondo e animado com risco no texto), ProgressBar, ProgressRing, Stepper (− valor +), Slider, Modal/Sheet (bottom sheet no mobile), Input, Textarea, Select, EmptyState (ilustração + texto gentil + botão), Toast.
2. Layout desktop: sidebar fixa à esquerda (card de vidro) com o nome "[NOME]" no topo (com o número em itálico, tipo "Capítulo <i>27</i>"), o botão escuro "+ Adicionar rápido" e o menu agrupado (Planejar / Vida em casa / Sonhos) com ícones lucide. Item ativo com fundo de vidro mais forte e indicador animado (layoutId do framer-motion). Perfil no rodapé com avatar e nome.
3. Layout mobile: bottom nav com 4 atalhos (Hoje, Semana, Finanças, Metas) + "Mais", que abre um sheet com todos os módulos. O botão "+" flutua no centro.
4. Rotas para todos os módulos com uma página placeholder bonita (título com itálico + EmptyState). Transição suave entre páginas.
5. Módulos que a usuária desativar no perfil (ex.: Rotina das crianças) somem do menu. Crie um array de configuração de módulos com id, nome, ícone, grupo, rota e "pode desativar".
6. Teste em 375px, 768px e 1440px.
```

---

## PROMPT 3: Camada de dados (store, tipos, seed, backup)

```
Leia o CLAUDE.md. Crie toda a camada de dados antes das telas.

1. Tipos TypeScript em src/store/types.ts para: Profile (nome, avatar, ano, data de início, módulos ativos, tema, metas de sono), Task (título, data, horário, prioridade, projeto, feito, recorrência), Event, Project (com colunas kanban e tarefas), Note (título, conteúdo, tags, fixada, cor), CheckIn (data, energia, humor 1-5, fase do ciclo, nota), Recipe (nome, foto, tempo, ingredientes, tags), MealPlan (semana → dia → café/almoço/jantar/lanche → recipeId), ShoppingItem, KidsActivity (filho, dia, horário, atividade, cor), Kid, HomeTask (cômodo, frequência, último feito), Budget (mês, total, categorias com limite e cor), Expense (valor, categoria, data, descrição), Debt (cartão/dívida, total, pago), SavingsFund, Trip (destino, código, foto, data, horário, noites, checklist, orçamento por item), Person (nome, relação, aniversário, ideias de presente, último contato), Goal (área, título, passos), LifeWheel (área → nota por data), VisionItem (imagem, legenda, área), BucketItem, Challenge (nome, duração em dias, dias marcados), Book (título, autor, cor da lombada, páginas, página atual, status, nota), SleepLog.
2. Um slice zustand por módulo, com ações CRUD completas, persistido com versionamento (version + migrate) para eu poder atualizar o app sem apagar os dados das clientes.
3. Dados de exemplo (seed) em pt-BR, realistas e brasileiros (receitas: tapioca, overnight oats, frango com batata-doce, escondidinho...; finanças em R$; viagem para Lisboa ou Gramado; livros conhecidos). Ao abrir pela primeira vez, a usuária escolhe "Começar com exemplos" ou "Começar do zero". Ter também um botão "apagar dados de exemplo".
4. Backup: exportar tudo como .json, importar .json (com validação via zod) e "apagar tudo" com confirmação. Isso fica no Perfil depois.
5. Helpers em src/lib/dates.ts: dia do ano (X de 365), semana atual, saudação por horário (Bom dia/Boa tarde/Boa noite), contagem de dias até uma data.
6. Escreva testes unitários rápidos (vitest) para os helpers de data e para as migrações.
```

---

## PROMPT 4: Tela HOJE (a vitrine do produto)

```
Leia o CLAUDE.md. Construa a tela Hoje (rota inicial). É a primeira coisa que a cliente vê, então capriche.

1. Faixa de moodboard: 6 fotos arredondadas no topo (vêm do Vision board; se estiver vazio, use fotos padrão de public/images). Clicar leva ao Vision board.
2. Saudação grande: "Bom <i>dia</i>, Ana" (manhã/tarde/noite dinâmico, com a palavra do período em itálico na cor do tema), a data por extenso e a hora ao vivo (com o ":" piscando sutilmente).
3. Card "Dia 7 de 365": ProgressRing com tracinhos ao redor mostrando o progresso do ano.
4. Faixa da semana (seg-dom): dia de hoje com círculo, bolinhas coloridas embaixo de cada dia representando eventos/tarefas (cor por tipo). Clicar num dia mostra as tarefas daquele dia abaixo.
5. Check-in "Como você está nesta <i>manhã</i>?" ("Três toques e seu dia se reorganiza"): Energia (Baixa/Ok/Ótima com ícone de barrinhas), Humor (5 carinhas) e Ciclo, opcional (Menstrual/Folicular/Ovulação/Lútea), com o aviso "Não é conselho médico. Fica só neste aparelho." Salva um CheckIn por dia.
6. "Seu dia se reorganiza": com base no check-in, mostre uma sugestão gentil (ex.: energia baixa → "Hoje, só 3 prioridades" e esconde as tarefas de baixa prioridade; energia ótima → sugere a tarefa mais difícil primeiro). Simples, baseado em regras.
7. Card "Prioridades de hoje": lista de tarefas do dia com checkbox animado, adicionar inline e arrastar para reordenar.
8. Mini-cards resumo: próxima refeição do Cardápio, quanto sobra no mês (Finanças), contagem para a próxima viagem e o desafio do dia (marcar). Cada um leva para seu módulo.
9. Pequena animação de entrada escalonada (stagger) nos cards.
```

---

## PROMPT 5: Semana, Projetos e Notas

```
Leia o CLAUDE.md. Construa 3 telas do grupo Planejar.

SEMANA:
- Visão de 7 colunas (desktop) ou lista por dia (mobile), com setas para semana anterior/próxima e botão "Hoje".
- Tarefas e eventos com horário, cor e checkbox. Arrastar tarefa de um dia para outro (dnd-kit).
- Card lateral "Foco da semana" (3 intenções), "Hábitos da semana" (grade de hábitos × dias, clicar marca) e "Revisão da semana" (o que deu certo / o que melhorar), salvos por semana.

PROJETOS:
- Lista de projetos em cards com capa colorida, % de conclusão e prazo.
- Ao abrir um projeto: kanban (A fazer / Fazendo / Feito) com arrastar entre colunas, adicionar/editar/excluir cartões, subtarefas e data.

NOTAS:
- Grade estilo post-it de vidro com cor por nota, fixar no topo, tags e busca.
- Editor simples com título e texto (markdown leve: negrito, listas, checklist). Salva automaticamente.

Tudo vem do store, com estados vazios bonitos.
```

---

## PROMPT 6: Cardápio (com arrastar receita)

```
Leia o CLAUDE.md. Construa o Cardápio, igual ou melhor que a referência.

1. "Suas <i>receitas</i>" ("Arraste uma receita para um dia, ou toque para adicionar"): carrossel horizontal de cards redondos com foto circular, nome, tempo de preparo e porções. Botão para criar receita (nome, foto por upload convertida para base64 comprimida, tempo, ingredientes com quantidade, modo de preparo, tags tipo "rápida", "fit", "kids").
2. "Esta <i>semana</i>": grade com linhas Café / Almoço / Jantar (+ Lanche opcional) e colunas Seg-Dom com a data. Arraste uma receita para uma célula (dnd-kit, com o card "voando" e a célula acendendo). Tocar numa célula vazia abre o seletor de receitas. Remover/trocar receita. Botão "Limpar" com confirmação. Navegar entre semanas e "Repetir semana anterior".
3. Lista de compras gerada automaticamente: soma os ingredientes das receitas da semana, agrupa por seção (hortifrúti, açougue, mercearia...), com checkbox e itens manuais. Botão "Copiar lista" (para mandar no WhatsApp).
4. Modal de receita com foto grande, ingredientes e modo de preparo.
5. No mobile, além de arrastar, o fluxo principal é tocar → escolher.
```

---

## PROMPT 7: Rotina das crianças + Casa

```
Leia o CLAUDE.md. Construa 2 módulos de Vida em casa.

ROTINA DAS CRIANÇAS (pode ser desligado no perfil):
- Cadastro de filhos (nome, idade, cor, emoji/avatar).
- Grade semanal por filho: escola, atividades extracurriculares, horários, quem leva/busca.
- "Rotina do dia" em checklist visual para a criança (acordar, escovar dentes, mochila...) com estrelinhas ao completar.
- Lista "Não esquecer" (bilhetes da escola, material, vacinas) com data.

CASA:
- Cômodos (cozinha, banheiro, quartos...) com tarefas de limpeza e frequência (diária/semanal/quinzenal/mensal).
- "Hoje em casa": o app calcula o que está vencido ou é para hoje pelo "último feito" + frequência. Marcar como feito reinicia o ciclo.
- Barra de "casa em dia" por cômodo (verde → cor do tema conforme atrasa).
- Seções extras: manutenções (filtro de água, ar-condicionado) com próxima data, e contas da casa com vencimento (ligadas a Finanças, opcional).
```

---

## PROMPT 8: Finanças

```
Leia o CLAUDE.md. Construa Finanças: "Finanças, <i>leves</i>" ("Cada real tem uma função, e um pouquinho de alegria").

1. Seletor de mês. 4 KPIs no topo com números animados: "R$ X sobram este mês", "3 de 10 dias sem gastar", "35% do fundo [viagem]", "dia 15, pagamento em 8 dias" (dia do pagamento configurável).
2. "Para onde <i>vai</i>": donut (SVG próprio ou recharts) com o valor restante no centro, legenda com cada categoria e barra gasto/limite (fica vermelha suave quando estoura). Slider do orçamento total que redistribui os limites proporcionalmente. Editar categorias (nome, cor, limite).
3. "Pequenos <i>recibos</i>": botão "+ Adicionar gasto" (valor com teclado numérico, categoria em chips, data, descrição). Filtros por categoria em pílulas. Lista com ícone por categoria, editar/excluir com swipe no mobile.
   - "Falar em voz alta": use a Web Speech API (pt-BR) para transcrever algo como "gastei 42 reais no mercado" e preencher valor + categoria por palavras-chave. Se o navegador não suportar, esconda o botão.
   - "Fotografar recibo": no MVP, só anexa a foto ao gasto (input capture="environment"). Deixe um TODO para OCR futuro.
4. Entradas (salário/extras) e saldo do mês.
5. "Cartão <i>quitado</i>": dívidas com total, quanto já pagou, barra e botão "registrar pagamento", com confete quando zerar.
6. Caixinhas (fundos de poupança) com meta, valor e botão "+ R$ 50". Elas também aparecem no Vision board e na Viagem.
7. Calendário de "dias sem gastar" gerado a partir dos gastos.
```

---

## PROMPT 9: Viagens

```
Leia o CLAUDE.md. Construa Viagens: título dinâmico "[Destino], <i>em breve</i>".

1. Lista de viagens (próximas e passadas). Criar viagem: destino, código de 3 letras, foto de capa (upload), data, horário, noites, origem.
2. Card estilo cartão de embarque: foto à esquerda, à direita "CASA ✈ LIS" com linha pontilhada curva animada (o aviãozinho anda pela linha), Data / Sai às / Noites / "Em 115 dias". Recorte de "picote" lateral.
3. "Para <i>levar</i>": checklist com input "O que você precisa levar?", itens marcáveis, e templates (praia, frio, criança, trabalho) que adicionam itens de uma vez.
4. "Orçamento da <i>viagem</i>": itens (voos, hospedagem, comida, passeios) com planejado × gasto em barras e total "R$ X de R$ Y planejado". Liga com uma caixinha de Finanças.
5. Roteiro por dia (lugares, horários, links, endereço) e documentos (passaporte, reservas) com checkbox.
6. Contagem regressiva disponível como widget para a tela Hoje e o Vision board.
```

---

## PROMPT 10: Minhas pessoas

```
Leia o CLAUDE.md. Construa Minhas pessoas: "Minhas <i>pessoas</i>" ("Quem faz sua vida mais bonita").

1. Cards de pessoas com avatar (foto ou iniciais coloridas), relação (família, amigas, trabalho), aniversário e "falou há X dias".
2. "Próximos aniversários": lista ordenada com contagem e idade que vai fazer, com destaque na tela Hoje quando faltar 7 dias ou menos.
3. Ficha da pessoa: ideias de presente (com preço e link), datas importantes, gostos (comida, tamanho de roupa), anotações.
4. "Saudade": meta de contato (ex.: a cada 14 dias). Botão "falei hoje" e lista de quem está "esperando um oi".
```

---

## PROMPT 11: Metas + Roda da vida

```
Leia o CLAUDE.md. Construa Metas: "Metas para <i>2027</i>" ("Seis áreas, um passo gentil de cada vez").

1. "Roda da <i>vida</i>" ("Toque numa área para focar"): gráfico polar em SVG com 6 áreas (Saúde, Casa, Dinheiro, Crescimento, Amor, Trabalho, editáveis), cada fatia com raio proporcional à nota de 0 a 10 e cor do chart-N do tema. A área selecionada fica saturada e as outras esmaecidas. Círculo central com a nota e o nome da área. Animação spring ao mudar a nota.
2. Stepper "− Avalie <i>Saúde</i> hoje +" e chips das áreas para trocar o foco. Guarda o histórico das notas por data, com um mini-gráfico de evolução por mês.
3. "Metas de <i>[área]</i>" ("Marque um passo e veja andar"): metas da área focada, cada uma com "2 de 3 passos", % e barra animada, e passos com checkbox redondo (texto riscado ao marcar). Adicionar/editar/excluir metas e passos, definir prazo.
4. Visão geral: todas as metas do ano, % total e "metas concluídas" com celebração (confete).
```

---

## PROMPT 12: Vision board, Bucket list e Desafios

```
Leia o CLAUDE.md. Construa 3 módulos do grupo Sonhos.

VISION BOARD ("Vision <i>board</i>", "Toque numa foto para abrir, ou no coração para salvar"):
- Grade masonry de fotos com legenda (ex.: "Lisboa em abril", "Manhãs lentas"), área da vida e coração de favorito. Upload de imagens (comprimidas) e reordenar arrastando.
- As fotos favoritas alimentam a faixa de moodboard da tela Hoje.
- Widget de contagem regressiva + caixinha ("98 dias até Lisboa", "R$ 1.100 de R$ 2.000", botão "+ R$ 50 para a caixinha").

BUCKET LIST:
- Lista de sonhos com categoria, foto opcional, "quero fazer em" (ano), status (sonho / planejando / realizado). Ao marcar como realizado: data, foto da memória, confete. Contador "X de Y realizados".

DESAFIOS:
- Desafios prontos (21 dias sem açúcar, 30 dias de caminhada, 7 dias de gratidão, 30 dias de leitura) e personalizados.
- Grade de dias (bolinhas) para marcar, sequência atual e recorde, check rápido na tela Hoje.
```

---

## PROMPT 13: Biblioteca

```
Leia o CLAUDE.md. Construa a Biblioteca: "Na minha <i>estante</i>" ("X lidos, Y abertos").

1. "A <i>estante</i>" ("Toque num livro para tirar da estante"): prateleira desenhada em CSS com lombadas verticais de cores e alturas diferentes (cores harmonizadas com o tema), título na vertical. Hover inclina o livro, e o clique "puxa" o livro (animação) e abre a ficha.
2. Ficha: capa, autor, status (quero ler / lendo / lido / abandonado), nota em estrelas, frases favoritas, datas de início e fim.
3. "Lendo agora": livro atual com "página X de Y" com stepper (− +) e botão "Segure para avançar mais rápido" (long press acelera).
4. "Ano de <i>leitura</i>": páginas lidas no ano, livros terminados e meta anual com anel de progresso.
5. Adicionar livro manualmente (opcional: buscar na API pública do Google Books pelo título, para puxar autor, páginas e capa).
```

---

## PROMPT 14: Perfil / Personalizar ("Deixe do <i>seu</i> jeito")

```
Leia o CLAUDE.md. Construa a tela de Perfil, usando o sistema de temas do Prompt 1.

1. Cabeçalho: "Deixe do <i>seu</i> jeito" com "Ana · [NOME] desde 1 de janeiro". Editar nome, foto/avatar e ano do planner.
2. "Cor do <i>tema</i>" ("O planner inteiro muda enquanto você escolhe"): grade de ThemeOrbs com os 12 temas e, por último, o orb "Personalizada", que abre o seletor de cor do Prompt 1. A troca é instantânea e animada. Seletor Claro / Escuro / Automático.
3. "<i>Módulos</i>": toggle para cada módulo que pode ser desligado ("Só se você precisar. Desligado, ele nunca aparece"), com Rotina das crianças e Ciclo em destaque.
4. "<i>Sono</i>" ("Arraste ou toque no dial"): dial semicircular em SVG com tracinhos de 4h a 10h e alça arrastável (pointer events, funciona com o dedo), mostrando "7h30 meta de sono". Toggle "Na cama até as 23h" com texto calculado ("Luzes apagadas às 23:00 para despertar 06:30"). Gráfico de barras dos últimos 7 dias de sono (registro rápido na tela Hoje).
5. Preferências: dia do pagamento, moeda, início da semana, tamanho da fonte (acessibilidade), "reduzir animações".
6. Seus dados: exportar backup, importar backup, apagar dados de exemplo, apagar tudo. Texto: "Seus dados ficam só neste aparelho".
7. "Instalar no celular": botão que dispara o prompt de instalação PWA (Android) e um mini-tutorial com prints para iPhone ("Compartilhar → Adicionar à Tela de Início").
```

---

## PROMPT 15: Adicionar rápido global + busca

```
Leia o CLAUDE.md. Implemente o "+ Adicionar rápido", o botão que conecta o app inteiro.

1. Ao clicar (ou Ctrl/Cmd+K), abre um modal/sheet com um campo grande: "O que você quer anotar?".
2. Interpretação por regras (sem IA): "gastei 30 no ifood" vira gasto de R$ 30 em Comida; "reunião amanhã 15h" vira tarefa amanhã às 15:00; "ideia: ..." vira nota; "ler Torto Arado" vira livro "quero ler"; "aniversário da Bia 12/03" vira pessoa/aniversário. Mostre a interpretação em um chip antes de salvar, com a opção de trocar o tipo manualmente.
3. Atalhos em chips: Tarefa, Gasto, Nota, Refeição, Meta, Evento.
4. Busca global no mesmo modal: digitar busca em tarefas, notas, receitas, pessoas, livros e gastos, com resultados agrupados e navegação pelo teclado.
5. Toast de confirmação com "Desfazer".
```

---

## PROMPT 16: Polimento, PWA e QA

```
Leia o CLAUDE.md. Faça a revisão final antes de vender.

1. Revise TODAS as telas em 375px, 768px e 1440px: nada cortado, nada sobreposto, alvos de toque com 44px ou mais.
2. Teste os 12 temas + o tema personalizado + o modo escuro em todas as telas e corrija contrastes e cores fixas que esqueceram de usar tokens.
3. Teste todos os fluxos CRUD de cada módulo (adicionar, editar, excluir, marcar), recarregue a página e confira se persistiu.
4. PWA: ícones (gere em vários tamanhos a partir de um SVG com a inicial do [NOME] na cor do tema), manifest com nome e cores, funcionamento offline e tela de splash.
5. Performance: lazy-load das rotas, imagens em webp e comprimidas, Lighthouse acima de 90 em Performance, Acessibilidade e PWA.
6. Onboarding de primeira vez (3 telas): nome → escolher a cor (os orbs!) → ligar/desligar módulos → "começar com exemplos ou do zero".
7. Liste para mim tudo que você encontrou e corrigiu.
```

---

## PROMPT 17: Colocar à venda (login + pagamento + deploy)

> Para o MVP mais rápido, use **Kiwify ou Hotmart** (checkout, Pix, cartão, área de membros) + **Supabase** (login por e-mail) + **Vercel** (hospedagem). Todos têm plano gratuito.

```
Leia o CLAUDE.md. Vamos proteger o app para só quem comprou acessar.

1. Integre o Supabase Auth com login por link mágico no e-mail (sem senha). Tela de login bonita no estilo do app: "Entre no seu <i>[NOME]</i>".
2. Tabela "customers" (email, status active/refunded, plano, created_at) com RLS. Só entra quem tem status active.
3. Crie uma Edge Function do Supabase "kiwify-webhook" que recebe o webhook de compra aprovada da Kiwify (valide o token do webhook) e insere/ativa o e-mail; em reembolso/chargeback, marca como refunded. Documente no README onde colar a URL do webhook na Kiwify.
4. Os dados do planner continuam no aparelho (localStorage). Deixe preparado (sem implementar ainda) um TODO para sincronizar na nuvem via Supabase numa versão 2.
5. Variáveis de ambiente em .env.example (nunca commitar o .env).
6. Configure o deploy na Vercel (vercel.json com rewrite de SPA) e escreva no README o passo a passo de deploy para eu seguir.
```

---

## PROMPT 18 (opcional): Landing page de vendas

```
Leia o CLAUDE.md. Crie uma landing page de vendas em /vendas (ou num projeto separado), no mesmo visual do app.

Seções: hero com "Sua vida inteira, em um <i>planner</i> só" + mockup do app (print real das telas em um notebook e num celular) + botão de compra (link da Kiwify); "troque a cor": orbs interativos que mudam a cor da página inteira ao vivo (a melhor demo do produto); grade dos 15 módulos com ícone e uma frase; prints de cada tela em carrossel; "funciona no celular, instala como app"; depoimentos (deixe placeholders para eu colocar os reais); preço com âncora e garantia de 7 dias; FAQ (precisa de internet? funciona no iPhone? meus dados ficam onde? é pagamento único?); CTA final. Otimizada para mobile, já que o tráfego vem do Instagram.
```

---

## Dicas para não "matar o contexto" e ir rápido

- **Um prompt por vez e `/clear` entre eles.** O CLAUDE.md segura a memória do projeto.
- Se uma tela ficar grande demais, peça: *"Faça só os itens 1 a 3 deste prompt agora"* e depois *"agora os itens 4 em diante"*.
- Para ajustar o visual, mande um **print** para o Claude Code (arraste a imagem para o chat) com *"deixe este card mais parecido com isto"*.
- **Ordem mínima para vender rápido (MVP enxuto):** 0 → 1 → 2 → 3 → 4 → 8 → 11 → 14 → 16 → 17. Os outros módulos entram como "atualizações gratuitas", o que também é um ótimo argumento de venda e conteúdo para o Instagram.
- **Fotos:** use Unsplash/Pexels (licença livre) ou gere as suas. Não reaproveite as imagens nem o nome "Chapter 27" do vídeo.
