import { addDays, parseISO } from 'date-fns'
import { daysUntil, iso, monthKey, today } from '@/lib/dates'
import type { Data, HomeTask, MealSlot } from './types'

export const MEAL_SLOTS: { id: MealSlot; name: string }[] = [
  { id: 'cafe', name: 'Café' },
  { id: 'almoco', name: 'Almoço' },
  { id: 'lanche', name: 'Lanche' },
  { id: 'jantar', name: 'Jantar' },
]

export function monthExpenses(d: Data, month = monthKey()) {
  return d.expenses.filter((e) => e.date.startsWith(month))
}

export function moneySummary(d: Data, month = monthKey()) {
  const exp = monthExpenses(d, month)
  const spent = exp.reduce((s, e) => s + e.amount, 0)
  const byCat = Object.fromEntries(d.categories.map((c) => [c.id, 0]))
  exp.forEach((e) => (byCat[e.categoryId] = (byCat[e.categoryId] ?? 0) + e.amount))
  const income = d.incomes.filter((i) => i.date.startsWith(month)).reduce((s, i) => s + i.amount, 0)
  return { spent, left: d.budgetTotal - spent, byCat, income, count: exp.length }
}

/** Dias do mês (até hoje) sem nenhum gasto (poupança não conta como gasto). */
export function noSpendDays(d: Data, month = monthKey()) {
  const [y, m] = month.split('-').map(Number)
  const now = new Date()
  const last = now.getFullYear() === y && now.getMonth() + 1 === m ? now.getDate() : new Date(y, m, 0).getDate()
  const days = new Set(monthExpenses(d, month).filter((e) => e.categoryId !== 'poupanca').map((e) => e.date))
  let free = 0
  const list: { date: string; free: boolean }[] = []
  for (let i = 1; i <= last; i++) {
    const ds = `${month}-${String(i).padStart(2, '0')}`
    const f = !days.has(ds)
    if (f) free++
    list.push({ date: ds, free: f })
  }
  return { free, total: last, list }
}

export function homeTaskStatus(t: HomeTask) {
  if (!t.lastDone) return { due: 0, overdue: true }
  const next = iso(addDays(parseISO(t.lastDone), t.freqDays))
  const due = daysUntil(next)
  return { due, overdue: due < 0 }
}

export function nextTrip(d: Data) {
  return [...d.trips].filter((t) => daysUntil(t.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0]
}

export function nextMeal(d: Data) {
  const h = new Date().getHours()
  const plan = d.mealPlan[today()] ?? {}
  const order: MealSlot[] = h < 10 ? ['cafe', 'almoco', 'lanche', 'jantar'] : h < 15 ? ['almoco', 'lanche', 'jantar'] : h < 17 ? ['lanche', 'jantar'] : ['jantar']
  for (const slot of order) {
    const r = d.recipes.find((x) => x.id === plan[slot])
    if (r) return { slot: MEAL_SLOTS.find((s) => s.id === slot)!.name, recipe: r }
  }
  return null
}

export function goalProgress(steps: { done: boolean }[]) {
  if (!steps.length) return 0
  return Math.round((steps.filter((s) => s.done).length / steps.length) * 100)
}

export function latestScore(scores: Record<string, number>) {
  const keys = Object.keys(scores).sort()
  return keys.length ? scores[keys[keys.length - 1]] : 5
}
