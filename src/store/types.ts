import type { Mode } from '@/theme/themes'

export type ID = string
/** Data no formato yyyy-MM-dd */
export type DateStr = string

export type AreaId = 'saude' | 'casa' | 'dinheiro' | 'crescimento' | 'amor' | 'trabalho'
export type Energy = 'baixa' | 'ok' | 'otima'
export type CyclePhase = 'menstrual' | 'folicular' | 'ovulacao' | 'lutea'
export type MealSlot = 'cafe' | 'almoco' | 'lanche' | 'jantar'

export interface Profile {
  name: string
  avatar?: string
  year: number
  startDate: DateStr
  themeId: string
  customColor?: string
  mode: Mode
  modulesOff: string[]
  cycleOn: boolean
  sleepGoal: number
  bedtimeOn: boolean
  bedtime: string
  wakeTime: string
  payday: number
  fontScale: number
  reduceMotion: boolean
  onboarded: boolean
  readingGoal: number
}

export interface Task {
  id: ID
  title: string
  date?: DateStr
  time?: string
  priority: 1 | 2 | 3
  done: boolean
  kind: 'tarefa' | 'evento'
  order: number
  createdAt: number
}

export interface CheckIn {
  energy?: Energy
  mood?: number
  cycle?: CyclePhase
}

export interface Habit {
  id: ID
  name: string
  emoji: string
  done: Record<DateStr, boolean>
}

export interface WeekNote {
  focus: string[]
  good: string
  improve: string
}

export interface SubTask {
  id: ID
  title: string
  done: boolean
}

export type KanbanCol = 'todo' | 'doing' | 'done'
export interface KanbanCard {
  id: ID
  title: string
  col: KanbanCol
  due?: DateStr
  subtasks: SubTask[]
}
export interface Project {
  id: ID
  name: string
  emoji: string
  color: number
  due?: DateStr
  cards: KanbanCard[]
}

export interface Note {
  id: ID
  title: string
  body: string
  tags: string[]
  pinned: boolean
  color: number
  updatedAt: number
}

export interface Ingredient {
  name: string
  qty: string
  section: string
}
export interface Recipe {
  id: ID
  name: string
  emoji: string
  image?: string
  minutes: number
  servings: number
  ingredients: Ingredient[]
  steps: string
  tags: string[]
}

export interface ShoppingItem {
  id: ID
  name: string
  section: string
  done: boolean
}

export interface Kid {
  id: ID
  name: string
  age: number
  emoji: string
  color: number
}
export interface KidActivity {
  id: ID
  kidId: ID
  weekday: number
  time: string
  title: string
  who?: string
}
export interface KidRoutine {
  id: ID
  kidId: ID
  title: string
  emoji: string
}
export interface Reminder {
  id: ID
  title: string
  date?: DateStr
  done: boolean
}

export interface HomeTask {
  id: ID
  room: string
  title: string
  freqDays: number
  lastDone?: DateStr
}
export interface Maintenance {
  id: ID
  title: string
  next: DateStr
  everyMonths: number
}
export interface Bill {
  id: ID
  title: string
  amount: number
  dueDay: number
  paid: string[]
}

export interface Category {
  id: ID
  name: string
  emoji: string
  color: number
  limit: number
}
export interface Expense {
  id: ID
  amount: number
  categoryId: ID
  date: DateStr
  desc: string
  photo?: string
}
export interface Income {
  id: ID
  amount: number
  date: DateStr
  desc: string
}
export interface Debt {
  id: ID
  name: string
  total: number
  paid: number
}
export interface Fund {
  id: ID
  name: string
  emoji: string
  goal: number
  saved: number
}

export interface CheckItem {
  id: ID
  title: string
  done: boolean
}
export interface TripBudgetItem {
  id: ID
  title: string
  planned: number
  spent: number
}
export interface ItineraryItem {
  id: ID
  day: number
  time: string
  title: string
  place?: string
}
export interface Trip {
  id: ID
  destination: string
  code: string
  origin: string
  image?: string
  date: DateStr
  time: string
  nights: number
  fundId?: ID
  pack: CheckItem[]
  budget: TripBudgetItem[]
  itinerary: ItineraryItem[]
  docs: CheckItem[]
}

export interface Gift {
  id: ID
  title: string
  price?: number
  link?: string
}
export interface Person {
  id: ID
  name: string
  relation: 'familia' | 'amigas' | 'trabalho' | 'outros'
  birthday?: string
  photo?: string
  color: number
  gifts: Gift[]
  likes: string
  notes: string
  contactEvery: number
  lastContact?: DateStr
}

export interface Goal {
  id: ID
  area: AreaId
  title: string
  due?: DateStr
  steps: SubTask[]
}

export interface VisionItem {
  id: ID
  image: string
  caption: string
  area: AreaId
  fav: boolean
}

export interface BucketItem {
  id: ID
  title: string
  emoji: string
  year?: number
  status: 'sonho' | 'planejando' | 'realizado'
  doneDate?: DateStr
  memory?: string
}

export interface Challenge {
  id: ID
  name: string
  emoji: string
  days: number
  start: DateStr
  checked: DateStr[]
}

export interface Book {
  id: ID
  title: string
  author: string
  color: number
  pages: number
  current: number
  status: 'quero' | 'lendo' | 'lido' | 'abandonado'
  rating: number
  quotes: string[]
  start?: DateStr
  end?: DateStr
  cover?: string
}

export interface Countdown {
  title: string
  date: DateStr
  fundId?: ID
}

export interface Data {
  profile: Profile
  tasks: Task[]
  checkins: Record<DateStr, CheckIn>
  habits: Habit[]
  weekNotes: Record<DateStr, WeekNote>
  projects: Project[]
  notes: Note[]
  recipes: Recipe[]
  mealPlan: Record<DateStr, Partial<Record<MealSlot, ID>>>
  shopping: ShoppingItem[]
  shoppingChecked: Record<string, boolean>
  kids: Kid[]
  kidActivities: KidActivity[]
  kidRoutines: KidRoutine[]
  kidRoutineDone: Record<DateStr, ID[]>
  reminders: Reminder[]
  homeTasks: HomeTask[]
  maintenance: Maintenance[]
  bills: Bill[]
  budgetTotal: number
  categories: Category[]
  expenses: Expense[]
  incomes: Income[]
  debts: Debt[]
  funds: Fund[]
  trips: Trip[]
  people: Person[]
  goals: Goal[]
  wheel: Record<AreaId, Record<DateStr, number>>
  vision: VisionItem[]
  countdown?: Countdown
  bucket: BucketItem[]
  challenges: Challenge[]
  books: Book[]
  sleep: Record<DateStr, number>
  isSample: boolean
}
