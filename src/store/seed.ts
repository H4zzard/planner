import { addDays, format } from 'date-fns'
import { iso, weekStart } from '@/lib/dates'
import { uid } from '@/lib/util'
import type { AreaId, Data, Profile, Recipe } from './types'

export const AREAS: { id: AreaId; name: string; emoji: string }[] = [
  { id: 'saude', name: 'Saúde', emoji: '🌿' },
  { id: 'casa', name: 'Casa', emoji: '🏡' },
  { id: 'dinheiro', name: 'Dinheiro', emoji: '🪙' },
  { id: 'crescimento', name: 'Crescimento', emoji: '🌱' },
  { id: 'amor', name: 'Amor', emoji: '💗' },
  { id: 'trabalho', name: 'Trabalho', emoji: '💼' },
]

export const defaultProfile = (): Profile => ({
  name: '',
  year: 2027,
  startDate: '2027-01-01',
  themeId: 'rosa',
  mode: 'light',
  modulesOff: [],
  cycleOn: true,
  sleepGoal: 7.5,
  bedtimeOn: true,
  bedtime: '23:00',
  wakeTime: '06:30',
  payday: 5,
  fontScale: 1,
  reduceMotion: false,
  onboarded: false,
  readingGoal: 12,
})

const defaultCategories = () => [
  { id: 'casa', name: 'Casa', emoji: '🏡', color: 0, limit: 700 },
  { id: 'comida', name: 'Comida', emoji: '🥑', color: 1, limit: 380 },
  { id: 'beleza', name: 'Beleza', emoji: '💄', color: 2, limit: 120 },
  { id: 'lazer', name: 'Lazer', emoji: '🎈', color: 3, limit: 150 },
  { id: 'poupanca', name: 'Poupança', emoji: '🐷', color: 4, limit: 400 },
  { id: 'viagem', name: 'Viagem', emoji: '✈️', color: 5, limit: 200 },
]

const emptyWheel = () =>
  ({ saude: {}, casa: {}, dinheiro: {}, crescimento: {}, amor: {}, trabalho: {} }) as Data['wheel']

/** Estado vazio ("começar do zero"), mantendo o perfil. */
export function emptyData(profile: Profile = defaultProfile()): Data {
  return {
    profile,
    tasks: [],
    checkins: {},
    habits: [],
    weekNotes: {},
    projects: [],
    notes: [],
    recipes: [],
    mealPlan: {},
    shopping: [],
    shoppingChecked: {},
    kids: [],
    kidActivities: [],
    kidRoutines: [],
    kidRoutineDone: {},
    reminders: [],
    homeTasks: [],
    maintenance: [],
    bills: [],
    budgetTotal: 1950,
    categories: defaultCategories(),
    expenses: [],
    incomes: [],
    debts: [],
    funds: [],
    trips: [],
    people: [],
    goals: [],
    wheel: emptyWheel(),
    vision: [],
    bucket: [],
    challenges: [],
    books: [],
    sleep: {},
    isSample: false,
  }
}

const ing = (name: string, qty: string, section: string) => ({ name, qty, section })

function recipes(): Recipe[] {
  return [
    {
      id: 'r-oats', name: 'Overnight oats', emoji: '🥣', minutes: 5, servings: 1, tags: ['rápida', 'café'],
      ingredients: [ing('Aveia', '4 colheres', 'Mercearia'), ing('Iogurte natural', '1 pote', 'Frios'), ing('Morangos', '6 un', 'Hortifrúti'), ing('Mel', '1 colher', 'Mercearia')],
      steps: 'Misture aveia e iogurte num pote.\nDeixe na geladeira durante a noite.\nCubra com morangos e mel.',
    },
    {
      id: 'r-tapioca', name: 'Tapioca de queijo', emoji: '🫓', minutes: 10, servings: 1, tags: ['rápida', 'café'],
      ingredients: [ing('Goma de tapioca', '3 colheres', 'Mercearia'), ing('Queijo minas', '2 fatias', 'Frios'), ing('Tomate', '1 un', 'Hortifrúti')],
      steps: 'Espalhe a goma na frigideira quente.\nRecheie com queijo e tomate.\nDobre e sirva.',
    },
    {
      id: 'r-ovos', name: 'Ovos mexidos com torrada', emoji: '🍳', minutes: 8, servings: 1, tags: ['café', 'proteína'],
      ingredients: [ing('Ovos', '2 un', 'Frios'), ing('Pão de fermentação natural', '2 fatias', 'Padaria'), ing('Manteiga', '1 colher', 'Frios')],
      steps: 'Bata os ovos.\nMexa em fogo baixo com manteiga.\nSirva com a torrada.',
    },
    {
      id: 'r-frango', name: 'Frango com batata-doce', emoji: '🍗', minutes: 35, servings: 3, tags: ['fit', 'marmita'],
      ingredients: [ing('Peito de frango', '600 g', 'Açougue'), ing('Batata-doce', '3 un', 'Hortifrúti'), ing('Brócolis', '1 maço', 'Hortifrúti'), ing('Azeite', 'a gosto', 'Mercearia')],
      steps: 'Tempere o frango.\nAsse com a batata-doce em cubos por 30 min.\nCozinhe o brócolis no vapor.',
    },
    {
      id: 'r-escondidinho', name: 'Escondidinho de carne', emoji: '🥘', minutes: 50, servings: 4, tags: ['família'],
      ingredients: [ing('Carne moída', '500 g', 'Açougue'), ing('Mandioca', '1 kg', 'Hortifrúti'), ing('Requeijão', '1 copo', 'Frios'), ing('Cebola', '1 un', 'Hortifrúti')],
      steps: 'Cozinhe e amasse a mandioca com requeijão.\nRefogue a carne com cebola.\nMonte em camadas e gratine.',
    },
    {
      id: 'r-salmao', name: 'Salmão com arroz', emoji: '🍣', minutes: 25, servings: 2, tags: ['fit'],
      ingredients: [ing('Salmão', '2 postas', 'Açougue'), ing('Arroz', '1 xícara', 'Mercearia'), ing('Limão', '1 un', 'Hortifrúti')],
      steps: 'Faça o arroz.\nGrelhe o salmão com sal e limão.\nSirva junto.',
    },
    {
      id: 'r-sopa', name: 'Sopa de abóbora', emoji: '🎃', minutes: 30, servings: 4, tags: ['leve', 'jantar'],
      ingredients: [ing('Abóbora cabotiá', '1 kg', 'Hortifrúti'), ing('Cebola', '1 un', 'Hortifrúti'), ing('Gengibre', '1 pedaço', 'Hortifrúti'), ing('Creme de leite', '1 caixa', 'Mercearia')],
      steps: 'Refogue cebola e gengibre.\nCozinhe a abóbora até amolecer.\nBata no liquidificador e finalize com creme de leite.',
    },
    {
      id: 'r-macarrao', name: 'Macarrão ao sugo', emoji: '🍝', minutes: 20, servings: 3, tags: ['kids', 'rápida'],
      ingredients: [ing('Macarrão', '500 g', 'Mercearia'), ing('Molho de tomate', '1 sachê', 'Mercearia'), ing('Manjericão', '1 maço', 'Hortifrúti'), ing('Parmesão', '50 g', 'Frios')],
      steps: 'Cozinhe o macarrão.\nAqueça o molho com manjericão.\nMisture e finalize com parmesão.',
    },
    {
      id: 'r-panqueca', name: 'Panqueca de banana', emoji: '🥞', minutes: 15, servings: 2, tags: ['café', 'kids'],
      ingredients: [ing('Banana', '2 un', 'Hortifrúti'), ing('Ovos', '2 un', 'Frios'), ing('Aveia', '3 colheres', 'Mercearia'), ing('Canela', 'a gosto', 'Mercearia')],
      steps: 'Amasse a banana e misture tudo.\nDoure dos dois lados numa frigideira antiaderente.',
    },
  ]
}

/** Dados de exemplo, com datas relativas a hoje. */
export function sampleData(profile: Profile): Data {
  const now = new Date()
  const t = iso(now)
  const d = (n: number) => iso(addDays(now, n))
  const ws = weekStart(now)
  const w = (n: number) => iso(addDays(ws, n))
  const month = format(now, 'yyyy-MM')
  const base = emptyData(profile)
  const fundTrip = uid()

  const mealPlan: Data['mealPlan'] = {}
  const plan: [number, 'cafe' | 'almoco' | 'jantar', string][] = [
    [0, 'cafe', 'r-oats'], [0, 'almoco', 'r-frango'], [0, 'jantar', 'r-sopa'],
    [1, 'cafe', 'r-ovos'], [1, 'almoco', 'r-frango'], [1, 'jantar', 'r-macarrao'],
    [2, 'cafe', 'r-tapioca'], [2, 'almoco', 'r-salmao'], [2, 'jantar', 'r-sopa'],
    [3, 'cafe', 'r-oats'], [3, 'almoco', 'r-escondidinho'],
    [4, 'cafe', 'r-panqueca'], [4, 'jantar', 'r-macarrao'],
  ]
  plan.forEach(([i, slot, r]) => ((mealPlan[w(i)] ??= {})[slot] = r))

  const wheel = emptyWheel()
  const scores: Record<AreaId, number[]> = {
    saude: [5, 6, 7], casa: [6, 6, 7], dinheiro: [4, 5, 5], crescimento: [6, 7, 7], amor: [8, 8, 8], trabalho: [5, 6, 6],
  }
  ;(Object.keys(scores) as AreaId[]).forEach((a) =>
    scores[a].forEach((s, i) => (wheel[a][iso(addDays(now, -60 + i * 30))] = s)),
  )

  const sleep: Data['sleep'] = {}
  ;[7, 6.5, 8, 6, 7.5, 7, 8.5].forEach((h, i) => (sleep[d(-7 + i)] = h))

  return {
    ...base,
    isSample: true,
    tasks: [
      { id: uid(), title: 'Ligar para o pediatra', date: t, time: '09:30', priority: 1, done: false, kind: 'tarefa', order: 0, createdAt: 1 },
      { id: uid(), title: 'Pilates', date: t, time: '18:00', priority: 2, done: false, kind: 'evento', order: 1, createdAt: 2 },
      { id: uid(), title: 'Pagar conta de luz', date: t, priority: 1, done: true, kind: 'tarefa', order: 2, createdAt: 3 },
      { id: uid(), title: 'Organizar fotos de dezembro', date: t, priority: 3, done: false, kind: 'tarefa', order: 3, createdAt: 4 },
      { id: uid(), title: 'Reunião de planejamento', date: d(1), time: '10:00', priority: 2, done: false, kind: 'evento', order: 0, createdAt: 5 },
      { id: uid(), title: 'Mercado da semana', date: d(2), priority: 2, done: false, kind: 'tarefa', order: 0, createdAt: 6 },
      { id: uid(), title: 'Jantar com as amigas', date: d(3), time: '20:00', priority: 2, done: false, kind: 'evento', order: 0, createdAt: 7 },
      { id: uid(), title: 'Renovar passaporte', date: d(-1), priority: 1, done: true, kind: 'tarefa', order: 0, createdAt: 8 },
    ],
    habits: [
      { id: uid(), name: 'Beber 2L de água', emoji: '💧', done: { [d(-2)]: true, [d(-1)]: true } },
      { id: uid(), name: 'Movimentar o corpo', emoji: '🧘‍♀️', done: { [d(-1)]: true } },
      { id: uid(), name: 'Ler 10 páginas', emoji: '📖', done: { [d(-3)]: true, [d(-1)]: true } },
      { id: uid(), name: 'Sem celular na cama', emoji: '🌙', done: {} },
    ],
    weekNotes: {
      [w(0)]: { focus: ['Fechar o orçamento de janeiro', 'Pilates 2x', 'Uma tarde só minha'], good: '', improve: '' },
    },
    projects: [
      {
        id: uid(), name: 'Reforma do quarto', emoji: '🛏️', color: 0, due: d(45),
        cards: [
          { id: uid(), title: 'Escolher a cor da parede', col: 'done', subtasks: [] },
          { id: uid(), title: 'Orçamento do marceneiro', col: 'doing', due: d(5), subtasks: [{ id: uid(), title: 'Pedir 3 orçamentos', done: true }, { id: uid(), title: 'Comparar preços', done: false }] },
          { id: uid(), title: 'Comprar roupa de cama', col: 'todo', subtasks: [] },
          { id: uid(), title: 'Pendurar quadros', col: 'todo', subtasks: [] },
        ],
      },
      {
        id: uid(), name: 'Lançar minha loja', emoji: '🛍️', color: 3, due: d(90),
        cards: [
          { id: uid(), title: 'Definir nome e logo', col: 'done', subtasks: [] },
          { id: uid(), title: 'Fotos dos produtos', col: 'doing', subtasks: [] },
          { id: uid(), title: 'Criar Instagram', col: 'todo', subtasks: [] },
        ],
      },
    ],
    notes: [
      { id: uid(), title: 'Palavra do ano: leveza', body: 'Menos pressa, mais presença.\n- dizer não sem culpa\n- manhãs sem tela\n- casa que acolhe', tags: ['ano'], pinned: true, color: 0, updatedAt: Date.now() - 1000 },
      { id: uid(), title: 'Ideias de presente', body: '- Mãe: kit de chás\n- Bia: livro da Taylor Jenkins Reid\n- [ ] Comprar até sexta', tags: ['presentes'], pinned: false, color: 2, updatedAt: Date.now() - 5000 },
      { id: uid(), title: 'Senha do wi-fi da casa da praia', body: 'Pedir para a tia Lu 😅', tags: [], pinned: false, color: 4, updatedAt: Date.now() - 9000 },
    ],
    recipes: recipes(),
    mealPlan,
    shopping: [{ id: uid(), name: 'Papel-toalha', section: 'Limpeza', done: false }],
    kids: [
      { id: 'k1', name: 'Alice', age: 7, emoji: '🦋', color: 0 },
      { id: 'k2', name: 'Theo', age: 4, emoji: '🦖', color: 5 },
    ],
    kidActivities: [
      { id: uid(), kidId: 'k1', weekday: 0, time: '07:20', title: 'Escola', who: 'Mãe' },
      { id: uid(), kidId: 'k1', weekday: 1, time: '15:00', title: 'Balé', who: 'Vó' },
      { id: uid(), kidId: 'k1', weekday: 3, time: '15:00', title: 'Balé', who: 'Vó' },
      { id: uid(), kidId: 'k1', weekday: 4, time: '16:00', title: 'Inglês', who: 'Pai' },
      { id: uid(), kidId: 'k2', weekday: 0, time: '08:00', title: 'Escolinha', who: 'Pai' },
      { id: uid(), kidId: 'k2', weekday: 2, time: '16:30', title: 'Natação', who: 'Mãe' },
    ],
    kidRoutines: [
      ...['Acordar e arrumar a cama|🛏️', 'Escovar os dentes|🪥', 'Tomar café|🥣', 'Arrumar a mochila|🎒'].map((s) => {
        const [title, emoji] = s.split('|')
        return { id: uid(), kidId: 'k1', title, emoji }
      }),
      ...['Escovar os dentes|🪥', 'Guardar os brinquedos|🧸', 'Banho|🛁'].map((s) => {
        const [title, emoji] = s.split('|')
        return { id: uid(), kidId: 'k2', title, emoji }
      }),
    ],
    reminders: [
      { id: uid(), title: 'Autorização do passeio da escola', date: d(3), done: false },
      { id: uid(), title: 'Vacina da gripe — Theo', date: d(12), done: false },
    ],
    homeTasks: [
      { id: uid(), room: 'Cozinha', title: 'Limpar a geladeira', freqDays: 14, lastDone: d(-16) },
      { id: uid(), room: 'Cozinha', title: 'Lavar a louça', freqDays: 1, lastDone: d(-1) },
      { id: uid(), room: 'Banheiro', title: 'Limpar o box', freqDays: 7, lastDone: d(-5) },
      { id: uid(), room: 'Banheiro', title: 'Trocar as toalhas', freqDays: 4, lastDone: d(-4) },
      { id: uid(), room: 'Quarto', title: 'Trocar a roupa de cama', freqDays: 7, lastDone: d(-8) },
      { id: uid(), room: 'Sala', title: 'Aspirar o tapete', freqDays: 7, lastDone: d(-2) },
      { id: uid(), room: 'Área de serviço', title: 'Lavar roupas', freqDays: 3, lastDone: d(-3) },
    ],
    maintenance: [
      { id: uid(), title: 'Trocar o filtro de água', next: d(20), everyMonths: 6 },
      { id: uid(), title: 'Limpar o ar-condicionado', next: d(-3), everyMonths: 6 },
    ],
    bills: [
      { id: uid(), title: 'Aluguel', amount: 1800, dueDay: 10, paid: [] },
      { id: uid(), title: 'Internet', amount: 120, dueDay: 15, paid: [] },
      { id: uid(), title: 'Luz', amount: 210, dueDay: 20, paid: [month] },
    ],
    expenses: [
      { id: uid(), amount: 42.3, categoryId: 'comida', date: d(-1), desc: 'Compras da semana' },
      { id: uid(), amount: 18, categoryId: 'casa', date: d(-2), desc: 'Vela e spray de lençol' },
      { id: uid(), amount: 16, categoryId: 'beleza', date: d(-3), desc: 'Óleo labial' },
      { id: uid(), amount: 64.9, categoryId: 'lazer', date: d(-4), desc: 'Cinema + pipoca' },
      { id: uid(), amount: 340, categoryId: 'poupanca', date: d(-5), desc: 'Caixinha da viagem' },
      { id: uid(), amount: 612, categoryId: 'casa', date: d(-6), desc: 'Condomínio' },
      { id: uid(), amount: 171.7, categoryId: 'comida', date: d(-8), desc: 'Feira + açougue' },
      { id: uid(), amount: 48, categoryId: 'beleza', date: d(-9), desc: 'Esmalteria' },
      { id: uid(), amount: 120, categoryId: 'viagem', date: d(-10), desc: 'Seguro-viagem' },
    ],
    incomes: [{ id: uid(), amount: 5200, date: `${month}-05`, desc: 'Salário' }],
    debts: [{ id: uid(), name: 'Cartão Nubank', total: 2400, paid: 1560 }],
    funds: [
      { id: fundTrip, name: 'Viagem para Lisboa', emoji: '✈️', goal: 6000, saved: 2100 },
      { id: uid(), name: 'Reserva de emergência', emoji: '🛟', goal: 15000, saved: 6200 },
    ],
    trips: [
      {
        id: uid(), destination: 'Lisboa', code: 'LIS', origin: 'GRU', image: 'art:lisboa', date: d(115), time: '08:40', nights: 7, fundId: fundTrip,
        pack: [
          { id: uid(), title: 'Passaporte', done: true },
          { id: uid(), title: 'Vestido de linho', done: false },
          { id: uid(), title: 'Tênis confortável', done: false },
          { id: uid(), title: 'Adaptador de tomada', done: false },
        ],
        budget: [
          { id: uid(), title: 'Passagens', planned: 3200, spent: 3200 },
          { id: uid(), title: 'Hospedagem', planned: 2100, spent: 900 },
          { id: uid(), title: 'Comida', planned: 1200, spent: 0 },
          { id: uid(), title: 'Passeios', planned: 600, spent: 0 },
        ],
        itinerary: [
          { id: uid(), day: 1, time: '15:00', title: 'Check-in e pastel de nata', place: 'Belém' },
          { id: uid(), day: 2, time: '10:00', title: 'Bonde 28 e Alfama', place: 'Alfama' },
          { id: uid(), day: 3, time: '09:00', title: 'Bate-volta em Sintra', place: 'Sintra' },
        ],
        docs: [
          { id: uid(), title: 'Reserva do hotel', done: true },
          { id: uid(), title: 'Seguro-viagem', done: true },
          { id: uid(), title: 'Carteira internacional', done: false },
        ],
      },
    ],
    people: [
      { id: uid(), name: 'Mãe', relation: 'familia', birthday: '1962-' + format(addDays(now, 5), 'MM-dd'), color: 0, gifts: [{ id: uid(), title: 'Kit de chás', price: 89 }], likes: 'Orquídeas, chá de camomila, novela', notes: '', contactEvery: 3, lastContact: d(-1) },
      { id: uid(), name: 'Bia', relation: 'amigas', birthday: format(addDays(now, 40), 'MM-dd'), color: 2, gifts: [], likes: 'Livros de romance, café gelado', notes: 'Tamanho M', contactEvery: 14, lastContact: d(-20) },
      { id: uid(), name: 'Rafa', relation: 'familia', birthday: '1990-' + format(addDays(now, 120), 'MM-dd'), color: 5, gifts: [], likes: 'Futebol, cerveja artesanal', notes: '', contactEvery: 1, lastContact: t },
      { id: uid(), name: 'Carol (trabalho)', relation: 'trabalho', birthday: format(addDays(now, 200), 'MM-dd'), color: 3, gifts: [], likes: '', notes: '', contactEvery: 30, lastContact: d(-10) },
    ],
    goals: [
      { id: uid(), area: 'saude', title: 'Pilates duas vezes por semana', steps: [{ id: uid(), title: 'Fechar pacote de 8 aulas', done: true }, { id: uid(), title: 'Comprar um bom tapete', done: true }, { id: uid(), title: 'Fazer uma aula de reformer', done: false }] },
      { id: uid(), area: 'saude', title: 'Dormir 7h30 por noite', steps: [{ id: uid(), title: 'Celular fora do quarto', done: true }, { id: uid(), title: 'Na cama até 23h nos dias úteis', done: false }, { id: uid(), title: 'Sem café depois das 14h', done: false }] },
      { id: uid(), area: 'dinheiro', title: 'Juntar R$ 6.000 para Lisboa', due: d(110), steps: [{ id: uid(), title: 'Abrir a caixinha', done: true }, { id: uid(), title: 'Guardar R$ 500/mês', done: false }, { id: uid(), title: 'Vender o que não uso', done: false }] },
      { id: uid(), area: 'crescimento', title: 'Ler 12 livros', steps: [{ id: uid(), title: 'Montar a lista do ano', done: true }, { id: uid(), title: '10 páginas por noite', done: false }] },
      { id: uid(), area: 'casa', title: 'Casa mais leve', steps: [{ id: uid(), title: 'Destralhar o guarda-roupa', done: false }, { id: uid(), title: 'Doar livros lidos', done: false }] },
      { id: uid(), area: 'amor', title: 'Um encontro por mês', steps: [{ id: uid(), title: 'Janeiro: piquenique', done: false }] },
      { id: uid(), area: 'trabalho', title: 'Pedir aumento', steps: [{ id: uid(), title: 'Listar conquistas do ano', done: false }, { id: uid(), title: 'Marcar conversa', done: false }] },
    ],
    wheel,
    vision: [
      { id: uid(), image: 'art:lisboa', caption: 'Lisboa em abril', area: 'crescimento', fav: true },
      { id: uid(), image: 'art:cafe', caption: 'Manhãs lentas', area: 'saude', fav: true },
      { id: uid(), image: 'art:pilates', caption: 'Corpo forte', area: 'saude', fav: true },
      { id: uid(), image: 'art:quarto', caption: 'Um quarto que acolhe', area: 'casa', fav: true },
      { id: uid(), image: 'art:flores', caption: 'Flores toda semana', area: 'casa', fav: true },
      { id: uid(), image: 'art:mar', caption: 'Mais mar', area: 'amor', fav: true },
      { id: uid(), image: 'art:dinheiro', caption: 'Reserva completa', area: 'dinheiro', fav: false },
    ],
    countdown: { title: 'Lisboa', date: d(98), fundId: fundTrip },
    bucket: [
      { id: uid(), title: 'Ver a aurora boreal', emoji: '🌌', year: 2029, status: 'sonho' },
      { id: uid(), title: 'Conhecer Lisboa', emoji: '🇵🇹', year: 2027, status: 'planejando' },
      { id: uid(), title: 'Aprender cerâmica', emoji: '🏺', year: 2027, status: 'sonho' },
      { id: uid(), title: 'Correr 5 km', emoji: '🏃‍♀️', status: 'realizado', doneDate: d(-90), memory: 'Chorei na linha de chegada!' },
      { id: uid(), title: 'Fazer um piquenique no parque', emoji: '🧺', year: 2027, status: 'sonho' },
    ],
    challenges: [
      { id: uid(), name: '21 dias sem açúcar', emoji: '🍬', days: 21, start: d(-6), checked: [d(-6), d(-5), d(-4), d(-2), d(-1)] },
      { id: uid(), name: '30 dias de caminhada', emoji: '👟', days: 30, start: d(-3), checked: [d(-3), d(-2), d(-1)] },
    ],
    books: [
      { id: uid(), title: 'O mar no inverno', author: 'Ana Duarte', color: 0, pages: 280, current: 132, status: 'lendo', rating: 0, quotes: [], start: d(-10) },
      { id: uid(), title: 'Tudo é rio', author: 'Carla Madeira', color: 1, pages: 210, current: 210, status: 'lido', rating: 5, quotes: ['O perdão é um lugar de chegada.'], end: d(-40) },
      { id: uid(), title: 'Torto arado', author: 'Itamar Vieira Junior', color: 3, pages: 264, current: 264, status: 'lido', rating: 5, quotes: [], end: d(-70) },
      { id: uid(), title: 'Hábitos atômicos', author: 'James Clear', color: 4, pages: 320, current: 320, status: 'lido', rating: 4, quotes: [] },
      { id: uid(), title: 'A biblioteca da meia-noite', author: 'Matt Haig', color: 5, pages: 308, current: 0, status: 'quero', rating: 0, quotes: [] },
      { id: uid(), title: 'Mulheres que correm com os lobos', author: 'Clarissa Pinkola Estés', color: 2, pages: 576, current: 0, status: 'quero', rating: 0, quotes: [] },
      { id: uid(), title: 'Pequenas coisas como estas', author: 'Claire Keegan', color: 1, pages: 112, current: 112, status: 'lido', rating: 4, quotes: [] },
      { id: uid(), title: 'Essencialismo', author: 'Greg McKeown', color: 0, pages: 272, current: 0, status: 'quero', rating: 0, quotes: [] },
    ],
    sleep,
    checkins: {},
  }
}
