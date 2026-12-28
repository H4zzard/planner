import { describe, expect, it } from 'vitest'
import { dayOfYear, daysUntil, greeting, nextBirthday, weekDays, weekdayIndex } from './dates'
import { migrate } from '@/store/index'
import { parseMoney } from './util'
import { parseQuick } from './quick'

describe('datas', () => {
  it('dia do ano', () => {
    expect(dayOfYear(new Date(2027, 0, 7))).toEqual({ day: 7, total: 365 })
    expect(dayOfYear(new Date(2028, 11, 31))).toEqual({ day: 366, total: 366 })
  })
  it('semana começa na segunda', () => {
    const days = weekDays(new Date(2027, 0, 7)) // quinta
    expect(days[0].getDate()).toBe(4)
    expect(days[6].getDate()).toBe(10)
    expect(weekdayIndex(days[0])).toBe(0)
  })
  it('saudação por horário', () => {
    expect(greeting(new Date(2027, 0, 1, 8))).toEqual({ lead: 'Bom', word: 'dia' })
    expect(greeting(new Date(2027, 0, 1, 14)).word).toBe('tarde')
    expect(greeting(new Date(2027, 0, 1, 22)).word).toBe('noite')
  })
  it('dias até', () => {
    expect(daysUntil('2027-01-10', new Date(2027, 0, 7))).toBe(3)
  })
  it('próximo aniversário e idade', () => {
    const r = nextBirthday('1990-01-03', new Date(2027, 0, 7))
    expect(r.date.getFullYear()).toBe(2028)
    expect(r.age).toBe(38)
  })
})

describe('dinheiro', () => {
  it('lê formatos brasileiros', () => {
    expect(parseMoney('42,90')).toBe(42.9)
    expect(parseMoney('R$ 1.234,50')).toBe(1234.5)
    expect(parseMoney('30')).toBe(30)
  })
})

describe('migração', () => {
  it('completa campos que faltam', () => {
    const d = migrate({ profile: { name: 'Ana' } }, 0)
    expect(d.profile.name).toBe('Ana')
    expect(d.profile.themeId).toBe('rosa')
    expect(Array.isArray(d.tasks)).toBe(true)
  })
})

describe('adicionar rápido', () => {
  const now = new Date(2027, 0, 7, 9)
  it('gasto', () => {
    const r = parseQuick('gastei 30 no ifood', now)
    expect(r.kind).toBe('gasto')
    expect(r.amount).toBe(30)
    expect(r.categoryId).toBe('comida')
  })
  it('tarefa com data e hora', () => {
    const r = parseQuick('reunião amanhã 15h', now)
    expect(r.kind).toBe('evento')
    expect(r.date).toBe('2027-01-08')
    expect(r.time).toBe('15:00')
  })
  it('nota', () => {
    expect(parseQuick('ideia: vender bolos', now).kind).toBe('nota')
  })
  it('livro', () => {
    const r = parseQuick('ler Torto Arado', now)
    expect(r.kind).toBe('livro')
    expect(r.title).toBe('Torto Arado')
  })
  it('aniversário', () => {
    const r = parseQuick('aniversário da Bia 12/03', now)
    expect(r.kind).toBe('aniversario')
    expect(r.title).toBe('Bia')
    expect(r.birthday).toBe('03-12')
  })
})
