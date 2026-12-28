import {
  addDays,
  differenceInCalendarDays,
  format,
  getDayOfYear,
  isLeapYear,
  parseISO,
  startOfWeek,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const iso = (d: Date) => format(d, 'yyyy-MM-dd')
export const today = () => iso(new Date())
export const parse = (s: string) => parseISO(s)
export const fmt = (s: string | Date, pattern: string) =>
  format(typeof s === 'string' ? parseISO(s) : s, pattern, { locale: ptBR })

/** "Dia 7 de 365" */
export function dayOfYear(d = new Date()) {
  return { day: getDayOfYear(d), total: isLeapYear(d) ? 366 : 365 }
}

/** Segunda-feira da semana de `d`. */
export function weekStart(d: Date | string = new Date()) {
  return startOfWeek(typeof d === 'string' ? parseISO(d) : d, { weekStartsOn: 1 })
}

/** Os 7 dias (seg→dom) da semana de `d`. */
export function weekDays(d: Date | string = new Date()) {
  const s = weekStart(d)
  return Array.from({ length: 7 }, (_, i) => addDays(s, i))
}

export type Period = 'manhã' | 'tarde' | 'noite'
export function period(d = new Date()): Period {
  const h = d.getHours()
  if (h >= 5 && h < 12) return 'manhã'
  if (h >= 12 && h < 18) return 'tarde'
  return 'noite'
}
/** "Bom dia" | "Boa tarde" | "Boa noite" */
export function greeting(d = new Date()) {
  const p = period(d)
  return p === 'manhã' ? { lead: 'Bom', word: 'dia' } : p === 'tarde' ? { lead: 'Boa', word: 'tarde' } : { lead: 'Boa', word: 'noite' }
}

/** Dias corridos de hoje até `target` (negativo se já passou). */
export function daysUntil(target: string, from = new Date()) {
  return differenceInCalendarDays(parseISO(target), from)
}

/** Próxima ocorrência de um aniversário (MM-dd ou yyyy-MM-dd). */
export function nextBirthday(b: string, from = new Date()) {
  const md = b.length > 5 ? b.slice(5) : b
  const y = from.getFullYear()
  let d = parseISO(`${y}-${md}`)
  if (differenceInCalendarDays(d, from) < 0) d = parseISO(`${y + 1}-${md}`)
  const age = b.length > 5 ? d.getFullYear() - Number(b.slice(0, 4)) : undefined
  return { date: d, days: differenceInCalendarDays(d, from), age }
}

export function monthKey(d: Date | string = new Date()) {
  return (typeof d === 'string' ? d : iso(d)).slice(0, 7)
}

export const WEEKDAYS_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
export const WEEKDAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
/** 0 = segunda … 6 = domingo */
export const weekdayIndex = (d: Date) => (d.getDay() + 6) % 7

export { addDays }
